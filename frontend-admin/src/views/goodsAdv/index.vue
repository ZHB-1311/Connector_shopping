<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">商品广告栏</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="广告名/商户ID" clearable style="width:240px"
          @keyup.enter="reload" @clear="reload" />
        <el-select v-model="filterStatus" placeholder="状态" clearable style="width:140px" @change="reload">
          <el-option label="待审核" :value="1" />
          <el-option label="已通过" :value="2" />
          <el-option label="已拒绝" :value="3" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
        <el-button type="success" :disabled="!selectedIds.length" @click="batch('approve')">批量通过</el-button>
        <el-button type="warning" :disabled="!selectedIds.length" @click="batch('reject')">批量拒绝</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)"
      @selection-change="onSelectionChange">
      <el-table-column type="selection" width="46" />
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="pic_url" label="广告图" width="100">
        <template #default="{ row }">
          <el-image v-if="row.pic_url" :src="row.pic_url" style="width:80px;height:50px" fit="cover" :preview-src-list="[row.pic_url]" preview-teleported />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="广告名" min-width="200" show-overflow-tooltip />
      <el-table-column prop="seller_id" label="商户ID" width="100" />
      <el-table-column prop="target_url" label="跳转链接" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <el-link v-if="row.target_url" :href="row.target_url" target="_blank" type="primary">{{ row.target_url }}</el-link>
          <span v-else style="color:#909399">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="size" label="尺寸" width="120" />
      <el-table-column prop="sort" label="排序" width="110">
        <template #default="{ row }">
          <el-input-number :model-value="row.sort" :controls="false" :min="0" size="small"
            style="width:80px" @change="(v) => updateSort(row, v)" />
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="创建时间" width="170" />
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

// 注意：后端控制器类 GoodsAdv 的列表方法叫 `list`（不是 `index`），
// 菜单 auth=goodsAdv/index 是错误路由，实际可用接口为 /admin/goodsAdv/list。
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
    const res = await request.post('/admin/goodsAdv/list', body)
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

const selectedIds = ref([])
function onSelectionChange(rows) { selectedIds.value = rows.map(r => r.id) }

async function batch(action) {
  if (!selectedIds.value.length) return ElMessage.warning('请先勾选记录')
  try {
    await request.post('/admin/goodsAdv/batch', {
      ids: selectedIds.value.join(','),
      action
    })
    ElMessage.success('操作成功')
    selectedIds.value = []
    load()
  } catch (e) {}
}

async function updateSort(row, sort) {
  if (sort === null || sort === undefined || sort === row.sort) return
  try {
    await request.post('/admin/goodsAdv/updateSort', { id: row.id, sort })
    ElMessage.success('排序已更新')
    load()
  } catch (e) {}
}

async function approve(row) {
  try { await ElMessageBox.confirm('确定通过该广告？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/goodsAdv/approve', { id: row.id })
    ElMessage.success('已通过')
    load()
  } catch (e) {}
}

async function reject(row) {
  try { await ElMessageBox.confirm('确定拒绝该广告？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/goodsAdv/reject', { id: row.id })
    ElMessage.success('已拒绝')
    load()
  } catch (e) {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该广告？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/goodsAdv/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

function statusLabel(s) {
  return ({ 1: '待审核', 2: '已通过', 3: '已拒绝' })[s] || s
}
function statusTag(s) {
  return s === 2 ? 'success' : (s === 1 ? 'warning' : 'info')
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
