<?php
/**
 * 运费模板数据迁移：test 库(nshop@3306) -> new 库(nshop_tp8_v2@3307)
 * 区域价格(原 sp_shipping_templates_region 多行)按模板合并为 regions JSON 列，保留原模板 id
 * （sp_goods.shipping_tpl_id 共 4407 个商品引用，必须保 id 迁移）
 * 用法：php import_shipping_templates.php          # 试运行，只打印统计
 *       php import_shipping_templates.php --run    # 实际写入
 */

$testPdo = new PDO('mysql:host=127.0.0.1;port=3306;dbname=nshop;charset=utf8mb4', 'root', 'huayu2024', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);
$newPdo = new PDO('mysql:host=127.0.0.1;port=3307;dbname=nshop_tp8_v2;charset=utf8mb4', 'root', 'huayu2024', [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);

$run = in_array('--run', $argv, true);

// 1) 读 test 模板 + 区域
$templates = $testPdo->query("SELECT * FROM sp_shipping_templates ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);
$regions = $testPdo->query("SELECT * FROM sp_shipping_templates_region ORDER BY id")->fetchAll(PDO::FETCH_ASSOC);
echo "test templates: " . count($templates) . ", regions: " . count($regions) . PHP_EOL;

// 2) 按 tpl_id 合并区域
$regionsByTpl = [];
foreach ($regions as $r) {
    $regionsByTpl[$r['tpl_id']][] = [
        'province_id' => (int)$r['province_id'],
        'city_id' => (int)$r['city_id'],
        'first' => $r['first'],
        'first_price' => $r['first_price'],
        'continue' => $r['continue'],
        'continue_price' => $r['continue_price'],
        'type' => (int)$r['type'],
        'uniqid' => $r['uniqid'] ?? uniqid(),
    ];
}

// 3) 检查目标表当前状态
$exists = $newPdo->query("SHOW TABLES LIKE 'sp_shipping_templates'")->fetch();
if (!$exists) {
    die("目标表 sp_shipping_templates 不存在，请先执行 migrations/20260927_merchant_pay_chain.sql\n");
}
$current = $newPdo->query("SELECT COUNT(*) FROM sp_shipping_templates")->fetchColumn();
echo "new sp_shipping_templates rows: {$current}" . PHP_EOL;
if ($current > 0 && !$run) {
    echo "(非空，试运行仅展示，不写入)\n";
}

// 4) 写入（保 id）
$stmt = $newPdo->prepare("REPLACE INTO sp_shipping_templates
    (id, seller_id, name, type, sort, is_del, regions, create_time, update_time)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");

$done = 0;
foreach ($templates as $t) {
    $regionsJson = json_encode($regionsByTpl[$t['id']] ?? [], JSON_UNESCAPED_UNICODE);
    $sellerId = $t['seller_id'] ?? 0;
    $isDel = $t['is_del'] ?? 1;
    $sort = $t['sort'] ?? 0;
    $createTime = $t['create_time'] ?: date('Y-m-d H:i:s');
    $updateTime = $t['update_time'] ?: $createTime;

    if ($run) {
        $stmt->execute([
            $t['id'], $sellerId, $t['name'], $t['type'], $sort, $isDel,
            $regionsJson, $createTime, $updateTime
        ]);
    }
    $done++;
}
echo ($run ? "imported" : "would import") . " {$done} templates" . PHP_EOL;

// 5) 校验
if ($run) {
    $n = $newPdo->query("SELECT COUNT(*) FROM sp_shipping_templates")->fetchColumn();
    $withRegions = $newPdo->query("SELECT COUNT(*) FROM sp_shipping_templates WHERE regions IS NOT NULL AND JSON_LENGTH(regions) > 0")->fetchColumn();
    echo "verify: rows={$n}, with_regions={$withRegions}" . PHP_EOL;

    // 抽样打印一个模板
    $sample = $newPdo->query("SELECT id, seller_id, name, type, LEFT(regions, 200) r FROM sp_shipping_templates LIMIT 1")->fetch(PDO::FETCH_ASSOC);
    print_r($sample);
}
