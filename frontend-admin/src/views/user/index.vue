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
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="primary" @click="openForm(row)">详情</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 用户'" width="640px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { pickList } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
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
  reload, onPagerChange, openForm, save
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
