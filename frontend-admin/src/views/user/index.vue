<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">用户管理</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="昵称/手机号" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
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
          <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 用户'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="昵称" prop="nickname"><el-input v-model="form.nickname" /></el-form-item>
        <el-form-item label="用户名" prop="username"><el-input v-model="form.username" /></el-form-item>
        <el-form-item v-if="!editing" label="密码" prop="password"><el-input v-model="form.password" type="password" show-password /></el-form-item>
        <el-form-item label="手机号" prop="phone"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="邮箱" prop="email"><el-input v-model="form.email" /></el-form-item>
        <el-form-item label="头像" prop="avatar"><el-input v-model="form.avatar" placeholder="头像URL" /></el-form-item>
        <el-form-item label="性别" prop="sex">
          <el-select v-model="form.sex" style="width:100%">
            <el-option label="未知" :value="0" />
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="真实姓名" prop="real_name"><el-input v-model="form.real_name" /></el-form-item>
        <el-form-item label="分组" prop="group_id">
          <el-select v-model="form.group_id" style="width:100%" filterable clearable>
            <el-option v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="余额" prop="balance"><el-input-number v-model="form.balance" :min="0" :precision="2" /></el-form-item>
        <el-form-item label="积分" prop="integral"><el-input-number v-model="form.integral" :min="0" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="正常" :value="1" />
            <el-option label="禁用" :value="2" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'

const fields = [
  { key: 'nickname', label: '昵称', type: 'text', required: true },
  { key: 'username', label: '用户名', type: 'text', required: true, default: '' },
  { key: 'password', label: '密码', type: 'text', required: true, default: '' },
  { key: 'phone', label: '手机号', type: 'text', required: true, default: '' },
  { key: 'email', label: '邮箱', type: 'text', required: true, default: '' },
  { key: 'avatar', label: '头像', type: 'text', required: true, default: '' },
  { key: 'sex', label: '性别', type: 'number', required: true, default: 0 },
  { key: 'real_name', label: '真实姓名', type: 'text', required: true, default: '' },
  { key: 'group_id', label: '分组', type: 'number', required: true, default: 0 },
  { key: 'balance', label: '余额', type: 'number', required: true, default: 0 },
  { key: 'integral', label: '积分', type: 'number', required: true, default: 0 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, openForm, save
} = useCrudPage({
  listUrl: '/admin/user/index',
  addUrl: '/admin/user/add',
  editUrl: '/admin/user/edit',
  delUrl: '/admin/user/del',
  delMethod: 'query',
  searchKey: 'nickname',
  formFields: fields,
  omitOnEdit: ['password']   // 编辑时不提交密码
})

const groups = ref([])
function groupName(id) {
  const g = groups.value.find((x) => x.id === id)
  return g ? g.name : (id || '-')
}
function viewDetail(row) {
  // 简单实现：弹窗显示详情可后续扩展
  openForm(row)
}

onMounted(async () => {
  try {
    const res = await request.get('/admin/userGroup/index', { params: { page: 1, limit: 200 } })
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    groups.value = arr
  } catch (e) { /* ignore */ }
})
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
