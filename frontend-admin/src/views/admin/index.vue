<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">管理员管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="登录名/昵称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="avatar" label="头像" width="80">
      <template #default="{ row }">
        <el-avatar v-if="row.avatar" :src="row.avatar" :size="32" />
      </template>
    </el-table-column>
    <el-table-column prop="name" label="登录名" min-width="140" show-overflow-tooltip />
    <el-table-column prop="nickname" label="昵称" min-width="140" show-overflow-tooltip />
    <el-table-column prop="role_id" label="角色" width="140">
      <template #default="{ row }">{{ roleName(row.role_id) }}</template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '正常' : '禁用' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="last_login_time" label="最近登录" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)" :disabled="row.id === 1">编辑</el-button>
        <el-button link type="danger" @click="remove(row)" :disabled="row.id === 1">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 管理员'" width="560px" :model="form"
    :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const roles = ref([])

const fields = [
  { key: 'name', label: '登录名', type: 'text', required: true },
  { key: 'nickname', label: '昵称', type: 'text', required: true },
  { key: 'password', label: '密码', type: 'password', required: true, hideOnEdit: true },
  { key: 'avatar', label: '头像', type: 'text', required: true },
  { key: 'role_id', label: '所属角色', type: 'select', required: true, default: 0,
    options: () => roles.value.map((r) => ({ label: r.name, value: r.id })) },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '正常', value: 1 }, { label: '禁用', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/admin/index',
  addUrl: '/admin/admin/add',
  editUrl: '/admin/admin/edit',
  delUrl: '/admin/admin/del',
  delMethod: 'query',
  searchKey: 'name',
  formFields: fields,
  omitOnEdit: ['password']   // 编辑时不提交密码（后端 edit 场景也不校验密码）
})

function roleName(id) {
  const r = roles.value.find((x) => x.id === id)
  return r ? r.name : (id === 1 ? '超级管理员' : id)
}
onMounted(async () => {
  load()
  try {
    // 后端 add/edit 的 GET 分支返回可选角色列表
    const res = await request.get('/admin/admin/add')
    roles.value = pickList(res)
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
