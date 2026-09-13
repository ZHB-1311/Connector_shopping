<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">商户列表</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增商户</el-button>
        <el-input v-model="keyword" placeholder="商户名/联系电话" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="shop_logo" label="Logo" width="80">
      <template #default="{ row }">
        <el-avatar v-if="row.shop_logo" :src="row.shop_logo" :size="32" />
      </template>
    </el-table-column>
    <el-table-column prop="name" label="商户名" min-width="180" show-overflow-tooltip />
    <el-table-column prop="contacts" label="联系人" width="120" />
    <el-table-column prop="phone" label="电话" width="140" />
    <el-table-column prop="type_id" label="类型" width="120">
      <template #default="{ row }">{{ typeName(row.type_id) }}</template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="statusTag(row.status)">{{ statusLabel(row.status) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="score" label="评分" width="90" />
    <el-table-column prop="create_time" label="创建时间" width="170" />
    <el-table-column label="操作" width="250" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
        <el-button link type="success" @click="loginSeller(row)">登录商户</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 商户'" width="720px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'name', label: '商户名', type: 'text', required: true },
  { key: 'type_id', label: '商户类型', type: 'select', required: true, default: 0,
    options: () => types.value.map((t) => ({ label: t.name, value: t.id })) },
  { key: 'contacts', label: '联系人', type: 'text', required: true, default: '' },
  { key: 'phone', label: '联系电话', type: 'text', required: true, default: '' },
  { key: 'shop_logo', label: '店铺Logo', type: 'text', required: true, default: '', placeholder: '图片URL' },
  { key: 'web', label: '网址', type: 'text', required: true, default: '' },
  { key: 'address', label: '地址', type: 'text', required: true, default: '' },
  { key: 'desc', label: '简介', type: 'textarea', required: true, default: '', rows: 3 },
  { key: 'bank_name', label: '银行', type: 'text', required: true, default: '' },
  { key: 'bank_no', label: '银行卡号', type: 'text', required: true, default: '' },
  { key: 'bank_sub_name', label: '开户行', type: 'text', required: true, default: '' },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '正常', value: 1 }, { label: '待审核', value: 2 }, { label: '冻结', value: 3 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/seller/index',
  addUrl: '/admin/seller/add',
  editUrl: '/admin/seller/edit',
  delUrl: '/admin/seller/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields
})

const types = ref([])
function typeName(id) {
  const t = types.value.find((x) => x.id === id)
  return t ? t.name : (id || '-')
}
function viewDetail(row) { openForm(row) }

async function loginSeller(row) {
  try {
    const res = await request.post('/admin/seller/login', { seller_id: row.id })
    if (!res?.token) return ElMessage.error('登录失败')
    localStorage.setItem('admin_token', res.token)
    localStorage.setItem('admin_name', res.userInfo?.userName || row.name)
    if (res.menu) localStorage.setItem('admin_menu', JSON.stringify(res.menu))
    ElMessage.success('登录成功，正在打开商户后台')
    window.open('/merchant/index.html', '_blank')
  } catch (e) {}
}

function statusLabel(s) {
  return ({ 1: '正常', 2: '待审核', 3: '冻结' })[s] || s
}
function statusTag(s) {
  return s === 1 ? 'success' : (s === 2 ? 'warning' : 'info')
}

onMounted(async () => {
  try {
    const res = await request.get('/admin/sellerType/index', { params: { page: 1, limit: 200 } })
    const arr = pickList(res)
    types.value = arr
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
