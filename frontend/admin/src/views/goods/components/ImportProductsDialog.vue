<template>
  <el-dialog
    v-model="visible"
    title="产品导入"
    width="720px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="reset"
  >
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="选择一个文件夹，程序会自动读取其中的「商品信息.xlsx」"
    >
      <template #default>
        <div class="tip">
          Excel 固定 11 列：SKU(商品料号) · 商品名称 · 供应商ID · 商品分类 · 盖楼码 · 单价 ·
          交期 · 库存 · 最小起订量 · 最小包装数量 · 包装单位。<br />
          <b>供应商ID 与商品分类是必填项</b>：供应商ID 填商户简码（sp_seller.code）；商品分类填「一级分类id|二级分类id」，
          如 <b>18|55</b>（FPC插座 → 0.3PH FPC插座）。<br />
          这两项<b>留空或查不到，该行会记为「上传失败」</b>并在日志里写明原因（不会兜底成 0 / 默认分类），
          该行上传的资源文件也会被自动清理。<br />
          <b>图片/资料</b>与 Excel 放同一个文件夹，文件名 = <code>&lt;SKU&gt;_&lt;关键字&gt;&lt;序号?&gt;.扩展名</code>：<br />
          <span class="rules">
            轮播图 <code>SKU_img.jpg / SKU_img1.jpg / SKU_img2.jpg</code>（多张，按序号排序）<br />
            3D图集 <code>SKU_3D图集.jpg / SKU_3D图集1.jpg</code>（多张）<br />
            2D图 <code>SKU_2D图.jpg</code>｜3D图 <code>SKU_3D图.stp</code>｜
            PDF <code>SKU_PDF.pdf</code><br />
            SGS图 <code>SKU_SGS图.pdf</code>｜承诺书 <code>SKU_承诺书.pdf</code>
          </span><br />
          按要求选「库内已有同一 SKU 时」的处理方式：<b>更新</b>（数据按 Excel 覆盖、资源文件合并）或
          <b>跳过</b>（不改数据，只在字段为空时补资源）；文件内重复的 SKU 一律跳过。<br />
          不确定格式时，先点「下载模板」按模板填写。
        </div>
      </template>
    </el-alert>

    <div class="pick-row">
      <el-button type="primary" :icon="FolderOpened" :disabled="importing" @click="pickFolder">
        选择文件夹
      </el-button>
      <el-button :icon="Download" :loading="downloading" @click="downloadTemplate">
        下载模板
      </el-button>
      <span v-if="excelName" class="pick-file">
        已选择：<b>{{ excelName }}</b>
        <span class="size">{{ humanSize(fileSize) }}</span>
      </span>
      <span v-else class="pick-file pick-file--empty">尚未选择文件夹</span>
    </div>

    <div v-if="excelName" class="res-row">
      <span class="res-label">资源文件：</span>
      <el-tag v-if="resourceFiles.length" type="success" effect="plain">
        {{ resourceFiles.length }} 个（{{ humanSize(resourceSize) }}）
      </el-tag>
      <el-tag v-else type="warning" effect="plain">未发现图片/资料（只导 Excel 数据）</el-tag>
      <template v-if="uploadStats">
        <el-tag type="success" effect="dark">已上传 {{ uploadStats.stored }}</el-tag>
        <el-tag v-if="uploadStats.failed" type="danger" effect="dark">失败 {{ uploadStats.failed }}</el-tag>
      </template>
      <span class="res-hint">按文件名识别 SKU 与用途，导入前先上传</span>
    </div>

    <el-progress
      v-if="importing"
      class="imp-progress"
      :percentage="progressPercent"
      :status="progressStatus"
    />
    <p v-if="importing && progressMsg" class="progress-msg">{{ progressMsg }}</p>

    <div class="source-row">
      <span class="source-label">是否为人工操作？</span>
      <el-radio-group v-model="isManual" :disabled="importing">
        <el-radio :value="true">是（Product_Source = 1）</el-radio>
        <el-radio :value="false">否</el-radio>
      </el-radio-group>
      <el-input
        v-if="isManual === false"
        v-model="customSource"
        class="source-input"
        placeholder="填写 Product_Source 的值"
        :disabled="importing"
      />
    </div>

    <div class="dup-row">
      <span class="source-label">库内已有同一 SKU 时？</span>
      <el-radio-group v-model="dupAction" :disabled="importing">
        <el-radio value="update">更新（数据按 Excel 覆盖 + 资源文件合并）</el-radio>
        <el-radio value="skip">跳过（不改数据，仅补空资源）</el-radio>
      </el-radio-group>
    </div>

    <div v-if="summary" class="summary">
      <el-tag type="success" effect="dark">新增 {{ summary.inserted }}</el-tag>
      <el-tag v-if="summary.updated" type="warning" effect="dark">更新 {{ summary.updated }}</el-tag>
      <el-tag type="info">跳过 {{ summary.skipped }}</el-tag>
      <el-tag type="danger">失败 {{ summary.failed }}</el-tag>
      <span class="summary-total">共 {{ summary.total }} 行</span>
    </div>

    <div v-if="log.length" class="log-wrap">
      <div class="log-head">
        <span>导入日志</span>
        <el-button link type="primary" @click="copyLog">复制日志</el-button>
      </div>
      <div ref="logBox" class="log-box">
        <div v-for="(l, i) in log" :key="i" class="log-line" :class="'is-' + l.status">
          <span class="log-row">第{{ l.row }}行</span>
          <span class="log-sku">{{ l.sku || '-' }}</span>
          <span class="log-name">{{ l.name }}</span>
          <span class="log-msg">{{ l.msg }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button :disabled="importing" @click="visible = false">关 闭</el-button>
      <el-button type="primary" :loading="importing" :disabled="!excelFile" @click="confirmImport">
        {{ importing ? '导入中…' : '开始导入' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { FolderOpened, Download } from '@element-plus/icons-vue'
import request from '@/utils/request'

const emit = defineEmits(['success', 'closed'])

const visible = defineModel({ type: Boolean, default: false })
const importing = ref(false)
const downloading = ref(false)
const excelFile = ref(null)
const excelName = ref('')
const fileSize = ref(0)

const isManual = ref(true)
const customSource = ref('')
// 库内已有同一 SKU 时：update=更新（数据覆盖 + 资源合并）/ skip=跳过（数据不动，资源只填空）
const dupAction = ref('update')

// 与 Excel 同文件夹的图片/资料：{ file: File, path: '子目录/文件名' }
const resourceFiles = ref([])
const resourceSize = ref(0)
const progressPercent = ref(0)
const progressMsg = ref('')
const progressStatus = ref('')
// 资源上传结果统计（{ stored, failed }），导入完成后展示
const uploadStats = ref(null)
// 本次上传成功的资源清单（后端据此清理「没入库商品」的那些文件；不进响应式）
let uploadedItems = []

const log = ref([])
const summary = ref(null)
const logBox = ref()

// 一次请求最多带多少个资源文件 / 总体积（服务端 post_max_size=50M，留足余量）
const UPLOAD_BATCH = 10
const UPLOAD_BATCH_BYTES = 30 * 1024 * 1024
// 资源文件（按名识别）允许的扩展名
const RESOURCE_EXT = /\.(jpe?g|png|gif|webp|bmp|pdf|dwg|dxf|igs|iges|stp|step)$/i

function open() {
  visible.value = true
}
function reset() {
  excelFile.value = null
  excelName.value = ''
  fileSize.value = 0
  resourceFiles.value = []
  resourceSize.value = 0
  uploadStats.value = null
  uploadedItems = []
  progressPercent.value = 0
  progressMsg.value = ''
  progressStatus.value = ''
  isManual.value = true
  customSource.value = ''
  dupAction.value = 'update'
  log.value = []
  summary.value = null
  importing.value = false
}

function humanSize(n) {
  if (!n) return ''
  if (n < 1024) return n + ' B'
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB'
  return (n / 1024 / 1024).toFixed(2) + ' MB'
}

/**
 * 递归收集文件夹里的资源文件（跳过 Excel 自身）。
 * 同时兼容两种摆放：与 Excel 平铺在一起，或放在「导出」生成的 <SKU>/ 子目录里。
 */
async function collectResources(dirHandle, prefix = '', depth = 0) {
  const out = []
  if (depth > 3) return out
  for await (const entry of dirHandle.values()) {
    if (entry.name.startsWith('.')) continue
    if (entry.kind === 'directory') {
      out.push(...(await collectResources(entry, prefix + entry.name + '/', depth + 1)))
      continue
    }
    if (!RESOURCE_EXT.test(entry.name)) continue // 含 xlsx/xls，天然排除
    const file = await entry.getFile()
    out.push({ file, path: prefix + entry.name })
  }
  return out
}

// 下载导入模板：后端生成一张「商品信息」表头 + 「填写说明」表，前端存成本地文件
async function downloadTemplate() {
  downloading.value = true
  try {
    const resp = await request.get('/admin/goods/importTemplate', { responseType: 'blob' })
    if (resp && resp.type && resp.type.indexOf('application/json') !== -1) {
      const text = await resp.text()
      throw new Error('下载模板失败：' + text)
    }
    const url = URL.createObjectURL(resp)
    const a = document.createElement('a')
    a.href = url
    a.download = '商品信息模板.xlsx'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (e) {
    ElMessage.error(e?.message || '下载模板失败')
  } finally {
    downloading.value = false
  }
}

async function pickFolder() {
  if (!window.showDirectoryPicker) {
    ElMessage.error('当前浏览器不支持文件夹选择，请使用 Chrome / Edge')
    return
  }
  let dir
  try {
    dir = await window.showDirectoryPicker({ mode: 'read' })
  } catch (e) {
    return // 用户取消
  }
  let hit = null
  let fallback = null
  for await (const entry of dir.values()) {
    if (entry.kind !== 'file') continue
    if (!/\.xlsx?$/i.test(entry.name)) continue
    if (/商品信息/.test(entry.name)) { hit = entry; break }
    if (!fallback) fallback = entry
  }
  const pick = hit || fallback
  if (!pick) {
    ElMessage.error('所选文件夹里没有 Excel 文件（.xlsx/.xls）')
    return
  }
  const file = await pick.getFile()
  excelFile.value = file
  excelName.value = pick.name
  fileSize.value = file.size
  log.value = []
  summary.value = null

  // 顺带把同文件夹里的图片/资料收集起来（导入时先上传，再由后端按 SKU 回填字段）
  try {
    const list = await collectResources(dir)
    resourceFiles.value = list
    resourceSize.value = list.reduce((s, it) => s + (it.file.size || 0), 0)
  } catch (e) {
    resourceFiles.value = []
    resourceSize.value = 0
  }
}

/**
 * 先上传资源文件（分批），返回失败清单；后端的 INSERT 靠目录里的文件回填字段，
 * 所以资源必须在 Excel 导入之前落盘。
 */
async function uploadResources() {
  const list = resourceFiles.value
  if (!list.length) return []
  const failures = []
  let done = 0
  let stored = 0
  progressStatus.value = ''
  while (done < list.length) {
    // 按「最多 10 个 / 最多 30MB」攒一批，避免撞上服务端 post_max_size
    const batch = []
    let bytes = 0
    for (let i = done; i < list.length; i++) {
      const size = list[i].file.size || 0
      if (batch.length && (batch.length >= UPLOAD_BATCH || bytes + size > UPLOAD_BATCH_BYTES)) break
      batch.push(list[i])
      bytes += size
    }
    const fd = new FormData()
    for (const it of batch) fd.append('files[]', it.file, it.file.name)
    try {
      // request 拦截器只回传 data：{ stored:[…], failed:[{name,msg}], stored_count, failed_count }
      const res = await request.post('/admin/goods/uploadImportResource', fd)
      const bad = Array.isArray(res?.failed) ? res.failed : []
      for (const f of bad) failures.push(`${f.name}：${f.msg}`)
      if (Array.isArray(res?.stored)) uploadedItems.push(...res.stored)
      stored += Number(res?.stored_count ?? (Array.isArray(res?.stored) ? res.stored.length : 0)) || 0
    } catch (e) {
      for (const it of batch) failures.push(`${it.path}：上传失败（${e?.message || '请求异常'}）`)
    }
    done += batch.length
    progressPercent.value = Math.round((done / list.length) * 50) // 上传占前 50%
    progressMsg.value = `正在上传资源 ${done}/${list.length} …`
  }
  uploadStats.value = { stored, failed: failures.length }
  return failures
}

async function confirmImport() {
  if (!excelFile.value) {
    ElMessage.warning('请先选择文件夹')
    return
  }
  let source = 1
  if (isManual.value === false) {
    source = Number(customSource.value)
    if (!customSource.value || !Number.isInteger(source)) {
      ElMessage.warning('请填写有效的 Product_Source 值')
      return
    }
  }

  importing.value = true
  log.value = []
  summary.value = null
  progressPercent.value = 0
  progressMsg.value = ''
  progressStatus.value = ''
  try {
    // 1) 资源文件先落盘（后端导入时按目录里的文件回填图片/资料字段）
    const uploadFailures = await uploadResources()
    progressPercent.value = 50

    // 2) Excel
    progressMsg.value = '正在导入商品数据…'
    const fd = new FormData()
    fd.append('file', excelFile.value)
    fd.append('product_source', source)
    // 上传清单：后端会把「没有入库商品」的资源文件清掉（失败行的资源不该留在服务器上）
    fd.append('uploaded', JSON.stringify(uploadedItems))
    fd.append('dup_action', dupAction.value)
    const res = await request.post('/admin/goods/importProducts', fd)
    log.value = Array.isArray(res?.log) ? res.log : []
    summary.value = res?.summary || null
    if (uploadFailures.length) {
      for (const f of uploadFailures.slice(0, 20)) {
        log.value.unshift({ row: '-', sku: '', name: '资源上传', status: 'failed', msg: f })
      }
      if (uploadFailures.length > 20) {
        log.value.unshift({
          row: '-', sku: '', name: '资源上传',
          status: 'failed',
          msg: `另有 ${uploadFailures.length - 20} 个资源文件上传失败，此处不再逐条列出`
        })
      }
    }
    progressPercent.value = 100
    progressStatus.value = uploadFailures.length ? 'warning' : 'success'
    progressMsg.value = uploadFailures.length
      ? `导入完成，但有 ${uploadFailures.length} 个资源文件上传失败`
      : '导入完成'

    const s = summary.value || {}
    // 资源上传结果单独报出来：不再出现「导入成功但图片没上去」这种看不清的情况
    const us = uploadStats.value
    let resTip = ''
    if (us) {
      resTip = `，资源成功 ${us.stored} / 失败 ${us.failed}`
      if (us.failed) ElMessage.warning(`有 ${us.failed} 个资源文件上传失败，详见下方日志`)
    }
    ElMessage.success(
      `导入完成：新增 ${s.inserted || 0}，更新 ${s.updated || 0}，跳过 ${s.skipped || 0}，失败 ${s.failed || 0}${resTip}`
    )
    emit('success')
    await nextTick()
    if (logBox.value) logBox.value.scrollTop = 0
  } catch (e) {
    progressStatus.value = 'exception'
    progressMsg.value = e?.message || '导入失败'
    // 错误提示由 request 拦截器给出
  } finally {
    importing.value = false
  }
}

async function copyLog() {
  const text = log.value
    .map((l) => `第${l.row}行\t${l.sku}\t${l.name}\t${l.msg}`)
    .join('\n')
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('日志已复制')
  } catch (e) {
    ElMessage.error('复制失败')
  }
}

defineExpose({ open })
</script>

<style scoped>
.tip { line-height: 1.7; font-size: 12px; }
.tip code { background: #f5f7fa; padding: 0 4px; border-radius: 3px; }
.rules { display: inline-block; margin-top: 2px; color: #606266; line-height: 1.9; }
.pick-row { display: flex; align-items: center; gap: 12px; margin: 14px 0 10px; }
.pick-file { font-size: 13px; color: #606266; }
.pick-file b { color: #1f6feb; }
.pick-file--empty { color: #a8abb2; }
.pick-file .size { color: #909399; margin-left: 6px; font-size: 12px; }

.dup-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 10px 0 0; }
.res-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
.res-label { font-size: 13px; color: #606266; }
.res-hint { font-size: 12px; color: #909399; }

.imp-progress { margin: 4px 0 0; }
.progress-msg { margin: 6px 0 0; font-size: 12px; color: #606266; }

.source-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.source-label { font-size: 13px; color: #606266; }
.source-input { width: 220px; }

.summary { display: flex; align-items: center; gap: 8px; margin-top: 14px; }
.summary-total { font-size: 12px; color: #909399; }

.log-wrap { margin-top: 12px; border: 1px solid #ebeef5; border-radius: 6px; overflow: hidden; }
.log-head {
  display: flex; align-items: center; justify-content: space-between;
  padding: 6px 10px; background: #f5f7fa; font-size: 13px; color: #606266;
}
.log-box { max-height: 260px; overflow: auto; font-family: Consolas, Monaco, monospace; font-size: 12px; }
.log-line { display: flex; gap: 8px; padding: 4px 10px; border-top: 1px solid #f2f6fc; }
.log-row { width: 58px; color: #909399; flex-shrink: 0; }
.log-sku { width: 150px; color: #303133; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex-shrink: 0; }
.log-name { flex: 1; color: #606266; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.log-msg { flex-shrink: 0; }
.is-inserted .log-msg { color: #67c23a; }
.is-skipped .log-msg { color: #909399; }
.is-failed .log-msg { color: #f56c6c; }
</style>
