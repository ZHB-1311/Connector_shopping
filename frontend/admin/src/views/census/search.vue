<template>
  <DataTable ref="tableRef" :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    height="calc(100vh - 250px)" empty-text="暂无搜索记录" @selection-change="onSelect" @change="onPagerChange">
    <template #toolbar>
      <div class="sr-head">
        <span class="sr-title">搜索记录</span>
        <span class="sr-count">共 {{ total }} 条</span>
        <div class="sr-actions">
          <el-button type="danger" plain :icon="Delete" :disabled="!selection.length" @click="removeRows()">删除选中</el-button>
          <el-button type="success" plain :icon="Download" :loading="exporting" @click="exportRows">导出 Excel</el-button>
        </div>
      </div>
      <div class="sr-filters">
        <el-date-picker v-model="filters.time" type="daterange" value-format="YYYY-MM-DD" class="sr-date"
          range-separator="至" start-placeholder="开始" end-placeholder="结束" />
        <el-input v-model="filters.user_id" placeholder="商户ID" clearable style="width:120px"
          @keyup.enter="reload" @clear="reload" />
        <el-input v-model="filters.word" placeholder="搜索词（模糊）" clearable style="width:140px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetFilters">重置</el-button>
      </div>
    </template>

    <el-table-column type="selection" width="46" />
    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="word" label="搜索词" min-width="180" show-overflow-tooltip />
    <el-table-column prop="num" label="搜索次数" width="90" align="center" />
    <el-table-column prop="user_id" label="用户ID" min-width="100" />
    <el-table-column prop="create_time" label="创建时间" min-width="160" />
    <el-table-column label="搜索结果" min-width="100" align="center">
      <template #default="{ row }">
        <el-tag :type="Number(row.has_result) === 1 ? 'success' : 'info'" effect="plain" size="small">
          {{ Number(row.has_result) === 1 ? '有' : '无' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="90" fixed="right">
      <template #default="{ row }">
        <el-button link type="danger" size="small" @click="removeRows(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh, Delete, Download } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'

const tableRef = ref()
const loading = ref(false)
const exporting = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const selection = ref([])
const filters = reactive({ time: [], word: '', user_id: '' })

// buildFilterParams：把时间与关键词整理成筛选参数，列表与导出共用
function buildFilterParams() {
  const params = {}
  const word = String(filters.word || '').trim()
  if (word) params.word = word
  const userId = String(filters.user_id || '').trim()
  if (userId) params.user_id = userId
  if (Array.isArray(filters.time) && filters.time.length === 2 && filters.time[0] && filters.time[1]) {
  params.time = filters.time
  }
  return params
}

// buildParams：在筛选参数上补分页，供列表接口使用
function buildParams() {
  return { ...buildFilterParams(), page: page.value, limit: pageSize.value }
}

// loadRecords：拉取搜索记录明细分页；首次进入、查询、重置、翻页、删除后都会触发
async function loadRecords() {
  loading.value = true
  try {
    const res = await request.get('/addons/census/admin.census/index', { params: buildParams() })
    list.value = Array.isArray(res?.list) ? res.list : []
    total.value = Number(res?.total) || 0
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// reload：点「查询」或清空搜索词时触发，回到第 1 页重新加载
function reload() {
  page.value = 1
  loadRecords()
}

// resetFilters：点「重置」时清空时间与关键词，并重新加载
function resetFilters() {
  filters.time = []
  filters.word = ''
  filters.user_id = ''
  reload()
}

// onPagerChange：DataTable 翻页或改每页条数时触发，更新页码后重新加载
function onPagerChange(p, size) {
  page.value = p
  pageSize.value = size
  loadRecords()
}

// onSelect：表格勾选变化时由 DataTable 透传的 el-table 事件触发，记录当前选中的行
function onSelect(rows) {
  selection.value = rows || []
}

// removeRows：点行内「删除」或「删除选中」时触发，二次确认后按 id 删除并刷新列表
async function removeRows(row) {
  const ids = row ? [row.id] : selection.value.map((r) => r.id)
  if (!ids.length) return
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${ids.length} 条搜索记录？删除后不可恢复。`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }
  try {
    await request.post('/addons/census/admin.census/remove', { ids: ids.join(',') })
    ElMessage.success(`已删除 ${ids.length} 条`)
    selection.value = []
    tableRef.value?.clearSelection()
    loadRecords()
  } catch (e) {
    /* 拦截器已提示 */
  }
}

// saveBlob：把后端返回的 xlsx 二进制流保存为本地文件
function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// timeStamp：生成导出文件名用的时间戳
function timeStamp() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
}

// exportRows：点「导出 Excel」时按当前筛选条件导出全部记录，保存为 xlsx
async function exportRows() {
  exporting.value = true
  try {
    const blob = await request.get('/addons/census/admin.census/export', {
      params: buildFilterParams(),
      responseType: 'blob',
      timeout: 120000
    })
    if (!blob || !blob.size) {
      ElMessage.error('导出失败：文件为空')
      return
    }
    if (blob.type && blob.type.indexOf('application/json') !== -1) {
      const text = await blob.text()
      let msg = '导出失败'
      try { msg = JSON.parse(text).msg || msg } catch (e) { /* 非 JSON，保持默认文案 */ }
      ElMessage.error(msg)
      return
    }
    saveBlob(blob, `搜索记录_${timeStamp()}.xlsx`)
    ElMessage.success('导出成功')
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    exporting.value = false
  }
}

onMounted(loadRecords)
</script>

<style scoped>
.sr-head { display: flex; align-items: center; gap: 12px; width: 100%; }
.sr-title { font-size: 16px; font-weight: 600; color: #303133; }
.sr-count { font-size: 12.5px; color: #909399; }
.sr-actions { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.sr-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; width: 100%; }
/* 强制日期范围框宽度：Element Plus 用 CSS 变量控制宽度，内联 style 不生效，需 !important 覆盖 */
.sr-filters :deep(.el-date-editor.sr-date) {
  width: 120px !important;
  flex: 0 0 120px;
  overflow: hidden;
}
.sr-filters :deep(.sr-date .el-range-input) { width: 26px; font-size: 12px; }
.sr-filters :deep(.sr-date .el-range-separator) { padding: 0 2px; font-size: 12px; }
</style>
