<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange" @selection-change="onSelectionChange">
    <template #toolbar>
      <span class="title">积分商品</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <SellerSelect v-model="sellerId" />
        <el-input v-model="keyword" placeholder="商品名" clearable style="width:160px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
        <el-button type="success" :disabled="!selectedIds.length" @click="openAudit()">批量审核</el-button>
        <el-button :disabled="!selectedIds.length" @click="shelfAction('shelf')">批量上架</el-button>
        <el-button :disabled="!selectedIds.length" @click="shelfAction('unshelf')">批量下架</el-button>
      </div>
    </template>

    <el-table-column type="selection" width="46" />
    <el-table-column prop="id" label="ID" width="70" />
    <el-table-column prop="name" label="商品名" min-width="180" show-overflow-tooltip />
    <el-table-column prop="seller_name" label="商户" width="130" show-overflow-tooltip />
    <el-table-column prop="integral" label="所需积分" width="100" />
    <el-table-column prop="price" label="加钱" width="100">
      <template #default="{ row }">¥{{ row.price || 0 }}</template>
    </el-table-column>
    <el-table-column prop="stock" label="库存" width="80" />
    <el-table-column prop="check_status" label="审核" width="90">
      <template #default="{ row }">
        <el-tag v-if="row.check_status === 2" type="success" size="small">通过</el-tag>
        <el-tag v-else-if="row.check_status === 3" type="danger" size="small">拒绝</el-tag>
        <el-tag v-else type="warning" size="small">待审</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="is_show" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.is_show === 1 ? 'success' : 'info'" size="small">{{ row.is_show === 1 ? '上架' : '下架' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="230" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="success" @click="openAudit(row)">审核</el-button>
        <el-button link @click="shelfAction('shelf', row)">上架</el-button>
        <el-button link @click="shelfAction('unshelf', row)">下架</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 积分商品'" width="520px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />

  <el-dialog v-model="auditVisible" title="积分商品审核" width="460px">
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
import FormDialog from '@/components/FormDialog.vue'
import SellerSelect from '@/components/SellerSelect.vue'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'

const fields = [
  { key: 'name', label: '商品名', type: 'text', required: true },
  { key: 'integral', label: '所需积分', type: 'number', required: true, min: 0 },
  { key: 'price', label: '加价金额', type: 'number', default: 0, precision: 2, min: 0 },
  { key: 'stock', label: '库存', type: 'number', required: true, default: 0, min: 0 },
  { key: 'sort', label: '排序', type: 'number', default: 0 },
  { key: 'status', label: '状态', type: 'select', default: 1,
    options: [{ label: '上架', value: 1 }, { label: '下架', value: 2 }] }
]

const sellerId = ref('')

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/addons/integral/admin.goods/index',
  addUrl: '/addons/integral/admin.goods/add',
  editUrl: '/addons/integral/admin.goods/edit',
  delUrl: '/addons/integral/admin.goods/del',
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
    const res = await request.post('/addons/integral/admin.goods/index', body)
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
    await request.post('/addons/integral/admin.goods/check', p)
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
    await request.post('/addons/integral/admin.goods/' + action, p)
    ElMessage.success('操作成功')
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
