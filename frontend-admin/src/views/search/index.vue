<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">热搜管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="关键词" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="word" label="热搜词" min-width="220" show-overflow-tooltip />
    <el-table-column prop="url" label="跳转链接" min-width="240" show-overflow-tooltip>
      <template #default="{ row }">
        <el-link v-if="row.url" :href="row.url" target="_blank" type="primary">{{ row.url }}</el-link>
        <span v-else style="color:#909399">-</span>
      </template>
    </el-table-column>
    <el-table-column prop="sort" label="排序" width="100" />
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 热搜词'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'word', label: '热搜词', type: 'text', required: true },
  { key: 'url', label: '跳转链接', type: 'text', required: true, default: '', placeholder: 'http(s)://' },
  { key: 'sort', label: '排序', type: 'number', required: true, default: 0, min: 0 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  // 后端控制器类名为 HotSearch，但菜单 auth=search/index 是错误路由；
  // 实际可用接口为 /admin/hotSearch/index。
  listUrl: '/admin/hotSearch/index',
  addUrl: '/admin/hotSearch/add',
  editUrl: '/admin/hotSearch/edit',
  delUrl: '/admin/hotSearch/del',
  delMethod: 'query',
  searchKey: 'word',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
