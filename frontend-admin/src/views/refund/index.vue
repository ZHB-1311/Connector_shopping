<template>
  <div class="refund-page">
    <el-card shadow="never" class="filter-card">
      <el-tabs v-model="tab" @tab-change="onTabChange">
        <el-tab-pane v-for="t in tabs" :key="t.name" :name="t.name">
          <template #label>
            <span class="tab-label">
              {{ t.label }}
              <el-badge v-if="t.name === 'pending' && stats.unCheck" :value="stats.unCheck" :max="999" class="tab-badge" />
            </span>
          </template>
        </el-tab-pane>
      </el-tabs>

      <div class="bar">
        <el-input v-model="query.order_no" placeholder="退款单号" clearable style="width:200px" @keyup.enter="reload" @clear="reload" />
        <el-input v-model="query.user_id" placeholder="用户ID" clearable style="width:110px" @keyup.enter="reload" @clear="reload" />
        <el-date-picker v-model="query.create_time" type="daterange" value-format="YYYY-MM-DD"
          range-separator="至" start-placeholder="申请开始" end-placeholder="申请结束" style="width:250px" @change="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reset">重置</el-button>
      </div>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 330px)">
        <el-table-column label="退款信息" min-width="230">
          <template #default="{ row }">
            <div class="oc">
              <div class="oc-no"><span class="mono">{{ row.refund_order_no }}</span>
                <el-icon class="copy" @click="copy(row.refund_order_no)"><CopyDocument /></el-icon>
              </div>
              <div class="oc-time">原订单：{{ row.order_no }}</div>
              <div class="oc-tags">
                <el-tag size="small" :type="row.refund_type === 1 ? 'warning' : 'danger'" effect="plain">
                  {{ row.refund_type === 1 ? '仅退款' : '退货退款' }}
                </el-tag>
                <el-tag size="small" effect="plain">{{ row.refund_way === 1 ? '整单退' : '部分退' }}</el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="退款商品" min-width="260">
          <template #default="{ row }">
            <div class="goods-cell">
              <div class="thumbs">
                <el-image v-for="(g, i) in (row.detail || []).slice(0, 3)" :key="i" :src="imgUrl(g.logo)"
                  fit="cover" class="thumb" :preview-src-list="[imgUrl(g.logo)]" preview-teleported />
              </div>
              <div class="goods-txt">
                <div class="gname">{{ (row.detail || [])[0]?.goods_name || '-' }}<span v-if="(row.detail || []).length > 1"> 等{{ (row.detail || []).length }}种</span></div>
                <div class="gsub">退货 {{ row.refund_num || 0 }} 件</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="用户" width="130">
          <template #default="{ row }">
            <div>{{ row.user_name || '-' }}</div>
            <div class="gsub">ID:{{ row.user_id }}</div>
          </template>
        </el-table-column>
        <el-table-column label="退款金额" width="130" align="right">
          <template #default="{ row }">
            <div class="amount">¥{{ money(row.refund_price) }}</div>
            <div class="gsub">已退 ¥{{ money(row.refunded_price) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="审批状态" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="statusTag(row.status)">{{ row.status_txt || statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="流程" width="120" align="center">
          <template #default="{ row }">
            <span class="step">{{ row.step_txt || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="apply_refund_reason" label="申请原因" min-width="160" show-overflow-tooltip />
        <el-table-column prop="create_time" label="申请时间" width="170" />
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <template v-if="Number(row.status) === 1">
              <el-button link type="success" @click="openCheck(row, 'money')">退款审核</el-button>
              <el-button v-if="Number(row.refund_type) === 2" link type="warning" @click="openCheck(row, 'goods')">退货审核</el-button>
            </template>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无售后订单" :image-size="70" /></template>
      </el-table>
      <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
        :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
        @size-change="(s) => { pageSize = s; page = 1; load() }" @current-change="(p) => { page = p; load() }" />
    </el-card>

    <!-- 详情 -->
    <el-drawer v-model="detailVisible" title="售后详情" size="720px" destroy-on-close>
      <div v-loading="detailLoading" class="detail">
        <template v-if="detail">
          <el-descriptions title="退款申请" :column="2" border>
            <el-descriptions-item label="退款单号">{{ detail.refund?.refund_order_no }}</el-descriptions-item>
            <el-descriptions-item label="原订单号">{{ detail.refund?.order_no }}</el-descriptions-item>
            <el-descriptions-item label="用户">{{ detail.refund?.user_name }}（ID:{{ detail.refund?.user_id }}）</el-descriptions-item>
            <el-descriptions-item label="类型">{{ detail.refund?.refund_type === 1 ? '仅退款' : '退货退款' }}</el-descriptions-item>
            <el-descriptions-item label="审批状态">
              <el-tag size="small" :type="statusTag(detail.refund?.status)">{{ detail.refund?.status_txt }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="当前流程">{{ detail.refund?.step_txt }}</el-descriptions-item>
            <el-descriptions-item label="退款金额">¥{{ money(detail.refund?.refund_price) }}</el-descriptions-item>
            <el-descriptions-item label="已退金额">¥{{ money(detail.refund?.refunded_price) }}</el-descriptions-item>
            <el-descriptions-item label="退货数量">{{ detail.refund?.refund_num }}</el-descriptions-item>
            <el-descriptions-item label="申请时间">{{ detail.refund?.create_time }}</el-descriptions-item>
            <el-descriptions-item label="申请原因" :span="2">{{ detail.refund?.apply_refund_reason || '-' }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ detail.refund?.remark || '-' }}</el-descriptions-item>
            <el-descriptions-item v-if="detail.refund?.unrefund_reason" label="拒绝原因" :span="2">{{ detail.refund?.unrefund_reason }}</el-descriptions-item>
            <el-descriptions-item label="退款时间" :span="2">{{ detail.refund?.refunded_time || '-' }}</el-descriptions-item>
            <el-descriptions-item label="退货物流" :span="2">
              <span v-if="detail.refund?.refund_express">{{ detail.refund?.refund_express_name }} {{ detail.refund?.refund_express }}</span>
              <span v-else class="muted">无</span>
            </el-descriptions-item>
            <el-descriptions-item label="凭证图片" :span="2">
              <template v-if="detail.imgJson && detail.imgJson.length">
                <el-image v-for="(u, i) in detail.imgJson" :key="i" :src="imgUrl(u)" style="width:78px;height:78px;margin:2px"
                  fit="cover" :preview-src-list="detail.imgJson.map(imgUrl)" preview-teleported />
              </template>
              <span v-else class="muted">无</span>
            </el-descriptions-item>
          </el-descriptions>

          <el-descriptions title="原订单信息" :column="2" border class="mt">
            <el-descriptions-item label="订单号">{{ detail.info?.order_no }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">{{ detail.info?.status_txt || orderStatusLabel(detail.info?.status) }}</el-descriptions-item>
            <el-descriptions-item label="订单金额">¥{{ money(detail.info?.order_price) }}</el-descriptions-item>
            <el-descriptions-item label="实付金额">¥{{ money(detail.info?.pay_price) }}</el-descriptions-item>
            <el-descriptions-item label="收货人">{{ detail.info?.address?.user_name }} {{ detail.info?.address?.phone }}</el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ detail.info?.create_time }}</el-descriptions-item>
            <el-descriptions-item label="收货地址" :span="2">
              {{ [detail.info?.address?.province, detail.info?.address?.city, detail.info?.address?.county, detail.info?.address?.detail].filter(Boolean).join(' ') || '-' }}
            </el-descriptions-item>
          </el-descriptions>

          <div class="sec-title mt">商品明细</div>
          <el-table :data="detail.info?.detail || []" border size="small">
            <el-table-column label="商品" min-width="220">
              <template #default="{ row }">
                <div class="goods-cell">
                  <el-image :src="imgUrl(row.logo)" fit="cover" class="thumb" />
                  <div class="goods-txt">
                    <div class="gname">{{ row.goods_name }}</div>
                    <div class="gsub">{{ row.rule || '' }}</div>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="单价" width="100" align="right"><template #default="{ row }">¥{{ money(row.price) }}</template></el-table-column>
            <el-table-column prop="cart_num" label="数量" width="70" align="center" />
            <el-table-column label="已退" width="90" align="center">
              <template #default="{ row }">{{ row.refunded_num || 0 }} 件</template>
            </el-table-column>
          </el-table>
        </template>
      </div>
    </el-drawer>

    <!-- 审核 -->
    <el-dialog v-model="checkVisible" :title="checkForm.type === 'goods' ? '退货审核' : '退款审核'" width="500px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="checkForm.status">
            <el-radio :value="1">同意</el-radio>
            <el-radio :value="2">拒绝</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="checkForm.type === 'money' && checkForm.status === 1" label="退款金额">
          <el-input-number v-model="checkForm.refund_price" :min="0" :precision="2" :step="1" style="width:200px" />
          <span class="muted" style="margin-left:8px">申请金额 ¥{{ money(checkForm.apply_price) }}</span>
        </el-form-item>
        <el-form-item v-if="checkForm.status === 2" label="拒绝原因">
          <el-input v-model="checkForm.refund_reason" type="textarea" :rows="3" placeholder="请填写拒绝原因" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="checkForm.remark" type="textarea" :rows="2" placeholder="可填写审核备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="checkVisible = false">取消</el-button>
        <el-button type="primary" :loading="checking" @click="submitCheck">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, CopyDocument } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'

const tabs = [
  { name: 'all', label: '全部' },
  { name: 'pending', label: '待审批' },
  { name: 'passed', label: '通过' },
  { name: 'rejected', label: '拒绝' },
  { name: 'canceled', label: '已取消' }
]
const tab = ref('all')
const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const stats = reactive({ unCheck: 0 })

const query = reactive({ order_no: '', user_id: '', create_time: [] })

function buildBody() {
  const body = { page: page.value, limit: pageSize.value, status: '' }
  if (query.order_no) body.order_no = query.order_no
  if (query.user_id) body.user_id = query.user_id
  if (query.create_time?.length === 2) {
    body['create_time[0]'] = query.create_time[0]
    body['create_time[1]'] = query.create_time[1]
  }
  const map = { pending: 1, passed: 2, rejected: 3, canceled: 4 }
  if (map[tab.value]) body.status = map[tab.value]
  return body
}

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/refund/index', buildBody())
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
    if (res && typeof res === 'object' && res.unCheck != null) stats.unCheck = Number(res.unCheck) || 0
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }
function onTabChange() { page.value = 1; load() }
function reset() {
  query.order_no = ''; query.user_id = ''; query.create_time = []
  page.value = 1; load()
}

/* ---------- 详情 ---------- */
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    const res = await request.get('/admin/refund/detail', { params: { id: row.order_id, refund: row.id } })
    detail.value = res || null
  } catch (e) {} finally { detailLoading.value = false }
}

/* ---------- 审核 ---------- */
const checkVisible = ref(false)
const checking = ref(false)
const checkForm = reactive({ id: 0, type: 'money', status: 1, refund_price: 0, apply_price: 0, refund_reason: '', remark: '' })

function openCheck(row, type) {
  Object.assign(checkForm, {
    id: row.id,
    type,
    status: 1,
    refund_price: Number(row.refund_price) || 0,
    apply_price: Number(row.refund_price) || 0,
    refund_reason: '',
    remark: ''
  })
  checkVisible.value = true
}

async function submitCheck() {
  if (checkForm.status === 2 && checkForm.type === 'money' && !checkForm.refund_reason) {
    return ElMessage.warning('请填写拒绝原因')
  }
  checking.value = true
  try {
    if (checkForm.type === 'goods') {
      await request.post('/admin/refund/checkRefundGoods', {
        id: checkForm.id, status: checkForm.status, remark: checkForm.remark
      })
    } else {
      await request.post('/admin/refund/checkRefundMoney', {
        id: checkForm.id,
        status: checkForm.status,
        refund_price: checkForm.refund_price,
        refund_reason: checkForm.refund_reason,
        remark: checkForm.remark
      })
    }
    ElMessage.success('操作成功')
    checkVisible.value = false
    load()
  } catch (e) {} finally { checking.value = false }
}

/* ---------- 工具 ---------- */
function money(v) { return Number(v || 0).toFixed(2) }
function imgUrl(u) {
  if (!u) return ''
  if (/^https?:\/\//.test(u)) return u
  return u.startsWith('/') ? u : '/' + u
}
async function copy(t) {
  try { await navigator.clipboard.writeText(t); ElMessage.success('已复制') } catch (e) { ElMessage.warning('复制失败') }
}
function statusLabel(s) { return ({ 1: '待审批', 2: '通过', 3: '拒绝', 4: '已取消' })[s] || '-' }
function statusTag(s) { return ({ 1: 'warning', 2: 'success', 3: 'danger', 4: 'info' })[s] || 'info' }
function orderStatusLabel(s) { return ({ 1: '待确认', 2: '待支付', 3: '待发货', 4: '待收货', 5: '部分发货', 6: '交易完成', 7: '已取消', 8: '已关闭', 9: '库存不足' })[s] || '-' }

onMounted(load)
</script>

<style scoped>
.refund-page { display: flex; flex-direction: column; gap: 12px; }
.filter-card :deep(.el-card__body) { padding-bottom: 6px; }
.table-card :deep(.el-card__body) { padding-top: 8px; }
.tab-label { display: inline-flex; align-items: center; gap: 6px; }
.tab-badge :deep(.el-badge__content) { transform: translateY(-1px); }
.bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 4px 0 10px; }
.oc-no { display: flex; align-items: center; gap: 4px; }
.mono { font-family: ui-monospace, Consolas, monospace; color: #303133; }
.copy { cursor: pointer; color: #909399; }
.copy:hover { color: #409eff; }
.oc-time, .gsub { font-size: 12px; color: #909399; }
.oc-tags { display: flex; gap: 4px; margin-top: 4px; }
.goods-cell { display: flex; align-items: center; gap: 10px; }
.thumbs { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.thumb { width: 42px; height: 42px; border-radius: 6px; border: 1px solid #ebeef5; }
.gname { color: #303133; }
.amount { color: #f56c6c; font-weight: 600; font-variant-numeric: tabular-nums; }
.step { color: #606266; font-size: 13px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.detail { padding: 0 4px 20px; }
.sec-title { font-size: 15px; font-weight: 600; color: #303133; border-left: 3px solid #409eff; padding-left: 8px; }
.mt { margin-top: 20px; }
.muted { color: #909399; }
</style>
