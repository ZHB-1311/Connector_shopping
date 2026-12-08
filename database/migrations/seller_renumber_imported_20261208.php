<?php
/**
 * 批量导入商户简码重排（2026-12-08）
 *
 * 背景：2026-11-11 那次重排只覆盖到当天；之后的爬虫批量导入仍在用「全库共用一个号池」取号，
 *      新商户拿到 A528、S531 这类大跳号，商户列表「各首字母最新简码」看着像跳号。
 *      取号逻辑已在 CrawlerImportService 改为「按首字母段取最小空缺」，本脚本把存量理顺。
 *
 * 范围：create_time > CUTOFF（上次重排执行完的时间）且 product_source 非空 = 批量导入生成的商户。
 *      范围外（老商户 + 后台手工新增的）一律不动，作为锚点占住各字母号段的 1..N。
 *
 * 规则：按「首字母」各自编号——同一首字母内，从 1 找最小空缺接号（锚点连续时就是锚点最大号 +1），
 *      按入驻时间先后依次排；简码 = 原公司缩写 + 新号（与 2026-11-11 脚本口径一致）。
 *      同步改 login_account（账号=简码），密码重置为「新简码 + 123」。
 *
 * 用法（服务器上，以 www 用户跑，避免 runtime 留 root 属主文件）：
 *   php database/migrations/seller_renumber_imported_20261208.php dry      # 只读：打印计划与校验
 *   php database/migrations/seller_renumber_imported_20261208.php trial    # 单条试跑：事务内改 1 行后 ROLLBACK
 *   php database/migrations/seller_renumber_imported_20261208.php run      # 备份→事务→改全部→回滚文件
 *   php database/migrations/seller_renumber_imported_20261208.php verify   # 跑完校验（应报 0 待改）
 *
 * 幂等：已经排好的行 new_code === old_code，重跑会被跳过；跑全部后 verify 应报 0。
 * 唯一冲突：login_account 有唯一索引，而新号可能正被本批另一行占着，所以 run 分两阶段
 *          （先全部改成 ZZTMP<id> 临时号，再写最终号），保证任何时刻不撞唯一索引。
 */

namespace think;

require __DIR__ . '/../../vendor/autoload.php';

// 引导 TP8 应用，才能用 Db / makePassword
$app = new App();
$app->initialize();

use think\facade\Db;

// 分界点：2026-11-11 重排脚本的执行时刻；之后创建的批量导入商户才重排
const CUTOFF = '2026-11-11 10:04:50';
// 回滚 SQL 目录（www 可写；父目录是 root 755，www 写不进去）
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database/rollback';
// 临时号前缀：两阶段更新用，确保不撞现有简码（跑完事务会全部覆盖成最终号）
const TMP_PREFIX = 'ZZTMP';

$mode = $argv[1] ?? 'dry';
$stamp = date('Ymd_His');

// inScopeWhere：重排范围的 SQL 条件（批量导入生成、且在上次重排之后创建）
function inScopeWhere(): string
{
    return "create_time > '" . CUTOFF . "' AND product_source IS NOT NULL";
}

