<?php
/**
 * 爬虫数据导入 - 后台 worker（导入作业 + 图片/PDF 资源下载）
 *
 * 职责：消化 crawlerImport() 提交的批次（runtime/crawler_import/<批次>/）
 *   source.xlsx     Excel 原件（一次导入一份）
 *   job.json        导入参数（crawlerImport 写入）
 *   tasks.jsonl     资源任务清单（导入过程写入，只读）
 *   done.jsonl      资源任务结果（worker 追加，幂等依据）
 *   state.json      资源任务重试计数
 *   log.jsonl       导入逐行日志（作业完成后落盘）
 *   progress.json   进度（前端「刷新进度」读的就是它，合并写：stage/summary/资源计数/最近完成）
 *
 * 运行方式：cron 每分钟拉起（flock 防重叠），**拉起后内部连续消化**——一轮做完歇 5 秒再来，
 * 最多连续 12 分钟；这样进度近乎实时，而不是一分钟才动一格。
 *   * * * * * flock -n /tmp/crawler_res_worker.lock su -s /bin/bash www -c \
 *     '/www/server/php/82/bin/php /www/wwwroot/new.dzyjzj.com/database/etl/crawler_resource_worker.php' \
 *     >> /www/wwwroot/new.dzyjzj.com/runtime/crawler_import/worker.log 2>&1
 *
 * 进度字段（progress.json，合并写）：
 *   stage/detail/summary/batch          导入作业（runJob 维护）
 *   total/done_ok/done_fail/pending     资源总量计数（总口径，兼容旧展示）
 *   total_img/ok_img/fail_img           图片分项
 *   total_pdf/ok_pdf/fail_pdf           PDF 分项
 *   recent                              最近完成的任务 [{sku,type,ok}]（前端「下载了哪些」展示）
 */

error_reporting(E_ALL & ~E_DEPRECATED & ~E_WARNING & ~E_NOTICE);

// 大文件导入（1 万行）解析+字典+批量写对内存要求高，CLI 放宽（默认 128M 会中途被杀）
ini_set('memory_limit', '1024M');

require __DIR__ . '/../../vendor/autoload.php';

$app = new \think\App();
$app->initialize();

const MAX_TASKS_PER_ROUND = 150;   // 每轮最多处理多少个资源任务
const MAX_RETRIES = 3;             // 单个任务失败重试上限（满 3 次永久失败）
const LOOP_MAX_SECONDS = 720;      // 单次调用最长连续消化时间（12 分钟，之后退出等下次 cron）
const LOOP_SLEEP = 5;              // 有积压时两轮之间的间歇秒数

/**
 * scanBatchDir：资源任务一轮处理（单批次目录）
 *
 * @return bool 本轮是否处理过任务（true=还有活干/干了活）
 */
