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
          <el-button @click="openGenerator(null)">生成海报</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize" @change="onPagerChange">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="封面" width="80">
        <template #default="{ row }">
          <el-image v-if="row.pic" :src="row.pic" style="width:48px;height:48px" fit="cover" :preview-src-list="[row.pic]" preview-teleported />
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'
import DataTable from '@/components/DataTable.vue'
import ImageUploader from '@/components/ImageUploader.vue'
import SellerSelect from '@/components/SellerSelect.vue'

const router = useRouter()
const FRONT = 'https://www.dzyjzj.com/index/journal/info/?id='
function frontUrl(row) { return FRONT + row.id }

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const query = reactive({ name: '', cate_id: '' })
const cateOptions = ref([])
const reaching = ref(false)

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
  window.open(`/admin/journal/posterSearch?jid=${row ? row.id : 0}`, '_blank')
}
function openGenerator(row) {
  router.push(`/journal/poster${row ? `?jid=${row.id}` : ''}`)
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
</style>
