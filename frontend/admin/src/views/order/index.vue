<template>
  <el-card shadow="never">
    <!-- 顶部:标题 + 待发货统计 + 筛选工具条 -->
    <div class="bar">
      <div class="title-row">
        <span class="title">订单管理</span>
        <el-tag v-if="unDelivery > 0" type="danger" effect="light">待发货 {{ unDelivery }} 单</el-tag>
      </div>
      <div class="ops">
        <el-input v-model="query.order_no" placeholder="订单号" clearable style="width:190px" @keyup.enter="reload" @clear="reload" />
        <el-input v-model="query.user_id" placeholder="用户ID" clearable style="width:110px" @keyup.enter="reload" @clear="reload" />
        <el-input v-model="query.seller_id" placeholder="商户ID" clearable style="width:110px" @keyup.enter="reload" @clear="reload" />
        <el-select v-model="query.status" placeholder="订单状态" clearable style="width:130px" @change="reload">
          <el-option v-for="(t, k) in ORDER_STATUS" :key="k" :label="t" :value="k" />
        </el-select>
        <el-select v-model="query.pay_status" placeholder="支付状态" clearable style="width:130px" @change="reload">
          <el-option v-for="(t, k) in PAY_STATUS" :key="k" :label="t" :value="k" />
        </el-select>
        <el-select v-model="query.pay_way" placeholder="支付方式" clearable style="width:120px" @change="reload">
          <el-option v-for="(t, k) in PAY_WAY" :key="k" :label="t" :value="k" />
        </el-select>
        <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" range-separator="至"
          start-placeholder="下单开始" end-placeholder="下单结束" style="width:240px" @change="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetQuery">重置</el-button>
        <el-button type="success" :icon="Download" :loading="exporting" @click="doExport">导出</el-button>
      </div>
    </div>

    <!-- 订单列表:状态字段由后端已转为文本,操作按钮按订单状态动态出现 -->
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 300px)" size="small">
      <el-table-column prop="id" label="ID" width="70" fixed="left" />
      <el-table-column prop="order_no" label="订单号" min-width="180" show-overflow-tooltip fixed="left" />
      <el-table-column prop="user_id" label="用户ID" width="80" />
      <el-table-column prop="seller_id" label="商户ID" width="80" />
      <el-table-column label="类型" width="90">
        <template #default="{ row }">{{ row.order_txt || '-' }}</template>
      </el-table-column>
      <el-table-column label="商品" min-width="170" show-overflow-tooltip>
        <template #default="{ row }">{{ goodsSummary(row) }}</template>
      </el-table-column>
      <el-table-column prop="total_num" label="数量" width="60" />
      <el-table-column label="订单金额" width="95">
        <template #default="{ row }">¥{{ row.order_price || 0 }}</template>
      </el-table-column>
      <el-table-column label="实付" width="95">
        <template #default="{ row }">¥{{ row.pay_price || 0 }}</template>
      </el-table-column>
      <el-table-column label="支付状态" width="90">
        <template #default="{ row }">
          <el-tag :type="payStatusTag(row.pay_status)" effect="light">{{ row.pay_status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="支付方式" width="80">
        <template #default="{ row }">{{ row.pay_way || '-' }}</template>
      </el-table-column>
      <el-table-column label="订单状态" width="90">
        <template #default="{ row }">
          <el-tag :type="orderStatusTag(row.status)" effect="light">{{ row.status_txt }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="下单时间" width="160" />
      <el-table-column prop="pay_time" label="支付时间" width="160" />
      <el-table-column label="操作" width="230" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          <el-button v-if="Number(row.status) === 3" link type="warning" @click="openExpress(row)">发货</el-button>
          <el-button v-if="Number(row.status) === 4" link type="success" @click="complete(row)">完成</el-button>
          <el-button link type="info" @click="openLog(row)">记录</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>

    <!-- 分页 -->
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10, 20, 50, 100]"
      @size-change="(s) => { pageSize = s; page = 1; load() }" @current-change="(p) => { page = p; load() }" />

    <!-- 订单详情抽屉:基础信息 + 收货地址 + 物流 + 商品明细 + 退款 -->
    <el-drawer v-model="detailVisible" title="订单详情" size="680px" destroy-on-close>
      <el-descriptions v-if="detail" :column="2" border size="small">
        <el-descriptions-item label="订单号">{{ detail.info.order_no }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">{{ detail.info.status_txt }}</el-descriptions-item>
        <el-descriptions-item label="支付状态">{{ detail.info.pay_status }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ detail.info.pay_way }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ detail.info.order_price }}</el-descriptions-item>
        <el-descriptions-item label="实付金额">¥{{ detail.info.pay_price }}</el-descriptions-item>
        <el-descriptions-item label="邮费">¥{{ detail.info.pay_postage || detail.info.postage || 0 }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ detail.info.user_id }}</el-descriptions-item>
        <el-descriptions-item label="商户ID">{{ detail.info.seller_id }}</el-descriptions-item>
        <el-descriptions-item label="用户备注">{{ detail.info.remark || '-' }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ detail.info.create_time }}</el-descriptions-item>
        <el-descriptions-item label="支付时间">{{ detail.info.pay_time || '-' }}</el-descriptions-item>
        <el-descriptions-item label="发货时间">{{ detail.info.delivery_time || '-' }}</el-descriptions-item>
        <el-descriptions-item label="收货时间">{{ detail.info.received_time || '-' }}</el-descriptions-item>
        <el-descriptions-item label="物流公司" :span="2">{{ detail.info.delivery_name || '-' }}(单号:{{ detail.info.delivery_no || '-' }})</el-descriptions-item>
        <el-descriptions-item label="收货人" :span="2">
          {{ addr.user_name }} / {{ addr.phone }}
          <div class="addr">{{ addr.province }}{{ addr.city }}{{ addr.county }} {{ addr.detail }}</div>
        </el-descriptions-item>
        <el-descriptions-item v-if="detail.refund && detail.refund.num > 0" label="退款信息" :span="2">
          已退 {{ detail.refund.num }} 件 / ¥{{ detail.refund.price }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- 商品明细表 -->
      <el-table v-if="detail" :data="detail.info.detail" border size="small" class="mt">
        <el-table-column prop="goods_name" label="商品" min-width="180" show-overflow-tooltip />
        <el-table-column prop="rule" label="规格" min-width="100" show-overflow-tooltip />
        <el-table-column label="单价" width="90">
          <template #default="{ row }">¥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="cart_num" label="数量" width="60" />
        <el-table-column label="小计" width="90">
          <template #default="{ row }">¥{{ (row.price * row.cart_num).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column label="已退" width="70">
          <template #default="{ row }">{{ row.refunded_num || 0 }}</template>
        </el-table-column>
      </el-table>
    </el-drawer>

    <!-- 发货弹窗:快递发货 或 无需物流,后端会同步微信发货信息 -->
    <el-dialog v-model="expressVisible" title="订单发货" width="440px" destroy-on-close>
      <el-form label-width="90px">
        <el-form-item label="发货方式">
          <el-radio-group v-model="expressForm.type">
            <el-radio :value="1">快递物流</el-radio>
            <el-radio :value="2">无需物流</el-radio>
          </el-radio-group>
        </el-form-item>
        <template v-if="expressForm.type === 1">
          <el-form-item label="快递公司">
            <el-select v-model="expressForm.delivery_code" placeholder="选择快递公司" style="width:100%" @change="onExpressChange">
              <el-option v-for="e in expressList" :key="e.code" :label="e.name" :value="e.code" />
            </el-select>
          </el-form-item>
          <el-form-item label="快递单号">
            <el-input v-model="expressForm.delivery_no" placeholder="填写快递单号" />
          </el-form-item>
        </template>
        <el-form-item>
          <el-button type="primary" :loading="expressSubmitting" @click="submitExpress">确认发货</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!-- 订单状态变更记录弹窗 -->
    <el-dialog v-model="logVisible" title="订单状态记录" width="620px" destroy-on-close>
      <el-table :data="logList" border size="small" max-height="420">
        <el-table-column prop="msg" label="事件" min-width="140" />
        <el-table-column label="状态变化" width="150">
          <template #default="{ row }">{{ ORDER_STATUS[row.original_status] || row.original_status }} → {{ ORDER_STATUS[row.new_status] || row.new_status }}</template>
        </el-table-column>
        <el-table-column prop="operator_name" label="操作人" width="110" />
        <el-table-column prop="create_time" label="时间" width="160" />
      </el-table>
    </el-dialog>
  </el-card>
</template>

<script setup>
// 本页字典与后端 config/order.php 保持一致,避免前后端口径漂移
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Download } from '@element-plus/icons-vue'
import request from '@/utils/request'

