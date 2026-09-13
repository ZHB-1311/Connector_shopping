<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">会员卡管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="卡名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="name" label="卡名" min-width="160" show-overflow-tooltip />
    <el-table-column prop="price" label="价格" width="100">
      <template #default="{ row }">¥{{ row.price || 0 }}</template>
    </el-table-column>
    <el-table-column prop="duration" label="时长/月" width="100" />
    <el-table-column prop="discount" label="折扣" width="80" />
    <el-table-column prop="sort" label="排序" width="80" />
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 会员卡'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '卡名', type: 'text', required: true },
  { key: 'price', label: '价格', type: 'number', required: true, default: 0, precision: 2, min: 0 },
  { key: 'duration', label: '时长', type: 'number', required: true, default: 1, min: 1 },
  { key: 'discount', label: '折扣', type: 'number', default: 10, precision: 2, min: 0 },
  { key: 'description', label: '描述', type: 'textarea', rows: 2 },
  { key: 'sort', label: '排序', type: 'number', default: 0 },
  { key: 'status', label: '状态', type: 'select', default: 1,
    options: [{ label: '启用', value: 1 }, { label: '停用', value: 0 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/addons/vip/admin.index/index',
  addUrl: '/addons/vip/admin.index/add',
  editUrl: '/addons/vip/admin.index/edit',
  delUrl: '/addons/vip/admin.index/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
