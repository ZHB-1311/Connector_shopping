<?php
/**
 * seller_login_20261106：给 sp_seller 增加登录字段并重新生成登录身份
 *
 * 背景：商户登录原先走 sp_seller_user（account/password/salt），现统一改为直接用 sp_seller：
 *       login_account = code（简码，全库唯一），password = makePassword(code . '123')，salt 留空。
 *       sp_seller_user 不再读写，原样存档。
 *
 * 用法（服务器 /www/wwwroot/new.dzyjzj.com 目录下，以 root 运行）：
 *   php database/migrations/seller_login_20261106.php dry      只打印将变化的行，不改库
 *   php database/migrations/seller_login_20261106.php run      加列（幂等）+ 写回滚 SQL + 写库
 *   php database/migrations/seller_login_20261106.php verify   校验：无空账号 / 无重复 / 样例密码正确
 *
 * 安全约定：
 *   - 只 ADD COLUMN（IF NOT EXISTS），不改/不删任何已有列
 *   - 先写行级回滚 SQL 再改库，回滚文件路径打印在输出里
 *   - 幂等：已是目标值的行不重复写；重跑 dry 应为 0 行
 */

// 引导 ThinkPHP 应用（拿数据库连接与 makePassword 配置）
require_once __DIR__ . '/../../vendor/autoload.php';
$app = new \think\App();
$app->initialize();

use think\facade\Db;

// ── 配置 ────────────────────────────────────────────────
// 默认密码后缀：简码 + '123'，区分大小写
const PWD_SUFFIX = '123';
// 回滚 SQL 存放目录（root 可写；www 用户无权限，所以脚本必须以 root 跑）
const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database/';

// targetRows：算出每个商户「应有」的登录字段值，返回 id => [account, password, salt]
function targetRows(): array
{
    // 取全量商户的 id 与简码，简码就是登录账号
    $rows = Db::name('seller')->field('id,code')->select()->toArray();
    // salt 统一留空：makePassword 内为空时会取 config('shop.salt')，与商户端既有口径一致
    $salt = '';
    $out  = [];
    // 逐行生成：password = sha1(md5(md5(code . '123' . salt)))
    foreach ($rows as $r) {
        // 简码去掉首尾空格，避免出现「输入时看不见空格」的账号
        $code = trim((string) $r['code']);
        // 空简码无法生成账号，记为 null 让调用方报出来（实测 0 条）
        if ($code === '') {
            $out[(int) $r['id']] = null;
            continue;
        }
        // 有序数组：account / password / salt
        $out[(int) $r['id']] = [
            'login_account' => $code,
            'password'      => makePassword($code . PWD_SUFFIX, $salt),
            'salt'          => $salt,
        ];
    }
    return $out;
}

// setLoginFields：用原生 UPDATE 写单行登录字段。
// 不用 Db::name('seller')->update() —— TP 的模型层会按「已缓存的字段表」拼 SQL，
// 新加的列不在缓存里就报 fields not exists:[login_account]。
function setLoginFields(int $id, array $t): void
{
    // 单行原生更新，显式列出三个新列，绕开字段缓存
    Db::execute(
        'UPDATE sp_seller SET login_account = ?, password = ?, salt = ? WHERE id = ?',
        [$t['login_account'], $t['password'], $t['salt'], $id]
    );
}

// ensureColumns：幂等地给 sp_seller 加 3 列 + 唯一索引（只在缺失时执行，不改已有列）
function ensureColumns(): void
{
    // 读出当前列名，判断是否已加过
    $cols = Db::query('SHOW COLUMNS FROM sp_seller');
    $have = array_column($cols, 'Field');
    // 逐列检查并补齐
    if (!in_array('login_account', $have, true)) {
        Db::execute("ALTER TABLE sp_seller ADD COLUMN login_account VARCHAR(155) NOT NULL DEFAULT '' COMMENT '登录账号(=简码)'");
        echo "[alter] + login_account\n";
    }
    if (!in_array('password', $have, true)) {
        Db::execute("ALTER TABLE sp_seller ADD COLUMN password VARCHAR(64) NOT NULL DEFAULT '' COMMENT '登录密码 sha1(md5(md5(pwd+salt)))'");
        echo "[alter] + password\n";
    }
    if (!in_array('salt', $have, true)) {
        Db::execute("ALTER TABLE sp_seller ADD COLUMN salt VARCHAR(32) NOT NULL DEFAULT '' COMMENT '密码密钥(空则取 config shop.salt)'");
        echo "[alter] + salt\n";
    }
}

