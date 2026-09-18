<template>
  <el-card shadow="never" class="cate-card">
    <!-- 顶部 -->
    <header class="head">
      <div class="head__txt">
        <h2>商品分类</h2>
        <p>共 {{ total }} 个分类 · 拖拽「拖动」列可调整同级排序，松手自动保存</p>
      </div>
      <div class="head__ops">
        <el-button :icon="Refresh" :loading="numLoading" @click="updateNum">更新产品数</el-button>
        <el-button type="primary" :icon="Plus" @click="openForm(null, 0)">添加顶级分类</el-button>
      </div>
    </header>

    <!-- 工具栏 -->
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="搜索分类名称" clearable :prefix-icon="Search" class="toolbar__search" />
      <el-button :icon="Sort" @click="toggleExpandAll">{{ expandAll ? '全部折叠' : '全部展开' }}</el-button>
      <span class="toolbar__tip">提示：只能在同一级分类之间拖拽排序</span>
    </div>

    <!-- 列表 -->
    <el-table
      ref="tableRef"
      v-loading="loading"
      :data="filteredList"
      row-key="id"
      :tree-props="{ children: 'children' }"
      :expand-row-keys="expandedKeys"
      @expand-change="onExpand"
      class="cate-table"
    >
      <el-table-column label="" width="52" align="center">
        <template #default>
          <el-icon class="drag-handle" title="拖拽调整同级排序"><Rank /></el-icon>
        </template>
      </el-table-column>
      <el-table-column label="分类名称" min-width="300">
        <template #default="{ row }">
          <div class="cate-name">
            <span class="cate-name__txt">{{ row.name }}</span>
            <el-tag size="small" :type="row.pid === 0 ? 'primary' : 'info'" effect="plain" class="cate-name__tag">
              {{ row.pid === 0 ? '主分类' : '子分类' }}
            </el-tag>
            <span v-if="row.children && row.children.length" class="cate-name__sub">{{ row.children.length }} 个子类</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="产品数" width="120" align="center">
        <template #default="{ row }">
          <span class="num">{{ Number(row.amount) || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="品牌产品" width="110" align="center">
        <template #default="{ row }">
          <span class="num muted">{{ Number(row.bmount) || 0 }}</span>
        </template>
      </el-table-column>
      <el-table-column label="排序" width="130" align="center">
        <template #default="{ row }">
          <el-input-number :model-value="Number(row.sort) || 0" size="small" :controls="false" :min="0"
            style="width:88px" @change="(v) => saveSort(row, v)" />
        </template>
      </el-table-column>
      <el-table-column label="是否显示" width="100" align="center">
        <template #default="{ row }">
          <el-switch :model-value="Number(row.status) === 1" @change="() => toggleStatus(row)" />
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="添加时间" width="170" />
      <el-table-column label="操作" width="210" fixed="right" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(null, row.id)">子分类</el-button>
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无分类" :image-size="70" /></template>
    </el-table>

    <!-- 新增/编辑 -->
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商品分类'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px" :rules="formRules">
        <el-form-item label="上级分类" prop="pid">
          <el-tree-select v-model="form.pid" :data="treeSelectData" check-strictly :render-after-expand="false"
            style="width:100%" placeholder="顶级分类" />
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
import { Plus, Refresh, Rank, Search, Sort } from '@element-plus/icons-vue'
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
const keyword = ref('')
const expandAll = ref(true)
const expandedKeys = ref([])

const formRules = {
  name: [{ required: true, message: '请填写分类名', trigger: 'blur' }]
}

const total = computed(() => {
  let n = 0
  const walk = (nodes) => { for (const x of nodes || []) { n++; if (x.children?.length) walk(x.children) } }
  walk(list.value)
  return n
})

// 关键字过滤：保留命中节点及其祖先
const filteredList = computed(() => {
  const kw = keyword.value.trim()
  if (!kw) return list.value
  const walk = (nodes) => {
    const out = []
    for (const n of nodes || []) {
      const kids = walk(n.children)
      if (String(n.name || '').includes(kw) || kids.length) {
        out.push({ ...n, children: kids })
      }
    }
    return out
  }
  return walk(list.value)
})

// 当前渲染行序列（与 el-table 先序一致），供拖拽定位
const flatVisible = computed(() => {
  const out = []
  const walk = (nodes) => {
    for (const n of nodes || []) {
      out.push(n)
      if (n.children?.length && expandedKeys.value.includes(n.id)) walk(n.children)
    }
  }
  walk(filteredList.value)
  return out
})

const treeSelectData = computed(() => {
  const excludeId = editing.value ? form.id : null
  const strip = (nodes) => {
    const out = []
    for (const n of nodes || []) {
      if (excludeId != null && n.id === excludeId) continue
      const item = { value: n.id, label: n.name }
      if (n.children?.length) item.children = strip(n.children)
      out.push(item)
    }
    return out
  }
  return [{ value: 0, label: '顶级分类' }, ...strip(list.value)]
})

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/goodsCate/index', { page: 1, limit: 9999 })
    list.value = pickList(res)
    if (expandAll.value) expandedKeys.value = collectIds(list.value)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function collectIds(nodes) {
  const out = []
  const walk = (ns) => { for (const n of ns || []) { if (n.children?.length) { out.push(n.id); walk(n.children) } } }
  walk(nodes)
  return out
}

function onExpand(row, expanded) {
  const set = new Set(expandedKeys.value)
  if (expanded) set.add(row.id); else set.delete(row.id)
  expandedKeys.value = [...set]
}

function toggleExpandAll() {
  expandAll.value = !expandAll.value
  expandedKeys.value = expandAll.value ? collectIds(filteredList.value) : []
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

function payloadOf(row) {
  return {
    id: row.id, pid: row.pid, name: row.name, sub_name: row.sub_name, desc: row.desc,
    icon: row.icon, big_pic: row.big_pic, sort: row.sort, is_recommend: row.is_recommend,
    status: row.status, seo_title: row.seo_title, seo_desc: row.seo_desc, seo_keywords: row.seo_keywords
  }
}

async function toggleStatus(row) {
  const next = Number(row.status) === 1 ? 2 : 1
  try {
    await request.post('/admin/goodsCate/edit', { ...payloadOf(row), status: next })
    row.status = next
    ElMessage.success(next === 1 ? '已设为显示' : '已设为隐藏')
  } catch (e) { load() }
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
      const rows = flatVisible.value
      const from = rows[oldIndex]
      const to = rows[newIndex]
      if (!from || !to || from.pid !== to.pid) {
        ElMessage.warning('只能在同级分类之间拖拽排序')
        load()
        return
      }
      const siblings = from.pid === 0 ? list.value : (findNode(list.value, from.pid)?.children || [])
      const fi = siblings.findIndex((n) => n.id === from.id)
      const ti = siblings.findIndex((n) => n.id === to.id)
      if (fi < 0 || ti < 0) { load(); return }
      const [moved] = siblings.splice(fi, 1)
      siblings.splice(ti, 0, moved)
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
.cate-card :deep(.el-card__body) { padding: 18px 20px; }
.head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.head__txt h2 { margin: 0; font-size: 20px; color: #1f2d3d; }
.head__txt p { margin: 6px 0 0; font-size: 13px; color: #909399; }
.head__ops { display: flex; gap: 10px; }

.toolbar { display: flex; align-items: center; gap: 12px; margin: 16px 0 12px; flex-wrap: wrap; }
.toolbar__search { width: 260px; }
.toolbar__tip { margin-left: auto; font-size: 12px; color: #a8abb2; }

.cate-table { width: 100%; }
.drag-handle { cursor: move; color: #c0c4cc; font-size: 18px; }
.drag-handle:hover { color: #409eff; }
.cate-name { display: flex; align-items: center; gap: 8px; }
.cate-name__txt { color: #303133; font-weight: 500; }
.cate-name__tag { flex-shrink: 0; }
.cate-name__sub { color: #909399; font-size: 12px; }
.num { font-variant-numeric: tabular-nums; color: #1f6feb; font-weight: 600; }
.num.muted { color: #909399; font-weight: 400; }
.drag-ghost { background: #ecf5ff !important; }
</style>
