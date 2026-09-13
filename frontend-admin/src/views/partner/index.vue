<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">品牌&amp;伙伴管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="pic" label="图片" width="100">
      <template #default="{ row }">
        <el-image v-if="row.pic" :src="row.pic" style="width:60px;height:60px" fit="cover" />
      </template>
    </el-table-column>
    <el-table-column prop="name" label="名称" min-width="160" show-overflow-tooltip />
    <el-table-column prop="type" label="类型" width="120">
      <template #default="{ row }">{{ row.type === 1 ? '品牌' : '合作伙伴' }}</template>
    </el-table-column>
    <el-table-column prop="url" label="链接" min-width="200" show-overflow-tooltip />
    <el-table-column prop="sort" label="排序" width="80" />
    <el-table-column prop="status" label="状态" width="90">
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
    :title="(editing ? '编辑' : '新增') + ' · 品牌/伙伴'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'type', label: '类型', type: 'select', required: true, default: 1,
    options: [{ label: '品牌', value: 1 }, { label: '合作伙伴', value: 2 }] },
  { key: 'name', label: '名称', type: 'text', required: true },
  { key: 'pic', label: '图片', type: 'text', required: true },
  { key: 'url', label: '链接', type: 'text', required: true },
  { key: 'sort', label: '排序', type: 'number', required: true, default: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '显示', value: 1 }, { label: '隐藏', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/partner/index',
  addUrl: '/admin/partner/add',
  editUrl: '/admin/partner/edit',
  delUrl: '/admin/partner/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
