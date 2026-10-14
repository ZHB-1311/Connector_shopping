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
          供应商ID 填商户简码（sp_seller.code）；商品分类填「一级分类id|二级分类id」，
          如 <b>18|55</b>（FPC插座 → 0.3PH FPC插座）。<br />
          按 SKU 去重：库内已存在或文件内重复的行会被跳过。<br />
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

    <div v-if="summary" class="summary">
      <el-tag type="success" effect="dark">新增 {{ summary.inserted }}</el-tag>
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

const log = ref([])
const summary = ref(null)
const logBox = ref()

function open() {
  visible.value = true
}
function reset() {
  excelFile.value = null
  excelName.value = ''
  fileSize.value = 0
  isManual.value = true
  customSource.value = ''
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
  try {
    const fd = new FormData()
    fd.append('file', excelFile.value)
    fd.append('product_source', source)
    const res = await request.post('/admin/goods/importProducts', fd)
    log.value = Array.isArray(res?.log) ? res.log : []
    summary.value = res?.summary || null
    const s = summary.value || {}
    ElMessage.success(`导入完成：新增 ${s.inserted || 0}，跳过 ${s.skipped || 0}，失败 ${s.failed || 0}`)
    emit('success')
    await nextTick()
    if (logBox.value) logBox.value.scrollTop = 0
  } catch (e) {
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
.pick-row { display: flex; align-items: center; gap: 12px; margin: 14px 0 10px; }
.pick-file { font-size: 13px; color: #606266; }
.pick-file b { color: #1f6feb; }
.pick-file--empty { color: #a8abb2; }
.pick-file .size { color: #909399; margin-left: 6px; font-size: 12px; }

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
