<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">砍价商品</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="商品名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-select v-model="type" placeholder="全部状态" clearable style="width:140px" @change="reload">
          <el-option label="待审核" :value="4" />
          <el-option label="进行中" :value="2" />
          <el-option label="已结束" :value="3" />
          <el-option label="已下架" :value="6" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="商品名" min-width="200" show-overflow-tooltip />
      <el-table-column prop="price" label="原价" width="100">
        <template #default="{ row }">¥{{ row.price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="floor_price" label="底价" width="100">
        <template #default="{ row }">¥{{ row.floor_price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="bargain_num" label="砍价次数" width="100" />
      <el-table-column prop="check_status" label="审核" width="100">
        <template #default="{ row }">
          <el-tag :type="checkTag(row.check_status)" size="small">{{ checkLabel(row.check_status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="is_show" label="上架" width="90">
        <template #default="{ row }">
          <el-tag :type="row.is_show === 1 ? 'success' : 'info'" size="small">{{ row.is_show === 1 ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="活动" width="90">
        <template #default="{ row }">
          <el-tag size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="创建时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.check_status === 1" link type="success" @click="doCheck(row, 1)">通过</el-button>
          <el-button v-if="row.check_status === 1" link type="warning" @click="doCheck(row, 2)">拒绝</el-button>
          <el-button v-if="row.is_show === 1" link type="danger" @click="unshelf(row)">下架</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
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
const type = ref('')

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.name = keyword.value
    if (type.value) body.type = type.value
    const res = await request.post('/addons/bargain/admin.goods/index', body)
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

async function doCheck(row, status) {
  let reason = ''
  if (status === 2) {
    try {
      const r = await ElMessageBox.prompt('请输入拒绝原因', '拒绝审核', { inputType: 'textarea', inputValidator: (v) => !!v || '请填写原因' })
      reason = r.value
    } catch (e) { return }
  } else {
    try { await ElMessageBox.confirm('确定通过该砍价商品？', '提示', { type: 'warning' }) } catch (e) { return }
  }
  try {
    await request.post('/addons/bargain/admin.goods/check', { id: [row.id], status, reason })
    ElMessage.success('操作成功')
    load()
  } catch (e) { /* ignore */ }
}

async function unshelf(row) {
  try { await ElMessageBox.confirm('确定强制下架该商品？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/addons/bargain/admin.goods/unshelf', { id: [row.id] })
    ElMessage.success('已下架')
    load()
  } catch (e) { /* ignore */ }
}

const checkMap = { 1: '待审核', 2: '已通过', 3: '已拒绝' }
const checkLabel = (s) => checkMap[s] || '-'
const checkTag = (s) => (s === 2 ? 'success' : (s === 3 ? 'danger' : 'warning'))
function statusLabel(s) {
  return ({ 1: '未开始', 2: '进行中', 3: '已结束' })[s] || s
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
