<template>
  <div class="journal-page">
    <el-card shadow="never" class="filter-card">
      <el-form :inline="true" @submit.prevent>
        <el-form-item label="期刊名称">
          <el-input v-model="query.name" placeholder="期刊名称" clearable style="width:200px" @keyup.enter="reload" />
        </el-form-item>
        <el-form-item label="期刊分类">
          <el-select v-model="query.cate_id" placeholder="全部" clearable filterable style="width:200px">
            <el-option v-for="c in cateOptions" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
          <el-button :icon="Refresh" @click="reset">重置</el-button>
          <el-button type="primary" :icon="Plus" @click="openForm()">添加期刊</el-button>
          <el-button type="warning" :loading="reaching" @click="reach(null)">生成缩略图</el-button>
          <el-button type="success" @click="openPosters(null)">海报列表</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize" @change="onPagerChange">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="封面" width="80">
        <template #default="{ row }">
          <el-image v-if="row.pic" :src="thumb(row.pic)" style="width:48px;height:48px" fit="cover" :preview-src-list="[row.pic]" preview-teleported />
          <span v-else style="color:#c0c4cc">-</span>
        </template>
      </el-table-column>
      <el-table-column label="期刊名" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">
          <a :href="frontUrl(row)" target="_blank" :class="{ pool: row.name === '期刊池' }">{{ row.name }}</a>
        </template>
      </el-table-column>
      <el-table-column prop="cate" label="期刊分类" min-width="160" show-overflow-tooltip />
      <el-table-column prop="desc1" label="描述" min-width="160" show-overflow-tooltip />
      <el-table-column label="排序" width="110">
        <template #default="{ row }">
          <el-input-number :model-value="row.ord" :controls="false" :min="0" size="small"
            style="width:80px" @change="(v) => updateSort(row, v)" />
        </template>
      </el-table-column>
      <el-table-column label="是否推荐" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.is_recommend === 1" type="warning" size="small">推荐</el-tag>
          <span v-else style="color:#909399">-</span>
        </template>
      </el-table-column>
      <el-table-column label="是否显示" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '显示' : '隐藏' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="添加时间" width="170" />
      <el-table-column label="操作" width="270" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="success" @click="openPosters(row)">海报管理</el-button>
          <el-button link type="warning" @click="reach(row)">更新缩略图</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </DataTable>

    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '添加') + '期刊'" width="880px" top="5vh" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="期刊名称" prop="name">
              <el-input v-model="form.name" placeholder="期刊名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="期刊分类" prop="cate_id">
              <el-select v-model="form.cate_id" multiple filterable style="width:100%" placeholder="选择分类">
                <el-option v-for="c in cateOptions" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商">
              <SellerSelect v-model="form.seller_id" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="form.ord" :controls="false" :min="0" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否推荐">
              <el-radio-group v-model="form.is_recommend">
                <el-radio :value="1">推荐</el-radio>
                <el-radio :value="2">普通</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否显示">
              <el-radio-group v-model="form.status">
                <el-radio :value="1">显示</el-radio>
                <el-radio :value="2">隐藏</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input v-model="form.desc" type="textarea" :rows="2" placeholder="期刊描述" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="封面">
              <ImageUploader :model-value="form.pic ? [form.pic] : []" :limit="1" :multiple="false"
                @update:model-value="(v) => form.pic = v[0] || ''" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="seo标题"><el-input v-model="form.seo_title" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="seo描述"><el-input v-model="form.seo_desc" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="seo关键词"><el-input v-model="form.seo_keywords" /></el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">海报（{{ form.address.length }}）</el-divider>
        <div class="poster-head">
          <el-button size="small" type="primary" :icon="Plus" @click="addPoster">添加海报</el-button>
          <span class="poster-tip">图片 + 标题，可上移/下移调整顺序</span>
        </div>
        <div v-for="(p, i) in form.address" :key="i" class="poster-row">
          <span class="poster-idx">{{ i + 1 }}</span>
          <ImageUploader :model-value="p.img ? [p.img] : []" :limit="1" :multiple="false"
            @update:model-value="(v) => p.img = v[0] || ''" />
          <el-input v-model="p.txt" placeholder="海报标题/公司名" style="flex:1" />
          <div class="poster-ops">
            <el-button link :disabled="i === 0" @click="movePoster(i, -1)">上移</el-button>
            <el-button link :disabled="i === form.address.length - 1" @click="movePoster(i, 1)">下移</el-button>
            <el-button link type="danger" @click="form.address.splice(i, 1)">删除</el-button>
          </div>
        </div>
        <el-empty v-if="!form.address.length" description="暂无海报" :image-size="60" />
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="postersVisible" title="海报列表" width="960px" top="5vh" destroy-on-close>
      <div class="poster-filter">
        <el-select v-model="posterQuery.jid" placeholder="全部期刊" clearable filterable style="width:220px">
          <el-option v-for="j in journals" :key="j.id" :label="j.name" :value="j.id" />
        </el-select>
        <el-input v-model="posterQuery.name" placeholder="海报名称/公司名" clearable style="width:220px" @keyup.enter="posterReload" />
        <el-button :type="posterQuery.dup === 'img' ? 'primary' : 'default'" @click="toggleDup('img')">图片重复</el-button>
        <el-button :type="posterQuery.dup === 'name' ? 'primary' : 'default'" @click="toggleDup('name')">名称重复</el-button>
        <el-button type="primary" :icon="Search" @click="posterReload">查询</el-button>
      </div>
      <el-table v-loading="posterLoading" :data="posters" border stripe max-height="460">
        <el-table-column prop="jname" label="期刊" min-width="160" show-overflow-tooltip />
        <el-table-column label="图片" width="100">
          <template #default="{ row }">
            <el-image v-if="row.img" :src="thumb(row.img)" style="width:60px;height:60px" fit="cover"
              :preview-src-list="[row.img]" preview-teleported />
          </template>
        </el-table-column>
        <el-table-column prop="txt" label="名称" min-width="220" show-overflow-tooltip />
        <el-table-column label="时间" width="160">
          <template #default="{ row }">{{ fmtTime(row.time) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="renamePoster(row)">重命名</el-button>
            <el-button link type="warning" @click="openMove(row, 'mv')">移动</el-button>
            <el-button link type="success" @click="openMove(row, 'cp')">复制</el-button>
            <el-button link type="danger" @click="deletePoster(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty><el-empty description="暂无海报" :image-size="60" /></template>
      </el-table>
      <el-pagination class="poster-pager" background layout="total, prev, pager, next"
        :total="posterTotal" :page-size="posterLimit" :current-page="posterPage" @current-change="onPosterPage" />
    </el-dialog>

    <el-dialog v-model="moveVisible" :title="moveMode === 'mv' ? '移动到其他期刊' : '复制到其他期刊'" width="420px">
      <el-select v-model="moveTarget" placeholder="请选择目标期刊" filterable style="width:100%">
        <el-option v-for="j in targetJournals" :key="j.id" :label="j.name" :value="j.id" />
      </el-select>
      <template #footer>
        <el-button @click="moveVisible = false">取消</el-button>
        <el-button type="primary" :loading="moving" @click="confirmMove">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'
