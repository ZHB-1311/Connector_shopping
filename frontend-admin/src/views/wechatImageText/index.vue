<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">图文管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
    <el-table-column prop="author" label="作者" width="120" />
    <el-table-column prop="url" label="链接" min-width="200" show-overflow-tooltip />
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 图文'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'author', label: '作者', type: 'text' },
  { key: 'digest', label: '摘要', type: 'textarea', rows: 2 },
  { key: 'content', label: '正文', type: 'textarea', rows: 6 },
  { key: 'url', label: '原文链接', type: 'text', placeholder: 'https://' },
  { key: 'thumb_url', label: '缩略图URL', type: 'text' }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/addons/wechat/admin.imageText/index',
  listMethod: 'get',
  addUrl: '/addons/wechat/admin.imageText/add',
  editUrl: '/addons/wechat/admin.imageText/edit',
  delUrl: '/addons/wechat/admin.imageText/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