function process_batch_resources(\app\admin\service\CrawlerImportService $service, string $dir): bool
{
    $tasksFile = $dir . 'tasks.jsonl';
    if (!is_file($tasksFile)) {
        return false;
    }

    // ---- 读任务清单（id => task，类型从这里回查） ---- //
    $tasks = [];
    foreach (preg_split('/\r?\n/', (string) @file_get_contents($tasksFile)) as $ln) {
        $ln = trim($ln);
        if ($ln === '') {
            continue;
        }
        $t = json_decode($ln, true);
        if (is_array($t) && !empty($t['id'])) {
            $tasks[$t['id']] = $t;
        }
    }

    // ---- 读已完成结果 + 重试计数 ---- //
    $doneIds = [];
    $recent = [];   // done.jsonl 按时间序，尾部即最近完成
    $doneFile = $dir . 'done.jsonl';
    if (is_file($doneFile)) {
        foreach (preg_split('/\r?\n/', (string) @file_get_contents($doneFile)) as $ln) {
            $d = json_decode(trim($ln), true);
            if (is_array($d) && !empty($d['id'])) {
                $doneIds[$d['id']] = true;
                $t = $tasks[$d['id']] ?? null;
                $recent[] = ['sku' => $t['sku'] ?? $d['id'], 'type' => $t['type'] ?? '', 'ok' => !empty($d['ok'])];
            }
        }
    }
    $stateFile = $dir . 'state.json';
    $retries = is_file($stateFile) ? (array) json_decode((string) @file_get_contents($stateFile), true) : [];

    // ---- 待处理 = 全部任务 - 已处理 ---- //
    $pending = [];
    foreach ($tasks as $id => $t) {
        if (!isset($doneIds[$id])) {
            $pending[$id] = $t;
        }
    }
    if (!$pending) {
        // 全部处理完但计数没刷 → 补一次计数（合并写保留 stage/summary）
        write_counters($dir, $tasks, $doneIds, $recent);
        return false;
    }

    // ---- 处理本轮额度内的任务（每 25 个刷一次计数：混合大 PDF 时一轮 150 个可能要几分钟，刷太稀看着像卡死） ---- //
    $doneAppend = '';
    $processed = 0;
    $sinceFlush = 0;
    foreach ($pending as $id => $t) {
        if ($processed >= MAX_TASKS_PER_ROUND) {
            break;
        }
        $processed++;
        $sinceFlush++;

        $tries = (int) ($retries[$id] ?? 0);
        if ($tries >= MAX_RETRIES) {
            $doneAppend .= json_encode(['id' => $id, 'ok' => false, 'final' => true, 'msg' => '重试 ' . $tries . ' 次仍失败'], JSON_UNESCAPED_UNICODE) . "\n";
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
        } else {
            // 失败：计数 +1；没到上限保持 pending（下轮再试），到上限记永久失败
            $retries[$id] = $tries + 1;
            if ($tries + 1 >= MAX_RETRIES) {
                $doneAppend .= json_encode(['id' => $id, 'ok' => false, 'final' => true, 'msg' => '下载失败（已重试 ' . MAX_RETRIES . ' 次）'], JSON_UNESCAPED_UNICODE) . "\n";
            }
        }

        if ($sinceFlush >= 25) {
            // 落盘本段结果并刷新计数（重读 done 拿准确状态），让前端进度条持续滚动
            @file_put_contents($doneFile, $doneAppend, FILE_APPEND | LOCK_EX);
            $doneAppend = '';
            @file_put_contents($stateFile, json_encode($retries, JSON_UNESCAPED_UNICODE), LOCK_EX);
            flush_counters($dir, $tasks, $doneFile);
            $sinceFlush = 0;
        }
    }

    if ($doneAppend !== '') {
        @file_put_contents($doneFile, $doneAppend, FILE_APPEND | LOCK_EX);
    }
    @file_put_contents($stateFile, json_encode($retries, JSON_UNESCAPED_UNICODE), LOCK_EX);
    flush_counters($dir, $tasks, $doneFile);

    return true;
}

/**
 * flush_counters：按 done.jsonl 现状重算分项计数并写 progress（合并写，保留作业 stage/summary）
 */
function flush_counters(string $dir, array $tasks, string $doneFile): void
{
    $doneIds = [];
    $recent = [];
    if (is_file($doneFile)) {
        foreach (preg_split('/\r?\n/', (string) @file_get_contents($doneFile)) as $ln) {
            $d = json_decode(trim($ln), true);
            if (is_array($d) && !empty($d['id'])) {
                $doneIds[$d['id']] = true;
                $t = $tasks[$d['id']] ?? null;
                $recent[] = ['sku' => $t['sku'] ?? $d['id'], 'type' => $t['type'] ?? '', 'ok' => !empty($d['ok'])];
            }
        }
    }
    write_counters($dir, $tasks, $doneIds, $recent);
}

/**
 * write_counters：按类型汇总资源计数并写 progress（合并写，保留作业 stage/summary）
 */
