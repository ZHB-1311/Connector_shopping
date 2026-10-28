<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">入驻申请</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="商户名/电话" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="seller_name" label="申请商户名" min-width="200" show-overflow-tooltip />
      <el-table-column prop="contacts" label="联系人" width="120" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column prop="apply_type" label="申请类型" width="100">
        <template #default="{ row }">{{ row.apply_type === 1 ? '个人' : '企业' }}</template>
      </el-table-column>
      <el-table-column prop="cate_id" label="分类" width="100" />
      <el-table-column prop="business_pic" label="营业执照" width="100">
        <template #default="{ row }">
          <el-image v-if="row.business_pic" :src="row.business_pic" style="width:40px;height:40px" fit="cover" :preview-src-list="[row.business_pic]" preview-teleported />
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="applyStatusTag(row.status)">{{ applyStatusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="申请时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          <el-button v-if="row.status === 1" link type="success" @click="pass(row)">通过</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <el-dialog v-model="detailVisible" title="入驻申请详情" width="640px" destroy-on-close>
      <el-descriptions v-if="current" :column="2" border>
        <el-descriptions-item label="ID">{{ current.id }}</el-descriptions-item>
        <el-descriptions-item label="申请时间">{{ current.create_time }}</el-descriptions-item>
        <el-descriptions-item label="商户名">{{ current.seller_name }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ current.contacts }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ current.phone }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ current.apply_type === 1 ? '个人' : '企业' }}</el-descriptions-item>
        <el-descriptions-item label="分类ID">{{ current.cate_id }}</el-descriptions-item>
        <el-descriptions-item label="类型ID">{{ current.type_id }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ applyStatusLabel(current.status) }}</el-descriptions-item>
        <el-descriptions-item label="初始账号">{{ current.init_account }}</el-descriptions-item>
        <el-descriptions-item label="身份证正面" :span="2">
          <el-image v-if="current.id_card_front" :src="current.id_card_front" style="width:120px;height:80px" fit="cover" :preview-src-list="[current.id_card_front]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="身份证背面" :span="2">
          <el-image v-if="current.id_card_back" :src="current.id_card_back" style="width:120px;height:80px" fit="cover" :preview-src-list="[current.id_card_back]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="营业执照" :span="2">
          <el-image v-if="current.business_pic" :src="current.business_pic" style="width:160px;height:100px" fit="cover" :preview-src-list="[current.business_pic]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="付款凭证" :span="2">
          <el-image v-if="current.payment_pic" :src="current.payment_pic" style="width:160px;height:100px" fit="cover" :preview-src-list="[current.payment_pic]" preview-teleported />
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ current.remark }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')

const detailVisible = ref(false)
const current = ref(null)

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.keyword = keyword.value
    const res = await request.post('/admin/seller/apply', body)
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

async function pass(row) {
  try { await ElMessageBox.confirm('确定通过该入驻申请？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/seller/pass', { id: row.id })
    ElMessage.success('已通过')
    load()
  } catch (e) {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该申请？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/seller/delApply', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

function applyStatusLabel(s) {
  return ({ 1: '待审核', 2: '已通过', 3: '已拒绝' })[s] || s
}
function applyStatusTag(s) {
  return s === 1 ? 'warning' : (s === 2 ? 'success' : 'info')
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