// ensureUniqueIndex：补唯一索引。必须在数据回填**之后**调用——
// 加列时每行默认 ''，854 行空串互相重复，先建索引会报 1062。
function ensureUniqueIndex(): bool
{
    // 已有同名索引就不重复建
    $idx = Db::query('SHOW INDEX FROM sp_seller WHERE Key_name = ?', ['uk_login_account']);
    if (!empty($idx)) {
        return false;
    }
    // 建索引前再查一次重复（并发写入兜底），有重复就交给调用方报错
    $dup = Db::query("SELECT login_account, COUNT(*) c FROM sp_seller WHERE login_account <> '' GROUP BY login_account HAVING c > 1");
    if (!empty($dup)) {
        throw new \RuntimeException('login_account 存在重复，无法建唯一索引：' . json_encode($dup, JSON_UNESCAPED_UNICODE));
    }
    Db::execute('ALTER TABLE sp_seller ADD UNIQUE KEY uk_login_account (login_account)');
    echo "[alter] + uk_login_account\n";
    return true;
}

// fetchCurrent：取当前库里的登录字段值（加列之后字段必然存在，但值为空串）
function fetchCurrent(): array
{
    $rows = Db::query('SELECT id, code, login_account, password, salt FROM sp_seller');
    $out  = [];
    // 行号不是取出来的字段 id，这里用 id 列做键
    foreach ($rows as $r) {
        $out[(int) $r['id']] = $r;
    }
    return $out;
}

// diffRows：对比目标值与现值，返回需要更新的行（幂等的核心：相同就不写）
function diffRows(array $target, array $current): array
{
    $todo = [];
    foreach ($target as $id => $t) {
        // 空简码的直接跳过（由调用方单独警告）
        if ($t === null) {
            continue;
        }
        // 库里没有这一行时跳过（理论上不会发生）
        if (!isset($current[$id])) {
            continue;
        }
        $c = $current[$id];
        // 三列任一不同就算待更新
        if ((string) $c['login_account'] !== $t['login_account']
            || (string) $c['password'] !== $t['password']
            || (string) $c['salt'] !== $t['salt']) {
            $todo[$id] = $t;
        }
    }
    return $todo;
}

// sqlQuote：把值转成可安全拼进 SQL 单引号的字符串（做 dry-run/回滚文件的展示与写入）
function sqlQuote($v): string
{
    return "'" . str_replace(["\\", "'"], ["\\\\", "\\'"], (string) $v) . "'";
}

// ── 命令行入口 ─────────────────────────────────────────
$mode = $argv[1] ?? 'dry';

// ---------- dry：只统计与打印，不改库 ----------
if ($mode === 'dry') {
    // dry 时表可能还没加列，先判断列是否存在再决定能不能读现值
    $cols = array_column(Db::query('SHOW COLUMNS FROM sp_seller'), 'Field');
    $hasCols = in_array('login_account', $cols, true) && in_array('password', $cols, true) && in_array('salt', $cols, true);
    $target = targetRows();
    $current = $hasCols ? fetchCurrent() : [];
    $todo = $hasCols ? diffRows($target, $current) : $target;
    echo "列已存在: " . ($hasCols ? '是' : '否（尚未 ALTER，按全部行待处理计算）') . "\n";
    echo "商户总数: " . count($target) . "\n";
    echo "空简码(跳过): " . count(array_filter($target, fn($v) => $v === null)) . "\n";
    echo "待更新行数: " . count($todo) . "\n";
    // 打印前 15 行样例：只显示账号与新密码明文规则，哈希截断显示
    $i = 0;
    foreach ($todo as $id => $t) {
        if ($i++ >= 15) {
            break;
        }
        // 展示「简码」和「简码+123」明文，方便人工核对规则
        echo sprintf("  id=%-5d code=%-10s login_account=%-10s 明文密码=%s  hash=%s\n",
            $id, $t['login_account'], $t['login_account'], $t['login_account'] . PWD_SUFFIX, substr($t['password'], 0, 12) . '...');
    }
    exit(0);
}

