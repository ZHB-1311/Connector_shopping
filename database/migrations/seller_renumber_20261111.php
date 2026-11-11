<?php
/**
 * 商户简码重排（2026-11-11）
 *
 * 目的：2026-11-06 起新增的 264 家商户，简码末尾数字是从外部数据源带进来的（1,2,3…180,181,200…），
 *      跳号严重。本脚本把它们重排为「公司名缩写前缀 + 同前缀内连续序号」：
 *          YAMAICHI194 / YZX116 / YWF70  →  Y72 / Y73 / Y74（Y 前缀存量最大号 71，从 72 起接）
 *          AA174 / AA235 / AA317         →  AA1 / AA2 / AA3
 * 范围：只处理 create_time >= CUTOFF 的商户，存量 854 家一律不动。
 * 同步：code 与 login_account 一起改（账号=简码的约定），密码重置为「新简码 + 123」。
 *
 * 用法（服务器上，以 www 用户跑，避免 runtime 留 root 属主文件）：
 *   php database/migrations/seller_renumber_20261111.php dry     # 只打印计划
 *   php database/migrations/seller_renumber_20261111.php run     # 备份 → 事务执行 → 写回滚
 *   php database/migrations/seller_renumber_20261111.php verify  # 跑完校验（应报 0 待改）
 *
 * 幂等：重排后每个前缀都是「存量最大号 + 1..N」连续占位，再跑 dry 命中数应为 0
 *      （判据：new_code === old_code 的行被跳过）。
 */

namespace think;

require __DIR__ . '/../../vendor/autoload.php';

// 引导 TP8 应用，才能用 Db / makePassword
$app = new App();
$app->initialize();

use think\facade\Db;

// 分界点：这天（含）之后创建的商户才重排
const CUTOFF = '2026-11-06 00:00:00';
// 回滚 SQL 落在服务器备份目录下的 rollback 子目录（该目录属主是 www，脚本以 www 跑才能写）
// 父目录 /www/wwwroot/backups/... 是 root:root 755，www 写不进去
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database/rollback';

$mode = $argv[1] ?? 'dry';
$stamp = date('Ymd_His');

// buildPlan：算出待改商户的旧简码 → 新简码
// 规则：简码 = 公司名缩写 + 全库共享流水号（沿用老商户的编号体系）。
//   流水号从「老商户已用的最大号 + 1」开始，按入驻时间先后逐一分配，一家一个号、连续不重复。
//   实测老商户把 1..82 占满了，所以新商户从 83 起连续编到 83+263=346。
//   不按前缀各自从 1 数——那会让每个新前缀的第一家都变成 xxx1，全库多出上百个 1 号。
function buildPlan(): array
{
    // 老商户已用的最大流水号：新号从这里往后接，保证不撞号
    $oldMaxRow = Db::query(
        "SELECT MAX(CAST(REGEXP_SUBSTR(code, '[0-9]+$') AS UNSIGNED)) AS mx
         FROM sp_seller
         WHERE create_time < ? AND code REGEXP '[0-9]+$'",
        [CUTOFF]
    );
    // 老商户没有任何带号的简码时从 1 起
    $cursor = (int) ($oldMaxRow[0]['mx'] ?? 0);

    // 待改商户：分界点之后创建、且简码以数字结尾的；按入驻时间先后排序
    // 时间相同的按 id 排，保证每次跑出来的顺序一致（幂等）
    $newRows = Db::query(
        "SELECT id, code, name, create_time
         FROM sp_seller
         WHERE create_time >= ? AND code REGEXP '[0-9]+$'
         ORDER BY create_time ASC, id ASC",
        [CUTOFF]
    );

    $plan = [];
    foreach ($newRows as $r) {
        // 前缀 = 公司名缩写（去掉末尾数字），保留原简码的可读性
        $pfx = preg_replace('/[0-9]+$/', '', (string) $r['code']);
        // 前缀为空说明是纯数字简码，无法推断缩写，跳过
        if ($pfx === '') {
            continue;
        }
        // 流水号 +1 后分配给这一家，下一条会用下一个号
        $cursor++;
        // 新简码 = 前缀 + 共享流水号（如 YTCO + 350 = YTCO350）
        $newCode = $pfx . $cursor;
        $plan[] = [
            'id' => (int) $r['id'],
            'name' => $r['name'],
            'old_code' => $r['code'],
            'new_code' => $newCode,
            'create_time' => $r['create_time'],
        ];
    }
    return $plan;
}