// buildPlan：算出范围内商户的旧简码 → 新简码
// 锚点 = 范围外的商户，它们占住各首字母已用的号；范围内按入驻时间顺序，从各字母最小空缺开始接号
function buildPlan(): array
{
    // 锚点：范围外的简码（老商户、手工新增），按首字母收集已占用号
    $anchor = [];
    foreach (Db::query(
        "SELECT UPPER(LEFT(code, 1)) AS L, code FROM sp_seller
         WHERE NOT (" . inScopeWhere() . ") AND code REGEXP '^[A-Za-z]+[0-9]+$'"
    ) as $r) {
        // 取出末尾数字作为占用号
        preg_match('/([0-9]+)$/', (string) $r['code'], $m);
        // 该首字母段标记此号已占用
        $anchor[$r['L']][(int) $m[1]] = true;
    }

    // 待重排行：范围内、简码形如「字母+数字」，按入驻时间先后（同时刻按 id，保证每次顺序一致）
    $rows = Db::query(
        "SELECT id, code, name, product_source, create_time FROM sp_seller
         WHERE " . inScopeWhere() . " AND code REGEXP '^[A-Za-z]+[0-9]+$'
         ORDER BY create_time ASC, id ASC"
    );

    // 每个首字母一个游标，互不影响
    $cursor = [];
    $plan = [];
    foreach ($rows as $r) {
        // 前缀 = 原简码去掉末尾数字，保留公司缩写原样（大小写不动）
        $pfx = preg_replace('/[0-9]+$/', '', (string) $r['code']);
        // 前缀为空说明是纯数字简码，无法推断缩写，跳过（交给人工）
        if ($pfx === '') {
            continue;
        }
        // 号段键 = 前缀首字母（大写），决定排到哪个字母的号段
        $L = strtoupper(substr($pfx, 0, 1));
        // 该字母第一次出现时，从 1 起找最小空缺（锚点连续时结果就是锚点最大号 + 1）
        if (!isset($cursor[$L])) {
            $cursor[$L] = 1;
            while (isset($anchor[$L][$cursor[$L]])) {
                $cursor[$L]++;
            }
        } else {
            // 之后的同字母商户：游标 +1，跳过锚点占用的号
            $cursor[$L]++;
            while (isset($anchor[$L][$cursor[$L]])) {
                $cursor[$L]++;
            }
        }
        // 新简码 = 原缩写 + 该字母段的新号
        $plan[] = [
            'id' => (int) $r['id'],
            'name' => $r['name'],
            'old_code' => $r['code'],
            'new_code' => $pfx . $cursor[$L],
            'create_time' => $r['create_time'],
        ];
    }
    return $plan;
}

// checkPlan：执行前安全检查（计划内重复 / 与范围外商户冲突 / 长度超限），有任何一条就不许跑
function checkPlan(array $todo): array
{
    $errors = [];

    // 1) 计划内部新简码不得重复
    $seen = [];
    foreach ($todo as $p) {
        if (isset($seen[$p['new_code']])) {
            $errors[] = "计划内新简码重复：{$p['new_code']}（id {$seen[$p['new_code']]} 与 {$p['id']}）";
        }
        $seen[$p['new_code']] = $p['id'];
    }

    // 2) 新简码不得与范围外商户的 code / login_account 冲突
    $ids = array_column($todo, 'id');
    if ($ids) {
        $codes = array_column($todo, 'new_code');
        $placeIds = implode(',', array_fill(0, count($ids), '?'));
        $placeCodes = implode(',', array_fill(0, count($codes), '?'));
        $clash = Db::query(
            "SELECT id, code, login_account FROM sp_seller
             WHERE NOT (" . inScopeWhere() . ") AND id NOT IN ($placeIds)
               AND (code IN ($placeCodes) OR login_account IN ($placeCodes))",
            array_merge($ids, $codes, $codes)
        );
        foreach ($clash as $c) {
            $errors[] = "新简码与范围外商户冲突：id {$c['id']} code={$c['code']} login={$c['login_account']}";
        }
    }

    // 3) 新简码长度不能超字段 varchar(20)
    foreach ($todo as $p) {
        if (mb_strlen($p['new_code']) > 20) {
            $errors[] = "新简码超长（>20）：{$p['new_code']} id {$p['id']}";
        }
    }

    // 4) 临时号前缀不能被库内任何商户占用，否则两阶段更新阶段 1 会撞
    $tmpLike = TMP_PREFIX . '%';
    $tmpClash = Db::query(
        "SELECT id, code, login_account FROM sp_seller WHERE code LIKE ? OR login_account LIKE ? LIMIT 5",
        [$tmpLike, $tmpLike]
    );
    foreach ($tmpClash as $c) {
        $errors[] = "临时号前缀已被占用：id {$c['id']} code={$c['code']} login={$c['login_account']}";
    }

    return $errors;
}