// ---------- run：加列 → 写回滚 → 写库 ----------
if ($mode === 'run') {
    ensureColumns();
    $target  = targetRows();
    $current = fetchCurrent();
    $todo    = diffRows($target, $current);
    echo "待更新行数: " . count($todo) . "\n";
    if (empty($todo)) {
        echo "无需更新（幂等）\n";
        exit(0);
    }

    // 回滚文件：先写旧值，再改库
    $rbFile = BACKUP_DIR . 'seller_login_rollback_' . date('Ymd_His') . '.sql';
    $rb = fopen($rbFile, 'w');
    if ($rb === false) {
        exit("无法创建回滚文件（需 root 运行）: $rbFile\n");
    }
    fwrite($rb, "-- 回滚：还原 sp_seller 登录字段（旧值）\n-- 生成时间 " . date('Y-m-d H:i:s') . "\n");
    // 逐行先写回滚，再写库；中途崩溃也能还原已改过的行
    $done = 0;
    foreach ($todo as $id => $t) {
        $c = $current[$id];
        fwrite($rb, sprintf("UPDATE sp_seller SET login_account=%s, password=%s, salt=%s WHERE id=%d;\n",
            sqlQuote($c['login_account']), sqlQuote($c['password']), sqlQuote($c['salt']), $id));
        // 小批量逐个更新（854 行，单条足够快且便于定位失败行）
        setLoginFields($id, $t);
        $done++;
    }
    fwrite($rb, "-- 回滚完成后如需彻底撤销列：ALTER TABLE sp_seller DROP INDEX uk_login_account, DROP COLUMN login_account, DROP COLUMN password, DROP COLUMN salt;\n");
    fclose($rb);
    echo "已更新 $done 行\n回滚文件: $rbFile\n";
    exec('gzip -f ' . escapeshellarg($rbFile));
    echo "回滚文件已压缩: $rbFile.gz\n";
    // 数据回填完再补唯一索引
    ensureUniqueIndex();
    exit(0);
}

// ---------- verify：校验结果 ----------
if ($mode === 'verify') {
    $total = Db::query('SELECT COUNT(*) c FROM sp_seller')[0]['c'];
    $empty = Db::query("SELECT COUNT(*) c FROM sp_seller WHERE login_account = ''")[0]['c'];
    $dup   = Db::query('SELECT login_account, COUNT(*) c FROM sp_seller GROUP BY login_account HAVING c > 1');
    $noCode = Db::query('SELECT id FROM sp_seller WHERE login_account <> code');
    echo "商户总数: $total\n登录账号为空: $empty\n登录账号重复组: " . count($dup) . "\n账号≠简码: " . count($noCode) . "\n";
    // 抽查 3 个商户，用明文密码验证哈希
    $samples = Db::query('SELECT id, code, login_account, password, salt FROM sp_seller ORDER BY id ASC LIMIT 3');
    foreach ($samples as $s) {
        $ok = $s['password'] === makePassword($s['login_account'] . PWD_SUFFIX, $s['salt'] ?? '');
        echo "  id={$s['id']} 账号={$s['login_account']} 明文=" . $s['login_account'] . PWD_SUFFIX . " 校验=" . ($ok ? 'OK' : 'FAIL') . "\n";
    }
    exit(0);
}

echo "用法: php seller_login_20261106.php dry|run|verify\n";
