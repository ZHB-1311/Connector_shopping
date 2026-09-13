<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange" @selection-change="onSelectionChange">
    <template #toolbar>
      <span class="title">供应信息</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <SellerSelect v-model="sellerId" />
        <el-select v-model="auditStatus" clearable placeholder="审核状态" style="width:130px">
          <el-option label="待审核" :value="0" />
          <el-option label="审核通过" :value="1" />
          <el-option label="审核拒绝" :value="2" />
        </el-select>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:160px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
        <el-button type="success" :disabled="!selectedIds.length" @click="openAudit()">批量审核</el-button>
        <el-button type="danger" :disabled="!selectedIds.length" @click="batchRemove()">批量删除</el-button>
      </div>
    </template>

    <el-table-column type="selection" width="46" />
    <el-table-column prop="id" label="ID" width="70" />
    <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
    <el-table-column prop="cate" label="供应分类" width="120" show-overflow-tooltip />
    <el-table-column prop="sname" label="商户/用户" width="130" show-overflow-tooltip />
    <el-table-column prop="price" label="价格" width="110">
      <template #default="{ row }">¥{{ row.price }} / {{ row.unit }}</template>
    </el-table-column>
    <el-table-column prop="num" label="数量" width="90" />
    <el-table-column prop="ist" label="审核" width="100">
      <template #default="{ row }">
        <el-tag v-if="row.ist === 1" type="success">通过</el-tag>
        <el-tag v-else-if="row.ist === 2" type="danger">拒绝</el-tag>
        <el-tag v-else type="warning">待审核</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="creat_time" label="发布时间" width="170" />
    <el-table-column label="操作" width="190" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="success" @click="openAudit(row)">审核</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 供应信息'" width="780px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />

  <el-dialog v-model="auditVisible" title="供应审核" width="460px">
    <el-form label-width="90px">
      <el-form-item label="审核结果">
        <el-radio-group v-model="auditForm.status">
          <el-radio :value="1">通过</el-radio>
          <el-radio :value="2">拒绝</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="auditForm.status === 2" label="拒绝理由">
        <el-input v-model="auditForm.note1" type="textarea" :rows="3" placeholder="请填写拒绝理由" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="auditVisible = false">取消</el-button>
      <el-button type="primary" :loading="auditing" @click="submitAudit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'
import SellerSelect from '@/components/SellerSelect.vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'btitle', label: '副标题', type: 'text', required: true, default: '' },
  { key: 'miaoshu', label: '描述', type: 'textarea', required: true, default: '', rows: 2 },
  { key: 'price', label: '价格', type: 'text', required: true, default: '0' },
  { key: 'num', label: '数量', type: 'number', required: true, default: 0, min: 0 },
  { key: 'unit', label: '单位', type: 'text', required: true, default: '个', placeholder: '单位' },
  { key: 'chandi', label: '产地', type: 'text', required: true, default: '' },
  { key: 'brand', label: '品牌', type: 'text', required: true, default: '' },
  { key: 'sku', label: '型号', type: 'text', required: true, default: '' },
  { key: 'dhh', label: '图号', type: 'text', required: true, default: '' },
  { key: 'hh', label: '货号', type: 'text', required: true, default: '' },
  { key: 'pics', label: '图片', type: 'textarea', required: true, default: '', rows: 2, placeholder: '图片URL，逗号分隔' },
  { key: 'video_src', label: '视频', type: 'text', required: true, default: '' },
  { key: 'content', label: '详细内容', type: 'textarea', required: true, default: '', rows: 4 },
  { key: 'province', label: '省', type: 'text', required: true, default: '' },
  { key: 'city', label: '市', type: 'text', required: true, default: '' },
  { key: 'county', label: '区/县', type: 'text', required: true, default: '' },
  { key: 'address', label: '地址', type: 'text', required: true, default: '' },
  { key: 'fapiao', label: '是否含发票', type: 'select', required: true, default: 0,
    options: [{ label: '是', value: 1 }, { label: '否', value: 0 }] },
  { key: 'name', label: '联系人', type: 'text', required: true, default: '' },
  { key: 'sex', label: '性别', type: 'select', required: true, default: 1,
    options: [{ label: '男', value: 1 }, { label: '女', value: 2 }] },
  { key: 'tel', label: '电话', type: 'text', required: true, default: '' },
  { key: 'qq', label: 'QQ', type: 'text', required: true, default: '' },
  { key: 'wechat', label: '微信', type: 'text', required: true, default: '' },
  { key: 'ord', label: '排序', type: 'number', required: true, default: 0, min: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '上架', value: 1 }, { label: '下架', value: 2 }] }
]

const sellerId = ref('')
const auditStatus = ref('')

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/supply/index',
  addUrl: '/admin/supply/add',
  editUrl: '/admin/supply/edit',
  delUrl: '/admin/supply/del',
  delMethod: 'body',
  searchKey: 'title',
  formFields: fields,
  autoLoad: false
})

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.title = keyword.value
    if (sellerId.value) body.seller_id = sellerId.value
    if (auditStatus.value !== '') body.ist = auditStatus.value
    const res = await request.post('/admin/supply/index', body)
    list.value = pickList(res)
    total.value = Number(pickTotal(res, 0))
  } catch (e) { list.value = []; total.value = 0 } finally { loading.value = false }
}
function reload() { page.value = 1; load() }

const selectedIds = ref([])
function onSelectionChange(rows) { selectedIds.value = rows.map(r => r.id) }

const auditVisible = ref(false)
const auditing = ref(false)
const auditForm = ref({ status: 1, note1: '', ids: [] })
function openAudit(row) {
  const ids = row ? [row.id] : selectedIds.value.slice()
  if (!ids.length) return ElMessage.warning('请先勾选记录')
  auditForm.value = { status: 1, note1: '', ids }
  auditVisible.value = true
}
async function submitAudit() {
  if (auditForm.value.status === 2 && !auditForm.value.note1) return ElMessage.warning('请填写拒绝理由')
  auditing.value = true
  try {
    const p = new URLSearchParams()
    auditForm.value.ids.forEach(id => p.append('id[]', id))
    p.append('status', auditForm.value.status)
    p.append('note1', auditForm.value.note1)
    await request.post('/admin/supply/pass', p)
    ElMessage.success('审核成功')
    auditVisible.value = false
    selectedIds.value = []
    reload()
  } catch (e) {} finally { auditing.value = false }
}

async function batchRemove() {
  try { await ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 条？`, '提示', { type: 'warning' }) } catch (e) { return }
  try {
    const p = new URLSearchParams()
    selectedIds.value.forEach(id => p.append('id[]', id))
    await request.post('/admin/supply/del', p)
    ElMessage.success('删除成功')
    selectedIds.value = []
    reload()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
</style>
