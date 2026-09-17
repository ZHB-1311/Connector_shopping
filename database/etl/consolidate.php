<?php
/**
 * 商品域合并 ETL：把 6 张附属表的数据灌进 sp_goods 的新列。
 *
 * 前置：004_consolidate.sql（已加列）
 * 后续：验证通过后执行 006_drop.sql 删除旧表
 *
 * 用法（服务器上）：php -d memory_limit=512M database/etl/consolidate.php
 */

$host = getenv('DB_HOST') ?: '127.0.0.1';
$port = getenv('DB_PORT') ?: '3307';
$db   = getenv('DB_NAME') ?: 'nshop_tp8_v2';
$user = getenv('DB_USER') ?: 'root';
$pass = getenv('DB_PASS') ?: 'huayu2024';

$pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4", $user, $pass, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
]);

function say($m) { echo $m . "\n"; }
function hasTable(PDO $pdo, string $t): bool {
    $s = $pdo->prepare("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name=?");
    $s->execute([$t]);
    return (bool) $s->fetchColumn();
}

$t0 = microtime(true);
$pdo->exec('SET SESSION sql_mode = NO_ENGINE_SUBSTITUTION');

/* ---------- 1. content ← sp_goods_content（1:1） ---------- */
if (hasTable($pdo, 'sp_goods_content')) {
    $n = $pdo->exec("UPDATE sp_goods g
        JOIN sp_goods_content c ON c.goods_id = g.id
        SET g.content = c.content
        WHERE c.content IS NOT NULL AND c.content <> ''");
    say("content: 写入 $n 行");
}

/* ---------- 2. ensure_ids ← sp_goods_ensure_relation ---------- */
if (hasTable($pdo, 'sp_goods_ensure_relation')) {
    $n = $pdo->exec("UPDATE sp_goods g
        LEFT JOIN (
            SELECT goods_id, JSON_ARRAYAGG(ensure_id) AS j
            FROM sp_goods_ensure_relation GROUP BY goods_id
        ) r ON r.goods_id = g.id
        SET g.ensure_ids = r.j
        WHERE r.j IS NOT NULL");
    say("ensure_ids: 写入 $n 行");
}

/* ---------- 3. aliases ← sp_goods_alias（去重、保序） ---------- */
if (hasTable($pdo, 'sp_goods_alias')) {
    $n = $pdo->exec("UPDATE sp_goods g
        LEFT JOIN (
            SELECT goods_id, JSON_ARRAYAGG(alias) AS j FROM (
                SELECT goods_id, alias, MIN(sort) AS s
                FROM sp_goods_alias GROUP BY goods_id, alias
            ) d GROUP BY goods_id
        ) a ON a.goods_id = g.id
        SET g.aliases = a.j
        WHERE a.j IS NOT NULL");
    say("aliases: 写入 $n 行");
}

/* ---------- 4. attrs ← sp_goods_attr（按 id 保序） ---------- */
if (hasTable($pdo, 'sp_goods_attr')) {
    $rows = $pdo->query("SELECT goods_id, name, value FROM sp_goods_attr ORDER BY goods_id, id")->fetchAll();
    $buf = [];
    foreach ($rows as $r) {
        $buf[(int) $r['goods_id']][] = ['name' => (string) $r['name'], 'value' => (string) $r['value']];
    }
    $st = $pdo->prepare("UPDATE sp_goods SET attrs = ? WHERE id = ?");
    $pdo->beginTransaction();
    foreach ($buf as $gid => $list) {
        $st->execute([json_encode($list, JSON_UNESCAPED_UNICODE), $gid]);
    }
    $pdo->commit();
    say('attrs: 写入 ' . count($buf) . ' 个商品 / ' . count($rows) . ' 条属性');
}

/* ---------- 5. media ← sp_goods_media（主图优先，再按 sort/id） ---------- */
if (hasTable($pdo, 'sp_goods_media')) {
    $rows = $pdo->query("SELECT goods_id, file_type, file_name, file_path, is_main, sort
                         FROM sp_goods_media
                         ORDER BY goods_id, is_main DESC, sort, id")->fetchAll();
    $buf = [];
    foreach ($rows as $r) {
        $buf[(int) $r['goods_id']][] = [
            'type' => (string) $r['file_type'],
            'name' => (string) $r['file_name'],
            'path' => (string) $r['file_path'],
            'main' => (int) $r['is_main'],
            'sort' => (int) $r['sort'],
        ];
    }
    $st = $pdo->prepare("UPDATE sp_goods SET media = ? WHERE id = ?");
    $pdo->beginTransaction();
    foreach ($buf as $gid => $list) {
        $st->execute([json_encode($list, JSON_UNESCAPED_UNICODE), $gid]);
    }
    $pdo->commit();
    say('media: 写入 ' . count($buf) . ' 个商品 / ' . count($rows) . ' 个文件');
}

/* ---------- 6. skus ← sp_goods_rule_extend + sp_goods_sku ---------- */
$skuRows = [];
foreach (['sp_goods_rule_extend', 'sp_goods_sku'] as $t) {
    if (!hasTable($pdo, $t)) continue;
    $cols = $pdo->query("SHOW COLUMNS FROM `$t`")->fetchAll();
    $names = array_column($cols, 'Field');
    if (!in_array('goods_id', $names, true)) continue;
    $has = fn($c) => in_array($c, $names, true);
    $sel = ['goods_id'];
    foreach (['sku', 'price', 'cost_price', 'original_price', 'stock', 'sales', 'weight', 'volume', 'bar_code', 'spu', 'image'] as $c) {
        $sel[] = $has($c) ? "`$c`" : "NULL AS `$c`";
    }
    $rs = $pdo->query('SELECT ' . implode(',', $sel) . " FROM `$t`")->fetchAll();
    foreach ($rs as $r) {
        $gid = (int) $r['goods_id'];
        if ($gid <= 0) continue;
        $skuRows[$gid][] = [
            'sku'            => (string) ($r['sku'] ?? ''),
            'price'          => $r['price'],
            'cost_price'     => $r['cost_price'],
            'original_price' => $r['original_price'],
            'stock'          => (int) $r['stock'],
            'sales'          => (int) $r['sales'],
            'weight'         => $r['weight'],
            'volume'         => $r['volume'],
            'bar_code'       => (string) ($r['bar_code'] ?? ''),
            'spu'            => (string) ($r['spu'] ?? ''),
            'image'          => (string) ($r['image'] ?? ''),
        ];
    }
}
if ($skuRows) {
    $st = $pdo->prepare("UPDATE sp_goods SET skus = ? WHERE id = ?");
    $pdo->beginTransaction();
    foreach ($skuRows as $gid => $list) {
        $st->execute([json_encode($list, JSON_UNESCAPED_UNICODE), $gid]);
    }
    $pdo->commit();
}
say('skus: 写入 ' . count($skuRows) . ' 个商品');

/* ---------- 校验 ---------- */
say("\n--- 校验 ---");
$chk = [
    'content'    => "SELECT COUNT(*) FROM sp_goods WHERE content IS NOT NULL AND content <> ''",
    'media'      => "SELECT COUNT(*) FROM sp_goods WHERE media IS NOT NULL",
    'aliases'    => "SELECT COUNT(*) FROM sp_goods WHERE aliases IS NOT NULL",
    'attrs'      => "SELECT COUNT(*) FROM sp_goods WHERE attrs IS NOT NULL",
    'ensure_ids' => "SELECT COUNT(*) FROM sp_goods WHERE ensure_ids IS NOT NULL",
    'skus'       => "SELECT COUNT(*) FROM sp_goods WHERE skus IS NOT NULL",
];
foreach ($chk as $k => $sql) {
    say(str_pad($k, 12) . ' 有值商品数 = ' . $pdo->query($sql)->fetchColumn());
}

say("\n完成，耗时 " . round(microtime(true) - $t0, 2) . 's');
