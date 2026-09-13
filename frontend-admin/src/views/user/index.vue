<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">用户管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="昵称/手机号" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="avatar" label="头像" width="70">
      <template #default="{ row }">
        <el-avatar v-if="row.avatar" :src="row.avatar" :size="32" />
      </template>
    </el-table-column>
    <el-table-column prop="nickname" label="昵称" min-width="160" show-overflow-tooltip />
    <el-table-column prop="phone" label="手机号" width="140" />
    <el-table-column prop="username" label="用户名" width="140" />
    <el-table-column prop="group_id" label="分组" width="100">
      <template #default="{ row }">{{ groupName(row.group_id) }}</template>
    </el-table-column>
    <el-table-column prop="vip_level" label="VIP" width="80" />
    <el-table-column prop="balance" label="余额" width="100">
      <template #default="{ row }">¥{{ row.balance || 0 }}</template>
    </el-table-column>
    <el-table-column prop="integral" label="积分" width="80" />
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '正常' : '禁用' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="register_time" label="注册时间" width="170" />
    <el-table-column label="操作" width="260" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="warning" @click="openBalance(row)">修改余额</el-button>
        <el-button link type="success" @click="setAgent(row)">设为分销员</el-button>
        <el-button link :type="row.status === 1 ? 'danger' : 'success'" @click="toggleStatus(row)">
          {{ row.status === 1 ? '禁用' : '启用' }}
        </el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 用户'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />

  <el-dialog v-model="balanceVisible" title="修改余额" width="440px">
    <el-form label-width="90px">
      <el-form-item label="当前余额">
        <span>¥{{ balanceForm.balance }}</span>
      </el-form-item>
      <el-form-item label="类型">
        <el-radio-group v-model="balanceForm.type">
          <el-radio :value="1">增加</el-radio>
          <el-radio :value="2">减少</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="金额">
        <el-input-number v-model="balanceForm.amount" :controls="false" :precision="2" :min="0.01" style="width:100%" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="balanceVisible = false">取消</el-button>
      <el-button type="primary" :loading="balanceSaving" @click="submitBalance">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { pickList } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const groups = ref([])

const fields = [
  { key: 'nickname', label: '昵称', type: 'text', required: true },
  { key: 'username', label: '用户名', type: 'text', required: true, default: '' },
  { key: 'password', label: '密码', type: 'password', required: true, default: '', hideOnEdit: true },
  { key: 'phone', label: '手机号', type: 'text', required: true, default: '' },
  { key: 'email', label: '邮箱', type: 'text', required: true, default: '' },
  { key: 'avatar', label: '头像', type: 'text', required: true, default: '', placeholder: '头像URL' },
  { key: 'sex', label: '性别', type: 'select', required: true, default: 0,
    options: [{ label: '未知', value: 0 }, { label: '男', value: 1 }, { label: '女', value: 2 }] },
  { key: 'real_name', label: '真实姓名', type: 'text', required: true, default: '' },
  { key: 'group_id', label: '分组', type: 'select', required: true, default: 0,
    options: () => groups.value.map((g) => ({ label: g.name, value: g.id })) },
  { key: 'balance', label: '余额', type: 'number', required: true, default: 0, min: 0, precision: 2 },
  { key: 'integral', label: '积分', type: 'number', required: true, default: 0, min: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '正常', value: 1 }, { label: '禁用', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, load
} = useCrudPage({
  listUrl: '/admin/user/index',
  addUrl: '/admin/user/add',
  editUrl: '/admin/user/edit',
  delUrl: '/admin/user/del',
  delMethod: 'query',
  searchKey: 'nickname',
  formFields: fields,
  omitOnEdit: ['password']
})

function groupName(id) {
  const g = groups.value.find((x) => x.id === id)
  return g ? g.name : (id || '-')
}

const balanceVisible = ref(false)
const balanceSaving = ref(false)
const balanceForm = ref({ user_id: 0, balance: 0, type: 1, amount: 0 })
function openBalance(row) {
  balanceForm.value = { user_id: row.id, balance: row.balance || 0, type: 1, amount: 0 }
  balanceVisible.value = true
}
async function submitBalance() {
  const { user_id, type, amount } = balanceForm.value
  if (!amount || amount <= 0) return ElMessage.warning('请输入金额')
  balanceSaving.value = true
  try {
    await request.post('/admin/user/balance', { user_id, type, balance: amount })
    ElMessage.success('操作成功')
    balanceVisible.value = false
    load()
  } catch (e) {} finally { balanceSaving.value = false }
}

async function setAgent(row) {
  try { await ElMessageBox.confirm('确定将该用户设置为分销员？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/addons/agent/admin.agentUser/set', { user_id: row.id })
    ElMessage.success('设置成功')
  } catch (e) {}
}

async function toggleStatus(row) {
  const status = row.status === 1 ? 2 : 1
  try {
    await request.post('/admin/user/edit', { id: row.id, status })
    ElMessage.success('操作成功')
    load()
  } catch (e) {}
}

onMounted(async () => {
  try {
    const res = await request.get('/admin/userGroup/index', { params: { page: 1, limit: 200 } })
    groups.value = pickList(res)
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
