<template>
  <div class="cate-page">
    <!-- 顶部 -->
    <header class="page-head">
      <div class="page-head__txt">
        <h2>商品分类</h2>
        <p>共 {{ total }} 个分类 · 拖拽同级分类可调整排序，拖动后自动保存</p>
      </div>
      <div class="page-head__ops">
        <el-button :icon="Refresh" :loading="numLoading" @click="updateNum">更新产品数</el-button>
        <el-button type="primary" :icon="Plus" @click="openForm(null, 0)">添加顶级分类</el-button>
      </div>
    </header>

    <div class="cate-body">
      <!-- 左：分类树 -->
      <aside class="tree-card">
        <el-input v-model="keyword" placeholder="搜索分类" clearable :prefix-icon="Search" class="tree-search" />
        <el-scrollbar class="tree-scroll">
          <el-tree
            ref="treeRef"
            v-loading="loading"
            :data="list"
            node-key="id"
            :props="{ label: 'name', children: 'children' }"
            :filter-node-method="filterNode"
            :expand-on-click-node="false"
            default-expand-all
            highlight-current
            draggable
            :allow-drop="allowDrop"
            @node-click="onSelect"
            @node-drop="onDrop"
          >
            <template #default="{ data }">
              <span class="tree-node">
                <span class="tree-node__name">{{ data.name }}</span>
                <span v-if="Number(data.amount) > 0" class="tree-node__badge">{{ data.amount }}</span>
                <el-tag v-if="Number(data.status) !== 1" size="small" type="info" effect="plain" class="tree-node__tag">隐藏</el-tag>
              </span>
            </template>
          </el-tree>
          <el-empty v-if="!loading && !list.length" description="暂无分类" :image-size="60" />
        </el-scrollbar>
      </aside>

      <!-- 右：详情 -->
      <section class="detail-card">
        <template v-if="current">
          <header class="detail-head">
            <div class="detail-head__main">
              <el-tag size="small" :type="current.pid === 0 ? 'primary' : 'info'" effect="dark">
                {{ current.pid === 0 ? '主分类' : '子分类' }}
              </el-tag>
              <h3>{{ current.name }}</h3>
              <el-tag :type="Number(current.status) === 1 ? 'success' : 'info'" size="small" effect="light">
                {{ Number(current.status) === 1 ? '显示' : '隐藏' }}
              </el-tag>
            </div>
            <div class="detail-head__ops">
              <el-button :icon="Plus" @click="openForm(null, current.id)">添加子分类</el-button>
              <el-button type="primary" :icon="Edit" @click="openForm(current)">编辑</el-button>
              <el-button type="danger" plain :icon="Delete" @click="remove(current)">删除</el-button>
            </div>
          </header>

          <div class="detail-grid">
            <div class="stat">
              <span class="stat__num">{{ Number(current.amount) || 0 }}</span>
              <span class="stat__lb">关联产品数</span>
            </div>
            <div class="stat">
              <span class="stat__num">{{ Number(current.bmount) || 0 }}</span>
              <span class="stat__lb">品牌产品数</span>
            </div>
            <div class="stat">
              <span class="stat__num">{{ childCount }}</span>
              <span class="stat__lb">子分类数</span>
            </div>
            <div class="stat stat--sort">
              <el-input-number :model-value="Number(current.sort) || 0" :min="0" size="small"
                style="width:96px" @change="(v) => saveSort(current, v)" />
              <span class="stat__lb">排序值（越大越靠前）</span>
            </div>
          </div>

          <el-descriptions :column="2" border class="detail-desc">
            <el-descriptions-item label="ID">{{ current.id }}</el-descriptions-item>
            <el-descriptions-item label="添加时间">{{ current.create_time || '-' }}</el-descriptions-item>
            <el-descriptions-item label="副标题" :span="2">{{ current.sub_name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="描述" :span="2">{{ current.desc || '-' }}</el-descriptions-item>
            <el-descriptions-item label="推荐">{{ Number(current.is_recommend) === 1 ? '推荐' : '普通' }}</el-descriptions-item>
            <el-descriptions-item label="图标">
              <el-link v-if="current.icon" :href="current.icon" target="_blank" type="primary">查看</el-link>
              <span v-else>-</span>
            </el-descriptions-item>
            <el-descriptions-item label="SEO 标题" :span="2">{{ current.seo_title || '-' }}</el-descriptions-item>
            <el-descriptions-item label="SEO 关键词" :span="2">{{ current.seo_keywords || '-' }}</el-descriptions-item>
          </el-descriptions>

          <div v-if="current.children && current.children.length" class="children">
            <h4>子分类</h4>
            <div class="children__list">
              <button v-for="c in current.children" :key="c.id" type="button" class="child-chip"
                :class="{ 'is-off': Number(c.status) !== 1 }" @click="onSelect(c)">
                {{ c.name }}
                <span class="child-chip__num">{{ Number(c.amount) || 0 }}</span>
              </button>
            </div>
          </div>
        </template>
        <el-empty v-else description="从左侧选择一个分类查看详情" :image-size="90" />
      </section>
    </div>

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
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Edit, Delete, Search } from '@element-plus/icons-vue'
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
const treeRef = ref()
const keyword = ref('')
const current = ref(null)

const formRules = {
  name: [{ required: true, message: '请填写分类名', trigger: 'blur' }]
}

const total = computed(() => {
  let n = 0
  const walk = (nodes) => { for (const x of nodes || []) { n++; if (x.children?.length) walk(x.children) } }
  walk(list.value)
  return n
})
const childCount = computed(() => current.value?.children?.length || 0)

// 上级分类选择：过滤掉自己及其子孙，避免形成环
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
    if (current.value) {
      const found = findNode(list.value, current.value.id)
      current.value = found || null
    }
  } catch (e) { list.value = [] } finally { loading.value = false }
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

