<template>
  <div class="cate-page">
    <!-- ================= 一级分类：总览 ================= -->
    <template v-if="view === 'top'">
      <header class="page-head">
        <div class="page-head__txt">
          <h2>商品分类</h2>
          <p>共 <b>{{ topCates.length }}</b> 个一级分类 · 点击分类卡片查看其二级分类</p>
        </div>
        <div class="page-head__ops">
          <el-button :icon="Refresh" :loading="numLoading" @click="updateNum">更新产品数</el-button>
          <el-button type="primary" :icon="Plus" @click="openForm(null, 0)">添加一级分类</el-button>
        </div>
      </header>

      <el-input v-model="keyword" placeholder="搜索一级分类" clearable :prefix-icon="Search" class="top-search" />

      <div v-loading="loading" class="top-grid">
        <button v-for="c in filteredTop" :key="c.id" type="button" class="top-card" @click="openSub(c)">
          <div class="top-card__hd">
            <span class="top-card__name">{{ c.name }}</span>
            <el-tag size="small" :type="Number(c.status) === 1 ? 'success' : 'info'" effect="plain">
              {{ Number(c.status) === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </div>
          <div class="top-card__stats">
            <span class="stat"><b>{{ Number(c.amount) || 0 }}</b><em>产品</em></span>
            <span class="stat"><b>{{ (c.children || []).length }}</b><em>二级分类</em></span>
            <span class="stat"><b>{{ Number(c.bmount) || 0 }}</b><em>品牌产品</em></span>
          </div>
          <div class="top-card__ft">
            <span class="top-card__more">查看二级分类</span>
            <el-icon><ArrowRight /></el-icon>
          </div>
          <span class="top-card__ops" @click.stop>
            <el-button link type="primary" @click="openForm(c)">编辑</el-button>
            <el-button link type="danger" @click="remove(c)">删除</el-button>
          </span>
        </button>
        <el-empty v-if="!loading && !filteredTop.length" description="暂无一级分类" :image-size="80" />
      </div>
    </template>

    <!-- ================= 二级分类：详情 ================= -->
    <template v-else>
      <header class="page-head">
        <div class="page-head__txt">
          <div class="crumb">
            <button type="button" class="crumb__back" @click="backTop">
              <el-icon><ArrowLeft /></el-icon>返回一级分类
            </button>
            <span class="crumb__sep">/</span>
            <h2>{{ activeTop?.name }}</h2>
            <el-tag size="small" :type="Number(activeTop?.status) === 1 ? 'success' : 'info'" effect="plain">
              {{ Number(activeTop?.status) === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </div>
          <p>
            产品 <b>{{ Number(activeTop?.amount) || 0 }}</b> 个 ·
            品牌产品 <b>{{ Number(activeTop?.bmount) || 0 }}</b> 个 ·
            二级分类 <b>{{ subCates.length }}</b> 个
          </p>
        </div>
        <div class="page-head__ops">
          <el-button :icon="Edit" @click="openForm(activeTop)">编辑本级</el-button>
          <el-button type="danger" plain :icon="Delete" @click="remove(activeTop)">删除本级</el-button>
          <el-button type="primary" :icon="Plus" @click="openForm(null, activeTop.id)">添加二级分类</el-button>
        </div>
      </header>

      <el-card shadow="never" class="sub-card">
        <el-table :data="subCates" v-loading="loading" class="sub-table">
          <el-table-column label="二级分类" min-width="240">
            <template #default="{ row }">
              <span class="sub-name">{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column label="产品数" width="120" align="center">
            <template #default="{ row }"><span class="num">{{ Number(row.amount) || 0 }}</span></template>
          </el-table-column>
          <el-table-column label="品牌产品" width="110" align="center">
            <template #default="{ row }"><span class="num muted">{{ Number(row.bmount) || 0 }}</span></template>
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
          <el-table-column label="操作" width="150" fixed="right" align="center">
            <template #default="{ row }">
              <el-button link type="primary" @click="openForm(row)">编辑</el-button>
              <el-button link type="danger" @click="remove(row)">删除</el-button>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty description="该分类下暂无二级分类" :image-size="70" />
          </template>
        </el-table>
      </el-card>
    </template>

    <!-- 新增/编辑 -->
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商品分类'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px" :rules="formRules">
        <el-form-item label="上级分类" prop="pid">
          <el-tree-select v-model="form.pid" :data="treeSelectData" check-strictly :render-after-expand="false"
            style="width:100%" placeholder="一级分类" />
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Edit, Delete, Search, ArrowRight, ArrowLeft } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList } from '@/utils/list'

const list = ref([])
const loading = ref(false)
const numLoading = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const form = reactive({})
const formRef = ref()
const keyword = ref('')
const view = ref('top')
const activeTop = ref(null)

const formRules = {
  name: [{ required: true, message: '请填写分类名', trigger: 'blur' }]
}

const topCates = computed(() => list.value.filter((n) => Number(n.pid) === 0))
const filteredTop = computed(() => {
  const kw = keyword.value.trim()
  if (!kw) return topCates.value
  return topCates.value.filter((n) => String(n.name || '').includes(kw))
})
const subCates = computed(() => activeTop.value?.children || [])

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
  return [{ value: 0, label: '一级分类' }, ...strip(list.value)]
})

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/goodsCate/index', { page: 1, limit: 9999 })
    list.value = pickList(res)
    if (activeTop.value) {
      activeTop.value = list.value.find((n) => n.id === activeTop.value.id) || null
      if (!activeTop.value) view.value = 'top'
    }
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function openSub(cate) {
  activeTop.value = cate
  view.value = 'sub'
}
function backTop() {
  view.value = 'top'
  activeTop.value = null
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
  if (!row) return
  try { await ElMessageBox.confirm('确定删除该分类？其子分类会一并处理', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/goodsCate/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    if (activeTop.value && row.id === activeTop.value.id) backTop()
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

onMounted(load)
</script>

<style scoped>
.cate-page { display: flex; flex-direction: column; gap: 14px; }
.page-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.page-head__txt h2 { margin: 0; font-size: 20px; color: #1f2d3d; }
.page-head__txt p { margin: 6px 0 0; font-size: 13px; color: #909399; }
.page-head__txt p b { color: #409eff; }
.page-head__ops { display: flex; gap: 10px; flex-wrap: wrap; }

.top-search { width: 300px; }

.top-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
.top-card {
  position: relative; text-align: left; cursor: pointer; border: 1px solid #ebeef5;
  background: #fff; border-radius: 10px; padding: 16px 18px; font-family: inherit;
  transition: all .18s ease; box-shadow: 0 1px 3px rgba(0,0,0,.04);
}
.top-card:hover { border-color: #a9d3ff; box-shadow: 0 8px 24px rgba(31,111,235,.12); transform: translateY(-2px); }
.top-card__hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.top-card__name { font-size: 16px; font-weight: 600; color: #1f2d3d; }
.top-card__stats { display: flex; gap: 20px; margin: 16px 0 14px; }
.top-card__stats .stat { display: flex; flex-direction: column; gap: 2px; }
.top-card__stats .stat b { font-size: 20px; font-weight: 700; color: #1f6feb; font-variant-numeric: tabular-nums; }
.top-card__stats .stat em { font-style: normal; font-size: 12px; color: #909399; }
.top-card__ft { display: flex; align-items: center; justify-content: space-between; color: #409eff; font-size: 13px; }
.top-card__more { color: #409eff; }
.top-card__ops { position: absolute; top: 10px; right: 12px; display: none; }
.top-card:hover .top-card__ops { display: inline-flex; }
.top-card:hover .top-card__hd .el-tag { visibility: hidden; }

.crumb { display: flex; align-items: center; gap: 10px; }
.crumb__back {
  display: inline-flex; align-items: center; gap: 4px; border: 1px solid #dcdfe6; background: #fff;
  color: #606266; border-radius: 6px; padding: 5px 12px; font-size: 13px; cursor: pointer; transition: all .15s;
}
.crumb__back:hover { color: #409eff; border-color: #a9d3ff; }
.crumb__sep { color: #c0c4cc; }

.sub-card :deep(.el-card__body) { padding: 8px 12px; }
.sub-name { color: #303133; font-weight: 500; }
.num { font-variant-numeric: tabular-nums; color: #1f6feb; font-weight: 600; }
.num.muted { color: #909399; font-weight: 400; }
</style>
