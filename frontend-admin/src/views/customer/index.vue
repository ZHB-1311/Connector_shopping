<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">客户案例</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="客户名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="img" label="Logo" width="90">
      <template #default="{ row }">
        <el-image v-if="row.img" :src="row.img" style="width:48px;height:48px" fit="cover" :preview-src-list="[row.img]" preview-teleported />
      </template>
    </el-table-column>
    <el-table-column prop="name" label="客户名称" min-width="180" show-overflow-tooltip />
    <el-table-column prop="cont" label="描述" min-width="240" show-overflow-tooltip />
    <el-table-column prop="url" label="链接" min-width="180" show-overflow-tooltip>
      <template #default="{ row }">
        <el-link v-if="row.url" :href="row.url" target="_blank" type="primary">{{ row.url }}</el-link>
      </template>
    </el-table-column>
    <el-table-column prop="type" label="类型" width="100">
      <template #default="{ row }">{{ row.type === 1 ? '图片' : '文字' }}</template>
    </el-table-column>
    <el-table-column prop="ord1" label="排序" width="80" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '显示' : '隐藏' }}</el-tag>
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
    :title="(editing ? '编辑' : '新增') + ' · 客户案例'" width="560px" :model="form"
    :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '客户名称', type: 'text', required: true },
  { key: 'cont', label: '描述', type: 'textarea', required: true, rows: 3 },
  { key: 'img', label: 'Logo URL', type: 'text', required: true },
  { key: 'url', label: '链接', type: 'text', required: true },
  { key: 'type', label: '类型', type: 'select', required: true, default: 1,
    options: [{ label: '图片', value: 1 }, { label: '文字', value: 2 }] },
  { key: 'ord1', label: '排序', type: 'number', required: true, default: 0, min: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '显示', value: 1 }, { label: '隐藏', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/customer/index',
  addUrl: '/admin/customer/add',
  editUrl: '/admin/customer/edit',
  delUrl: '/admin/customer/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