function onSelect(data) { current.value = data }

function filterNode(value, data) {
  if (!value) return true
  return String(data.name || '').includes(value)
}
watch(keyword, (v) => treeRef.value?.filter(v))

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
    if (current.value?.id === row.id) current.value = null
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
function allowDrop(draggingNode, dropNode, type) {
  return type !== 'inner' && draggingNode.data.pid === dropNode.data.pid
}

async function onDrop(draggingNode) {
  const parent = draggingNode.parent
  const siblings = (parent?.childNodes || []).map((n) => n.data)
  const count = siblings.length
  const sortData = siblings.map((n, i) => ({ id: n.id, sort: count - i, pid: n.pid }))
  siblings.forEach((n, i) => { n.sort = count - i })
  try {
    await request.post('/admin/goodsCate/batchSortUpdate', toFormBody({ sort_data: sortData }))
    ElMessage.success('排序已保存')
  } catch (e) {
    load()
  }
}

onMounted(load)
</script>

<style scoped>
.cate-page { display: flex; flex-direction: column; gap: 14px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; }
.page-head__txt h2 { margin: 0; font-size: 20px; color: #1f2d3d; }
.page-head__txt p { margin: 6px 0 0; font-size: 13px; color: #909399; }
.page-head__ops { display: flex; gap: 10px; }

.cate-body { display: flex; gap: 14px; align-items: stretch; min-height: calc(100vh - 230px); }
.tree-card {
  width: 300px; flex-shrink: 0; display: flex; flex-direction: column;
  background: #fff; border-radius: 8px; padding: 12px; box-shadow: 0 1px 4px rgba(0,0,0,.06);
}
.tree-search { margin-bottom: 10px; }
.tree-scroll { flex: 1; }
.tree-node { display: flex; align-items: center; gap: 6px; width: 100%; overflow: hidden; }
.tree-node__name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tree-node__badge {
  flex-shrink: 0; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px;
  background: #ecf5ff; color: #409eff; font-size: 11px; line-height: 18px; text-align: center;
}
.tree-node__tag { flex-shrink: 0; }

.detail-card {
  flex: 1; min-width: 0; background: #fff; border-radius: 8px; padding: 18px 20px;
  box-shadow: 0 1px 4px rgba(0,0,0,.06); display: flex; flex-direction: column;
}
.detail-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding-bottom: 14px; border-bottom: 1px solid #ebeef5; }
.detail-head__main { display: flex; align-items: center; gap: 10px; }
.detail-head__main h3 { margin: 0; font-size: 17px; color: #1f2d3d; }
.detail-head__ops { display: flex; gap: 8px; flex-wrap: wrap; }

.detail-grid { display: flex; gap: 12px; flex-wrap: wrap; margin: 16px 0; }
.stat {
  min-width: 120px; padding: 12px 16px; border-radius: 8px; background: #f7f9fc;
  display: flex; flex-direction: column; gap: 4px;
}
.stat--sort { flex-direction: row; align-items: center; gap: 10px; }
.stat__num { font-size: 22px; font-weight: 700; color: #1f6feb; font-variant-numeric: tabular-nums; }
.stat__lb { font-size: 12px; color: #909399; }
.detail-desc { margin-top: 4px; }

.children { margin-top: 18px; }
.children h4 { margin: 0 0 10px; font-size: 14px; color: #606266; }
.children__list { display: flex; flex-wrap: wrap; gap: 8px; }
.child-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 16px;
  border: 1px solid #e4e7ed; background: #fff; color: #303133; font-size: 13px; cursor: pointer;
  transition: all .15s;
}
.child-chip:hover { border-color: #409eff; color: #409eff; }
.child-chip.is-off { opacity: .55; }
.child-chip__num { color: #909399; font-size: 12px; }
</style>
