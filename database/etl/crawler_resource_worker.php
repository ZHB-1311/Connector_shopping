<?php
/**
 * 爬虫数据导入 - 资源后台下载 worker（图片 / 数据手册 PDF）
 *
 * 职责：消化 crawlerImport() 排队的资源任务
 *   runtime/crawler_import/<批次>/tasks.jsonl   任务清单（一次导入一个批次目录，只读）
 *   runtime/crawler_import/<批次>/done.jsonl    已处理任务结果（幂等依据，worker 追加）
 *   runtime/crawler_import/<批次>/state.json    重试计数（task_id => 次数）
 *   runtime/crawler_import/<批次>/progress.json 进度（前端「刷新进度」读的就是它）
 *
 * 单任务流程：下载到 public/storage/product/<SKU>/（img_1.ext / datasheet.pdf）
 *   → 成功：回填 slider_image/logoimg/epdf/ppdf/media，done.jsonl 记 ok
 *   → 失败：state.json 计数 +1，满 3 次放弃并记入 done.jsonl（final fail）
 *
 * 部署（root crontab，每分钟一次；flock 防重叠；以 www 运行避免 runtime 属主变 root）：
 *   * * * * * flock -n /tmp/crawler_res_worker.lock su -s /bin/bash www -c \
 *     '/www/server/php/82/bin/php /www/wwwroot/new.dzyjzj.com/database/etl/crawler_resource_worker.php' \
 *     >> /www/wwwroot/new.dzyjzj.com/runtime/crawler_import/worker.log 2>&1
 *
 * 手动补跑（大文件 PDF 卡住时）：
 *   [服务器·root] su -s /bin/bash www -c '/www/server/php/82/bin/php /www/wwwroot/new.dzyjzj.com/database/etl/crawler_resource_worker.php'
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);

// 大文件导入（1 万行）解析+字典+批量写对内存要求高，CLI 放宽（默认 128M 会中途被杀）
ini_set('memory_limit', '1024M');

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

// 每轮最多处理多少个资源任务（每分钟跑一次：图片最多 200 张或 PDF 60 个的量级，避免单轮过久）
const MAX_TASKS_PER_RUN = 150;
// 失败重试上限（满 3 次永久失败，不再重试）
const MAX_RETRIES = 3;

$runtime = rtrim((string) app()->getRuntimePath(), '/\\');
$rootDir = $runtime . DIRECTORY_SEPARATOR . 'crawler_import';

if (!is_dir($rootDir)) {
    exit(0);   // 还没有任何导入批次
}

// 下载与回填复用导入服务里的同一套实现（路径/字段口径天然一致）
$service = \app()->make(\app\admin\service\CrawlerImportService::class);

// 只挑「有作业没跑完 或 还有资源积压」的批次目录，按批次时间正序（老批次先消化）
$batches = [];
foreach (glob($rootDir . DIRECTORY_SEPARATOR . '*', GLOB_ONLYDIR) as $dir) {
    $dir .= DIRECTORY_SEPARATOR;
    $hasJob = is_file($dir . 'job.json');
    $hasTasks = is_file($dir . 'tasks.jsonl');
    if (!$hasJob && !$hasTasks) {
        continue;
    }
    $progressFile = $dir . 'progress.json';
    $progress = is_file($progressFile) ? json_decode((string) @file_get_contents($progressFile), true) : null;
    // 导入作业：未完成（queued/running/failed? failed 不重跑）才处理；资源：progress 缺失/还有 pending
    $jobPending = $hasJob && (!is_array($progress) || !in_array(($progress['stage'] ?? ''), ['done', 'failed'], true));
    $resPending = $hasTasks && (!is_array($progress) || (int) ($progress['pending'] ?? 0) > 0 || $jobPending);
    if ($jobPending || $resPending) {
        $batches[] = $dir;
    }
}
if (!$batches) {
    exit(0);
}
sort($batches);

$processed = 0;
foreach ($batches as $dir) {
    // ① 导入作业优先：没跑完的 job 先消化（含进度写盘/日志落盘/防重入，见 runJob）
    if (is_file($dir . 'job.json')) {
        $service->runJob($dir);
    }

    if ($processed >= MAX_TASKS_PER_RUN) {
        break;
    }

    // ---- 读任务清单与已完成集合 ---- //
    $tasks = [];
    $lines = (string) @file_get_contents($dir . DIRECTORY_SEPARATOR . 'tasks.jsonl');
    foreach (preg_split('/\r?\n/', $lines) as $ln) {
        $ln = trim($ln);
        if ($ln === '') {
            continue;
        }
        $t = json_decode($ln, true);
        if (is_array($t) && !empty($t['id'])) {
            $tasks[$t['id']] = $t;
        }
    }

    $doneIds = [];
    $doneOk = 0;
    $doneFail = 0;
    $doneFile = $dir . DIRECTORY_SEPARATOR . 'done.jsonl';
    if (is_file($doneFile)) {
        foreach (preg_split('/\r?\n/', (string) @file_get_contents($doneFile)) as $ln) {
            $d = json_decode(trim($ln), true);
            if (is_array($d) && !empty($d['id'])) {
                $doneIds[$d['id']] = true;
                !empty($d['ok']) ? $doneOk++ : $doneFail++;
            }
        }
    }

    $stateFile = $dir . DIRECTORY_SEPARATOR . 'state.json';
    $retries = is_file($stateFile) ? (array) json_decode((string) @file_get_contents($stateFile), true) : [];

    // 待处理 = 全部任务 - 已处理 - 永久失败
    $pending = [];
    foreach ($tasks as $id => $t) {
        if (!isset($doneIds[$id])) {
            $pending[$id] = $t;
        }
    }
    if (!$pending) {
        // 全部处理完但进度没刷（比如上轮中断）→ 补写进度
        @file_put_contents($dir . DIRECTORY_SEPARATOR . 'progress.json', json_encode([
            'total'      => count($tasks),
            'done_ok'    => $doneOk,
            'done_fail'  => $doneFail,
            'pending'    => 0,
            'updated_at' => date('Y-m-d H:i:s'),
        ], JSON_UNESCAPED_UNICODE), LOCK_EX);
        continue;
    }

    $doneAppend = '';
    foreach ($pending as $id => $t) {
        if ($processed >= MAX_TASKS_PER_RUN) {
            break;
        }
        $processed++;

        // 只重试 3 次：失败计数在 state.json 里
        $tries = (int) ($retries[$id] ?? 0);
        if ($tries >= MAX_RETRIES) {
            $doneAppend .= json_encode(['id' => $id, 'ok' => false, 'final' => true, 'msg' => '重试 ' . $tries . ' 次仍失败'], JSON_UNESCAPED_UNICODE) . "\n";
            $doneFail++;
            continue;
        }

        $goodsId = (int) ($t['goods_id'] ?? 0);
        $sku = (string) ($t['sku'] ?? '');
        $url = (string) ($t['url'] ?? '');
        $ok = false;
        if ($goodsId > 0 && $sku !== '' && $url !== '') {
            try {
                $ok = $t['type'] === 'img'
                    ? $service->downloadGoodsImage($goodsId, $sku, $url)
                    : $service->downloadGoodsPdf($goodsId, $sku, $url);
            } catch (\Throwable $e) {
                $ok = false;
            }
        }

        if ($ok) {
            $doneAppend .= json_encode(['id' => $id, 'ok' => true], JSON_UNESCAPED_UNICODE) . "\n";
            $doneOk++;
        } else {
            // 失败：计数 +1；没到上限就保持 pending（下轮再试），到上限记永久失败
            $retries[$id] = $tries + 1;
            if ($tries + 1 >= MAX_RETRIES) {
                $doneAppend .= json_encode(['id' => $id, 'ok' => false, 'final' => true, 'msg' => '下载失败（已重试 ' . MAX_RETRIES . ' 次）'], JSON_UNESCAPED_UNICODE) . "\n";
                $doneFail++;
            }
        }
    }

    // 结果落盘（追加 done、保存重试计数、刷新进度）
    if ($doneAppend !== '') {
        @file_put_contents($doneFile, $doneAppend, FILE_APPEND | LOCK_EX);
    }
    @file_put_contents($stateFile, json_encode($retries, JSON_UNESCAPED_UNICODE), LOCK_EX);

    $total = count($tasks);
    $finalFail = 0;
    if (is_file($doneFile)) {
        foreach (preg_split('/\r?\n/', (string) @file_get_contents($doneFile)) as $ln) {
            $d = json_decode(trim($ln), true);
            if (is_array($d) && !empty($d['id']) && !empty($d['final'])) {
                $finalFail++;
            }
        }
    }
    @file_put_contents($dir . DIRECTORY_SEPARATOR . 'progress.json', json_encode([
        'total'      => $total,
        'done_ok'    => $doneOk,
        'done_fail'  => $finalFail,
        'pending'    => max(0, $total - $doneOk - $finalFail),
        'updated_at' => date('Y-m-d H:i:s'),
    ], JSON_UNESCAPED_UNICODE), LOCK_EX);
}

// 商品图/价格没动库存数据，但 media/logoimg 动过 → 不需要清分类缓存
exit(0);
