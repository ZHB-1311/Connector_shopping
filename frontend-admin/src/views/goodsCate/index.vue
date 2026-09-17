<template>
  <el-card shadow="never">
    <div class="bar">
      <el-button type="primary" :icon="Plus" @click="openForm(null, 0)">添加顶级分类</el-button>
      <el-button type="primary" plain :icon="Refresh" :loading="numLoading" @click="updateNum">更新分类下产品数</el-button>
    </div>
    <div class="tip">
      <el-icon><InfoFilled /></el-icon>
      <span>提示：可以通过拖拽行来调整同级分类排序，拖动后会自动保存</span>
    </div>

    <el-table ref="tableRef" v-loading="loading" :data="list" border row-key="id"
      :tree-props="{ children: 'children' }" :expand-row-keys="expandedKeys" @expand-change="onExpand"
      height="calc(100vh - 260px)">
      <el-table-column label="拖动" width="60" align="center">
        <template #default>
          <el-icon class="drag-handle" title="拖拽调整同级排序"><Rank /></el-icon>
        </template>
      </el-table-column>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="分类名" min-width="280">
        <template #default="{ row }">
          <div class="cate-name">
            <el-tag size="small" :type="row.pid === 0 ? 'primary' : 'info'" effect="dark" class="lvl-tag">
              {{ row.pid === 0 ? '主分类' : '子分类' }}
            </el-tag>
            <span class="name">{{ row.name }}</span>
            <el-tag v-if="row.children && row.children.length" size="small" type="success" class="sub-tag">
              {{ row.children.length }}个子类
            </el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="排序" width="130">
        <template #default="{ row }">
          <div class="sort-cell">
            <el-input-number :model-value="Number(row.sort) || 0" size="small" :controls="false"
              style="width:64px" @change="(v) => saveSort(row, v)" />
            <div class="sort-arrows">
              <el-button size="small" :icon="ArrowUp" text @click="stepSort(row, 1)" />
              <el-button size="small" :icon="ArrowDown" text @click="stepSort(row, -1)" />
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="amount" label="产品数" width="100">
        <template #default="{ row }">{{ Number(row.amount) || 0 }}</template>
      </el-table-column>
      <el-table-column label="是否显示" width="100">
        <template #default="{ row }">
          <el-tag :type="Number(row.status) === 1 ? 'success' : 'info'" size="small">
            {{ Number(row.status) === 1 ? '显示' : '隐藏' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="添加时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(null, row.id)">子分类</el-button>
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
            <el-option label="显示" :value="1" />
            <el-option label="隐藏" :value="2" />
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
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Rank, InfoFilled, ArrowUp, ArrowDown } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import request from '@/utils/request'
import { pickList } from '@/utils/list'
import { toFormBody } from '@/utils/formBody'

const list = ref([])
const loading = ref(false)
const numLoading = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const form = reactive({})
const formRef = ref()
const tableRef = ref()
const expandedKeys = ref([])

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

// 当前渲染出来的行序列（与 el-table 先序遍历一致），供拖拽计算同级目标
const visibleRows = computed(() => {
  const out = []
  const walk = (nodes) => {
    for (const n of nodes || []) {
      out.push(n)
      if (n.children?.length && expandedKeys.value.includes(n.id)) walk(n.children)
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

function onExpand(row, expanded) {
  const set = new Set(expandedKeys.value)
  if (expanded) set.add(row.id); else set.delete(row.id)
  expandedKeys.value = [...set]
}

function fillForm(row, presetPid) {
  const d = {
    pid: presetPid !== undefined ? presetPid : 0,
    name: '', sub_name: '', desc: '', icon: '', big_pic: '',
    sort: 0, is_recommend: 2, status: 1,
    seo_title: '', seo_desc: '', seo_keywords: ''
  }
  if (row) {
    for (const k of Object.keys(d)) if (row[k] !== undefined) d[k] = row[k]
    d.id = row.id
  }
  for (const k of Object.keys(form)) delete form[k]
  Object.assign(form, d)
}

function openForm(row, presetPid) {
  editing.value = !!row
  fillForm(row || null, presetPid)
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

async function saveSort(row, sort) {
  try {
    await request.post('/admin/goodsCate/cateSortUpdate', { id: row.id, sort })
    row.sort = sort
    ElMessage.success('排序已更新')
  } catch (e) {}
}

function stepSort(row, delta) {
  const next = Math.max(0, (Number(row.sort) || 0) + delta)
  saveSort(row, next)
}

async function updateNum() {
  numLoading.value = true
  try {
    await request.post('/admin/goodsCate/updateNum')
    ElMessage.success('产品数已更新')
    load()
  } catch (e) {} finally { numLoading.value = false }
}

// —— 拖拽同级排序 ——
let sortable = null
function initSortable() {
  const tbody = tableRef.value?.$el?.querySelector('.el-table__body-wrapper tbody')
  if (!tbody || sortable) return
  sortable = Sortable.create(tbody, {
    handle: '.drag-handle',
    animation: 150,
    ghostClass: 'drag-ghost',
    onEnd: async ({ oldIndex, newIndex }) => {
      if (oldIndex === newIndex) return
      const rows = visibleRows.value
      const from = rows[oldIndex]
      const to = rows[newIndex]
      if (!from || !to || from.pid !== to.pid) {
        ElMessage.warning('只能在同级分类之间拖拽排序')
        load()
        return
      }
      // 取出同级数组并重排
      const siblings = from.pid === 0 ? list.value : (findNode(list.value, from.pid)?.children || [])
      const fi = siblings.findIndex((n) => n.id === from.id)
      const ti = siblings.findIndex((n) => n.id === to.id)
      if (fi < 0 || ti < 0) { load(); return }
      const [moved] = siblings.splice(fi, 1)
      siblings.splice(ti, 0, moved)
      // 重排后按位置重算 sort（越靠前 sort 越大，后端按 sort desc 排）
      const total = siblings.length
      const sortData = siblings.map((n, i) => ({ id: n.id, sort: total - i, pid: n.pid }))
      siblings.forEach((n, i) => { n.sort = total - i })
      try {
        await request.post('/admin/goodsCate/batchSortUpdate', toFormBody({ sort_data: sortData }))
        ElMessage.success('排序已保存')
      } catch (e) {
        load()
      }
    }
  })
}

function findNode(nodes, id) {
  for (const n of nodes || []) {
    if (n.id === id) return n
    if (n.children?.length) {
      const r = findNode(n.children, id)
      if (r) return r
    }
  }
  return null
}

onMounted(async () => {
  await load()
  await nextTick()
  initSortable()
})
onBeforeUnmount(() => { if (sortable) { sortable.destroy(); sortable = null } })
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.tip {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 12px; margin-bottom: 12px;
  background: #f4f4f5; color: #909399; font-size: 13px; border-radius: 4px;
}
.cate-name { display: flex; align-items: center; gap: 8px; }
.cate-name .lvl-tag { flex-shrink: 0; }
.cate-name .name { color: #303133; }
.cate-name .sub-tag { flex-shrink: 0; }
.drag-handle { cursor: move; color: #909399; font-size: 18px; }
.sort-cell { display: flex; align-items: center; gap: 4px; }
.sort-arrows { display: flex; flex-direction: column; line-height: 1; }
.sort-arrows :deep(.el-button) { padding: 0; height: 14px; }
.drag-ghost { background: #ecf5ff !important; }
</style>
