<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">积分订单</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="搜索关键词" clearable style="width:240px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="order_no" label="订单号" min-width="180" show-overflow-tooltip />
      <el-table-column prop="user_id" label="用户ID" width="100" />
      <el-table-column prop="goods_name" label="商品" min-width="160" show-overflow-tooltip />
      <el-table-column prop="integral" label="积分" width="100" />
      <el-table-column prop="price" label="加价" width="100">
        <template #default="{ row }">¥{{ row.price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="兑换时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row)">详情</el-button>
          <el-button v-if="row.status === 1" link type="success" @click="openExpress(row)">发货</el-button>
          <el-button v-if="row.status === 2" link type="warning" @click="complete(row)">完成</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <el-dialog v-model="detailVisible" title="积分订单详情" width="680px" destroy-on-close>
      <el-descriptions v-if="current" :column="2" border>
        <el-descriptions-item label="订单号">{{ current.order_no }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ current.user_id }}</el-descriptions-item>
        <el-descriptions-item label="商品">{{ current.goods_name }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ statusLabel(current.status) }}</el-descriptions-item>
        <el-descriptions-item label="积分">{{ current.integral }}</el-descriptions-item>
        <el-descriptions-item label="加价">¥{{ current.price }}</el-descriptions-item>
        <el-descriptions-item label="收货人">{{ current.name }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ current.tel }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ [current.province, current.city, current.county, current.address].filter(Boolean).join(' ') }}</el-descriptions-item>
        <el-descriptions-item label="快递公司">{{ current.express_name }}</el-descriptions-item>
        <el-descriptions-item label="快递单号">{{ current.express_no }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="expressVisible" title="订单发货" width="460px">
      <el-form label-width="90px">
        <el-form-item label="快递公司"><el-input v-model="expressForm.express_name" /></el-form-item>
        <el-form-item label="快递单号"><el-input v-model="expressForm.express_no" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="expressVisible = false">取消</el-button>
        <el-button type="primary" :loading="expressSaving" @click="submitExpress">确定</el-button>
      </template>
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
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.keyword = keyword.value
    const res = await request.post('/addons/integral/admin.order/index', body)
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

const statusMap = { 1: '待发货', 2: '已发货', 3: '已完成', 4: '已取消' }
const statusLabel = (s) => statusMap[s] || '-'
const statusTag = (s) => (s === 1 ? 'warning' : s === 2 ? 'success' : 'info')

const detailVisible = ref(false)
const current = ref(null)
async function openDetail(row) {
  current.value = row
  detailVisible.value = true
  try {
    const res = await request.get('/addons/integral/admin.order/detail', { params: { id: row.id } })
    if (res && typeof res === 'object') current.value = { ...row, ...res }
  } catch (e) {}
}

const expressVisible = ref(false)
const expressSaving = ref(false)
const expressForm = ref({ id: 0, express_name: '', express_no: '' })
function openExpress(row) {
  expressForm.value = { id: row.id, express_name: '', express_no: '' }
  expressVisible.value = true
}
async function submitExpress() {
  if (!expressForm.value.express_no) return ElMessage.warning('请填写快递单号')
  expressSaving.value = true
  try {
    await request.post('/addons/integral/admin.order/express', { ...expressForm.value })
    ElMessage.success('发货成功')
    expressVisible.value = false
    load()
  } catch (e) {} finally { expressSaving.value = false }
}

async function complete(row) {
  try { await ElMessageBox.confirm('确定将该订单标记为已完成？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/addons/integral/admin.order/complete', { params: { id: row.id } })
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