function write_counters(string $dir, array $tasks, array $doneIds, array $recent): void
{
    $totalImg = 0;
    $totalPdf = 0;
    $okImg = 0;
    $okPdf = 0;
    $failImg = 0;
    $failPdf = 0;
    $doneAll = 0;
    foreach ($tasks as $id => $t) {
        $isImg = ($t['type'] ?? '') === 'img';
        $isImg ? $totalImg++ : $totalPdf++;
        if (isset($doneIds[$id])) {
            $doneAll++;
            $isImg ? $okImg++ : $okPdf++;
        }
    }
    // 永久失败单独数：done.jsonl 里带 final 标记的
    if (is_file($dir . 'done.jsonl')) {
        foreach (preg_split('/\r?\n/', (string) @file_get_contents($dir . 'done.jsonl')) as $ln) {
            $d = json_decode(trim($ln), true);
            if (is_array($d) && !empty($d['id']) && !empty($d['final'])) {
                $t = $tasks[$d['id']] ?? ['type' => ''];
                ($t['type'] ?? '') === 'img' ? $failImg++ : $failPdf++;
                $isImg = ($t['type'] ?? '') === 'img';
                if ($isImg) {
                    $okImg--;
                } else {
                    $okPdf--;
                }
            }
        }
    }
    \app\admin\service\CrawlerImportService::writeProgress($dir, [
        'total'     => count($tasks),
        'done_ok'   => $doneAll - $failImg - $failPdf,
        'done_fail' => $failImg + $failPdf,
        'pending'   => max(0, count($tasks) - $doneAll),
        'total_img' => $totalImg,
        'ok_img'    => max(0, $okImg),
        'fail_img'  => $failImg,
        'total_pdf' => $totalPdf,
        'ok_pdf'    => max(0, $okPdf),
        'fail_pdf'  => $failPdf,
        'recent'    => array_slice(array_reverse($recent), 0, 8),   // 最近的排前面
        'updated_at' => date('Y-m-d H:i:s'),
    ]);
}

/* ================================ 主流程：连续消化 ================================ */

$runtime = rtrim((string) app()->getRootPath(), '/\\') . DIRECTORY_SEPARATOR . 'runtime';
$rootDir = $runtime . DIRECTORY_SEPARATOR . 'crawler_import';
if (!is_dir($rootDir)) {
    exit(0);   // 还没有任何导入批次
}

// 下载与回填复用导入服务里的同一套实现（路径/字段口径天然一致）
$service = \app()->make(\app\admin\service\CrawlerImportService::class);

$startedAt = time();
do {
    // 收集「有活」的批次目录：导入作业没跑完的、或资源还有积压的
    $batches = [];
    foreach (glob($rootDir . DIRECTORY_SEPARATOR . '*', GLOB_ONLYDIR) as $dir) {
        $dir .= DIRECTORY_SEPARATOR;
        $progressFile = $dir . 'progress.json';
        $progress = is_file($progressFile) ? json_decode((string) @file_get_contents($progressFile), true) : null;

        $hasJob = is_file($dir . 'job.json')
            && (!is_array($progress) || !in_array(($progress['stage'] ?? ''), ['done', 'failed'], true));
        $hasTasks = is_file($dir . 'tasks.jsonl');
        if ($hasJob) {
            $batches[] = $dir;   // 作业没跑完（资源队列可能随导入产生）
            continue;
        }
        // ⚠ pending 字段缺失也要收（比如手工迁移进来的批次目录），只有明确 pending=0 才跳过
        if ($hasTasks && (!is_array($progress) || !array_key_exists('pending', $progress) || (int) $progress['pending'] > 0)) {
            $batches[] = $dir;
        }
    }
    if (!$batches) {
        break;   // 没活了 → 结束本次调用
    }

    $didWork = false;
    sort($batches);
    foreach ($batches as $dir) {
        // ① 导入作业优先（runJob 内部有防重入与进度写盘）
        if (is_file($dir . 'job.json')) {
            $service->runJob($dir);
            $didWork = true;
        }
        // ② 该批次的资源队列（导入中/导入后都可能已有任务）
        if (process_batch_resources($service, $dir)) {
            $didWork = true;
        }
        if (time() - $startedAt > LOOP_MAX_SECONDS) {
            break;
        }
    }

    if (!$didWork || time() - $startedAt > LOOP_MAX_SECONDS) {
        break;
    }
    sleep(LOOP_SLEEP);
} while (true);

exit(0);