// checkPlan：重排前校验计划本身是否安全（重复、与库里已有值冲突），有任何问题返回错误列表
function checkPlan(array $plan): array
{
    $errors = [];

    // 1) 计划内部不得有重复新简码
    $seen = [];
    foreach ($plan as $p) {
        if (isset($seen[$p['new_code']])) {
            $errors[] = "计划内新简码重复：{$p['new_code']}（id {$seen[$p['new_code']]} 与 {$p['id']}）";
        }
        $seen[$p['new_code']] = $p['id'];
    }

    // 2) 新简码不得与库里「不在本次重排范围内」的商户冲突（code 与 login_account 都要查）
    $ids = array_column($plan, 'id');
    if ($ids) {
        $codes = array_column($plan, 'new_code');
        // 用 IN 查询一次拿全，避免逐条查库
        $placeIds = implode(',', array_fill(0, count($ids), '?'));
        $placeCodes = implode(',', array_fill(0, count($codes), '?'));
        $clash = Db::query(
            "SELECT id, code, login_account FROM sp_seller
             WHERE id NOT IN ($placeIds) AND (code IN ($placeCodes) OR login_account IN ($placeCodes))",
            array_merge($ids, $codes, $codes)
        );
        foreach ($clash as $c) {
            $errors[] = "新简码与库内其它商户冲突：id {$c['id']} code={$c['code']} login={$c['login_account']}";
        }
    }

    // 3) 新简码长度不能超字段 varchar(20)
    foreach ($plan as $p) {
        if (mb_strlen($p['new_code']) > 20) {
            $errors[] = "新简码超长（>20）：{$p['new_code']} id {$p['id']}";
        }
    }

    return $errors;
}

// printPlan：按入驻时间顺序打印前 15 条 + 末 3 条，供人工核对连号是否成立
// 现在号是「全库共享流水号」，逐条看比分组看更能确认 83,84,85… 连不连
function printPlan(array $plan): void
{
    echo str_pad('入驻时间', 21) . str_pad('旧简码', 16) . str_pad('新简码', 16) . "商户名\n";
    echo str_repeat('-', 90) . "\n";
    // 头 15 条
    foreach (array_slice($plan, 0, 15) as $p) {
        printf("%-21s%-16s%-16s%s\n", $p['create_time'], $p['old_code'], $p['new_code'], mb_substr((string) $p['name'], 0, 24));
    }
    // 中间省略提示
    if (count($plan) > 18) {
        echo '  … 省略 ' . (count($plan) - 18) . " 条 …\n";
    }
    // 末 3 条
    foreach (array_slice($plan, -3) as $p) {
        printf("%-21s%-16s%-16s%s\n", $p['create_time'], $p['old_code'], $p['new_code'], mb_substr((string) $p['name'], 0, 24));
    }
    echo str_repeat('-', 90) . "\n";
    // 号段连续性：直接取每个新简码末尾的数字，跨度应等于条数（说明一个号一家、无重复无跳号）
    // preg_replace 把所有非数字去掉会连前缀里的数字都吃掉，所以用正则抓末尾数字
    $nums = [];
    foreach ($plan as $p) {
        if (preg_match('/([0-9]+)$/', $p['new_code'], $m)) {
            $nums[] = (int) $m[1];
        }
    }
    if ($nums) {
        $min = min($nums);
        $max = max($nums);
        echo '号段：' . $min . ' … ' . $max
            . '（共 ' . count($nums) . ' 个号，跨度 ' . ($max - $min + 1) . "）\n";
        // 跨度等于条数 => 完全连续；不等则有跳号或重复，打印出来提醒
        if (($max - $min + 1) !== count($nums) || count(array_unique($nums)) !== count($nums)) {
            echo "⚠ 号段不连续或有重复，请检查\n";
        }
    }
    echo '合计 ' . count($plan) . " 条\n";
}

