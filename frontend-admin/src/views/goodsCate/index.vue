<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">商品分类</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border row-key="id"
      :tree-props="{ children: 'children' }" default-expand-all height="calc(100vh - 230px)">
      <el-table-column prop="name" label="分类名" min-width="200" show-overflow-tooltip />
      <el-table-column prop="sub_name" label="副标题" min-width="160" show-overflow-tooltip />
      <el-table-column prop="level" label="层级" width="80">
        <template #default="{ row }">{{ ['', '一级', '二级', '三级'][row.level] || row.level }}</template>
      </el-table-column>
      <el-table-column prop="icon" label="图标" width="100" show-overflow-tooltip />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column prop="is_recommend" label="推荐" width="90">
        <template #default="{ row }">
          <el-tag v-if="row.is_recommend === 1" type="warning" size="small">推荐</el-tag>
          <span v-else style="color:#909399">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商品分类'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px" :rules="formRules">
        <el-form-item label="上级分类" prop="pid">
          <el-select v-model="form.pid" style="width:100%" filterable>
            <el-option label="顶级" :value="0" />
            <el-option v-for="n in flatNodes" :key="n.id" :label="n.name" :value="n.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类名" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="副标题" prop="sub_name"><el-input v-model="form.sub_name" /></el-form-item>
        <el-form-item label="描述" prop="desc"><el-input v-model="form.desc" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="图标URL" prop="icon"><el-input v-model="form.icon" /></el-form-item>
        <el-form-item label="大图URL" prop="big_pic"><el-input v-model="form.big_pic" /></el-form-item>
        <el-form-item label="排序" prop="sort"><el-input-number v-model="form.sort" :min="0" /></el-form-item>
        <el-form-item label="推荐" prop="is_recommend">
          <el-select v-model="form.is_recommend" style="width:100%">
            <el-option label="推荐" :value="1" />
            <el-option label="普通" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="SEO标题" prop="seo_title"><el-input v-model="form.seo_title" /></el-form-item>
        <el-form-item label="SEO描述" prop="seo_desc"><el-input v-model="form.seo_desc" /></el-form-item>
        <el-form-item label="SEO关键词" prop="seo_keywords"><el-input v-model="form.seo_keywords" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const form = reactive({})
const formRef = ref()

const formFields = [
  { key: 'pid', label: '上级分类', default: 0 },
  { key: 'name', label: '分类名', required: true },
  { key: 'sub_name', label: '副标题', default: '' },
  { key: 'desc', label: '描述', default: '' },
  { key: 'icon', label: '图标URL', default: '' },
  { key: 'big_pic', label: '大图URL', default: '' },
  { key: 'sort', label: '排序', default: 0 },
  { key: 'is_recommend', label: '推荐', default: 2 },
  { key: 'status', label: '状态', default: 1 },
  { key: 'seo_title', label: 'SEO标题', default: '' },
  { key: 'seo_desc', label: 'SEO描述', default: '' },
  { key: 'seo_keywords', label: 'SEO关键词', default: '' }
]

const formRules = {
  name: [{ required: true, message: '请填写分类名', trigger: 'blur' }]
}

const flatNodes = computed(() => {
  const out = []
  const walk = (nodes) => {
    for (const n of nodes || []) {
      out.push({ id: n.id, name: n.name })
      if (n.children?.length) walk(n.children)
    }
  }
  walk(list.value)
  return out
})

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/goodsCate/index', { page: 1, limit: 9999 })
    list.value = pickList(res)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function fillForm(row) {
  const d = {}
  for (const f of formFields) d[f.key] = (row && row[f.key] !== undefined) ? row[f.key] : (f.default !== undefined ? f.default : '')
  if (row?.id !== undefined) d.id = row.id
  for (const k of Object.keys(form)) delete form[k]
  Object.assign(form, d)
}

function openForm(row) {
  editing.value = !!row
  fillForm(row || {})
  dialogVisible.value = true
}

async function save() {
  try { await formRef.value?.validate() } catch (e) { return }
  saving.value = true
  try {
    const url = editing.value ? '/admin/goodsCate/edit' : '/admin/goodsCate/add'
    await request.post(url, { ...form })
    ElMessage.success(editing.value ? '保存成功' : '新增成功')
    dialogVisible.value = false
    load()
  } catch (e) {} finally { saving.value = false }
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该分类？子分类会一并处理', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/goodsCate/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