import DataTable from '@/components/DataTable.vue'
import ImageUploader from '@/components/ImageUploader.vue'
import SellerSelect from '@/components/SellerSelect.vue'

const FRONT = 'https://new.dzyjzj.com/journal/'
function frontUrl(row) { return FRONT + row.id }

// 缩略图：与前台一致，走 /img_cache/220/<去前导斜杠去扩展名>.webp，避免后台列表加载原图
function thumb(url) {
  if (!url) return ''
  try {
    let p = String(url).split('?')[0].split('#')[0]
    const i = p.indexOf('/storage/')
    if (i >= 0) p = p.slice(i + 1)
    else p = p.replace(/^\/+/, '')
    const dot = p.lastIndexOf('.')
    if (dot > 0) p = p.slice(0, dot)
    return `/img_cache/220/${p}.webp`
  } catch (e) {
    return url
  }
}

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const query = reactive({ name: '', cate_id: '' })
const cateOptions = ref([])
const reaching = ref(false)

// ---- 海报列表 ----
const journals = ref([])
const postersVisible = ref(false)
const posterLoading = ref(false)
const posters = ref([])
const posterTotal = ref(0)
const posterPage = ref(1)
const posterLimit = ref(20)
const posterQuery = reactive({ jid: '', name: '', dup: '' })
const moveVisible = ref(false)
const moving = ref(false)
const moveMode = ref('mv')
const moveTarget = ref('')
const currentPoster = ref(null)
const targetJournals = computed(() => journals.value.filter((j) => Number(j.id) !== Number(currentPoster.value?.jid)))

const dialogVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const formRef = ref()
const form = reactive(emptyForm())