// 订单状态字典:key 为数据库 status 数字
const ORDER_STATUS = { 1: '待确认', 2: '待支付', 3: '待发货', 4: '待收货', 5: '部分发货', 6: '交易完成', 7: '已取消', 8: '已关闭', 9: '库存不足' }
// 支付状态字典:key 为 pay_status 数字
const PAY_STATUS = { 1: '待支付', 2: '已支付', 3: '已退款', 4: '部分退款', 5: '部分支付', 6: '支付异常' }
// 支付方式字典:key 为 pay_way 数字
const PAY_WAY = { 1: '微信', 2: '支付宝', 3: '余额' }

// 列表数据与分页状态
const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
// 待发货订单数,来自列表接口附加返回,方便运营掌握工作量
const unDelivery = ref(0)

// 筛选条件与下单日期范围
const query = reactive({ order_no: '', user_id: '', seller_id: '', status: '', pay_status: '', pay_way: '' })
const dateRange = ref(null)
const exporting = ref(false)

// 详情抽屉数据
const detailVisible = ref(false)
const detail = ref(null)
// 收货地址对象:详情接口的 address 可能缺省,兜底为空对象避免模板报错
const addr = computed(() => (detail.value && detail.value.info.address) || {})

// 发货弹窗状态
const expressVisible = ref(false)
const expressSubmitting = ref(false)
// 快递公司下拉数据(来自 /admin/order/express GET)
const expressList = ref([])
const expressForm = reactive({ order_id: 0, type: 1, delivery_code: '', delivery_name: '', delivery_no: '' })

