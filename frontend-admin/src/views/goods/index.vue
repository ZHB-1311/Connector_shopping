<template>
  <div class="goods-page">
    <div class="goods-layout">
      <!-- 左侧：商品分类筛选（对齐旧后台） -->
      <aside class="cate-panel">
        <div class="cate-head">商品分类</div>
        <el-input v-model="cateKeyword" placeholder="输入关键字过滤" clearable size="small" style="margin-bottom:8px" />
        <div class="cate-all" :class="{ active: !filters.cate_id }" @click="pickCate(null)">全部分类</div>
        <el-scrollbar class="cate-tree">
          <el-tree ref="cateTreeRef" :data="cateTree" node-key="id"
            :props="{ label: 'name', children: 'children' }" :filter-node-method="filterCate"
            :expand-on-click-node="false" highlight-current @node-click="pickCate" />
        </el-scrollbar>
      </aside>

      <!-- 右侧：列表主体 -->
      <section class="goods-main">
        <el-card shadow="never" class="tabs-card">
          <div class="tab-row">
            <button v-for="t in tabs" :key="t.type" type="button" class="tab-btn"
              :class="{ active: activeTab === t.type }" @click="onTabChange(t.type)">
              {{ t.label }}<template v-if="countOf(t) > 0">({{ countOf(t) }})</template>
            </button>
            <span class="glm">最新盖楼码：<b>{{ latestGlm || '-' }}</b></span>
          </div>
        </el-card>

        <DataTable ref="tableRef" :data="list" :loading="loading" :total="total" :page="page"
          :page-size="pageSize" height="calc(100vh - 320px)" @change="onPagerChange"
          @selection-change="onSelect">
          <template #toolbar>
            <div class="toolbar">
              <div class="row filters">
                <span class="lb">商品名称</span>
                <el-input v-model="filters.name" placeholder="商品名称" clearable style="width:170px"
                  @keyup.enter="reload" @clear="reload" />
                <span class="lb">SKU</span>
                <el-input v-model="filters.sku" placeholder="SKU" clearable style="width:130px"
                  @keyup.enter="reload" @clear="reload" />
                <span class="lb">盖楼码</span>
                <el-input v-model="filters.glm" placeholder="盖楼码" clearable style="width:130px"
                  @keyup.enter="reload" @clear="reload" />
                <span class="lb">商户名称</span>
                <SellerSelect v-model="filters.seller_id" />
                <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
                <el-button :icon="Refresh" @click="reset">重置</el-button>
              </div>
              <div class="row actions">
                <el-button type="primary" :icon="Plus" @click="openEditor()">添加商品</el-button>
                <el-button :icon="Bottom" :disabled="!selection.length" @click="batchShelf(2)">批量下架</el-button>
                <el-button type="danger" :icon="Delete" :disabled="!selection.length" @click="batch('del')">批量删除</el-button>
                <el-button :icon="Upload" @click="doImport">产品导入</el-button>
                <el-button :icon="Download" :disabled="!selection.length" @click="doExport">产品导出</el-button>
                <el-button :icon="Operation" :disabled="!selection.length" @click="openPrivilege()">批量设置</el-button>
                <el-button :type="filters.sort === 1 ? 'primary' : 'default'" @click="setTimeSort(1)">
                  时间排序↓
                </el-button>
                <el-button :type="filters.sort === 2 ? 'primary' : 'default'" @click="setTimeSort(2)">
                  时间排序↑
                </el-button>
                <span class="spacer" />
                <el-button :icon="Document" @click="logVisible = true">操作日志</el-button>
                <el-button :icon="Search" @click="skuVisible = true">SKU查询</el-button>
                <el-button v-if="isRecycle" type="danger" :icon="Delete" @click="clearAll">清空回收站</el-button>
              </div>
              <div v-if="selection.length" class="row batch">
                <span class="sel">已选 {{ selection.length }} 项</span>
                <template v-if="isRecycle">
                  <el-button size="small" type="primary" @click="batch('recover')">批量恢复</el-button>
                  <el-button size="small" type="danger" @click="batch('delgoods')">批量彻底删除</el-button>
                </template>
                <template v-else-if="isCheck">
                  <el-button size="small" type="success" @click="batchExamine">批量审核通过</el-button>
                </template>
                <template v-else>
                  <el-button size="small" @click="batchShelf(1)">批量上架</el-button>
                  <el-button size="small" @click="batchShelf(2)">批量下架</el-button>
                  <el-button size="small" type="warning" @click="batchExposure">批量曝光审核</el-button>
                  <el-button size="small" @click="openPrivilege()">批量设置</el-button>
                  <el-button size="small" type="danger" @click="batch('del')">批量删除</el-button>
                </template>
              </div>
            </div>
          </template>

          <el-table-column type="selection" width="46" />
          <el-table-column prop="id" label="商品ID" width="86" />
          <el-table-column label="商品图" width="76">
            <template #default="{ row }">
              <el-image v-if="firstImg(row)" :src="firstImg(row)" style="width:48px;height:48px" fit="cover"
                :preview-src-list="imgList(row)" preview-teleported />
            </template>
          </el-table-column>
          <el-table-column label="商品名称" min-width="220">
            <template #default="{ row }">
              <div class="gname">{{ row.name }}</div>
              <div v-if="Number(row.fl) === 0" class="warn-text">[未设置参数]</div>
            </template>
          </el-table-column>
          <el-table-column prop="seller_name" label="所属商户" width="150" show-overflow-tooltip />
          <el-table-column prop="cate" label="商品分类" width="150" show-overflow-tooltip />
          <el-table-column prop="glm" label="料号" width="130" show-overflow-tooltip />
          <el-table-column label="商品售价" width="96">
            <template #default="{ row }">{{ Number(row.price || 0).toFixed(3) }}</template>
          </el-table-column>
          <el-table-column label="历史最高价" width="104">
            <template #default="{ row }">{{ Number(row.highest_price || 0).toFixed(3) }}</template>
          </el-table-column>
          <el-table-column prop="sales" label="销量" width="80" />
          <el-table-column prop="stock" label="库存" width="84">
            <template #default="{ row }">
              <span :class="{ warn: Number(row.stock) < 10 }">{{ row.stock }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="!isRecycle" label="盖楼排序" width="100">
            <template #default="{ row }">
              <el-input-number :model-value="Number(row.sord) || 0" size="small" :controls="false" :min="0"
                style="width:80px" @change="(v) => saveSort(row, 'sord', v)" />
            </template>
          </el-table-column>
          <el-table-column v-if="!isRecycle" label="排序" width="100">
            <template #default="{ row }">
              <el-input-number :model-value="Number(row.sort) || 0" size="small" :controls="false" :min="0"
                style="width:80px" @change="(v) => saveSort(row, 'sort', v)" />
            </template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="statusType(row)" size="small">{{ statusText(row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="230" fixed="right">
            <template #default="{ row }">
              <template v-if="isRecycle">
                <el-button link type="primary" @click="rowAction('recover', row)">恢复</el-button>
                <el-button link type="danger" @click="rowAction('delgoods', row)">彻底删除</el-button>
                <el-button link @click="viewDetail(row)">详情</el-button>
              </template>
              <template v-else-if="isCheck">
                <el-button link type="success" @click="rowExamine(row)">审核通过</el-button>
                <el-button link @click="viewDetail(row)">详情</el-button>
              </template>
              <template v-else>
                <div class="row-ops">
                  <el-button link type="primary" @click="openEditor(row)">编辑</el-button>
                  <el-button link type="danger" @click="rowAction('del', row)">删除</el-button>
                  <el-button link type="primary" @click="openWholesale(row)">设置批发价</el-button>
                  <el-button link type="primary" @click="openPrivilege(row)">权限设置</el-button>
                </div>
              </template>
            </template>
          </el-table-column>
        </DataTable>
      </section>
    </div>

    <DescriptionsDialog v-model="detailVisible" title="商品详情" :data="current" :fields="detailFields" />

    <WholesaleDialog v-model="wholesaleVisible" :goods-id="wholesaleId" :goods-name="wholesaleName"
      @saved="load" />

    <LogDialog v-model="logVisible" />

    <GoodsEditor v-model="editorVisible" :row="editorRow" @saved="load" />

    <el-dialog v-model="privilegeVisible" title="批量设置" width="420px" destroy-on-close>
      <el-form label-width="80px">
        <el-form-item label="字段">
          <el-select v-model="privilege.type" style="width:100%">
            <el-option label="热门" value="is_hot" />
            <el-option label="推荐" value="is_recommend" />
            <el-option label="新品" value="is_new" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="privilege.status" style="width:100%">
            <el-option label="是" :value="1" />
            <el-option label="否" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="privilegeVisible = false">取消</el-button>
        <el-button type="primary" @click="submitPrivilege">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="exportVisible" title="导出进度" width="420px" :close-on-click-modal="false">
      <el-progress :percentage="exportProgress" />
      <p class="export-msg">{{ exportMsg }}</p>
    </el-dialog>

    <el-dialog v-model="skuVisible" title="SKU 查询" width="520px">
      <el-input v-model="skuKeyword" placeholder="输入 SKU / 料号后回车" clearable @keyup.enter="querySku">
        <template #append><el-button :icon="Search" @click="querySku">查询</el-button></template>
      </el-input>
      <el-descriptions v-if="skuResult" :column="2" border style="margin-top:12px">
        <el-descriptions-item label="ID">{{ skuResult.id }}</el-descriptions-item>
        <el-descriptions-item label="SKU">{{ skuResult.sku }}</el-descriptions-item>
        <el-descriptions-item label="商品名" :span="2">{{ skuResult.name }}</el-descriptions-item>
        <el-descriptions-item label="售价">¥{{ skuResult.price }}</el-descriptions-item>
        <el-descriptions-item label="库存">{{ skuResult.stock }}</el-descriptions-item>
      </el-descriptions>
      <el-empty v-else-if="skuSearched" description="未找到商品" :image-size="60" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, Search, Refresh, Download, Upload, Document, Bottom, Delete, Operation
} from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'
import DataTable from '@/components/DataTable.vue'
import DescriptionsDialog from '@/components/DescriptionsDialog.vue'
import SellerSelect from '@/components/SellerSelect.vue'
import WholesaleDialog from './components/WholesaleDialog.vue'
import LogDialog from './components/LogDialog.vue'
import GoodsEditor from './components/GoodsEditor.vue'

// tab_type 对应后端 GoodsService::getList 的分支；数量取自 goodsNum。
// 顺序对齐旧后台：销售中/批发产品/曝光产品/仓库中/曝光审核/预警中/回收站中/待审核/审核未通过。
const tabs = [
  { label: '销售中', type: 2, countKey: 'sellNum', tagType: 'success' },
  { label: '批发产品', type: 10, countKey: 'wNum' },
  { label: '曝光产品', type: 8, countKey: 'bgNum' },
  { label: '仓库中', type: 3, countKey: 'storeNum' },
  { label: '曝光审核', type: 9, countKey: 'bg1Num' },
  { label: '预警中', type: 4, countKey: 'warningNum', tagType: 'warning' },
  { label: '回收站中', type: 5, countKey: 'delNum' },
  { label: '待审核', type: 6, countKey: 'checkNum', tagType: 'warning' },
  { label: '审核未通过', type: 7, countKey: 'denyNum', tagType: 'danger' }
]

const activeTab = ref(2)
const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const goodsNum = ref({})
const latestGlm = ref('')
const cateTree = ref([])
const cateKeyword = ref('')
const cateTreeRef = ref()
const selection = ref([])
const tableRef = ref()

const filters = reactive({ name: '', sku: '', glm: '', seller_id: '', cate_id: '', sort: 0 })
const dateRange = ref([])

const detailVisible = ref(false)
const current = ref(null)

const wholesaleVisible = ref(false)
const wholesaleId = ref(0)
const wholesaleName = ref('')

const logVisible = ref(false)

const editorVisible = ref(false)
const editorRow = ref(null)

const privilegeVisible = ref(false)
const privilege = reactive({ type: 'is_hot', status: 1 })
const privilegeIds = ref('')

const exportVisible = ref(false)
const exportProgress = ref(0)
const exportMsg = ref('')
let exportTimer = null

const isRecycle = computed(() => activeTab.value === 5)
const isCheck = computed(() => activeTab.value === 6)

function countOf(t) {
  return Number(goodsNum.value?.[t.countKey] || 0)
}

function firstImg(row) { const a = imgList(row); return a.length ? a[0] : '' }
function imgList(row) {
  if (!row) return []
  const v = row.slider_image || row.sliderImage || row.img
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v) {
    try { const p = JSON.parse(v); if (Array.isArray(p)) return p } catch (e) {}
    return v.split(',').filter(Boolean)
  }
  return []
}
function statusText(row) {
  if (Number(row.status) === 1) return '待审核'
  if (Number(row.status) === 3) return '未通过'
  return Number(row.is_show) === 1 ? '上架' : '下架'
}
function statusType(row) {
  if (Number(row.status) === 1) return 'warning'
  if (Number(row.status) === 3) return 'danger'
  return Number(row.is_show) === 1 ? 'success' : 'info'
}

const detailFields = [
  { label: 'ID', prop: 'id' },
  { label: 'SKU', prop: 'sku' },
  { label: '商品名', prop: 'name', span: 2 },
  { label: '副标题', prop: 'sub_name', span: 2 },
  { label: '料号', prop: 'glm' },
  { label: '分类', prop: 'cate' },
  { label: '售价', prop: 'price', type: 'money' },
  { label: '历史最高价', prop: 'highest_price', type: 'money' },
  { label: '原价', prop: 'original_price', type: 'money' },
  { label: '成本价', prop: 'cost_price', type: 'money' },
  { label: '邮费', prop: 'postage', type: 'money' },
  { label: '库存', prop: 'stock' },
  { label: '销量', prop: 'sales' },
  { label: '重量', prop: 'weight' },
  { label: '起订量', prop: 'moq' },
  { label: '商户', prop: 'seller_name' },
  { label: '品牌', prop: 'brand' },
  { label: '状态', prop: 'status', type: 'tag', formatter: (d) => statusText(d), tagType: (d) => statusType(d) },
  { label: '创建时间', prop: 'create_time', span: 2 },
  { label: '商品图', prop: 'slider_image', type: 'images', span: 2, formatter: (d) => imgList(d) }
]

async function load() {
  loading.value = true
  try {
    const body = {
      page: page.value, limit: pageSize.value,
      tab_type: activeTab.value, type: 1, isbrand: 0, isxian: 0,
      name: filters.name, sku: filters.sku, glm: filters.glm,
      seller_id: filters.seller_id ?? '', cate_id: filters.cate_id ?? '',
      start_time: dateRange.value?.[0] || '', end_time: dateRange.value?.[1] || '',
      sort: filters.sort
    }
    const res = await request.post('/admin/goods/index', body)
    list.value = pickList(res)
    total.value = pickTotal(res, list.value.length)
    if (res?.goodsNum) goodsNum.value = res.goodsNum
    if (res?.glm !== undefined) latestGlm.value = res.glm
    if (Array.isArray(res?.cate)) cateTree.value = res.cate
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
    selection.value = []
    tableRef.value?.clearSelection()
  }
}

function reload() { page.value = 1; load() }
function reset() {
  Object.assign(filters, { name: '', sku: '', glm: '', seller_id: '', cate_id: '', sort: 0 })
  dateRange.value = []
  cateTreeRef.value?.setCurrentKey(null)
  reload()
}
function onTabChange(type) { activeTab.value = type; page.value = 1; load() }
function onPagerChange(p, s) { page.value = p; pageSize.value = s; load() }
function onSelect(rows) { selection.value = rows }
function setTimeSort(sort) { filters.sort = sort; reload() }

function pickCate(node) {
  filters.cate_id = node?.id ?? ''
  reload()
}
function filterCate(value, data) {
  if (!value) return true
  return String(data.name || '').includes(value)
}
watch(cateKeyword, (v) => cateTreeRef.value?.filter(v))

function viewDetail(row) { current.value = row; detailVisible.value = true }
function openEditor(row) { editorRow.value = row || null; editorVisible.value = true }

function openWholesale(row) {
  wholesaleId.value = row.id
  wholesaleName.value = row.name || ''
  wholesaleVisible.value = true
}
function openPrivilege(row) {
  privilegeIds.value = row ? String(row.id) : selectedIds().join(',')
  privilegeVisible.value = true
}

function selectedIds() { return selection.value.map((r) => r.id) }

function confirmBox(text, danger) {
  return ElMessageBox.confirm(text, danger ? '危险操作' : '提示', { type: 'warning' })
}

async function batch(action) {
  const ids = selectedIds().join(',')
  if (!ids) return
  const map = {
    del: { text: '确定将选中商品移入回收站？', url: '/admin/goods/del' },
    recover: { text: '确定恢复选中商品？', url: '/admin/goods/recover' },
    delgoods: { text: '确定彻底删除选中商品？此操作不可恢复', url: '/admin/goods/delgoods' }
  }
  const cfg = map[action]
  try { await confirmBox(cfg.text, action === 'delgoods') } catch (e) { return }
  try {
    await request.post(cfg.url, { id: ids })
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

async function rowAction(action, row) {
  const map = {
    del: { text: '确定将商品移入回收站？', url: '/admin/goods/del' },
    recover: { text: '确定恢复该商品？', url: '/admin/goods/recover' },
    delgoods: { text: '确定彻底删除该商品？此操作不可恢复', url: '/admin/goods/delgoods' }
  }
  const cfg = map[action]
  try { await confirmBox(cfg.text, action === 'delgoods') } catch (e) { return }
  try {
    await request.post(cfg.url, { id: row.id })
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

async function batchShelf(isShow) {
  const ids = selectedIds().join(',')
  if (!ids) return
  try { await confirmBox(`确定批量${isShow === 1 ? '上架' : '下架'}选中商品？`) } catch (e) { return }
  try {
    await request.post('/admin/goods/shelf', { ids, is_show: isShow })
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

async function batchExamine() {
  const ids = selectedIds().join(',')
  if (!ids) return
  try { await confirmBox('确定审核通过选中商品？') } catch (e) { return }
  try {
    await request.post('/admin/goods/examine', { id: ids, type: 1, remark: '' })
    ElMessage.success('审核通过')
    load()
  } catch (e) {}
}
async function rowExamine(row) {
  try { await confirmBox('确定审核通过该商品？') } catch (e) { return }
  try {
    await request.post('/admin/goods/examine', { id: row.id, type: 1, remark: '' })
    ElMessage.success('审核通过')
    load()
  } catch (e) {}
}

async function batchExposure() {
  const rows = selection.value.slice()
  if (!rows.length) return
  try { await confirmBox(`确定将选中 ${rows.length} 个商品设为曝光？`) } catch (e) { return }
  try {
    for (const r of rows) {
      await request.post('/admin/goods/setExposure', { id: r.id, is_open: 1 })
    }
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

async function saveSort(row, field, value) {
  const url = field === 'sort' ? '/admin/goods/cateSortUpdate' : '/admin/goods/cateSordUpdate'
  try {
    await request.post(url, { id: row.id, [field]: value })
    row[field] = value
    ElMessage.success('排序已更新')
  } catch (e) {}
}

async function submitPrivilege() {
  const ids = privilegeIds.value
  if (!ids) return
  try {
    await request.post('/admin/goods/batchSetPrivilege', { ids, type: privilege.type, status: privilege.status })
    ElMessage.success('设置成功')
    privilegeVisible.value = false
    load()
  } catch (e) {}
}

async function doExport() {
  const ids = selectedIds().join(',')
  if (!ids) return
  try {
    const res = await request.post('/admin/goods/exportExcel', { id: ids })
    const taskId = res?.task_id
    if (!taskId) { ElMessage.success('导出任务已提交'); return }
    exportProgress.value = 0
    exportMsg.value = '导出中...'
    exportVisible.value = true
    pollExport(taskId)
  } catch (e) {}
}

function doImport() {
  ElMessage.info('产品导入功能待后端接口支持')
}

function pollExport(taskId) {
  clearInterval(exportTimer)
  exportTimer = setInterval(async () => {
    try {
      const st = await request.get('/admin/goods/getExportProgress', { params: { task_id: taskId } })
      exportProgress.value = Number(st?.progress || 0)
      exportMsg.value = st?.message || ''
      if (st?.status === 'completed') {
        clearInterval(exportTimer)
        exportProgress.value = 100
        exportMsg.value = '导出完成'
        if (st.url) window.open(st.url, '_blank')
        ElMessage.success('导出成功')
      } else if (st?.status === 'failed') {
        clearInterval(exportTimer)
        exportMsg.value = st?.message || '导出失败'
        ElMessage.error(exportMsg.value)
      }
    } catch (e) {
      clearInterval(exportTimer)
    }
  }, 1500)
}

async function clearAll() {
  try { await confirmBox('确定清空回收站？此操作不可恢复', true) } catch (e) { return }
  try {
    await request.post('/admin/goods/clearall', { id: selectedIds().join(',') || 'all' })
    ElMessage.success('回收站已清空')
    load()
  } catch (e) {}
}

const skuVisible = ref(false)
const skuKeyword = ref('')
const skuResult = ref(null)
const skuSearched = ref(false)
async function querySku() {
  if (!skuKeyword.value) return
  skuSearched.value = false
  try {
    const res = await request.get('/admin/goods/getBySku', { params: { sku: skuKeyword.value } })
    const arr = pickList(res)
    skuResult.value = Array.isArray(arr) ? arr[0] : (res?.id ? res : null)
    skuSearched.value = true
  } catch (e) { skuResult.value = null; skuSearched.value = true }
}

onMounted(async () => {
  await load()
  await nextTick()
})
</script>

<style scoped>
.goods-page { width: 100%; }
.goods-layout { display: flex; gap: 12px; align-items: flex-start; }
.cate-panel {
  width: 240px; flex-shrink: 0; background: #fff; border-radius: 6px;
  padding: 12px; box-shadow: 0 1px 4px rgba(0, 0, 0, .06);
  display: flex; flex-direction: column;
}
.cate-head { font-size: 15px; font-weight: 600; color: #303133; margin-bottom: 10px; }
.cate-all {
  padding: 8px 10px; border-radius: 4px; cursor: pointer; color: #606266;
  font-size: 13px; margin-bottom: 4px;
}
.cate-all:hover { background: #f5f7fa; }
.cate-all.active { background: #ecf5ff; color: var(--el-color-primary); font-weight: 600; }
.cate-tree { height: calc(100vh - 300px); }
.goods-main { flex: 1; min-width: 0; }
.tabs-card { margin-bottom: 12px; }
.tabs-card :deep(.el-card__body) { padding: 10px 16px; }
.tab-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.tab-btn {
  border: 1px solid #dcdfe6; background: #fff; color: #606266;
  border-radius: 4px; padding: 5px 12px; font-size: 13px; cursor: pointer; transition: all .15s;
}
.tab-btn:hover { color: var(--el-color-primary); border-color: var(--el-color-primary); }
.tab-btn.active { background: var(--el-color-primary); border-color: var(--el-color-primary); color: #fff; }
.tab-row .glm { margin-left: auto; font-size: 13px; color: #606266; }
.tab-row .glm b { color: #f56c6c; font-weight: 600; }
.toolbar { width: 100%; }
.row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.row.filters { margin-bottom: 12px; }
.row.actions { padding-top: 12px; border-top: 1px solid #ebeef5; }
.row.batch { margin-top: 10px; padding-top: 10px; border-top: 1px dashed #ebeef5; }
.row .lb { font-size: 13px; color: #606266; }
.row .spacer { flex: 1; }
.sel { font-size: 14px; color: #606266; }
.gname { color: #303133; line-height: 18px; }
.warn-text { font-size: 12px; color: #f56c6c; }
.row-ops { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.row-ops :deep(.el-button + .el-button) { margin-left: 0; }
.row-ops :deep(.el-button) { padding: 0; }
.warn { color: #f56c6c; font-weight: 600; }
.export-msg { margin-top: 10px; color: #606266; }
</style>
