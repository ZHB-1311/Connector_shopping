<template>
  <div class="order-page">
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" class="filter-form" @submit.prevent>
        <el-form-item label="订单类型">
          <el-select v-model="query.order_type" placeholder="全部" clearable style="width:130px">
            <el-option label="普通订单" :value="1" />
            <el-option label="拼团订单" :value="2" />
            <el-option label="秒杀订单" :value="3" />
            <el-option label="砍价订单" :value="4" />
            <el-option label="供应订单" :value="6" />
            <el-option label="回收站" :value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width:130px">
            <el-option v-for="(t, k) in ORDER_STATUS" :key="k" :label="t" :value="Number(k)" />
          </el-select>
        </el-form-item>
        <el-form-item label="支付状态">
          <el-select v-model="query.pay_status" placeholder="全部" clearable style="width:130px">
            <el-option v-for="(t, k) in PAY_STATUS" :key="k" :label="t" :value="Number(k)" />
          </el-select>
        </el-form-item>
        <el-form-item label="订单号">
          <el-input v-model="query.order_no" placeholder="订单号(D开头)" clearable style="width:190px" @keyup.enter="reload" />
        </el-form-item>
        <el-form-item label="支付单号">
          <el-input v-model="query.pay_order_no" placeholder="支付单号(P开头)" clearable style="width:190px" @keyup.enter="reload" />
        </el-form-item>
        <el-form-item label="下单时间">
          <el-date-picker v-model="query.create_time" type="daterange" value-format="YYYY-MM-DD"
            range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width:250px" />
        </el-form-item>
        <el-form-item label="支付方式">
          <el-select v-model="query.pay_way" placeholder="全部" clearable style="width:120px">
            <el-option label="微信" :value="1" />
            <el-option label="支付宝" :value="2" />
            <el-option label="余额" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="下单人ID">
          <el-input v-model="query.user_id" placeholder="下单人ID" clearable style="width:120px" @keyup.enter="reload" />
        </el-form-item>
        <el-form-item label="商户名称">
          <SellerSelect v-model="query.seller_id" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
          <el-button :icon="Download" :loading="exporting" @click="doExport">导出</el-button>
        </el-form-item>
      </el-form>
      <div v-if="stats.unDelivery" class="hint">待发货订单：<b>{{ stats.unDelivery }}</b></div>
    </el-card>

    <el-card shadow="never" class="table-card">
      <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 390px)">
        <el-table-column label="订单信息" min-width="230">
          <template #default="{ row }">
            <div class="oc">
              <div class="oc-no">
                <span class="mono">{{ row.order_no }}</span>
                <el-icon class="copy" @click="copy(row.order_no)"><CopyDocument /></el-icon>
              </div>
              <div class="oc-tags">
                <el-tag size="small" effect="plain">{{ row.order_txt || orderTypeLabel(row.type) }}</el-tag>
                <el-tag v-if="Number(row.ctype) === 1" size="small" type="warning" effect="plain">供应</el-tag>
              </div>
              <div class="oc-time">下单：{{ row.create_time || '-' }}</div>
              <div v-if="row.pay_time" class="oc-time">支付：{{ row.pay_time }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="商品" min-width="280">
          <template #default="{ row }">
            <div class="goods-cell">
              <div class="thumbs">
                <el-image v-for="(g, i) in (row.detail || []).slice(0, 3)" :key="i" :src="imgUrl(g.logo)"
                  fit="cover" class="thumb" :preview-src-list="[imgUrl(g.logo)]" preview-teleported />
                <span v-if="(row.detail || []).length > 3" class="more">+{{ (row.detail || []).length - 3 }}</span>
              </div>
              <div class="goods-txt">
                <div class="gname">{{ (row.detail || [])[0]?.goods_name || '-' }}<span v-if="(row.detail || []).length > 1"> 等{{ (row.detail || []).length }}种</span></div>
                <div class="gsub">共 {{ row.total_num || 0 }} 件</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="买家" width="150">
          <template #default="{ row }">
            <div class="buyer">
              <el-avatar :size="22" :src="imgUrl(row.user?.avatar)">{{ (row.user?.nickname || 'U')[0] }}</el-avatar>
              <div class="buyer-txt">
                <div>{{ row.user?.nickname || row.user?.username || '-' }}</div>
                <div class="gsub">ID:{{ row.user_id }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="金额" width="140" align="right">
          <template #default="{ row }">
            <div class="amount">¥{{ money(row.pay_price) }}</div>
            <div class="gsub">订单 ¥{{ money(row.order_price) }}</div>
            <div class="gsub">邮费 ¥{{ money(row.pay_postage ?? row.postage) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="支付" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="payStatusTag(row.pay_status)">{{ row.pay_status }}</el-tag>
            <div class="gsub">{{ row.pay_way || payWayLabel(row.pay_way) }}</div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="orderStatusTag(row.status)">{{ row.status_txt || orderStatusLabel(row.status) }}</el-tag>
            <div v-if="row.refund_status" class="gsub">
              <el-tag size="small" type="danger" effect="plain">{{ refundStatusLabel(row.refund_status) }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="210" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button v-if="Number(row.status) === 3" link type="success" @click="openExpress(row)">发货</el-button>
            <el-button v-if="Number(row.status) >= 4 && row.delivery_no" link type="warning" @click="openEditExpress(row)">改物流</el-button>
            <el-button v-if="[4, 5].includes(Number(row.status))" link type="success" @click="complete(row)">完成</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无订单" :image-size="70" /></template>
      </el-table>
      <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
        :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
        @size-change="(s) => { pageSize = s; page = 1; load() }" @current-change="(p) => { page = p; load() }" />
    </el-card>

    <!-- 订单详情 -->
    <el-drawer v-model="detailVisible" title="订单详情" size="760px" destroy-on-close>
      <div v-loading="detailLoading" class="detail">
        <template v-if="detail">
          <el-descriptions title="基本信息" :column="2" border>
            <el-descriptions-item label="订单号">{{ detail.info?.order_no }}</el-descriptions-item>
            <el-descriptions-item label="支付单号">{{ detail.info?.pay_order_no || '-' }}</el-descriptions-item>
            <el-descriptions-item label="订单类型">{{ detail.info?.order_txt || orderTypeLabel(detail.info?.type) }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <el-tag size="small" :type="orderStatusTag(detail.info?.status)">{{ detail.info?.status_txt || orderStatusLabel(detail.info?.status) }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="支付状态">{{ payStatusLabel(detail.info?.pay_status) }}</el-descriptions-item>
            <el-descriptions-item label="支付方式">{{ payWayLabel(detail.info?.pay_way) }}</el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ detail.info?.create_time }}</el-descriptions-item>
            <el-descriptions-item label="支付时间">{{ detail.info?.pay_time || '-' }}</el-descriptions-item>
            <el-descriptions-item label="订单金额">¥{{ money(detail.info?.order_price) }}</el-descriptions-item>
            <el-descriptions-item label="实付金额">¥{{ money(detail.info?.pay_price) }}</el-descriptions-item>
            <el-descriptions-item label="邮费">¥{{ money(detail.info?.pay_postage ?? detail.info?.postage) }}</el-descriptions-item>
            <el-descriptions-item label="已退款">¥{{ money(detail.refund_amount) }}</el-descriptions-item>
            <el-descriptions-item label="发货时间">{{ detail.info?.delivery_time || '-' }}</el-descriptions-item>
            <el-descriptions-item label="收货时间">{{ detail.info?.received_time || '-' }}</el-descriptions-item>
            <el-descriptions-item label="用户备注" :span="2">{{ detail.info?.remark || '-' }}</el-descriptions-item>
          </el-descriptions>

          <el-descriptions title="收货信息" :column="1" border class="mt">
            <el-descriptions-item label="收货人">
              {{ detail.info?.address?.user_name || '-' }} {{ detail.info?.address?.phone || '' }}
            </el-descriptions-item>
            <el-descriptions-item label="收货地址">
              {{ [detail.info?.address?.province, detail.info?.address?.city, detail.info?.address?.county, detail.info?.address?.detail].filter(Boolean).join(' ') || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="物流">
              <span v-if="detail.info?.delivery_no">{{ detail.info?.delivery_name }} {{ detail.info?.delivery_no }}</span>
              <span v-else class="muted">未发货</span>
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
            <el-table-column label="退款" width="110" align="center">
              <template #default="{ row }">
                <el-tag v-if="Number(row.refunded_num) > 0" size="small" type="danger" effect="plain">退{{ row.refunded_num }}件</el-tag>
                <span v-else class="muted">-</span>
              </template>
            </el-table-column>
          </el-table>

          <template v-if="detail.detail && detail.detail.length">
            <div class="sec-title mt">物流跟踪</div>
            <el-timeline class="mt-sm">
              <el-timeline-item v-for="(t, i) in detail.detail" :key="i" :timestamp="t.time || t.ftime || ''" placement="top">
                {{ t.context || t.status || JSON.stringify(t) }}
              </el-timeline-item>
            </el-timeline>
          </template>

          <div class="sec-title mt">状态日志</div>
          <el-timeline v-if="logs.length" class="mt-sm">
            <el-timeline-item v-for="(l, i) in logs" :key="i" :timestamp="l.create_time" placement="top" :type="i === 0 ? 'primary' : ''">
              <div>{{ l.msg }}</div>
              <div class="gsub">{{ l.operator_name || '系统' }}</div>
            </el-timeline-item>
          </el-timeline>
          <el-empty v-else description="暂无日志" :image-size="50" />
        </template>
      </div>
    </el-drawer>

    <!-- 发货 -->
    <el-dialog v-model="expressVisible" title="订单发货" width="640px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="发货方式">
          <el-radio-group v-model="expressForm.type">
            <el-radio :value="1">快递发货</el-radio>
            <el-radio :value="2">无需物流</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="expressForm.type === 1">
          <el-form-item label="快递公司">
            <el-select v-model="expressForm.delivery_code" placeholder="选择快递公司" filterable style="width:100%" @change="onExpressPick">
              <el-option v-for="e in expressList" :key="e.code" :label="e.name" :value="e.code" />
            </el-select>
          </el-form-item>
          <el-form-item label="快递单号">
            <el-input v-model="expressForm.delivery_no" placeholder="请输入快递单号" />
          </el-form-item>
        </template>
        <el-form-item label="部分发货">
          <el-checkbox v-model="expressForm.split_order">仅发部分商品（拆单发货）</el-checkbox>
        </el-form-item>
        <el-form-item v-if="expressForm.split_order" label="发货商品">
          <el-table :data="expressForm.items" border size="small" max-height="260">
            <el-table-column width="50" align="center">
              <template #default="{ row }">
                <el-checkbox v-model="row.checked" />
              </template>
            </el-table-column>
            <el-table-column label="商品" min-width="180">
              <template #default="{ row }">{{ row.goods_name }}<span class="muted"> {{ row.rule }}</span></template>
            </el-table-column>
            <el-table-column label="可发" width="70" align="center"><template #default="{ row }">{{ row.cart_num }}</template></el-table-column>
            <el-table-column label="本次数量" width="130" align="center">
              <template #default="{ row }">
                <el-input-number v-model="row.num" :min="1" :max="row.cart_num" size="small" :disabled="!row.checked" />
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="expressVisible = false">取消</el-button>
        <el-button type="primary" :loading="expressSaving" @click="submitExpress">确认发货</el-button>
      </template>
    </el-dialog>

    <!-- 修改物流 -->
    <el-dialog v-model="editExpressVisible" title="修改物流信息" width="480px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="快递公司">
          <el-select v-model="editExpressForm.delivery_code" placeholder="选择快递公司" filterable style="width:100%" @change="onEditExpressPick">
            <el-option v-for="e in expressList" :key="e.code" :label="e.name" :value="e.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="快递单号">
          <el-input v-model="editExpressForm.delivery_no" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editExpressVisible = false">取消</el-button>
        <el-button type="primary" :loading="editExpressSaving" @click="submitEditExpress">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Download, CopyDocument } from '@element-plus/icons-vue'
import axios from 'axios'
import request from '@/utils/request'
import { appConfig } from '@/config'
import { pickList, pickTotal } from '@/utils/list'
import SellerSelect from '@/components/SellerSelect.vue'

const ORDER_STATUS = { 1: '待确认', 2: '待支付', 3: '待发货', 4: '待收货', 5: '部分发货', 6: '交易完成', 7: '已取消', 8: '已关闭', 9: '库存不足' }
const PAY_STATUS = { 1: '待支付', 2: '已支付', 3: '已退款', 4: '部分退款', 5: '部分支付', 6: '支付异常' }

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const stats = reactive({ unDelivery: 0 })
const exporting = ref(false)

const query = reactive({
  order_type: '', status: '', pay_status: '',
  order_no: '', pay_order_no: '', pay_way: '',
  user_id: '', seller_id: '', create_time: []
})

function buildBody() {
  const body = { page: page.value, limit: pageSize.value }
  if (query.order_type !== '' && query.order_type != null) body.type = query.order_type
  if (query.status !== '' && query.status != null) body.status = query.status
  if (query.pay_status !== '' && query.pay_status != null) body.pay_status = query.pay_status
  if (query.order_no) body.order_no = query.order_no
  if (query.pay_order_no) body.pay_order_no = query.pay_order_no
  if (query.pay_way !== '' && query.pay_way != null) body.pay_way = query.pay_way
  if (query.user_id) body.user_id = query.user_id
  if (query.seller_id !== '' && query.seller_id != null) body.seller_id = query.seller_id
  if (query.create_time?.length === 2) {
    body['create_time[0]'] = query.create_time[0]
    body['create_time[1]'] = query.create_time[1]
  }
  return body
}

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/order/index', buildBody())
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
    if (res && typeof res === 'object' && res.unDelivery != null) stats.unDelivery = Number(res.unDelivery) || 0
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }
function reset() {
  Object.assign(query, {
    order_type: '', status: '', pay_status: '', order_no: '', pay_order_no: '',
    pay_way: '', user_id: '', seller_id: '', create_time: []
  })
  page.value = 1; load()
}

/* ---------- 详情 ---------- */
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)
const logs = ref([])

async function openDetail(row) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  logs.value = []
  try {
    const res = await request.get('/admin/order/detail', { params: { id: row.id } })
    detail.value = res || null
  } catch (e) {} finally { detailLoading.value = false }
  try {
    const res = await request.get('/admin/order/log', { params: { id: row.id } })
    logs.value = Array.isArray(res) ? res : pickList(res)
  } catch (e) { logs.value = [] }
}

/* ---------- 发货 ---------- */
const expressVisible = ref(false)
const expressSaving = ref(false)
const expressList = ref([])
const expressForm = reactive({ order_id: 0, type: 1, delivery_code: '', delivery_name: '', delivery_no: '', split_order: false, items: [] })

async function openExpress(row) {
  Object.assign(expressForm, { order_id: row.id, type: 1, delivery_code: '', delivery_name: '', delivery_no: '', split_order: false, items: [] })
  expressVisible.value = true
  expressList.value = []
  try {
    const res = await request.get('/admin/order/express', { params: { id: row.id } })
    expressList.value = res?.express || []
    // 拆单发货候选商品
    const d = await request.get('/admin/order/detail', { params: { id: row.id } })
    expressForm.items = (d?.info?.detail || []).map((g) => ({ ...g, checked: false, num: g.cart_num }))
  } catch (e) {}
}

function onExpressPick(code) {
  const e = expressList.value.find((x) => x.code === code)
  expressForm.delivery_name = e ? e.name : ''
}

async function submitExpress() {
  const f = expressForm
  if (f.type === 1 && (!f.delivery_code || !f.delivery_no)) return ElMessage.warning('请选择快递公司并填写快递单号')
  const body = {
    order_id: f.order_id,
    type: f.type,
    delivery_name: f.delivery_name,
    delivery_code: f.delivery_code,
    delivery_no: f.delivery_no,
    split_order: f.split_order ? 1 : 0
  }
  if (f.split_order) {
    const picked = f.items.filter((i) => i.checked)
    if (!picked.length) return ElMessage.warning('请选择本次发货的商品')
    picked.forEach((it, i) => {
      body[`order_detail_ids[${i}][id]`] = it.id
      body[`order_detail_ids[${i}][num]`] = it.num
    })
  }
  expressSaving.value = true
  try {
    await request.post('/admin/order/express', body)
    ElMessage.success('发货成功')
    expressVisible.value = false
    load()
  } catch (e) {} finally { expressSaving.value = false }
}

/* ---------- 修改物流 ---------- */
const editExpressVisible = ref(false)
const editExpressSaving = ref(false)
const editExpressForm = reactive({ order_id: 0, delivery_code: '', delivery_name: '', delivery_no: '' })

async function openEditExpress(row) {
  Object.assign(editExpressForm, { order_id: row.id, delivery_code: row.delivery_code || '', delivery_name: row.delivery_name || '', delivery_no: row.delivery_no || '' })
  editExpressVisible.value = true
  expressList.value = []
  try {
    const res = await request.get('/admin/order/showExpress', { params: { id: row.id } })
    expressList.value = res?.express || []
  } catch (e) {}
}
function onEditExpressPick(code) {
  const e = expressList.value.find((x) => x.code === code)
  editExpressForm.delivery_name = e ? e.name : ''
}
async function submitEditExpress() {
  if (!editExpressForm.delivery_no) return ElMessage.warning('请填写快递单号')
  editExpressSaving.value = true
  try {
    await request.post('/admin/order/showExpress', { ...editExpressForm })
    ElMessage.success('修改成功')
    editExpressVisible.value = false
    load()
  } catch (e) {} finally { editExpressSaving.value = false }
}

/* ---------- 完成 / 删除 ---------- */
async function complete(row) {
  try { await ElMessageBox.confirm(`确认将订单 ${row.order_no} 标记为已完成？`, '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/order/complete', { params: { id: row.id } })
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该订单？此操作不可恢复', '危险操作', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/order/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

/* ---------- 导出 ---------- */
async function rawExport(body) {
  const token = localStorage.getItem('backend_token')
  const res = await axios.post(appConfig.API_URL + '/admin/order/export', new URLSearchParams(body), {
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/x-www-form-urlencoded' }
  })
  return res.data
}

async function doExport() {
  exporting.value = true
  try {
    const base = buildBody()
    base.step = 1
    base.excel_page = 1
    const first = await rawExport(base)
    const pages = first?.code === -100 ? (Number(first.data) || 1) : 1
    const rows = []
    for (let p = 1; p <= pages; p++) {
      const r = await rawExport({ ...base, step: 2, excel_page: p })
      if (r?.code !== 0 && r?.code !== 1 && r?.code !== 200) throw new Error(r?.msg || '导出失败')
      const data = Array.isArray(r.data) ? r.data : []
      // 每页都带表头，仅保留第一页表头
      data.forEach((line, idx) => { if (!(p > 1 && idx === 0)) rows.push(line) })
    }
    if (!rows.length) return ElMessage.warning('没有可导出的数据')
    downloadCsv(rows)
    ElMessage.success('导出成功')
  } catch (e) {
    ElMessage.error(e?.message || '导出失败')
  } finally { exporting.value = false }
}

function downloadCsv(rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/[\r\n]+/g, ' ')}"`
  const csv = rows.map((line) => (Array.isArray(line) ? line : [line]).map(esc).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `订单导出_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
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
function orderTypeLabel(t) { return ({ 1: '普通订单', 2: '拼团订单', 3: '秒杀订单', 4: '砍价订单', 5: '供应订单' })[t] || '普通订单' }
function payWayLabel(w) { return ({ 1: '微信', 2: '支付宝', 3: '余额' })[w] || '-' }
function payStatusLabel(s) { return ({ 1: '待支付', 2: '已支付', 3: '已退款', 4: '部分退款', 5: '部分支付', 6: '支付异常' })[s] || s || '-' }
function orderStatusLabel(s) { return ({ 1: '待确认', 2: '待支付', 3: '待发货', 4: '待收货', 5: '部分发货', 6: '交易完成', 7: '已取消', 8: '已关闭', 9: '库存不足' })[s] || '-' }
function orderStatusTag(s) {
  const n = Number(s)
  return ({ 1: 'info', 2: 'warning', 3: 'warning', 4: 'primary', 5: 'primary', 6: 'success', 7: 'info', 8: 'info', 9: 'danger' })[n] || 'info'
}
function payStatusTag(s) {
  const t = String(s || '')
  if (t.includes('已支付')) return 'success'
  if (t.includes('退款')) return 'danger'
  if (t.includes('待')) return 'warning'
  return 'info'
}
function refundStatusLabel(s) { return ({ 1: '未退款', 2: '审批中', 3: '不可退款' })[s] || '售后' }

onMounted(load)
</script>

<style scoped>
.order-page { display: flex; flex-direction: column; gap: 12px; }
.filter-card :deep(.el-card__body) { padding-bottom: 4px; }
.table-card :deep(.el-card__body) { padding-top: 8px; }
.filter-form { display: flex; flex-wrap: wrap; }
.filter-form :deep(.el-form-item) { margin-bottom: 12px; margin-right: 14px; }
.hint { font-size: 12px; color: #909399; padding: 0 0 8px 2px; }
.hint b { color: #e6a23c; }
.oc-no { display: flex; align-items: center; gap: 4px; }
.mono { font-family: ui-monospace, Consolas, monospace; color: #303133; }
.copy { cursor: pointer; color: #909399; }
.copy:hover { color: #409eff; }
.oc-tags { display: flex; gap: 4px; margin: 4px 0; }
.oc-time, .gsub { font-size: 12px; color: #909399; }
.goods-cell { display: flex; align-items: center; gap: 10px; }
.thumbs { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.thumb { width: 42px; height: 42px; border-radius: 6px; border: 1px solid #ebeef5; }
.more { font-size: 12px; color: #909399; }
.gname { color: #303133; }
.buyer { display: flex; align-items: center; gap: 8px; }
.buyer-txt { min-width: 0; }
.amount { color: #f56c6c; font-weight: 600; font-variant-numeric: tabular-nums; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.detail { padding: 0 4px 20px; }
.sec-title { font-size: 15px; font-weight: 600; color: #303133; border-left: 3px solid #409eff; padding-left: 8px; }
.mt { margin-top: 20px; }
.mt-sm { margin-top: 8px; }
.muted { color: #909399; }
</style>
