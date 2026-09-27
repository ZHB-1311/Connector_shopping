<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">商品管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增商品</el-button>
        <el-button type="success" :icon="Download" @click="exportGoods">导出</el-button>
        <el-input v-model="keyword" placeholder="商品名/SKU" clearable style="width:240px"
          @keyup.enter="reload" @clear="reload" />
        <el-select v-model="filterCateId" placeholder="分类" clearable style="width:160px" @change="reload">
          <el-option v-for="c in cates" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="状态" clearable style="width:120px" @change="reload">
          <el-option label="上架" :value="1" />
          <el-option label="下架" :value="2" />
        </el-select>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="slider_image" label="主图" width="80">
        <template #default="{ row }">
          <el-image v-if="firstImg(row)" :src="firstImg(row)" style="width:48px;height:48px" fit="cover" :preview-src-list="[firstImg(row)]" preview-teleported />
        </template>
      </el-table-column>
      <el-table-column prop="name" label="商品名" min-width="220" show-overflow-tooltip />
      <el-table-column prop="sub_name" label="副标题" min-width="180" show-overflow-tooltip />
      <el-table-column prop="sku" label="SKU" width="140" show-overflow-tooltip />
      <el-table-column prop="cate_id" label="分类" width="120">
        <template #default="{ row }">{{ cateName(row.cate_id) }}</template>
      </el-table-column>
      <el-table-column prop="price" label="售价" width="100">
        <template #default="{ row }">¥{{ row.price || 0 }}</template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="90" />
      <el-table-column prop="sales" label="销量" width="90" />
      <el-table-column prop="seller_id" label="商户" width="90">
        <template #default="{ row }">{{ row.seller_id === 0 ? '平台' : row.seller_id }}</template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="创建时间" width="170" />
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
          <el-button link :type="row.status === 1 ? 'warning' : 'success'" @click="toggleShelf(row)">
            {{ row.status === 1 ? '下架' : '上架' }}
          </el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailVisible" title="商品详情" width="760px" destroy-on-close>
      <el-descriptions v-if="current" :column="2" border>
        <el-descriptions-item label="ID">{{ current.id }}</el-descriptions-item>
        <el-descriptions-item label="SKU">{{ current.sku }}</el-descriptions-item>
        <el-descriptions-item label="商品名" :span="2">{{ current.name }}</el-descriptions-item>
        <el-descriptions-item label="副标题" :span="2">{{ current.sub_name }}</el-descriptions-item>
        <el-descriptions-item label="分类">{{ cateName(current.cate_id) }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ current.unit }}</el-descriptions-item>
        <el-descriptions-item label="售价">¥{{ current.price }}</el-descriptions-item>
        <el-descriptions-item label="原价">¥{{ current.original_price }}</el-descriptions-item>
        <el-descriptions-item label="成本价">¥{{ current.cost_price }}</el-descriptions-item>
        <el-descriptions-item label="邮费">¥{{ current.postage }}</el-descriptions-item>
        <el-descriptions-item label="库存">{{ current.stock }}</el-descriptions-item>
        <el-descriptions-item label="销量">{{ current.sales }}</el-descriptions-item>
        <el-descriptions-item label="重量">{{ current.weight }} kg</el-descriptions-item>
        <el-descriptions-item label="MOQ">{{ current.moq }}</el-descriptions-item>
        <el-descriptions-item label="商户ID">{{ current.seller_id === 0 ? '平台' : current.seller_id }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ current.status === 1 ? '上架' : '下架' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ current.create_time }}</el-descriptions-item>
        <el-descriptions-item label="主图" :span="2">
          <el-image v-for="(u, i) in imgList(current)" :key="i" :src="u" style="width:80px;height:80px;margin:2px" fit="cover" :preview-src-list="imgList(current)" preview-teleported />
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="formVisible" :title="(editing ? '编辑' : '新增') + ' · 商品'" width="680px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="商品名" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="副标题" prop="sub_name"><el-input v-model="form.sub_name" /></el-form-item>
        <el-form-item label="SKU" prop="sku"><el-input v-model="form.sku" /></el-form-item>
        <el-form-item label="分类" prop="cate_id">
          <el-select v-model="form.cate_id" filterable style="width:100%">
            <el-option v-for="c in cates" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="售价" prop="price"><el-input-number v-model="form.price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="原价" prop="original_price"><el-input-number v-model="form.original_price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="成本价" prop="cost_price"><el-input-number v-model="form.cost_price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="库存" prop="stock"><el-input-number v-model="form.stock" :controls="false" :min="0" style="width:100%" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="起订量" prop="moq"><el-input-number v-model="form.moq" :controls="false" :min="0" style="width:100%" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="重量(kg)" prop="weight"><el-input-number v-model="form.weight" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="主图" prop="slider_image">
          <el-input v-model="form.slider_image" placeholder="图片URL，多个用逗号分隔" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveForm">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Download } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const filterCateId = ref('')