// 状态记录弹窗数据
const logVisible = ref(false)
const logList = ref([])

// buildQuery:把筛选条件拼成后端 buildWhere 认识的参数对象,列表与导出共用
function buildQuery() {
  // 后端筛选字段是精确匹配的 order_no / user_id / seller_id
  const body = { order_no: query.order_no || '', user_id: query.user_id || '', seller_id: query.seller_id || '' }
  // 状态类字段只在选中时传,避免空串把后端 where 带错
  if (query.status !== '') body.status = query.status
  if (query.pay_status !== '') body.pay_status = query.pay_status
  if (query.pay_way !== '') body.pay_way = query.pay_way
  // 表单 POST 无法直接传数组,用 create_time[0]/create_time[1] 两个键,PHP 会还原成数组
  if (dateRange.value && dateRange.value.length === 2) {
    body['create_time[0]'] = dateRange.value[0]
    body['create_time[1]'] = dateRange.value[1]
  }
  return body
}

// load:拉取订单列表,刷新列表数据与待发货统计
async function load() {
  loading.value = true
  try {
    // 列表接口是 POST form,分页参数直接并入查询体
    const body = { ...buildQuery(), page: page.value, limit: pageSize.value }
    const res = await request.post('/admin/order/index', body)
    // 接口返回 { data: [...], total, unDelivery }
    list.value = res?.data || []
    total.value = Number(res?.total || 0)
    unDelivery.value = Number(res?.unDelivery || 0)
  } catch (e) {
    list.value = []
  } finally {
    loading.value = false
  }
}

// reload:查询按钮用,回到第一页再加载
function reload() {
  page.value = 1
  load()
}

// resetQuery:清空全部筛选条件并重新加载
function resetQuery() {
  query.order_no = ''
  query.user_id = ''
  query.seller_id = ''
  query.status = ''
  query.pay_status = ''
  query.pay_way = ''
  dateRange.value = null
  reload()
}

// goodsSummary:取第一个商品名拼上总件数,作为列表的商品摘要
function goodsSummary(row) {
  const d = Array.isArray(row.detail) ? row.detail : []
  if (!d.length) return '-'
  return d[0].goods_name + (d.length > 1 ? ` 等${d.length}种` : '')
}

// payStatusTag:支付状态对应的标签颜色(后端已把状态转成中文文本,按文本反查)
function payStatusTag(s) {
  const textMap = { '待支付': 'info', '已支付': 'success', '已退款': 'danger', '部分退款': 'warning', '部分支付': 'info', '支付异常': 'danger' }
  return textMap[s] || 'info'
}

// orderStatusTag:订单状态对应的标签颜色
function orderStatusTag(s) {
  const map = { 1: 'info', 2: 'danger', 3: 'warning', 4: 'primary', 5: 'warning', 6: 'success', 7: 'info', 8: 'info', 9: 'danger' }
  return map[Number(s)] || 'info'
}

