<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">商品属性模板</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="模板名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="name" label="模板名称" min-width="200" show-overflow-tooltip />
    <el-table-column prop="cid" label="分类ID" width="100">
      <template #default="{ row }">{{ cateName(row.cid) }}</template>
    </el-table-column>
    <el-table-column prop="value" label="属性值(JSON)" min-width="280" show-overflow-tooltip>
      <template #default="{ row }">
        <span style="color:#909399">{{ String(row.value || '').slice(0, 80) }}{{ (row.value || '').length > 80 ? '…' : '' }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="sort" label="排序" width="90" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 商品属性模板'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '模板名称', type: 'text', required: true },
  { key: 'cid', label: '所属分类', type: 'select', required: true, default: 0,
    placeholder: '选择分类',
    options: () => cates.value.map((c) => ({ label: c.name, value: c.id })) },
  { key: 'sort', label: '排序', type: 'number', required: true, default: 0, min: 0 },
  { key: 'value', label: '属性值', type: 'textarea', required: true, default: '', rows: 8,
    placeholder: 'JSON，例如 [{"name":"颜色","values":["红","蓝"]}]' }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/goodsAttr/index',
  addUrl: '/admin/goodsAttr/add',
  editUrl: '/admin/goodsAttr/edit',
  delUrl: '/admin/goodsAttr/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})

const cates = ref([])
function cateName(id) {
  const c = cates.value.find((x) => x.id === id)
  return c ? c.name : (id || '-')
}
onMounted(async () => {
  // useCrudPage 已自动调用 load()，这里只补充拉取分类
  try {
    const res = await request.get('/admin/goodsCate/index', { params: { page: 1, limit: 200 } })
    const arr = pickList(res)
    cates.value = arr
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
