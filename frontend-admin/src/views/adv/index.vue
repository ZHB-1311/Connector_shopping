<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">广告管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="pic_url" label="图片" width="120">
      <template #default="{ row }">
        <el-image v-if="row.pic_url" :src="row.pic_url" style="width:80px;height:40px" fit="cover" />
      </template>
    </el-table-column>
    <el-table-column prop="name" label="标题" min-width="160" show-overflow-tooltip />
    <el-table-column prop="pos" label="广告位置" min-width="120" show-overflow-tooltip />
    <el-table-column prop="position" label="位置" width="90">
      <template #default="{ row }">{{ row.position === 1 ? '小程序' : 'PC' }}</template>
    </el-table-column>
    <el-table-column prop="type" label="链接方式" width="100">
      <template #default="{ row }">{{ row.type === 1 ? '商品' : '自定义' }}</template>
    </el-table-column>
    <el-table-column prop="target_url" label="链接地址" min-width="200" show-overflow-tooltip />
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
    :title="(editing ? '编辑' : '新增') + ' · 广告'" width="580px" :model="form"
    :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '标题', type: 'text', required: true },
  { key: 'pos', label: '广告位置', type: 'text', required: true },
  { key: 'size', label: '建议尺寸', type: 'text' },
  { key: 'position', label: '位置', type: 'select', required: true, default: 2,
    options: [{ label: '小程序', value: 1 }, { label: 'PC', value: 2 }] },
  { key: 'type', label: '链接方式', type: 'select', required: true, default: 2,
    options: [{ label: '指向商品', value: 1 }, { label: '自定义', value: 2 }] },
  { key: 'target_url', label: '链接地址', type: 'text' },
  { key: 'pic_url', label: '图片地址', type: 'text' },
  { key: 'sort', label: '排序值', type: 'number', default: 0 },
  { key: 'status', label: '是否显示', type: 'select', required: true, default: 1,
    options: [{ label: '显示', value: 1 }, { label: '隐藏', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/adv/index',
  addUrl: '/admin/adv/add',
  editUrl: '/admin/adv/edit',
  delUrl: '/admin/adv/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
