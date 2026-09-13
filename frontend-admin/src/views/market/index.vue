<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">市场情报</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
    <el-table-column prop="source" label="来源" width="140" show-overflow-tooltip />
    <el-table-column prop="type" label="类型" width="120">
      <template #default="{ row }">
        <el-tag size="small">{{ typeLabel(row.type) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="priority" label="优先级" width="100">
      <template #default="{ row }">
        <el-tag size="small" :type="prioTag(row.priority)">{{ prioLabel(row.priority) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="publish_time" label="发布时间" width="170" />
    <el-table-column prop="expire_time" label="过期时间" width="170" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 市场情报'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'source', label: '来源', type: 'text', required: true, default: '' },
  { key: 'type', label: '类型', type: 'select', required: true, default: 'general',
    options: [
      { label: '综合', value: 'general' },
      { label: '价格', value: 'price' },
      { label: '供需', value: 'supply' },
      { label: '政策', value: 'policy' },
      { label: '其它', value: 'other' }
    ] },
  { key: 'priority', label: '优先级', type: 'select', required: true, default: 'medium',
    options: [
      { label: '高', value: 'high' },
      { label: '中', value: 'medium' },
      { label: '低', value: 'low' }
    ] },
  { key: 'content', label: '内容', type: 'textarea', required: true, default: '', rows: 6 },
  { key: 'publish_time', label: '发布时间', type: 'datetime', required: true, default: '' },
  { key: 'expire_time', label: '过期时间', type: 'datetime', required: true, default: '' },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '启用', value: 1 }, { label: '禁用', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/marketIntelligence/index',
  addUrl: '/admin/marketIntelligence/add',
  editUrl: '/admin/marketIntelligence/edit',
  delUrl: '/admin/marketIntelligence/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})

const typeMap = { general: '综合', price: '价格', supply: '供需', policy: '政策', other: '其它' }
const typeLabel = (t) => typeMap[t] || t || '-'
const prioMap = { high: '高', medium: '中', low: '低' }
const prioLabel = (p) => prioMap[p] || p || '-'
const prioTag = (p) => p === 'high' ? 'danger' : (p === 'low' ? 'info' : 'warning')
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
