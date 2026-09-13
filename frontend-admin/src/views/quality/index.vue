<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">营业执照审核</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="商户名/联系人" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-select v-model="filterStatus" placeholder="状态" clearable style="width:140px" @change="reload">
          <el-option label="待审核" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已拒绝" :value="3" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="business_pic" label="营业执照" width="120">
        <template #default="{ row }">
          <el-image v-if="row.business_pic" :src="row.business_pic" style="width:80px;height:50px" fit="cover" :preview-src-list="[row.business_pic]" preview-teleported />
        </template>
      </el-table-column>
      <el-table-column prop="seller_name" label="商户名" min-width="200" show-overflow-tooltip />
      <el-table-column prop="contacts" label="联系人" width="120" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column prop="id_card_no" label="身份证号" min-width="160" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="提交时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 1" link type="success" @click="approve(row)">通过</el-button>
          <el-button v-if="row.status === 1" link type="warning" @click="reject(row)">拒绝</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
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
const filterStatus = ref('')

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.keyword = keyword.value
    if (filterStatus.value) body.status = filterStatus.value
    const res = await request.post('/admin/quality/index', body)
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

async function approve(row) {
  try { await ElMessageBox.confirm('确定通过该营业执照审核？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/quality/pass', { id: row.id, status: 1 })
    ElMessage.success('已通过')
    load()
  } catch (e) {}
}

async function reject(row) {
  let reason = ''
  try {
    const r = await ElMessageBox.prompt('请输入拒绝原因', '拒绝审核', {
      type: 'warning',
      inputType: 'textarea',
      inputValidator: (v) => !!v || '请填写原因'
    })
    reason = r.value
  } catch (e) { return }
  try {
    await request.post('/admin/quality/pass', { id: row.id, status: 2, note: reason })
    ElMessage.success('已拒绝')
    load()
  } catch (e) {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该审核记录？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/quality/delApply', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

function statusLabel(s) {
  return ({ 1: '待审核', 2: '已通过', 3: '已拒绝' })[s] || s
}
function statusTag(s) {
  return s === 1 ? 'warning' : (s === 2 ? 'success' : 'info')
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
