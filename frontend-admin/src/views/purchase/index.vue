<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">求购信息</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
    <el-table-column prop="product" label="产品描述" min-width="240" show-overflow-tooltip />
    <el-table-column prop="province" label="地区" width="120">
      <template #default="{ row }">{{ [row.province, row.city, row.county].filter(Boolean).join(' / ') }}</template>
    </el-table-column>
    <el-table-column prop="name" label="联系人" width="100" />
    <el-table-column prop="tel" label="电话" width="130" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="up_time" label="发布时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 求购信息'" width="720px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'product', label: '产品描述', type: 'textarea', required: true, default: '', rows: 3 },
  { key: 'pics', label: '图片', type: 'textarea', required: true, default: '', rows: 2, placeholder: '图片URL，逗号分隔' },
  { key: 'province', label: '省', type: 'text', required: true, default: '' },
  { key: 'city', label: '市', type: 'text', required: true, default: '' },
  { key: 'county', label: '区/县', type: 'text', required: true, default: '' },
  { key: 'address', label: '地址', type: 'text', required: true, default: '' },
  { key: 'fapiao', label: '是否含发票', type: 'select', required: true, default: 0,
    options: [{ label: '是', value: 1 }, { label: '否', value: 0 }] },
  { key: 'name', label: '联系人', type: 'text', required: true, default: '' },
  { key: 'sex', label: '性别', type: 'select', required: true, default: 1,
    options: [{ label: '男', value: 1 }, { label: '否', value: 2 }] },
  { key: 'tel', label: '电话', type: 'text', required: true, default: '' },
  { key: 'qq', label: 'QQ', type: 'text', required: true, default: '' },
  { key: 'wechat', label: '微信', type: 'text', required: true, default: '' },
  { key: 'note', label: '备注', type: 'textarea', required: true, default: '', rows: 2 },
  { key: 'ord', label: '排序', type: 'number', required: true, default: 0, min: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '上架', value: 1 }, { label: '下架', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/purchase/index',
  addUrl: '/admin/purchase/add',
  editUrl: '/admin/purchase/edit',
  delUrl: '/admin/purchase/del',
  delMethod: 'body', // 后端 input('post.id')
  searchKey: 'title',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