// printPlan：按首字母分组打印号段（每组首条与号段范围），供人工核对
function printPlan(array $plan): void
{
    $groups = [];
    foreach ($plan as $p) {
        $L = strtoupper(substr($p['new_code'], 0, 1));
        $groups[$L][] = $p;
    }
    ksort($groups);
    echo str_pad('字母', 6) . str_pad('数量', 6) . str_pad('首个旧简码', 20) . str_pad('首个新简码', 20) . "号段\n";
    echo str_repeat('-', 84) . "\n";
    foreach ($groups as $L => $items) {
        $first = $items[0];
        $last = $items[count($items) - 1];
        preg_match('/([0-9]+)$/', $first['new_code'], $m1);
        preg_match('/([0-9]+)$/', $last['new_code'], $m2);
        echo str_pad($L, 6) . str_pad((string) count($items), 6)
            . str_pad($first['old_code'], 20) . str_pad($first['new_code'], 20)
            . $m1[1] . ' … ' . $m2[1] . "\n";
    }
    echo str_repeat('-', 84) . "\n";
    echo '合计 ' . count($plan) . " 条\n";
}

// writeRollback：先把回滚 SQL 落盘再改库；逐行还原 code / login_account / password / salt
function writeRollback(array $rows, string $path): void
{
    $fp = fopen($path, 'w');
    // 打不开直接抛错，避免后续 fwrite 拿到 bool
    if ($fp === false) {
        throw new \RuntimeException("无法写入回滚文件：{$path}");
    }
    fwrite($fp, "-- 批量导入商户简码重排回滚（2026-12-08），逐行还原 code / login_account / password / salt\n");
    fwrite($fp, "-- 用法：docker exec -i mysql8-new mysql -uroot -D nshop_tp8_v2 < 本文件\n");
    fwrite($fp, "-- 生成时间：{$GLOBALS['stamp']}\n\nSTART TRANSACTION;\n");
    foreach ($rows as $r) {
        // 四个字段一起还原：只还原 code 会让商户登不进去（账号/密码都变过）
        $sql = sprintf(
            "UPDATE sp_seller SET code = %s, login_account = %s, password = %s, salt = %s WHERE id = %d;\n",
            Db::getPdo()->quote((string) $r['old_code']),
            Db::getPdo()->quote((string) $r['old_login_account']),
            Db::getPdo()->quote((string) $r['old_password']),
            Db::getPdo()->quote((string) $r['old_salt']),
            (int) $r['id']
        );
        fwrite($fp, $sql);
    }
    fwrite($fp, "COMMIT;\n");
    fclose($fp);
}

// applyTwoPhase：两阶段改写一个子集（先临时号再最终号）；trial 用一个子集试跑
// $commit=false 时执行完主动回滚，用于 trial 模式验证语句和唯一索引都没问题
function applyTwoPhase(array $todo, bool $commit): int
{
    $affected = 0;
    Db::startTrans();
    try {
        // 阶段 1：全部改成临时号，把旧号腾空，避免阶段 2 撞上本批其它行的旧号
        foreach ($todo as $p) {
            $tmp = TMP_PREFIX . $p['id'];
            $n = Db::execute(
                'UPDATE sp_seller SET code = ?, login_account = ? WHERE id = ?',
                [$tmp, $tmp, $p['id']]
            );
            // 每行都必须命中
            $affected += $n;
        }
        if ($affected !== count($todo)) {
            throw new \RuntimeException("阶段1 影响行数 {$affected} 与计划 " . count($todo) . " 不符");
        }
        // 阶段 2：写最终简码 + 重设登录账号/密码（密码 = 简码+123，与 setSellerLogin 同规则）
        $affected = 0;
        foreach ($todo as $p) {
            $pwd = makePassword($p['new_code'] . '123', '');
            $n = Db::execute(
                'UPDATE sp_seller SET code = ?, login_account = ?, password = ?, salt = ? WHERE id = ?',
                [$p['new_code'], $p['new_code'], $pwd, '', $p['id']]
            );
            $affected += $n;
        }
        if ($affected !== count($todo)) {
            throw new \RuntimeException("阶段2 影响行数 {$affected} 与计划 " . count($todo) . " 不符");
        }
        if ($commit) {
            Db::commit();
        } else {
            // trial：验证通过后主动回滚，库里不留任何改动
            Db::rollback();
        }
        return $affected;
    } catch (\Throwable $e) {
        Db::rollback();
        throw $e;
    }
}

