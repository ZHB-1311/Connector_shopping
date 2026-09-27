<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">商品规格模板</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="规格项" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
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
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商品规格模板'" width="780px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="所属分类" prop="cid">
          <el-select v-model="form.cid" style="width:100%" placeholder="选择分类">
            <el-option v-for="c in cates" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="品牌ID" prop="brand_id"><el-input-number v-model="form.brand_id" :min="0" /></el-form-item>
        <el-form-item label="商品ID" prop="goods_id"><el-input-number v-model="form.goods_id" :min="0" /></el-form-item>
        <el-form-item label="规则内容" prop="rules">
          <el-input v-model="form.rules" type="textarea" :rows="6" placeholder='JSON，例如 [{"name":"颜色","values":["红","蓝"]}]' />
        </el-form-item>
        <el-form-item label="item0" prop="item0"><el-input v-model="form.item0" /></el-form-item>
        <el-form-item label="item1" prop="item1"><el-input v-model="form.item1" /></el-form-item>
        <el-form-item label="item2" prop="item2"><el-input v-model="form.item2" /></el-form-item>
        <el-form-item label="item3" prop="item3"><el-input v-model="form.item3" /></el-form-item>
        <el-form-item label="item4" prop="item4"><el-input v-model="form.item4" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'

const fields = [
  { key: 'cid', label: '所属分类', type: 'number', required: true, default: 0 },
  { key: 'brand_id', label: '品牌ID', type: 'number', required: true, default: 0 },
  { key: 'goods_id', label: '商品ID', type: 'number', required: true, default: 0 },
  { key: 'rules', label: '规则内容', type: 'text', required: true, default: '' },
  { key: 'item0', label: 'item0', type: 'text', required: true, default: '' },
  { key: 'item1', label: 'item1', type: 'text', required: true, default: '' },
  { key: 'item2', label: 'item2', type: 'text', required: true, default: '' },
  { key: 'item3', label: 'item3', type: 'text', required: true, default: '' },
  { key: 'item4', label: 'item4', type: 'text', required: true, default: '' }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, openForm, save, remove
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
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    cates.value = arr
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
