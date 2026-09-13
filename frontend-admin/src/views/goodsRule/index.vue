<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">商品规格模板</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="规格项" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="cid" label="分类" width="140">
      <template #default="{ row }">{{ cateName(row.cid) }}</template>
    </el-table-column>
    <el-table-column prop="brand_id" label="品牌ID" width="100" />
    <el-table-column prop="goods_id" label="商品ID" width="100" />
    <el-table-column label="规格项" min-width="320">
      <template #default="{ row }">
        <el-tag v-for="(v, k) in itemTags(row)" :key="k" size="small" style="margin:2px 4px">{{ v }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="rules" label="rules" min-width="200" show-overflow-tooltip>
      <template #default="{ row }">
        <span style="color:#909399">{{ String(row.rules || '').slice(0, 60) }}{{ (row.rules || '').length > 60 ? '…' : '' }}</span>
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
    :title="(editing ? '编辑' : '新增') + ' · 商品规格模板'" width="780px"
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
  { key: 'cid', label: '所属分类', type: 'select', required: true, default: 0,
    placeholder: '选择分类',
    options: () => cates.value.map((c) => ({ label: c.name, value: c.id })) },
  { key: 'brand_id', label: '品牌ID', type: 'number', required: true, default: 0, min: 0 },
  { key: 'goods_id', label: '商品ID', type: 'number', required: true, default: 0, min: 0 },
  { key: 'rules', label: '规则内容', type: 'textarea', required: true, default: '', rows: 6,
    placeholder: 'JSON，例如 [{"name":"颜色","values":["红","蓝"]}]' },
  { key: 'item0', label: 'item0', type: 'text', required: true, default: '' },
  { key: 'item1', label: 'item1', type: 'text', required: true, default: '' },
  { key: 'item2', label: 'item2', type: 'text', required: true, default: '' },
  { key: 'item3', label: 'item3', type: 'text', required: true, default: '' },
  { key: 'item4', label: 'item4', type: 'text', required: true, default: '' }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/goodsRule/index',
  addUrl: '/admin/goodsRule/add',
  editUrl: '/admin/goodsRule/edit',
  delUrl: '/admin/goodsRule/del',
  delMethod: 'query',
  searchKey: 'item0',
  formFields: fields
})

const cates = ref([])
function cateName(id) {
  const c = cates.value.find((x) => x.id === id)
  return c ? c.name : (id || '-')
}
function itemTags(row) {
  const out = []
  for (let i = 0; i <= 4; i++) {
    const v = row['item' + i]
    if (v) out.push(v)
  }
  return out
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
