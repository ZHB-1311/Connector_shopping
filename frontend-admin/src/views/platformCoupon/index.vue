<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">平台优惠券</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="优惠券名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="name" label="优惠券名" min-width="160" show-overflow-tooltip />
    <el-table-column prop="type" label="类型" width="100">
      <template #default="{ row }">{{ typeLabel(row.type) }}</template>
    </el-table-column>
    <el-table-column prop="face_value" label="面值" width="100">
      <template #default="{ row }">¥{{ row.face_value || 0 }}</template>
    </el-table-column>
    <el-table-column prop="min_price" label="门槛" width="100">
      <template #default="{ row }">¥{{ row.min_price || 0 }}</template>
    </el-table-column>
    <el-table-column prop="total" label="发放总量" width="100" />
    <el-table-column prop="receive" label="已领取" width="100" />
    <el-table-column prop="start_time" label="开始时间" width="170" />
    <el-table-column prop="end_time" label="结束时间" width="170" />
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="100" fixed="right">
      <template #default="{ row }">
        <el-button link type="warning" @click="close(row)">关闭</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 平台优惠券'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '优惠券名', type: 'text', required: true },
  { key: 'type', label: '类型', type: 'select', required: true, default: 1,
    options: [{ label: '满减', value: 1 }, { label: '折扣', value: 2 }, { label: '立减', value: 3 }] },
  { key: 'face_value', label: '面值', type: 'number', required: true, min: 0, precision: 2 },
  { key: 'min_price', label: '使用门槛', type: 'number', default: 0, min: 0, precision: 2 },
  { key: 'total', label: '发放总量', type: 'number', required: true, default: 100, min: 0 },
  { key: 'start_time', label: '开始时间', type: 'datetime', required: true },
  { key: 'end_time', label: '结束时间', type: 'datetime', required: true }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, onPagerChange, openForm, save
} = useCrudPage({
  listUrl: '/addons/coupon/admin.platform/index',
  addUrl: '/addons/coupon/admin.platform/add',
  delUrl: '/addons/coupon/admin.platform/close',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})

const typeMap = { 1: '满减', 2: '折扣', 3: '立减' }
const typeLabel = (t) => typeMap[t] || '-'
const statusMap = { 1: '进行中', 2: '未开始', 3: '已结束' }
const statusLabel = (s) => statusMap[s] || '-'
const statusTag = (s) => (s === 1 ? 'success' : 'info')

async function close(row) {
  if (row?.id === undefined) return
  try {
    await ElMessageBox.confirm('确定关闭该优惠券？', '提示', { type: 'warning' })
  } catch (e) { return }
  try {
    await request.get('/addons/coupon/admin.platform/close', { params: { id: row.id } })
    ElMessage.success('关闭成功')
    load()
  } catch (e) { /* ignore */ }
}
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
