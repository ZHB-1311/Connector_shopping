<template>
  <div class="mk-page">
    <el-card shadow="never">
      <div class="bar">
        <div class="bar__left">
          <el-radio-group v-model="tab" @change="onTab">
            <el-radio-button label="sale">用户出售</el-radio-button>
            <el-radio-button label="purchase">用户求购</el-radio-button>
            <el-radio-button label="clearance">商城清仓</el-radio-button>
          </el-radio-group>
          <el-input v-model="filters.keyword" placeholder="标题 / 型号 / 品牌" clearable style="width: 220px" @keyup.enter="reload" />
          <el-input v-model="filters.cate_id" placeholder="分类ID" clearable style="width: 110px" @keyup.enter="reload" />
          <el-input v-model="filters.uid" placeholder="发布人UID" clearable style="width: 120px" @keyup.enter="reload" />
          <el-select v-model="filters.status" placeholder="状态" clearable style="width: 130px" @change="reload">
            <el-option v-for="s in statusOptions" :key="s.value" :label="s.label" :value="s.value" />
          </el-select>
          <el-checkbox v-model="filters.violation" @change="reload">仅违规</el-checkbox>
          <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 240px" @change="reload" />
          <el-button type="primary" @click="reload">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </div>
      </div>

      <el-alert v-if="tab === 'clearance'" type="info" :closable="false" show-icon title="商城清仓复用现有清仓管理页面">
        <template #default>
          <el-link type="primary" @click="goClearance">前往清仓管理 →</el-link>
        </template>
      </el-alert>

      <el-table v-else v-loading="loading" :data="list" border stripe height="calc(100vh - 250px)">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="biz_type_text" label="类型" width="92">
          <template #default="{ row }"><el-tag size="small" :type="row.biz_type === 'sale' ? 'primary' : 'success'">{{ row.biz_type_text }}</el-tag></template>
        </el-table-column>
        <el-table-column label="信息" min-width="260">
          <template #default="{ row }">
            <div class="ttl" :title="row.title">{{ row.title }}</div>
            <div class="sub">{{ row.sku || '—' }}<template v-if="row.brand"> · {{ row.brand }}</template></div>
          </template>
        </el-table-column>
        <el-table-column prop="cate_name" label="分类" width="130" show-overflow-tooltip />
        <el-table-column label="数量" width="100">
          <template #default="{ row }">{{ row.qty }}{{ row.unit }}</template>
        </el-table-column>
        <el-table-column prop="price_text" label="价格 / 预算" width="160" show-overflow-tooltip />
        <el-table-column label="状态" width="110">
          <template #default="{ row }"><el-tag size="small" :type="statusType(row.status)">{{ row.status_text }}</el-tag></template>
        </el-table-column>
        <el-table-column label="浏览/收藏" width="110">
          <template #default="{ row }">{{ row.views }} / {{ row.collect_count }}</template>
        </el-table-column>
        <el-table-column prop="publisher" label="发布人" width="160" show-overflow-tooltip />
        <el-table-column prop="creat_time" label="发布时间" width="165" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button v-if="row.status !== 5 && row.status !== 3" link type="warning" @click="openOff(row)">下架</el-button>
            <el-button v-if="row.status === 4 || row.status === 5" link type="success" @click="restore(row)">恢复</el-button>
            <el-button v-if="row.biz_type === 'sale' && row.status === 1" link @click="mark(row)">标记售出</el-button>
            <el-button v-if="row.biz_type === 'purchase' && row.status === 1" link @click="mark(row)">标记成交</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination v-if="tab !== 'clearance'" class="pager" v-model:current-page="page" v-model:page-size="pageSize"
        :total="total" :page-sizes="[20, 50, 100]" layout="total, sizes, prev, pager, next" @size-change="load" @current-change="load" />
    </el-card>

    <!-- 详情 -->
    <el-dialog v-model="detailVisible" title="信息详情（含全部联系方式）" width="820px" destroy-on-close>
      <el-descriptions v-if="detail" :column="2" border size="small">
        <el-descriptions-item label="ID">{{ detail.id }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ detail.biz_type === 'sale' ? '用户出售' : '用户求购' }}</el-descriptions-item>
        <el-descriptions-item label="标题" :span="2">{{ detail.title }}</el-descriptions-item>
        <el-descriptions-item label="商品名 / 型号">{{ detail.product_name || '-' }} / {{ detail.sku || detail.model || '-' }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ detail.brand || '-' }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ detail.cate_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ detail.qty || detail.num }}{{ detail.unit || '个' }}</el-descriptions-item>
        <el-descriptions-item label="价格 / 预算" :span="2">{{ detail.price_text || budgetText(detail) }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ detail.status_text }}</el-descriptions-item>
        <el-descriptions-item label="浏览 / 收藏">{{ detail.views || 0 }} / {{ detail.collect_count || 0 }}</el-descriptions-item>
        <el-descriptions-item label="发布人">#{{ detail.uid }}</el-descriptions-item>
        <el-descriptions-item label="下架原因">{{ detail.off_reason || '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2"><span class="pre">{{ detail.miaoshu || detail.note || '-' }}</span></el-descriptions-item>
        <el-descriptions-item label="联系方式" :span="2">
          <div v-if="detail.contacts?.length" class="contacts">
            <el-tag v-for="c in detail.contacts" :key="c.type" :type="Number(c.is_public) === 1 ? 'success' : 'info'" size="small">
              {{ c.type_text || contactLabel(c.type) }}：{{ c.value }} {{ Number(c.is_public) === 1 ? '（公开）' : '（未公开）' }}
            </el-tag>
          </div>
          <span v-else>-</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 编辑 -->
    <el-dialog v-model="editVisible" :title="`编辑${tab === 'purchase' ? '求购' : '出售'}信息`" width="720px" destroy-on-close>
      <el-form v-if="editForm" :model="editForm" label-width="110px">
        <el-form-item label="标题"><el-input v-model="editForm.title" /></el-form-item>
        <el-form-item v-if="tab === 'purchase'" label="商品名称"><el-input v-model="editForm.product_name" /></el-form-item>
        <el-form-item :label="tab === 'purchase' ? '型号' : '料号/型号'">
          <el-input v-model="editForm.sku" />
        </el-form-item>
        <el-form-item label="品牌"><el-input v-model="editForm.brand" /></el-form-item>
        <el-form-item label="分类ID"><el-input v-model="editForm.cate_id" /></el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="editForm.num" :min="1" />
          <el-select v-model="editForm.unit" style="width: 100px; margin-left: 8px">
            <el-option v-for="u in units" :key="u" :label="u" :value="u" />
          </el-select>
        </el-form-item>
        <template v-if="tab === 'sale'">
          <el-form-item label="成色">
            <el-radio-group v-model="editForm.type">
              <el-radio :label="0">全新</el-radio>
              <el-radio :label="1">二手</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="报价方式">
            <el-radio-group v-model="editForm.quote_type">
              <el-radio :label="1">单价</el-radio>
              <el-radio :label="2">整批总价</el-radio>
              <el-radio :label="3">面议</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="editForm.quote_type !== 3" label="价格">
            <el-input-number v-model="editForm.price" :min="0" :precision="2" :step="0.01" />
            <el-select v-if="editForm.quote_type === 1" v-model="editForm.price_unit" style="width: 100px; margin-left: 8px">
              <el-option v-for="u in units" :key="u" :label="u" :value="u" />
            </el-select>
          </el-form-item>
          <el-form-item label="部分交易">
            <el-select v-model="editForm.partial_trade" style="width: 130px">
              <el-option label="仅整批" :value="0" />
              <el-option label="可部分" :value="1" />
            </el-select>
            <el-input-number v-if="editForm.partial_trade === 1" v-model="editForm.min_qty" :min="1" style="margin-left: 8px" />
            <span v-if="editForm.partial_trade === 1" class="unit-tip">最低起订量</span>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="成色要求">
            <el-select v-model="editForm.condition_require" style="width: 150px">
              <el-option label="不限" :value="3" />
              <el-option label="全新" :value="1" />
              <el-option label="二手" :value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="预算下限"><el-input-number v-model="editForm.budget_min" :min="0" :precision="2" /></el-form-item>
          <el-form-item label="预算上限"><el-input-number v-model="editForm.budget_max" :min="0" :precision="2" /></el-form-item>
          <el-form-item label="联系人"><el-input v-model="editForm.name" /></el-form-item>
        </template>
        <el-form-item label="描述">
          <el-input v-model="editForm.description" type="textarea" :rows="4" maxlength="2000" show-word-limit />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 下架 -->
    <el-dialog v-model="offVisible" title="违规下架" width="460px" destroy-on-close>
      <p class="off-tip">下架将通知发布者，原因至少 5 个字。</p>
      <el-input v-model="offReason" type="textarea" :rows="3" maxlength="255" show-word-limit placeholder="填写下架原因" />
      <template #footer>
        <el-button @click="offVisible = false">取消</el-button>
        <el-button type="danger" :loading="saving" @click="doOff">确认下架</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import { toFormBody } from '@/utils/formBody'

const tab = ref('sale')
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const filters = reactive({ keyword: '', cate_id: '', uid: '', status: '', violation: false })
const dateRange = ref([])
const units = ['颗', '个', '片', '盘', '卷', '盒', '包', '管', '托', '批']

const statusOptions = computed(() => tab.value === 'purchase'
  ? [
      { label: '求购中', value: 1 }, { label: '已成交', value: 2 }, { label: '已关闭', value: 4 },
      { label: '违规下架', value: 5 }, { label: '回收站', value: 9 },
    ]
  : [
      { label: '在售', value: 1 }, { label: '已售出', value: 3 }, { label: '已下架', value: 4 },
      { label: '违规下架', value: 5 },
    ])

const detailVisible = ref(false)
const detail = ref(null)
const editVisible = ref(false)
const editForm = ref(null)
const saving = ref(false)
const offVisible = ref(false)
const offReason = ref('')
const offRow = ref(null)

function params() {
  return {
    tab: tab.value,
    page: page.value,
    limit: pageSize.value,
    ...filters,
    violation: filters.violation ? 1 : '',
    date_from: dateRange.value?.[0] || '',
    date_to: dateRange.value?.[1] || '',
  }
}

async function load() {
  if (tab.value === 'clearance') return
  loading.value = true
  try {
    const d = await request.get('/admin/market/content', { params: params() })
    list.value = d.list || []
    total.value = Number(d.total || 0)
  } catch (e) {
    list.value = []
  } finally {
    loading.value = false
  }
}
function reload() {
  page.value = 1
  load()
}
function reset() {
  Object.assign(filters, { keyword: '', cate_id: '', uid: '', status: '', violation: false })
  dateRange.value = []
  reload()
}
function onTab(v) {
  if (v === 'clearance') return
  page.value = 1
  filters.status = ''
  load()
}
function goClearance() {
  window.location.hash = '#/clearance/index'
}

async function fetchDetail(row) {
  const d = await request.get('/admin/market/detail', { params: { biz_type: row.biz_type, id: row.id } })
  return d
}
async function openDetail(row) {
  try {
    detail.value = await fetchDetail(row)
    detailVisible.value = true
  } catch (e) {}
}

async function openEdit(row) {
  try {
    const d = await fetchDetail(row)
    detail.value = d
    editForm.value = {
      id: d.id,
      biz_type: d.biz_type,
      title: d.title || '',
      product_name: d.product_name || '',
      sku: d.sku || d.model || '',
      brand: d.brand || '',
      cate_id: d.cate_id || '',
      num: Number(d.num || d.qty || 1),
      unit: d.unit || '个',
      condition_require: Number(d.condition_require || 3),
      type: Number(d.type ?? 1),
      partial_trade: Number(d.partial_trade || 0),
      min_qty: Number(d.min_qty || 1),
      quote_type: Number(d.quote_type || 1),
      price: Number(d.price || 0),
      price_unit: d.price_unit || d.unit || '个',
      budget_min: d.budget_min != null ? Number(d.budget_min) : 0,
      budget_max: d.budget_max != null ? Number(d.budget_max) : 0,
      name: d.name || '',
      description: d.miaoshu || d.note || '',
      // 原样回传，避免后台编辑丢图/丢联系方式
      pics: d.pics || [],
      tech_files: d.tech_files || [],
      contacts: (d.contacts || []).map((c) => ({ type: Number(c.type), value: c.value, is_public: Number(c.is_public) })),
      province: d.province || '',
      city: d.city || '',
      county: d.county || '',
      content: d.content || '',
      quoteTypeRaw: d.quote_type,
    }
    editVisible.value = true
  } catch (e) {}
}

async function saveEdit() {
  const f = editForm.value
  saving.value = true
  try {
    const body = { ...f, cate_id: String(f.cate_id || '') }
    if (f.biz_type === 'purchase') {
      body.qty = f.num
      body.model = f.sku
      body.note = f.description
      body.content = f.content || f.description
    } else {
      body.miaoshu = f.description
      body.price = f.quote_type === 3 ? 0 : f.price
      body.price_unit = f.quote_type === 1 ? f.price_unit : ''
    }
    await request.post('/admin/market/edit', toFormBody(body))
    ElMessage.success('保存成功')
    editVisible.value = false
    await load()
  } catch (e) {
  } finally {
    saving.value = false
  }
}

function openOff(row) {
  offRow.value = row
  offReason.value = ''
  offVisible.value = true
}
async function doOff() {
  if ((offReason.value || '').trim().length < 5) {
    ElMessage.warning('下架原因至少 5 个字')
    return
  }
  saving.value = true
  try {
    await request.post('/admin/market/off', { biz_type: offRow.value.biz_type, id: offRow.value.id, reason: offReason.value })
    ElMessage.success('已下架')
    offVisible.value = false
    await load()
  } catch (e) {
  } finally {
    saving.value = false
  }
}

async function restore(row) {
  try {
    await ElMessageBox.confirm('确认恢复该信息为公开状态？', '恢复', { type: 'warning' })
    await request.post('/admin/market/restore', { biz_type: row.biz_type, id: row.id, reason: '管理员恢复' })
    ElMessage.success('已恢复')
    await load()
  } catch (e) {}
}

async function mark(row) {
  try {
    await ElMessageBox.confirm(row.biz_type === 'sale' ? '确认标记为已售出？' : '确认标记为已成交？', '提示', { type: 'warning' })
    await request.post('/admin/market/mark', { biz_type: row.biz_type, id: row.id })
    ElMessage.success('操作成功')
    await load()
  } catch (e) {}
}

function statusType(s) {
  const v = Number(s)
  if (v === 1) return 'success'
  if (v === 3 || v === 2) return 'info'
  if (v === 4 || v === 9) return 'info'
  if (v === 5) return 'danger'
  return 'info'
}
function budgetText(d) {
  const min = d.budget_min
  const max = d.budget_max
  if (min == null && max == null) return '面议'
  if (min != null && max != null) return `¥${min} – ¥${max}`
  return min != null ? `≥ ¥${min}` : `≤ ¥${max}`
}
function contactLabel(t) {
  return { 1: '手机', 2: '微信', 3: 'QQ', 4: '邮箱' }[Number(t)] || '联系'
}

onMounted(load)
</script>

<style scoped>
.mk-page { padding: 0; }
.bar { margin-bottom: 12px; }
.bar__left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ttl { font-weight: 600; color: #1f2d3d; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sub { font-size: 12px; color: #909399; font-family: monospace; }
.pager { margin-top: 12px; justify-content: flex-end; }
.contacts { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
.pre { white-space: pre-wrap; }
.off-tip { margin: 0 0 10px; color: #909399; font-size: 13px; }
.unit-tip { margin-left: 8px; color: #909399; font-size: 12px; }
</style>
