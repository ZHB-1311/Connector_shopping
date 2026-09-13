<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">商户类型</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="类型名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="name" label="类型名" min-width="180" show-overflow-tooltip />
    <el-table-column prop="is_ensure" label="保证金" width="120">
      <template #default="{ row }">
        <el-tag :type="row.is_ensure === 1 ? 'warning' : 'info'">{{ row.is_ensure === 1 ? '有' : '无' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="ensure_amount" label="保证金金额" width="140" />
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 商户类型'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '类型名称', type: 'text', required: true },
  { key: 'is_ensure', label: '是否有保证金', type: 'select', required: true, default: 2,
    options: [{ label: '有', value: 1 }, { label: '无', value: 2 }] },
  { key: 'ensure_amount', label: '保证金金额', type: 'number', default: 0, precision: 2 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/sellerType/index',
  addUrl: '/admin/sellerType/add',
  editUrl: '/admin/sellerType/edit',
  delUrl: '/admin/sellerType/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
