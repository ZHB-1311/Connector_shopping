<template>
  <div class="home">
    <el-row :gutter="16">
      <el-col :xs="24" :sm="12" :md="6" v-for="card in statCards" :key="card.key">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-row">
            <div class="stat-icon" :style="{ background: card.color }">
              <el-icon :size="22"><component :is="card.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">{{ card.label }}</div>
              <div class="stat-value">{{ card.value }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="panel">
      <template #header>
        <div class="panel-head">
          <span class="title">快捷入口</span>
          <el-button :icon="Refresh" @click="loadStats" link>刷新</el-button>
        </div>
      </template>
      <div class="quick-grid">
        <router-link v-for="q in quickLinks" :key="q.path" :to="'/' + q.path" class="quick-item">
          <el-icon :size="20"><component :is="q.icon" /></el-icon>
          <span>{{ q.label }}</span>
        </router-link>
      </div>
    </el-card>

    <el-card shadow="never" class="panel">
      <template #header>
        <div class="panel-head">
          <span class="title">最近订单</span>
        </div>
      </template>
      <el-table v-loading="orderLoading" :data="recentOrders" border stripe size="small">
        <el-table-column prop="order_no" label="订单号" min-width="180" show-overflow-tooltip />
        <el-table-column prop="user_id" label="用户ID" width="90" />
        <el-table-column prop="order_price" label="金额" width="110">
          <template #default="{ row }">¥{{ row.order_price || 0 }}</template>
        </el-table-column>
        <el-table-column prop="pay_status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="payStatusTag(row.pay_status)" size="small">{{ payStatusLabel(row.pay_status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="下单时间" width="170" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, markRaw } from 'vue'
import { Refresh, Goods, User, ShoppingBag, Money, Box, Bell, Setting, Document, Star, Picture } from '@element-plus/icons-vue'
import request from '@/utils/request'

const statCards = ref([
  { key: 'order', label: '今日订单', value: '-', color: '#409EFF', icon: markRaw(ShoppingBag) },
  { key: 'amount', label: '今日成交额', value: '-', color: '#67C23A', icon: markRaw(Money) },
  { key: 'user', label: '新增用户', value: '-', color: '#E6A23C', icon: markRaw(User) },
  { key: 'goods', label: '在售商品', value: '-', color: '#F56C6C', icon: markRaw(Goods) }
])

const quickLinks = [
  { path: 'order/index', label: '订单管理', icon: markRaw(Box) },
  { path: 'goods/index', label: '商品管理', icon: markRaw(Goods) },
  { path: 'user/index', label: '用户管理', icon: markRaw(User) },
  { path: 'seller/index', label: '商户列表', icon: markRaw(Star) },
  { path: 'message/index', label: '消息中心', icon: markRaw(Bell) },
  { path: 'system/index', label: '系统设置', icon: markRaw(Setting) },
  { path: 'article/index', label: '文章管理', icon: markRaw(Document) },
  { path: 'comImages/index', label: '素材库', icon: markRaw(Picture) }
]

const orderLoading = ref(false)
const recentOrders = ref([])

async function loadStats() {
  // 各项数据异步拉取，单失败不影响其它
  const tasks = [
    { idx: 0, url: '/admin/order/index', body: { page: 1, limit: 1 }, countField: 'total' },
    { idx: 3, url: '/admin/goods/index', body: { page: 1, limit: 1, status: 1 }, countField: 'total' }
  ]
  for (const t of tasks) {
    try {
      const res = await request.post(t.url, t.body)
      statCards.value[t.idx].value = res?.[t.countField] ?? (Array.isArray(res) ? res.length : (res?.data?.length ?? '-'))
    } catch (e) { /* ignore */ }
  }
  // 订单列表
  orderLoading.value = true
  try {
    const res = await request.post('/admin/order/index', { page: 1, limit: 8 })
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    recentOrders.value = arr
    // 今日订单数与成交额（粗略统计当前页）
    const today = new Date().toISOString().slice(0, 10)
    const todayOrders = arr.filter((o) => String(o.create_time || '').startsWith(today))
    statCards.value[0].value = todayOrders.length
    const todayAmount = todayOrders.reduce((s, o) => s + Number(o.order_price || 0), 0)
    statCards.value[1].value = '¥' + todayAmount.toFixed(2)
  } catch (e) { recentOrders.value = [] } finally { orderLoading.value = false }
  // 新增用户
  try {
    const res = await request.post('/admin/user/index', { page: 1, limit: 1 })
    statCards.value[2].value = res?.total ?? (Array.isArray(res) ? res.length : (res?.data?.length ?? '-'))
  } catch (e) { /* ignore */ }
}

function payStatusLabel(s) {
  return ({ 1: '未支付', 2: '已支付', 3: '已发货', 4: '已收货', 5: '已取消' })[s] || s
}
function payStatusTag(s) {
  return ({ 1: 'info', 2: 'success', 3: 'warning', 4: 'success', 5: 'info' })[s] || 'info'
}

onMounted(loadStats)
</script>

<style scoped>
.home { padding: 0; }
.stat-card { margin-bottom: 12px; }
.stat-row { display: flex; align-items: center; gap: 16px; }
.stat-icon { width: 56px; height: 56px; border-radius: 8px; color: #fff; display: flex; align-items: center; justify-content: center; }
.stat-info { flex: 1; }
.stat-label { color: #909399; font-size: 13.5px; }
.stat-value { font-size: 22.5px; font-weight: 600; color: #303133; margin-top: 4px; }
.panel { margin-top: 12px; }
.panel-head { display: flex; align-items: center; justify-content: space-between; }
.title { font-size: 16.5px; font-weight: 600; }
.quick-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
.quick-item { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 16px 8px; border: 1px solid #ebeef5; border-radius: 6px; text-decoration: none; color: #606266; transition: all .2s; }
.quick-item:hover { border-color: #409EFF; color: #409EFF; background: #ecf5ff; }
.quick-item span { font-size: 13.5px; }
</style>