// loadOldValues：把待改行的 code/login/password/salt 全量读出来，供回滚文件使用
function loadOldValues(array $todo): array
{
    $ids = array_column($todo, 'id');
    $placeIds = implode(',', array_fill(0, count($ids), '?'));
    $before = Db::query(
        "SELECT id, code, login_account, password, salt FROM sp_seller WHERE id IN ($placeIds)",
        $ids
    );
    $map = [];
    foreach ($before as $b) {
        $map[(int) $b['id']] = $b;
    }
    $out = [];
    foreach ($todo as $p) {
        $b = $map[$p['id']] ?? null;
        if (!$b) {
            throw new \RuntimeException("读不到 id {$p['id']} 的旧值");
        }
        $out[] = array_merge($p, [
            'old_code' => $b['code'],
            'old_login_account' => $b['login_account'],
            'old_password' => $b['password'],
            'old_salt' => $b['salt'],
        ]);
    }
    return $out;
}

$cutoffShow = CUTOFF;
echo "=== 批量导入商户简码重排（分界点 {$cutoffShow}） mode={$mode} ===\n\n";

$plan = buildPlan();
// 只处理新旧不一致的行（幂等：跑过的再跑不会重复改）
$todo = array_values(array_filter($plan, fn($p) => $p['new_code'] !== $p['old_code']));

if ($mode === 'dry' || $mode === 'verify') {
    echo "范围内 " . count($plan) . " 家；待改 " . count($todo) . " 家；无需改（新旧一致）" . (count($plan) - count($todo)) . " 家\n\n";
    if (!$todo) {
        echo "✓ 没有需要修改的行（幂等通过）\n";
        exit(0);
    }
    printPlan($todo);
    $errors = checkPlan($todo);
    if ($errors) {
        echo "\n✗ 校验失败，禁止执行：\n";
        foreach ($errors as $e) {
            echo "  - {$e}\n";
        }
        exit(1);
    }
    echo "\n✓ 校验通过（无重复、无冲突、长度合法）\n";
    exit(0);
}

if ($mode === 'trial') {
    if (!$todo) {
        echo "✓ 没有需要修改的行\n";
        exit(0);
    }
    $sample = [$todo[0]];
    echo "试跑样本：id={$sample[0]['id']} {$sample[0]['old_code']} → {$sample[0]['new_code']}\n";
    try {
        $n = applyTwoPhase($sample, false);
        echo "✓ 试跑成功（改了 {$n} 行后已主动回滚，库内无变化）\n";
        exit(0);
    } catch (\Throwable $e) {
        echo "✗ 试跑失败（已回滚）：" . $e->getMessage() . "\n";
        exit(1);
    }
}

if ($mode !== 'run') {
    echo "未知 mode：{$mode}（可用 dry / trial / run / verify）\n";
    exit(2);
}

if (!$todo) {
    echo "✓ 没有需要修改的行（幂等通过），退出\n";
    exit(0);
}
$errors = checkPlan($todo);
if ($errors) {
    echo "✗ 校验失败，禁止执行：\n";
    foreach ($errors as $e) {
        echo "  - {$e}\n";
    }
    exit(1);
}
echo "待改 " . count($todo) . " 家，执行前校验通过\n";

// 回滚文件先落盘（边跑边写规则的前提：还没改库就有还原脚本）
$rollbackRows = loadOldValues($todo);
$rollbackPath = BACKUP_DIR . "/sp_seller_renumber_imported_{$stamp}_rollback.sql";
if (!is_dir(BACKUP_DIR) || !is_writable(BACKUP_DIR)) {
    echo "✗ 回滚目录不存在或不可写：{$BACKUP_DIR}\n";
    exit(1);
}
writeRollback($rollbackRows, $rollbackPath);
echo "✓ 回滚 SQL 已写：{$rollbackPath}\n";

try {
    $affected = applyTwoPhase($todo, true);
    echo "✓ 提交成功，影响 {$affected} 行\n";
    echo "回滚：docker exec -i mysql8-new mysql -uroot -D nshop_tp8_v2 < {$rollbackPath}\n";
    exit(0);
} catch (\Throwable $e) {
    echo "✗ 执行失败，已整体回滚：" . $e->getMessage() . "\n";
    echo "   回滚 SQL 仍在 {$rollbackPath}\n";
    exit(1);
}