// writeRollback：边改边写回滚 SQL；先写回滚再改库，中途崩了也能还原已改行
// 每条 UPDATE 都带 full column snapshot，含 password/salt 的旧哈希（重置密码后必须靠它还原）
function writeRollback(array $rows, string $path): void
{
    $fp = fopen($path, 'w');
    // fopen 返回 false 时直接抛错，避免后续 fwrite 收到 bool 打出难懂的 TypeError
    if ($fp === false) {
        throw new \RuntimeException("无法写入回滚文件：{$path}");
    }
    fwrite($fp, "-- 商户简码重排回滚（2026-11-11），逐行还原 code / login_account / password / salt\n");
    fwrite($fp, "-- 用法：mysql ... < 本文件   或   docker exec -i mysql8-new mysql -uroot -D nshop_tp8_v2 < 本文件\n");
    fwrite($fp, "-- 生成时间：{$GLOBALS['stamp']}\n\n");
    fwrite($fp, "START TRANSACTION;\n");
    foreach ($rows as $r) {
        // 四个字段都要还原：账号改了、密码也被重置成新简码+123，只还原 code 会让商户登不进去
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

// 常量不能直接写进 {$...} 插值，先赋给变量再拼接，否则显示成空
$cutoffShow = CUTOFF;
echo "=== 商户简码重排（分界点 {$cutoffShow}） mode={$mode} ===\n\n";

$plan = buildPlan();

// dry / verify 走只读路径
if ($mode === 'dry' || $mode === 'verify') {
    // 去掉「新号==旧号」的（幂等：已重排过的不会再命中）
    $todo = array_values(array_filter($plan, fn($p) => $p['new_code'] !== $p['old_code']));
    echo "待改：" . count($todo) . " 条；无需改（新旧一致）：" . (count($plan) - count($todo)) . " 条\n\n";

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

if ($mode !== 'run') {
    echo "未知 mode：{$mode}（可用 dry / run / verify）\n";
    exit(2);
}

// run：正式执行
$todo = array_values(array_filter($plan, fn($p) => $p['new_code'] !== $p['old_code']));
echo "待改：" . count($todo) . " 条\n\n";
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
echo "✓ 执行前校验通过\n";

// 先把旧值（含 password/salt）全部读出来，回滚靠它
$ids = array_column($todo, 'id');
$placeIds = implode(',', array_fill(0, count($ids), '?'));
$before = Db::query("SELECT id, code, login_account, password, salt FROM sp_seller WHERE id IN ($placeIds)", $ids);
$beforeMap = [];
foreach ($before as $b) {
    $beforeMap[(int) $b['id']] = $b;
}

// 组装带旧值的行，供 writeRollback 使用
$rollbackRows = [];
foreach ($todo as $p) {
    $b = $beforeMap[$p['id']] ?? null;
    if (!$b) {
        echo "✗ 读不到 id {$p['id']} 的旧值，中止\n";
        exit(1);
    }
    $rollbackRows[] = array_merge($p, [
        'old_code' => $b['code'],
        'old_login_account' => $b['login_account'],
        'old_password' => $b['password'],
        'old_salt' => $b['salt'],
    ]);
}

// 回滚文件路径；先落盘再改库
$rollbackPath = BACKUP_DIR . "/sp_seller_renumber_{$stamp}_rollback.sql";
// 落盘前先探活：目录不存在或不可写就立刻退出，别等到 fopen 失败（更别在事务里失败）
if (!is_dir(BACKUP_DIR) || !is_writable(BACKUP_DIR)) {
    echo "✗ 回滚目录不存在或不可写：{$BACKUP_DIR}（当前用户 " . (function_exists('posix_getpwuid') ? (posix_getpwuid(posix_geteuid())['name'] ?? '?') : '?') . "）\n";
    exit(1);
}
writeRollback($rollbackRows, $rollbackPath);
echo "✓ 回滚 SQL 已写：{$rollbackPath}\n";

// 事务包住全部 UPDATE；影响行数不符就回滚
Db::startTrans();
try {
    $affected = 0;
    foreach ($todo as $p) {
        // 账号=简码，密码=简码+123（与 setSellerLogin 同规则，salt 留空走 config salt）
        $pwd = makePassword($p['new_code'] . '123', '');
        // 单条更新：code / login_account / password 一起改，避免中途出现「账号改了密码没改」的窗口
        $n = Db::execute(
            'UPDATE sp_seller SET code = ?, login_account = ?, password = ?, salt = ? WHERE id = ?',
            [$p['new_code'], $p['new_code'], $pwd, '', $p['id']]
        );
        $affected += $n;
    }
    // 影响行数必须与计划数一致（每行都应命中且值有变化，密码必然变所以 update 一定算 1）
    if ($affected !== count($todo)) {
        throw new \RuntimeException("影响行数 {$affected} 与计划 " . count($todo) . " 不符，回滚");
    }
    Db::commit();
    echo "✓ 提交成功，影响 {$affected} 行\n";
} catch (\Throwable $e) {
    Db::rollback();
    echo "✗ 失败已回滚：" . $e->getMessage() . "\n";
    echo "   回滚 SQL 仍保留在 {$rollbackPath}\n";
    exit(1);
}

// 提交后再跑一次计划，应为 0
$after = buildPlan();
$still = array_filter($after, fn($p) => $p['new_code'] !== $p['old_code']);
echo "✓ 复查：仍待改 " . count($still) . " 条（应为 0）\n";
echo "\n回滚路径：{$rollbackPath}\n";
