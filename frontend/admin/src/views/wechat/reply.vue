<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">自动回复</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="关键词" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="keyword" label="关键词" min-width="160" show-overflow-tooltip />
    <el-table-column prop="type" label="类型" width="100">
      <template #default="{ row }">{{ typeLabel(row.type) }}</template>
    </el-table-column>
    <el-table-column prop="content" label="回复内容" min-width="200" show-overflow-tooltip />
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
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
    :title="(editing ? '编辑' : '新增') + ' · 自动回复'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'keyword', label: '关键词', type: 'text', required: true },
  { key: 'type', label: '类型', type: 'select', required: true, default: 1,
    options: [
      { label: '文字', value: 1 },
      { label: '图文', value: 2 },
      { label: '图片', value: 3 },
      { label: '语音', value: 4 }
    ] },
  { key: 'content', label: '回复内容', type: 'textarea', required: true, rows: 6 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '启用', value: 1 }, { label: '停用', value: 0 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/addons/wechat/admin.reply/keyword',
  listMethod: 'get',
  addUrl: '/addons/wechat/admin.reply/add',
  editUrl: '/addons/wechat/admin.reply/edit',
  delUrl: '/addons/wechat/admin.reply/del',
  delMethod: 'query',
  searchKey: 'keyword',
  formFields: fields
})

function typeLabel(t) {
  return ({ 1: '文字', 2: '图文', 3: '图片', 4: '语音' })[t] || t
}
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
