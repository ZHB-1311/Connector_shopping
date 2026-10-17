<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">求购管理</span>
      <el-tabs v-model="tab" class="tabs" @tab-change="reload">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="待审" name="wait" />
        <el-tab-pane label="开放中" name="open" />
        <el-tab-pane label="已关闭" name="closed" />
        <el-tab-pane label="已成交" name="done" />
        <el-tab-pane label="回收站" name="recycle" />
      </el-tabs>
      <div class="ops">
        <el-input v-model="keyword" placeholder="标题" clearable style="width: 200px" @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 250px)">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
      <el-table-column prop="product_name" label="商品" min-width="160" show-overflow-tooltip />
      <el-table-column label="数量/预算" width="150">
        <template #default="{ row }">
          <div>{{ row.qty || '—' }} 件</div>
          <div class="muted">{{ budgetText(row) }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="联系人" width="100" />
      <el-table-column prop="tel" label="电话" width="130" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)">{{ row.status_text || statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="creat_time" label="发布时间" width="170" />
      <el-table-column label="操作" width="300" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          <template v-if="Number(row.status) === 9">
            <el-button link type="success" @click="act(row, 'restore')">恢复</el-button>
            <el-button link type="danger" @click="forceDelete(row)">永久删除</el-button>
          </template>
          <template v-else>
            <el-button v-if="Number(row.status) === 1" link type="warning" @click="act(row, 'close')">关闭</el-button>
            <el-button v-if="[2, 3, 4].includes(Number(row.status))" link type="success" @click="act(row, 'reopen')">开放</el-button>
            <el-button link type="info" @click="act(row, 'recycle')">回收站</el-button>
          </template>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>

    <el-pagination
      class="pager"
      background
      layout="total, sizes, prev, pager, next"
      :total="total"
      :page-size="pageSize"
      :current-page="page"
      :page-sizes="[10, 20, 50, 100]"
      @size-change="(s) => { pageSize = s; page = 1; load() }"
      @current-change="(p) => { page = p; load() }"
    />

    <el-drawer v-model="detailVisible" title="求购详情" size="640px">
      <div v-if="info" class="detail">
        <div class="detail__warn">联系方式仅管理员可见</div>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="标题">{{ info.title }}</el-descriptions-item>
          <el-descriptions-item label="商品">{{ info.product_name }}</el-descriptions-item>
          <el-descriptions-item label="品牌 / 型号">{{ info.brand || '—' }} / {{ info.model || '—' }}</el-descriptions-item>
          <el-descriptions-item label="成色">{{ conditionText(info.condition_require) }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ info.qty }}</el-descriptions-item>
          <el-descriptions-item label="预算">{{ budgetText(info) }}</el-descriptions-item>
          <el-descriptions-item label="描述">{{ info.note || '—' }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{ info.name }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ info.status_text || statusText(info.status) }}</el-descriptions-item>
          <el-descriptions-item label="发布时间">{{ info.creat_time }}</el-descriptions-item>
        </el-descriptions>

        <h4 class="detail__h">联系方式</h4>
        <el-table :data="info.contacts || []" border size="small">
          <el-table-column label="类型" width="90">
            <template #default="{ row }">{{ contactLabel(row.type) }}</template>
          </el-table-column>
          <el-table-column prop="value" label="内容" />
        </el-table>

        <h4 class="detail__h">操作日志</h4>
        <el-table :data="info.logs || []" border size="small">
          <el-table-column prop="action" label="动作" width="120" />
          <el-table-column prop="summary" label="摘要" show-overflow-tooltip />
          <el-table-column prop="operator_role" label="角色" width="80">
            <template #default="{ row }">{{ Number(row.operator_role) === 2 ? '管理员' : '用户' }}</template>
          </el-table-column>
          <el-table-column prop="created_at" label="时间" width="160" />
        </el-table>
      </div>
    </el-drawer>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const tab = ref('all')

const detailVisible = ref(false)
const info = ref(null)

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/purchase/index', {
      params: { page: page.value, limit: pageSize.value, keyword: keyword.value, tab: tab.value }
    })
    list.value = res.list || []
    total.value = res.total || 0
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

async function openDetail(row) {
  detailVisible.value = true
  info.value = null
  try {
    const res = await request.get('/admin/purchase/detail', { params: { id: row.id } })
    info.value = res
  } catch (e) {
    detailVisible.value = false
  }
}

async function act(row, action) {
  const labels = { close: '确认关闭该需求？', reopen: '确认重新开放？', recycle: '确认移入回收站？', restore: '确认恢复？' }
  try {
    await ElMessageBox.confirm(labels[action] || '确认操作？', '提示', { type: 'warning' })
    await request.post(`/admin/purchase/${action}`, { id: row.id })
    ElMessage.success('操作成功')
    load()
  } catch (e) { /* 取消 */ }
}

async function forceDelete(row) {
  try {
    await ElMessageBox.confirm('将永久删除该需求及其联系方式，无法恢复。确认？', '永久删除', { type: 'error' })
    await request.post('/admin/purchase/forceDelete', { id: row.id })
    ElMessage.success('已永久删除')
    load()
  } catch (e) { /* 取消 */ }
}

function statusText(s) {
  return { 0: '待审核', 1: '开放中', 2: '已成交', 3: '审核未通过', 4: '已关闭', 9: '回收站' }[Number(s)] || '未知'
}
function statusType(s) {
  return { 0: 'info', 1: 'success', 2: 'primary', 3: 'danger', 4: 'info', 9: 'warning' }[Number(s)] || 'info'
}
function conditionText(c) {
  return { 1: '全新', 2: '二手', 3: '不限' }[Number(c)] || '不限'
}
function contactLabel(t) {
  return { 1: '电话', 2: '微信', 3: 'QQ' }[Number(t)] || '联系'
}
function budgetText(p) {
  const min = p?.budget_min
  const max = p?.budget_max
  if (min == null && max == null) return '面议'
  if (min != null && max != null) return `¥${min}–${max}`
  if (min != null) return `≥¥${min}`
  return `≤¥${max}`
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
.title { font-size: 16px; font-weight: 600; }
.tabs { flex: 1 1 auto; min-width: 320px; }
.ops { display: flex; gap: 8px; flex-wrap: wrap; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.muted { color: #909399; font-size: 12px; }
.detail__warn { margin-bottom: 10px; padding: 8px 12px; border-radius: 4px; background: #fdf6ec; color: #b88230; font-size: 12px; }
.detail__h { margin: 18px 0 8px; font-size: 14px; font-weight: 600; }
</style>
