<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">品牌管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="品牌名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
        <el-button type="warning" :loading="updatingNum" @click="updateNum">刷新商品数</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="name" label="品牌名" min-width="160" show-overflow-tooltip />
    <el-table-column prop="enname" label="英文名" width="120" />
    <el-table-column prop="code" label="编码" width="120" />
    <el-table-column prop="amount" label="商品数" width="100" />
    <el-table-column prop="logo" label="Logo" width="80">
      <template #default="{ row }">
        <el-image v-if="row.logo" :src="row.logo" style="width:40px;height:40px" fit="cover" />
      </template>
    </el-table-column>
    <el-table-column prop="sort" label="排序" width="80" />
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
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
    :title="(editing ? '编辑' : '新增') + ' · 品牌'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'
import { ref } from 'vue'

const fields = [
  { key: 'name', label: '品牌名', type: 'text', required: true },
  { key: 'enname', label: '英文名', type: 'text' },
  { key: 'logo', label: 'Logo', type: 'text', placeholder: 'Logo URL' },
  { key: 'sort', label: '排序', type: 'number', default: 0 },
  { key: 'status', label: '状态', type: 'select', default: 1,
    options: [{ label: '启用', value: 1 }, { label: '停用', value: 0 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/goodsBrands/index',
  addUrl: '/admin/goodsBrands/add',
  editUrl: '/admin/goodsBrands/edit',
  delUrl: '/admin/goodsBrands/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})

const updatingNum = ref(false)
async function updateNum() {
  updatingNum.value = true
  try {
    await request.post('/admin/goodsBrands/updateNum', {})
    ElMessage.success('商品数已刷新')
    reload()
  } catch (e) {} finally { updatingNum.value = false }
}
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
