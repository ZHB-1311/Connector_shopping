<?php
/**
 * 一次性：把「包装/方式」补进 sp_goods.attrs（值取商品字段 bzdw / 包装单位）。
 *
 * 背景：规格模板里有「包装/方式」这一项（选项就是 编带/管装/托盘/袋装/盒装/箱装），但**全站 0 个商品勾过它**；
 * 而 sp_goods.bzdw 在 13.2 万在售商品里填了 12.8 万。所以「参数信息」里这一行应由 bzdw 派生：
 *   app/common.php::goodsAttrRows(..., true) 读时补一行「包装/方式」，
 *   app/{admin,merchant}/service/GoodsService.php::dealOther() 保存时随 attrs 一起写回（写穿）。
 * 本脚本只补历史欠账——把已有的 bzdw 落到 attrs 列里。
 *
 * 处理范围：is_del=2 且 bzdw 不是占位值（'' / '--' / '-'）的商品；投影与当前 attrs 相同则跳过。
 * 幂等：跑完 attrs 已含该行（且与 bzdw 一致），再跑选不出需要改的行。
 *
 * 用法（服务器上，项目根目录，建议以 www 身份跑，避免 runtime/ 下出现 root 属主文件）：
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_attrs_pack.php dry'
 *   su -s /bin/bash www -c '/www/server/php/82/bin/php -d memory_limit=512M database/etl/backfill_attrs_pack.php run'
 *
 * 回滚：run 写 backfill_attrs_pack_<ts>.rollback.sql.gz（逐行把 attrs 还原为原值，含 NULL），
 *      在 /www/wwwroot/backups/new.dzyjzj.com/database/；回滚执行：
 *      zcat 该文件 | docker exec -i mysql8-new mysql -uroot -p"$P" nshop_tp8_v2
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING);

use think\facade\Db;

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const BACKUP_DIR = '/www/wwwroot/backups/new.dzyjzj.com/database';
const BATCH      = 500;

$mode = $argv[1] ?? 'dry';
if (!in_array($mode, ['dry', 'run'], true)) {
    fwrite(STDERR, "用法：php backfill_attrs_pack.php dry|run\n");
    exit(1);
}

$changed  = 0;
$scanned  = 0;
$sampled  = 0;
$lastId   = 0;

// 边跑边写回滚：万一中途崩了，已改过的行也都有还原语句（不把 12.8 万行堆在内存里）
$rollbackFn = null;
if ($mode === 'run') {
    if (!is_dir(BACKUP_DIR)) {
        mkdir(BACKUP_DIR, 0755, true);
    }
    $file = BACKUP_DIR . '/backfill_attrs_pack_' . date('Ymd_His') . '.rollback.sql.gz';
    $rollbackFn = gzopen($file, 'wb');
    if (!$rollbackFn) {
        fwrite(STDERR, "打不开回滚文件：{$file}\n");
        exit(1);
    }
    echo "回滚 SQL：{$file}（zcat 后管道给 mysql 执行）\n";
}

while (true) {
    $rows = Db::name('goods')
        ->where('is_del', 2)
        ->where('id', '>', $lastId)
        ->where('bzdw', '<>', '')
        ->where('bzdw', '<>', '--')
        ->where('bzdw', '<>', '-')
        ->field('id, attrs, bzdw')
        ->order('id asc')->limit(BATCH)->select()->toArray();
    if (!$rows) {
        break;
    }

    $ids = array_map('intval', array_column($rows, 'id'));
    $lastId = max($ids);
    $scanned += count($rows);

    // 投影 = 规格派生 + 附加参数 + 「包装/方式」＝bzdw（attrs 传空数组让函数自己去库里取，保留既有额外行）
    $projected = goodsAttrRows($ids, [], true);

    foreach ($rows as $r) {
        $gid = (int) $r['id'];
        $old = $r['attrs'];
        $new = $projected[$gid] ?? [];
        $newJson = $new ? json_encode($new, JSON_UNESCAPED_UNICODE) : null;

        // sp_goods.attrs 是 MySQL 原生 json 列：读出来是 MySQL 自己的序列化格式（如 `{"name": "x"}` 带空格），
        // 不能拿它和 json_encode 的文本直接比，否则每次都判定「要改」。解码后按同一方式重编码再比。
        $oldNorm = $old === null ? null : json_encode(json_decode($old, true) ?: [], JSON_UNESCAPED_UNICODE);
        if (($oldNorm ?? '') === ($newJson ?? '')) {
            continue;
        }

        if ($sampled < 3) {
            $sampled++;
            printf("  [样例] goods %d (bzdw=%s)\n    旧: %s\n    新: %s\n", $gid, $r['bzdw'], $old ?? 'NULL', $newJson ?? 'NULL');
        }

        $changed++;

        if ($rollbackFn) {
            // 先记回滚再改库：两行之间崩了也只会多一条无害的回滚语句
            gzwrite($rollbackFn, sprintf(
                'UPDATE sp_goods SET attrs = %s WHERE id = %d;' . "\n",
                $old === null ? 'NULL' : Db::connect()->getPdo()->quote($old),
                $gid
            ));
        }

        if ($mode === 'run') {
            Db::name('goods')->where('id', $gid)->update(['attrs' => $newJson]);
        }
    }

    if ($scanned % 20000 < BATCH) {
        printf("  已扫描 %d，命中 %d\n", $scanned, $changed);
    }
}

printf("%s：扫描 %d 行，%s %d 行\n", $mode === 'run' ? '已更新' : 'dry-run（未写库）', $scanned,
    $mode === 'run' ? '更新' : '应更新', $changed);

if ($rollbackFn) {
    gzclose($rollbackFn);
    echo "回滚 SQL 写入完毕（含 {$changed} 条还原语句）\n";
}