// openDetail:打开详情抽屉,从后端拉完整详情(含明细/地址/退款)
async function openDetail(row) {
  try {
    const res = await request.get('/admin/order/detail', { params: { id: row.id } })
    detail.value = res
    detailVisible.value = true
  } catch (e) { /* 失败时 request 已统一提示 */ }
}

// openExpress:打开发货弹窗并拉取快递公司列表
async function openExpress(row) {
  // 先重置表单,避免上一单的快递单号残留
  expressForm.order_id = row.id
  expressForm.type = 1
  expressForm.delivery_code = ''
  expressForm.delivery_name = ''
  expressForm.delivery_no = ''
  try {
    const res = await request.get('/admin/order/express', { params: { id: row.id } })
    expressList.value = Array.isArray(res?.express) ? res.express : []
  } catch (e) {
    expressList.value = []
  }
  expressVisible.value = true
}

// onExpressChange:选中快递公司后把名称一并写入,后端保存需要 code + name
function onExpressChange(code) {
  const hit = expressList.value.find((e) => e.code === code)
  expressForm.delivery_name = hit ? hit.name : ''
}

// submitExpress:提交发货;快递方式校验单号必填,无需物流则传空
async function submitExpress() {
  if (expressForm.type === 1 && !expressForm.delivery_code) {
    ElMessage.warning('请选择快递公司')
    return
  }
  if (expressForm.type === 1 && !expressForm.delivery_no.trim()) {
    ElMessage.warning('请填写快递单号')
    return
  }
  expressSubmitting.value = true
  try {
    // 后端 split_order 需要 falsy 才走整单发货,显式传 0
    await request.post('/admin/order/express', {
      order_id: expressForm.order_id,
      type: expressForm.type,
      delivery_code: expressForm.delivery_code,
      delivery_name: expressForm.delivery_name,
      delivery_no: expressForm.delivery_no,
      split_order: 0
    })
    ElMessage.success('发货成功')
    expressVisible.value = false
    load()
  } catch (e) { /* 失败提示已统一处理 */ } finally {
    expressSubmitting.value = false
  }
}

// complete:把待收货订单直接标记为交易完成
async function complete(row) {
  try {
    await ElMessageBox.confirm(`确认将订单 ${row.order_no} 标记为「交易完成」?`, '完成订单', { type: 'warning' })
  } catch (e) { return }
  try {
    await request.get('/admin/order/complete', { params: { id: row.id } })
    ElMessage.success('操作成功')
    load()
  } catch (e) { /* 失败提示已统一处理 */ }
}

// openLog:打开订单状态变更记录弹窗
async function openLog(row) {
  try {
    const res = await request.get('/admin/order/log', { params: { id: row.id } })
    logList.value = Array.isArray(res) ? res : (res?.data || [])
    logVisible.value = true
  } catch (e) { /* 失败提示已统一处理 */ }
}

// remove:软删除订单(is_del=2),确认后才执行
async function remove(row) {
  try {
    await ElMessageBox.confirm('确定删除该订单?仅隐藏到回收站,不可在列表中恢复', '危险操作', { type: 'warning' })
  } catch (e) { return }
  try {
    await request.get('/admin/order/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) { /* 失败提示已统一处理 */ }
}

// doExport:按当前筛选导出订单 CSV(带 BOM 保证 Excel 中文不乱码)
async function doExport() {
  exporting.value = true
  try {
    // 导出接口是 GET,数组参数 axios 会自动序列化成 create_time[],PHP 能还原
    const params = buildQuery()
    params.step = 1
    params.excel_page = 1
    const rows = await request.get('/admin/order/export', { params })
    // 返回二维数组,第一行是表头
    if (!Array.isArray(rows) || rows.length <= 1) {
      ElMessage.warning('当前筛选没有可导出的数据')
      return
    }
    // 每个单元格包引号并转义内部引号,避免逗号/换行破坏 CSV 结构
    const lines = rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(','))
    // \uFEFF 前缀让 Excel 按 UTF-8 识别中文
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
    // 借助临时 <a> 触发浏览器下载
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'orders_' + new Date().toISOString().slice(0, 10) + '.csv'
    a.click()
    URL.revokeObjectURL(a.href)
    ElMessage.success(`已导出 ${rows.length - 1} 行`)
  } catch (e) { /* 失败提示已统一处理 */ } finally {
    exporting.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; flex-direction: column; gap: 10px; margin-bottom: 12px; }
.title-row { display: flex; align-items: center; gap: 10px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.addr { color: #909399; font-size: 12px; }
.mt { margin-top: 12px; }
</style>
