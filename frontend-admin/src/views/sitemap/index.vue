<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">站点地图</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="站点名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="site_name" label="站点名称" min-width="160" show-overflow-tooltip />
    <el-table-column prop="site_url" label="站点URL" min-width="240" show-overflow-tooltip>
      <template #default="{ row }">
        <el-link v-if="row.site_url" :href="row.site_url" target="_blank" type="primary">{{ row.site_url }}</el-link>
      </template>
    </el-table-column>
    <el-table-column prop="sitemap_type" label="类型" width="100">
      <template #default="{ row }">{{ row.sitemap_type === 1 ? 'XML' : 'HTML' }}</template>
    </el-table-column>
    <el-table-column prop="change_freq" label="更新频率" width="100" />
    <el-table-column prop="priority" label="优先级" width="90" />
    <el-table-column prop="recent_days" label="近N天" width="90" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="last_generate_time" label="最近生成时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 站点地图'" width="560px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'site_name', label: '站点名称', type: 'text', required: true },
  { key: 'site_url', label: '站点URL', type: 'text', required: true, placeholder: 'http(s)://' },
  { key: 'sitemap_type', label: '类型', type: 'select', required: true, default: 1,
    options: [{ label: 'XML', value: 1 }, { label: 'HTML', value: 2 }] },
  { key: 'change_freq', label: '更新频率', type: 'select', required: true, default: 'daily',
    options: [
      { label: 'always', value: 'always' },
      { label: 'hourly', value: 'hourly' },
      { label: 'daily', value: 'daily' },
      { label: 'weekly', value: 'weekly' },
      { label: 'monthly', value: 'monthly' },
      { label: 'yearly', value: 'yearly' },
      { label: 'never', value: 'never' }
    ] },
  { key: 'priority', label: '优先级', type: 'number', required: true, default: 0.8, min: 0, max: 1 },
  { key: 'include_pages', label: '包含页面', type: 'text', required: true, default: '', placeholder: '页面路径，逗号分隔' },
  { key: 'recent_days', label: '最近N天', type: 'number', required: true, default: 30, min: 0 },
  { key: 'remark', label: '备注', type: 'textarea', required: true, default: '', rows: 2 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '启用', value: 1 }, { label: '禁用', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/sitemap/index',
  addUrl: '/admin/sitemap/add',
  editUrl: '/admin/sitemap/edit',
  delUrl: '/admin/sitemap/del',
  delMethod: 'query',
  searchKey: 'site_name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
