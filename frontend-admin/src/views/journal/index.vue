<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">期刊管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="期刊名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
        <el-button type="warning" :loading="reaching" @click="reach(null)">采集全部图片</el-button>
        <el-button type="success" @click="openPosters(null)">海报列表</el-button>
        <el-button type="primary" @click="openGenerator(null)">生成海报</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="pic" label="封面" width="90">
      <template #default="{ row }">
        <el-image v-if="row.pic" :src="row.pic" style="width:48px;height:48px" fit="cover" :preview-src-list="[row.pic]" preview-teleported />
      </template>
    </el-table-column>
    <el-table-column prop="name" label="期刊名" min-width="200" show-overflow-tooltip />
    <el-table-column prop="cate_id" label="分类" width="120">
      <template #default="{ row }">{{ cateName(row.cate_id) }}</template>
    </el-table-column>
    <el-table-column prop="desc1" label="描述" min-width="200" show-overflow-tooltip />
    <el-table-column prop="is_recommend" label="推荐" width="90">
      <template #default="{ row }">
        <el-tag v-if="row.is_recommend === 1" type="warning" size="small">推荐</el-tag>
        <span v-else style="color:#909399">-</span>
      </template>
    </el-table-column>
    <el-table-column prop="ord" label="排序" width="110">
      <template #default="{ row }">
        <el-input-number :model-value="row.ord" :controls="false" :min="0" size="small"
          style="width:80px" @change="(v) => updateSort(row, v)" />
      </template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="290" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="success" @click="openPosters(row)">海报管理</el-button>
        <el-button link type="warning" @click="openGenerator(row)">生成海报</el-button>
        <el-button link type="warning" @click="reach(row)">采集图片</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 期刊'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '期刊名', type: 'text', required: true },
  { key: 'cate_id', label: '分类', type: 'select', required: true, default: '',
    placeholder: '选择分类',
    options: () => cates.value.map((c) => ({ label: c.name, value: c.id })) },
  { key: 'desc1', label: '描述', type: 'text', required: true, default: '' },
  { key: 'pic', label: '封面图', type: 'text', required: true, default: '', placeholder: '图片URL' },
  { key: 'address', label: '详情', type: 'textarea', required: true, default: '', rows: 6, placeholder: '支持HTML' },
  { key: 'seo_title', label: 'SEO标题', type: 'text', required: true, default: '' },
  { key: 'seo_desc', label: 'SEO描述', type: 'text', required: true, default: '' },
  { key: 'seo_keywords', label: 'SEO关键词', type: 'text', required: true, default: '' },
  { key: 'ord', label: '排序', type: 'number', required: true, default: 0, min: 0 },
  { key: 'is_recommend', label: '推荐', type: 'select', required: true, default: 2,
    options: [{ label: '推荐', value: 1 }, { label: '普通', value: 2 }] },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '上架', value: 1 }, { label: '下架', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/journal/index',
  addUrl: '/admin/journal/add',
  editUrl: '/admin/journal/edit',
  delUrl: '/admin/journal/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})

const router = useRouter()
const cates = ref([])
function cateName(id) {
  const c = cates.value.find((x) => String(x.id) === String(id))
  return c ? c.name : (id || '-')
}

// 期刊海报管理：打开后端海报查询页（按期刊过滤）
function openPosters(row) {
  const jid = row ? row.id : 0
  window.open(`/admin/journal/posterSearch?jid=${jid}`, '_blank')
}

// 生成海报：跳转后台「生成海报」页（内嵌智能海报生成器）
function openGenerator(row) {
  const q = row ? `?jid=${row.id}` : ''
  router.push(`/journal/poster${q}`)
}

const reaching = ref(false)
async function reach(row) {
  try { await ElMessageBox.confirm(row ? '采集该期刊的远程图片？' : '采集全部期刊的远程图片？', '提示', { type: 'warning' }) } catch (e) { return }
  reaching.value = true
  try {
    await request.post('/admin/journal/reach', { id: row ? row.id : 'all' })
    ElMessage.success('采集完成')
    reload()
  } catch (e) {} finally { reaching.value = false }
}

async function updateSort(row, ord) {
  if (ord === null || ord === undefined || ord === row.ord) return
  try {
    await request.post('/admin/journal/cateSortUpdate', { name: 'journal', id: row.id, ord })
    ElMessage.success('排序已更新')
    reload()
  } catch (e) {}
}
onMounted(async () => {
  try {
    const res = await request.get('/admin/journal/cates', { params: { page: 1, limit: 200 } })
    const arr = pickList(res)
    cates.value = arr
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
