<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">运费模板</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="模板名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="name" label="运费模板名" min-width="180" show-overflow-tooltip />
    <el-table-column prop="type" label="计费方式" width="120">
      <template #default="{ row }">{{ ({ 1: '按重量', 2: '按件数', 3: '按体积' })[row.type] || row.type }}</template>
    </el-table-column>
    <el-table-column prop="sort" label="排序" width="80" />
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 运费模板'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '运费模板名', type: 'text', required: true },
  { key: 'type', label: '计费方式', type: 'select', required: true, default: 1,
    options: [{ label: '按重量', value: 1 }, { label: '按件数', value: 2 }, { label: '按体积', value: 3 }] },
  { key: 'sort', label: '排序值', type: 'number', required: true, default: 0 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/shipping/index',
  addUrl: '/admin/shipping/add',
  editUrl: '/admin/shipping/edit',
  delUrl: '/admin/shipping/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
