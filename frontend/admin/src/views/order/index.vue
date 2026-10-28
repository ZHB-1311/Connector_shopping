<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">订单管理</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="订单号/用户ID" clearable style="width:240px"
          @keyup.enter="reload" @clear="reload" />
        <el-select v-model="filterStatus" placeholder="支付状态" clearable style="width:140px" @change="reload">
          <el-option label="未支付" :value="1" />
          <el-option label="已支付" :value="2" />
          <el-option label="已发货" :value="3" />
          <el-option label="已收货" :value="4" />
          <el-option label="已取消" :value="5" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="order_no" label="订单号" min-width="180" show-overflow-tooltip />
      <el-table-column prop="user_id" label="用户ID" width="90" />
      <el-table-column prop="seller_id" label="商户ID" width="90" />
      <el-table-column prop="total_num" label="数量" width="80" />
      <el-table-column prop="order_price" label="订单金额" width="110">
        <template #default="{ row }">¥{{ row.order_price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="pay_price" label="实付" width="110">
        <template #default="{ row }">¥{{ row.pay_price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="pay_status" label="支付状态" width="100">
        <template #default="{ row }">
          <el-tag :type="payStatusTag(row.pay_status)">{{ payStatusLabel(row.pay_status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="pay_way" label="支付方式" width="100">
        <template #default="{ row }">{{ payWayLabel(row.pay_way) }}</template>
      </el-table-column>
      <el-table-column prop="create_time" label="下单时间" width="170" />
      <el-table-column prop="pay_time" label="支付时间" width="170" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <el-dialog v-model="detailVisible" title="订单详情" width="760px" destroy-on-close>
      <el-descriptions v-if="current" :column="2" border>
        <el-descriptions-item label="订单号">{{ current.order_no }}</el-descriptions-item>
        <el-descriptions-item label="支付订单号">{{ current.pay_order_no }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ current.user_id }}</el-descriptions-item>
        <el-descriptions-item label="商户ID">{{ current.seller_id }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ current.total_num }}</el-descriptions-item>
        <el-descriptions-item label="邮费">¥{{ current.postage || 0 }}</el-descriptions-item>
        <el-descriptions-item label="订单金额">¥{{ current.order_price || 0 }}</el-descriptions-item>
        <el-descriptions-item label="实付">¥{{ current.pay_price || 0 }}</el-descriptions-item>
        <el-descriptions-item label="支付状态">{{ payStatusLabel(current.pay_status) }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ payWayLabel(current.pay_way) }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ current.create_time }}</el-descriptions-item>
        <el-descriptions-item label="支付时间">{{ current.pay_time }}</el-descriptions-item>
        <el-descriptions-item label="发货时间">{{ current.delivery_time }}</el-descriptions-item>
        <el-descriptions-item label="收货时间">{{ current.received_time }}</el-descriptions-item>
        <el-descriptions-item label="取消时间">{{ current.cancel_time }}</el-descriptions-item>
        <el-descriptions-item label="关闭时间">{{ current.close_time }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const filterStatus = ref('')

const detailVisible = ref(false)
const current = ref(null)

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.keyword = keyword.value
    if (filterStatus.value) body.pay_status = filterStatus.value
    const res = await request.post('/admin/order/index', body)
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    list.value = arr
    total.value = res?.total || res?.count || arr.length
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

function viewDetail(row) {
  current.value = row
  detailVisible.value = true
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该订单？此操作不可恢复', '危险操作', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/order/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

function payStatusLabel(s) {
  return ({ 1: '未支付', 2: '已支付', 3: '已发货', 4: '已收货', 5: '已取消' })[s] || s
}
function payStatusTag(s) {
  return ({ 1: 'info', 2: 'success', 3: 'warning', 4: 'success', 5: 'info' })[s] || 'info'
}
function payWayLabel(w) {
  return ({ 1: '余额支付', 2: '微信支付', 3: '支付宝' })[w] || w || '-'
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