function emptyForm() {
  return {
    id: undefined, name: '', cate_id: [], seller_id: '', desc: '', pic: '', address: [],
    ord: 0, is_recommend: 2, status: 1, seo_title: '', seo_desc: '', seo_keywords: ''
  }
}
const rules = {
  name: [{ required: true, message: '请填写期刊名称', trigger: 'blur' }],
  cate_id: [{ required: true, type: 'array', message: '请选择期刊分类', trigger: 'change' }]
}

async function load() {
  loading.value = true
  try {
    const params = { page: page.value, limit: pageSize.value }
    if (query.name) params.name = query.name
    if (query.cate_id !== '' && query.cate_id != null) params.cate_id = [query.cate_id]
    const res = await request.get('/admin/journal/index', { params })
    list.value = pickList(res)
    total.value = Number(pickTotal(res, 0))
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}
function reload() { page.value = 1; load() }
function reset() { query.name = ''; query.cate_id = ''; reload() }
function onPagerChange(p, s) { if (s) pageSize.value = s; page.value = p; load() }

async function loadCates() {
  try {
    const res = await request.get('/admin/journal/cates', { params: { page: 1, limit: 500 } })
    cateOptions.value = pickList(res)
  } catch (e) {
    cateOptions.value = []
  }
}

async function openForm(row) {
  Object.assign(form, emptyForm())
  editing.value = !!row
  if (row) {
    try {
      const res = await request.get('/admin/journal/edit', { params: { id: row.id } })
      const info = res?.info || {}
      Object.assign(form, {
        id: info.id,
        name: info.name || '',
        cate_id: Array.isArray(info.cate_id) ? info.cate_id : [],
        seller_id: info.seller_id || '',
        desc: info.desc1 || '',
        pic: info.pic || '',
        address: Array.isArray(info.address)
          ? info.address.map((x) => ({ img: x.img || '', txt: x.txt || '', time: x.time || '' }))
          : [],
        ord: info.ord ?? 0,
        is_recommend: info.is_recommend ?? 2,
        status: info.status ?? 1,
        seo_title: info.seo_title || '',
        seo_desc: info.seo_desc || '',
        seo_keywords: info.seo_keywords || ''
      })
    } catch (e) { return }
  }
  dialogVisible.value = true
}
function addPoster() { form.address.push({ img: '', txt: '', time: Math.floor(Date.now() / 1000) }) }
function movePoster(i, d) {
  const j = i + d
  if (j < 0 || j >= form.address.length) return
  const a = form.address
  const tmp = a[i]; a[i] = a[j]; a[j] = tmp
}

// 把嵌套对象/数组展开成 PHP 能识别的 address[0][img]=... 形式
function buildUsp(obj) {
  const usp = new URLSearchParams()
  const append = (o, prefix) => {
    for (const [k, v] of Object.entries(o)) {
      const key = prefix ? `${prefix}[${k}]` : k
      if (Array.isArray(v)) {
        v.forEach((item, idx) => {
          if (item && typeof item === 'object') append(item, `${key}[${idx}]`)
          else usp.append(`${key}[${idx}]`, item == null ? '' : item)
        })
      } else if (v && typeof v === 'object') {
        append(v, key)
      } else {
        usp.append(key, v == null ? '' : v)
      }
    }
  }
  append(obj, '')
  return usp
}

async function save() {
  try { await formRef.value?.validate() } catch (e) { return }
  saving.value = true
  try {
    const payload = {
      name: form.name,
      cate_id: form.cate_id,
      desc: form.desc,
      pic: form.pic,
      seller_id: form.seller_id || 0,
      ord: form.ord,
      is_recommend: form.is_recommend,
      status: form.status,
      seo_title: form.seo_title,
      seo_desc: form.seo_desc,
      seo_keywords: form.seo_keywords,
      address: form.address.filter((p) => p.img)
    }
    if (editing.value) payload.id = form.id
    await request.post(editing.value ? '/admin/journal/edit' : '/admin/journal/add', buildUsp(payload))
    ElMessage.success(editing.value ? '编辑成功' : '添加成功')
    dialogVisible.value = false
    load()
  } catch (e) { /* 拦截器已提示 */ } finally {
    saving.value = false
  }
}

async function remove(row) {
  try { await ElMessageBox.confirm('此操作将永久删除该期刊, 是否继续?', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/journal/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) { /* ignore */ }
}

async function reach(row) {
  try {
    await ElMessageBox.confirm(row ? '采集该期刊的远程图片并生成缩略图？' : '采集全部期刊的远程图片并生成缩略图？', '提示', { type: 'warning' })
  } catch (e) { return }
  reaching.value = true
  try {
    await request.post('/admin/journal/reach', { id: row ? row.id : 'all' })
    ElMessage.success('处理完成')
    load()
  } catch (e) { /* ignore */ } finally {
    reaching.value = false
  }
}

async function updateSort(row, ord) {
  if (ord == null || ord === row.ord) return
  try {
    await request.post('/admin/journal/cateSortUpdate', { name: 'journal', id: row.id, ord })
    ElMessage.success('排序已更新')
    load()
  } catch (e) { /* ignore */ }
}

function openPosters(row) {
  posterQuery.jid = row ? row.id : ''
  posterQuery.name = ''
  posterQuery.dup = ''
  posterPage.value = 1
  postersVisible.value = true
  loadJournals()
  loadPosters()
}

async function loadJournals() {
  try {
    const res = await request.get('/admin/journal/cate')
    journals.value = pickList(res)
  } catch (e) {
    journals.value = []
  }
}

async function loadPosters() {
  posterLoading.value = true
  try {
    const params = { page: posterPage.value, limit: posterLimit.value }
    if (posterQuery.jid !== '' && posterQuery.jid != null) params.jid = posterQuery.jid
    if (posterQuery.name) params.name = posterQuery.name
    if (posterQuery.dup) params.dup = posterQuery.dup
    const res = await request.get('/admin/journal/posterList', { params })
    posters.value = pickList(res)
    posterTotal.value = Number(pickTotal(res, 0))
  } catch (e) {
    posters.value = []
    posterTotal.value = 0
  } finally {
    posterLoading.value = false
  }
}
function posterReload() { posterPage.value = 1; loadPosters() }
function onPosterPage(p) { posterPage.value = p; loadPosters() }
function toggleDup(d) { posterQuery.dup = posterQuery.dup === d ? '' : d; posterReload() }
function fmtTime(t) {
  if (!t) return '-'
  const n = Number(t)
  if (!n) return String(t)
  const d = new Date(n * 1000)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

async function renamePoster(p) {
  let val
  try {
    const r = await ElMessageBox.prompt('请输入新的名称', '重命名海报', { inputValue: p.txt || '' })
    val = (r.value || '').trim()
  } catch (e) { return }
  if (!val) { ElMessage.warning('名称不能为空'); return }
  try {
    await request.post('/admin/journal/posterRename', { jid: p.jid, idx: p.idx, txt: val })
    ElMessage.success('已重命名')
    loadPosters()
  } catch (e) { /* ignore */ }
}

async function deletePoster(p) {
  try { await ElMessageBox.confirm('确定要删除该海报吗？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/journal/posterDelete', { jid: p.jid, idx: p.idx })
    ElMessage.success('已删除')
    loadPosters()
  } catch (e) { /* ignore */ }
}

function openMove(p, mode) {
  currentPoster.value = p
  moveMode.value = mode
  moveTarget.value = ''
  moveVisible.value = true
}

async function confirmMove() {
  if (!moveTarget.value) { ElMessage.warning('请选择目标期刊'); return }
  moving.value = true
  try {
    const url = moveMode.value === 'mv' ? '/admin/journal/posterMove' : '/admin/journal/posterCopy'
    await request.post(url, { jid: currentPoster.value.jid, idx: currentPoster.value.idx, target_jid: moveTarget.value })
    ElMessage.success(moveMode.value === 'mv' ? '已移动' : '已复制')
    moveVisible.value = false
    loadPosters()
  } catch (e) { /* ignore */ } finally {
    moving.value = false
  }
}
onMounted(() => {
  loadCates()
  load()
})
</script>

<style scoped>
.journal-page { display: flex; flex-direction: column; gap: 12px; }
.filter-card :deep(.el-card__body) { padding-bottom: 6px; }
.filter-card :deep(.el-form-item) { margin-bottom: 12px; margin-right: 12px; }
.journal-page a { color: #409eff; text-decoration: none; }
.journal-page a:hover { text-decoration: underline; }
.journal-page a.pool { color: #f56c6c; }
.poster-head { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.poster-tip { color: #909399; font-size: 12px; }
.poster-row { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border: 1px solid #ebeef5; border-radius: 4px; margin-bottom: 8px; }
.poster-idx { width: 22px; text-align: center; color: #909399; font-size: 12px; }
.poster-ops { white-space: nowrap; }
.poster-filter { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
.poster-pager { margin-top: 12px; justify-content: flex-end; }
</style>
