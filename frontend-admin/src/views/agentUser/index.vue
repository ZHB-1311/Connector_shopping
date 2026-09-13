<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">分销员</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="搜索关键词" clearable style="width:240px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="user_id" label="用户ID" width="100" />
      <el-table-column prop="realname" label="姓名" width="120" />
      <el-table-column prop="phone" label="手机号" width="130" />
      <el-table-column prop="level_name" label="等级" width="120" />
      <el-table-column prop="commission" label="总佣金" width="110">
        <template #default="{ row }">¥{{ row.commission || 0 }}</template>
      </el-table-column>
      <el-table-column prop="total_amount" label="分销总额" width="120">
        <template #default="{ row }">¥{{ row.total_amount || 0 }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="加入时间" width="170" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          <el-button link type="warning" @click="openLevel(row)">等级</el-button>
          <el-button link type="success" @click="openOrder(row)">分销订单</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <el-dialog v-model="detailVisible" title="下级分销员" width="720px" destroy-on-close>
      <el-table :data="lowerList" border stripe max-height="420">
        <el-table-column prop="user_id" label="用户ID" width="100" />
        <el-table-column prop="realname" label="姓名" width="120" />
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column prop="level_name" label="等级" width="120" />
        <el-table-column prop="commission" label="佣金" width="110" />
        <el-table-column prop="create_time" label="加入时间" min-width="160" />
      </el-table>
    </el-dialog>

    <el-dialog v-model="levelVisible" title="调整分销等级" width="420px">
      <el-form label-width="90px">
        <el-form-item label="当前等级">{{ levelForm.current_name || '-' }}</el-form-item>
        <el-form-item label="目标等级">
          <el-select v-model="levelForm.level_id" placeholder="请选择" style="width:100%">
            <el-option v-for="l in levels" :key="l.id" :label="l.name" :value="l.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="levelVisible = false">取消</el-button>
        <el-button type="primary" :loading="levelSaving" @click="submitLevel">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="orderVisible" title="分销订单" width="820px" destroy-on-close>
      <el-table :data="orderList" border stripe max-height="460">
        <el-table-column prop="order_no" label="订单号" min-width="170" show-overflow-tooltip />
        <el-table-column prop="user_id" label="用户ID" width="90" />
        <el-table-column prop="order_price" label="订单金额" width="110" />
        <el-table-column prop="commission" label="佣金" width="110" />
        <el-table-column prop="create_time" label="下单时间" min-width="160" />
      </el-table>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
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

async function load() {
  loading.value = true
  try {
    const res = await request.get('/addons/agent/admin.agentUser/index', {
      params: { page: page.value, limit: pageSize.value, keyword: keyword.value }
    })
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

const detailVisible = ref(false)
const lowerList = ref([])
async function openDetail(row) {
  lowerList.value = []
  detailVisible.value = true
  try {
    const res = await request.get('/addons/agent/admin.agentUser/detail', { params: { user_id: row.user_id } })
    lowerList.value = pickList(res)
  } catch (e) {}
}

const levelVisible = ref(false)
const levelSaving = ref(false)
const levels = ref([])
const levelForm = ref({ user_id: 0, level_id: '', current_name: '' })
async function loadLevels() {
  if (levels.value.length) return
  try {
    const res = await request.get('/addons/agent/admin.agentLevel/index', { params: { page: 1, limit: 100 } })
    levels.value = pickList(res)
  } catch (e) {}
}
function openLevel(row) {
  loadLevels()
  levelForm.value = { user_id: row.user_id, level_id: row.level_id || '', current_name: row.level_name }
  levelVisible.value = true
}
async function submitLevel() {
  if (!levelForm.value.level_id) return ElMessage.warning('请选择等级')
  levelSaving.value = true
  try {
    await request.post('/addons/agent/admin.agentUser/level', { user_id: levelForm.value.user_id, level_id: levelForm.value.level_id })
    ElMessage.success('设置成功')
    levelVisible.value = false
    load()
  } catch (e) {} finally { levelSaving.value = false }
}

const orderVisible = ref(false)
const orderList = ref([])
async function openOrder(row) {
  orderList.value = []
  orderVisible.value = true
  try {
    const res = await request.get('/addons/agent/admin.agentUser/order', { params: { user_id: row.user_id, page: 1, limit: 100 } })
    orderList.value = pickList(res)
  } catch (e) {}
}

const statusMap = { 1: '正常', 0: '冻结' }
const statusLabel = (s) => statusMap[s] ?? '-'
const statusTag = (s) => (s === 1 ? 'success' : 'info')

async function remove(row) {
  const uid = row?.user_id ?? row?.id
  if (uid === undefined) return
  try {
    await ElMessageBox.confirm('确定删除该分销员？', '提示', { type: 'warning' })
  } catch (e) { return }
  try {
    await request.get('/addons/agent/admin.agentUser/del', { params: { user_id: uid } })
    ElMessage.success('删除成功')
    load()
  } catch (e) { /* ignore */ }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