const filterStatus = ref('')

const cates = ref([])
const detailVisible = ref(false)
const current = ref(null)

// 新增/编辑表单
const formVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const formRef = ref()
const form = reactive({
  id: null, name: '', sub_name: '', sku: '', cate_id: null,
  price: 0, original_price: 0, cost_price: 0, stock: 0,
  moq: 0, weight: 0, slider_image: '', status: 2
})
const formRules = {
  name: [{ required: true, message: '请输入商品名', trigger: 'blur' }],
  cate_id: [{ required: true, message: '请选择分类', trigger: 'change' }],
  price: [{ required: true, message: '请输入售价', trigger: 'blur' }]
}

function firstImg(row) {
  const arr = imgList(row)
  return arr.length ? arr[0] : ''
}
function imgList(row) {
  if (!row) return []
  const v = row.slider_image || row.sliderImage || row.img
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v) {
    try {
      const p = JSON.parse(v)
      if (Array.isArray(p)) return p
    } catch (e) {}
    return v.split(',').filter(Boolean)
  }
  return []
}
function cateName(id) {
  const c = cates.value.find((x) => x.id === id)
  return c ? c.name : (id || '-')
}

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.name = keyword.value
    if (filterCateId.value) body.cate_id = filterCateId.value
    if (filterStatus.value) body.status = filterStatus.value
    const res = await request.post('/admin/goods/index', body)
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    list.value = arr
    total.value = res?.total || res?.count || arr.length
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

function viewDetail(row) {
  current.value = row
  detailVisible.value = true
}

function openForm(row) {
  editing.value = !!row
  if (row) {
    Object.assign(form, {
      id: row.id, name: row.name || '', sub_name: row.sub_name || '',
      sku: row.sku || '', cate_id: row.cate_id || null,
      price: Number(row.price || 0), original_price: Number(row.original_price || 0),
      cost_price: Number(row.cost_price || 0), stock: Number(row.stock || 0),
      moq: Number(row.moq || 0), weight: Number(row.weight || 0),
      slider_image: Array.isArray(row.slider_image) ? row.slider_image.join(',') : (row.slider_image || ''),
      status: row.status || 2
    })
  } else {
    Object.assign(form, {
      id: null, name: '', sub_name: '', sku: '', cate_id: null,
      price: 0, original_price: 0, cost_price: 0, stock: 0,
      moq: 0, weight: 0, slider_image: '', status: 2
    })
  }
  formVisible.value = true
}

async function saveForm() {
  try { await formRef.value.validate() } catch (e) { return }
  saving.value = true
  try {
    const url = editing.value ? '/admin/goods/save' : '/admin/goods/save'
    await request.post(url, { ...form, id: form.id || undefined })
    ElMessage.success(editing.value ? '编辑成功' : '新增成功')
    formVisible.value = false
    load()
  } catch (e) {} finally { saving.value = false }
}

async function toggleShelf(row) {
  const action = row.status === 1 ? '下架' : '上架'
  try { await ElMessageBox.confirm(`确定${action}该商品？`, '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/goods/shelf', { ids: [row.id], is_show: row.status === 1 ? 0 : 1 })
    ElMessage.success(`${action}成功`)
    load()
  } catch (e) {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该商品？此操作不可恢复', '危险操作', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/goods/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

async function exportGoods() {
  try {
    ElMessage.info('正在导出，请稍候...')
    const res = await request.post('/admin/goods/exportExcel', { page: 1, limit: 99999 })
    if (res?.url) {
      window.open(res.url, '_blank')
      ElMessage.success('导出成功')
    } else {
      ElMessage.success('导出任务已提交')
    }
  } catch (e) {}
}

onMounted(async () => {
  load()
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
.ops { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
