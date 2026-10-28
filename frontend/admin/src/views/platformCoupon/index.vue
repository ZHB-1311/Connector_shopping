<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">平台优惠券</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="优惠券名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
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
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
    <el-dialog v-model="dialogVisible" title="新增 · 平台优惠券" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="优惠券名" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="满减" :value="1" />
            <el-option label="折扣" :value="2" />
            <el-option label="立减" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="面值" prop="face_value"><el-input-number v-model="form.face_value" :controls="false" :precision="2" :min="0" style="width:100%" /></el-form-item>
        <el-form-item label="使用门槛" prop="min_price"><el-input-number v-model="form.min_price" :controls="false" :precision="2" :min="0" style="width:100%" /></el-form-item>
        <el-form-item label="发放总量" prop="total"><el-input-number v-model="form.total" :controls="false" :min="0" style="width:100%" /></el-form-item>
        <el-form-item label="开始时间" prop="start_time">
          <el-date-picker v-model="form.start_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width:100%" />
        </el-form-item>
        <el-form-item label="结束时间" prop="end_time">
          <el-date-picker v-model="form.end_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width:100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'

const fields = [
  { key: 'name', label: '优惠券名', type: 'text', required: true },
  { key: 'type', label: '类型', type: 'select', required: true, default: 1 },
  { key: 'face_value', label: '面值', type: 'number', required: true },
  { key: 'min_price', label: '使用门槛', type: 'number', default: 0 },
  { key: 'total', label: '发放总量', type: 'number', required: true, default: 100 },
  { key: 'start_time', label: '开始时间', type: 'datetime', required: true },
  { key: 'end_time', label: '结束时间', type: 'datetime', required: true }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, saving, form, formRef, formRules,
  load, reload, openForm, save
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
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
