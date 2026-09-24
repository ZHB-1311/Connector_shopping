<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">用户分组</span>
      <span class="tip">系统内置 admin(管理员) / VIP(会员) / user(用户) 三个分组，不可新增删除</span>
      <div class="ops">
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column label="分组名称" min-width="180">
      <template #default="{ row }">
        <el-tag :type="tagType(row.name)" effect="dark">{{ label(row.name) }}</el-tag>
        <span class="code">{{ row.name }}</span>
      </template>
    </el-table-column>
    <el-table-column label="操作权限" min-width="320" show-overflow-tooltip>
      <template #default="{ row }">
        <el-tag v-if="hasSellerAuth(row.auth)" type="success" size="small" style="margin-right:6px">商户权限</el-tag>
        <span v-if="row.auth" style="color:#606266">{{ row.auth }}</span>
        <span v-else style="color:#c0c4cc">未配置</span>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="120" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <el-dialog v-model="dialogVisible" :title="'编辑 · ' + label(form.name)" width="560px">
    <el-form label-width="90px">
      <el-form-item label="分组名称">
        <el-input v-model="form.name" disabled />
      </el-form-item>
      <el-form-item label="操作权限">
        <el-input v-model="form.auth" type="textarea" :rows="6"
          placeholder="菜单节点id，逗号分隔，如 1,2,3" />
      </el-form-item>
      <el-form-item label="商户权限">
        <el-checkbox v-model="form.isSeller">授予该分组「商户权限」（该分组用户可在前台直接进入供应商中心）</el-checkbox>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'
import DataTable from '@/components/DataTable.vue'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)

const dialogVisible = ref(false)
const saving = ref(false)
const form = reactive({ id: 0, name: '', auth: '', isSeller: false })

function authTokens(s) {
  return String(s || '').split(',').map((x) => x.trim()).filter(Boolean)
}
function hasSellerAuth(s) {
  return authTokens(s).includes('seller')
}

const NAME_MAP = { admin: '管理员', VIP: '会员', user: '用户' }
const label = (n) => NAME_MAP[n] || n
const tagType = (n) => (n === 'admin' ? 'danger' : n === 'VIP' ? 'warning' : 'info')

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/userGroup/index', { page: page.value, limit: pageSize.value })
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
function onPagerChange(p, s) {
  if (s !== undefined && s !== null) pageSize.value = s
  page.value = p
  load()
}

function openForm(row) {
  form.id = row.id
  form.name = row.name
  form.auth = row.auth || ''
  form.isSeller = hasSellerAuth(row.auth)
  dialogVisible.value = true
}

async function save() {
  saving.value = true
  try {
    // 商户权限以 'seller' 令牌并入 auth（与菜单节点id 逗号分隔共存）
    const tokens = authTokens(form.auth).filter((t) => t !== 'seller')
    if (form.isSeller) tokens.push('seller')
    await request.post('/admin/userGroup/edit', { id: form.id, name: form.name, auth: tokens.join(',') })
    ElMessage.success('保存成功')
    dialogVisible.value = false
    load()
  } catch (e) { /* 拦截器已提示 */ } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.tip { margin-left: 12px; font-size: 12px; color: #909399; }
.code { margin-left: 8px; color: #909399; font-size: 12px; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
