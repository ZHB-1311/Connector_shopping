<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange" @selection-change="onSelectionChange">
    <template #toolbar>
      <span class="title">秒杀商品</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <SellerSelect v-model="sellerId" />
        <el-select v-model="type" clearable placeholder="活动状态" style="width:130px">
          <el-option label="待审核" :value="4" />
          <el-option label="审核拒绝" :value="5" />
          <el-option label="进行中" :value="2" />
          <el-option label="已结束" :value="3" />
          <el-option label="已下架" :value="6" />
        </el-select>
        <el-input v-model="keyword" placeholder="商品名" clearable style="width:160px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
        <el-button type="success" :disabled="!selectedIds.length" @click="openAudit()">批量审核</el-button>
        <el-button :disabled="!selectedIds.length" @click="shelfAction('unshelf')">强制下架</el-button>
      </div>
    </template>

    <el-table-column type="selection" width="46" />
    <el-table-column prop="id" label="ID" width="70" />
    <el-table-column prop="name" label="商品名" min-width="180" show-overflow-tooltip />
    <el-table-column prop="seller_name" label="商户" width="130" show-overflow-tooltip />
    <el-table-column prop="price" label="秒杀价" width="100">
      <template #default="{ row }">¥{{ row.price || 0 }}</template>
    </el-table-column>
    <el-table-column prop="stock" label="库存" width="80" />
    <el-table-column prop="start_time" label="开始时间" width="170" />
    <el-table-column prop="end_time" label="结束时间" width="170" />
    <el-table-column prop="check_status" label="审核" width="90">
      <template #default="{ row }">
        <el-tag v-if="row.check_status === 2" type="success" size="small">通过</el-tag>
        <el-tag v-else-if="row.check_status === 3" type="danger" size="small">拒绝</el-tag>
        <el-tag v-else type="warning" size="small">待审</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="240" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="success" @click="openAudit(row)">审核</el-button>
        <el-button link @click="shelfAction('unshelf', row)">下架</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 秒杀商品'" width="520px" destroy-on-close>
    <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
      <el-form-item label="商品名" prop="name"><el-input v-model="form.name" /></el-form-item>
      <el-form-item label="秒杀价" prop="price"><el-input-number v-model="form.price" :controls="false" :precision="2" :min="0" style="width:100%" /></el-form-item>
      <el-form-item label="库存" prop="stock"><el-input-number v-model="form.stock" :controls="false" :min="0" style="width:100%" /></el-form-item>
      <el-form-item label="开始时间" prop="start_time">
        <el-date-picker v-model="form.start_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width:100%" />
      </el-form-item>
      <el-form-item label="结束时间" prop="end_time">
        <el-date-picker v-model="form.end_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width:100%" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="form.status" style="width:100%">
          <el-option label="进行中" :value="1" />
          <el-option label="未开始" :value="2" />
          <el-option label="已结束" :value="3" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="auditVisible" title="秒杀审核" width="460px">
    <el-form label-width="90px">
      <el-form-item label="审核结果">
        <el-radio-group v-model="auditForm.status">
          <el-radio :value="1">通过</el-radio>
          <el-radio :value="2">拒绝</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="auditForm.status === 2" label="拒绝原因">
        <el-input v-model="auditForm.reason" type="textarea" :rows="3" placeholder="请填写拒绝原因" />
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
import { ElMessage } from 'element-plus'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import SellerSelect from '@/components/SellerSelect.vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'

const fields = [
  { key: 'name', label: '商品名', type: 'text', required: true },
  { key: 'price', label: '秒杀价', type: 'number', required: true },
  { key: 'stock', label: '库存', type: 'number', required: true, default: 0 },
  { key: 'start_time', label: '开始时间', type: 'datetime', required: true },
  { key: 'end_time', label: '结束时间', type: 'datetime', required: true },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

const sellerId = ref('')
const type = ref('')

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/addons/seckill/admin.seckill/index',
  addUrl: '/addons/seckill/admin.seckill/add',
  editUrl: '/addons/seckill/admin.seckill/edit',
  delUrl: '/addons/seckill/admin.seckill/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields,
  autoLoad: false
})

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.name = keyword.value
    if (sellerId.value) body.seller_id = sellerId.value
    if (type.value !== '') body.type = type.value
    const res = await request.post('/addons/seckill/admin.seckill/index', body)
    list.value = pickList(res)
    total.value = Number(pickTotal(res, 0))
  } catch (e) { list.value = []; total.value = 0 } finally { loading.value = false }
}
function reload() { page.value = 1; load() }

const selectedIds = ref([])
function onSelectionChange(rows) { selectedIds.value = rows.map(r => r.id) }

const auditVisible = ref(false)
const auditing = ref(false)
const auditForm = ref({ status: 1, reason: '', ids: [] })
function openAudit(row) {
  const ids = row ? [row.id] : selectedIds.value.slice()
  if (!ids.length) return ElMessage.warning('请先勾选记录')
  auditForm.value = { status: 1, reason: '', ids }
  auditVisible.value = true
}
async function submitAudit() {
  if (auditForm.value.status === 2 && !auditForm.value.reason) return ElMessage.warning('请填写拒绝原因')
  auditing.value = true
  try {
    const p = new URLSearchParams()
    auditForm.value.ids.forEach(id => p.append('id[]', id))
    p.append('status', auditForm.value.status)
    p.append('reason', auditForm.value.reason)
    await request.post('/addons/seckill/admin.seckill/check', p)
    ElMessage.success('审核成功')
    auditVisible.value = false
    selectedIds.value = []
    reload()
  } catch (e) {} finally { auditing.value = false }
}

async function shelfAction(action, row) {
  const ids = row ? [row.id] : selectedIds.value.slice()
  if (!ids.length) return ElMessage.warning('请先勾选记录')
  try {
    const p = new URLSearchParams()
    ids.forEach(id => p.append('id[]', id))
    await request.post('/addons/seckill/admin.seckill/' + action, p)
    ElMessage.success('操作成功')
    selectedIds.value = []
    reload()
  } catch (e) {}
}

const statusMap = { 1: '未开始', 2: '进行中', 3: '已结束' }
const statusLabel = (s) => statusMap[s] || '-'
const statusTag = (s) => (s === 2 ? 'success' : 'info')

onMounted(load)
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
</style>
