<template>
  <div class="pn-page">
    <el-card shadow="never">
      <div class="bar">
        <el-input v-model="filters.keyword" placeholder="用户昵称 / 手机号" clearable style="width: 220px" @keyup.enter="reload" />
        <el-select v-model="filters.type" placeholder="处罚类型" clearable style="width: 140px" @change="reload">
          <el-option label="限制发布" :value="1" />
          <el-option label="封禁" :value="2" />
        </el-select>
        <el-button type="primary" @click="reload">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <el-button type="danger" @click="openCreate">新增处罚</el-button>
      </div>

      <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 200px)">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="用户" min-width="180">
          <template #default="{ row }">
            <div>{{ row.nickname || '—' }}</div>
            <div class="sub">#{{ row.user_id }} {{ row.mobile || '' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="120">
          <template #default="{ row }"><el-tag size="small" :type="Number(row.type) === 2 ? 'danger' : 'warning'">{{ row.type_text }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="reason" label="原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="start_at" label="开始时间" width="165" />
        <el-table-column label="到期时间" width="165">
          <template #default="{ row }">{{ row.end_at || '永久' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.revoked_at ? 'info' : (row.active ? 'danger' : 'info')">
              {{ row.revoked_at ? '已解除' : (row.active ? '生效中' : '已到期') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="165" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button v-if="!row.revoked_at" link type="success" @click="revoke(row)">解除</el-button>
            <span v-else class="sub">—</span>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination class="pager" v-model:current-page="page" v-model:page-size="pageSize"
        :total="total" :page-sizes="[20, 50, 100]" layout="total, sizes, prev, pager, next"
        @size-change="load" @current-change="load" />
    </el-card>

    <el-dialog v-model="createVisible" title="新增处罚" width="520px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="用户">
          <el-select v-model="form.user_id" filterable remote reserve-keyword :remote-method="searchUser"
            :loading="userLoading" placeholder="输入昵称 / 手机号 / UID 搜索" style="width: 100%">
            <el-option v-for="u in userOptions" :key="u.id" :label="`${u.nickname || '用户'} (#${u.id} ${u.mobile || ''})`" :value="u.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="处罚类型">
          <el-radio-group v-model="form.type">
            <el-radio :label="1">限制发布</el-radio>
            <el-radio :label="2">封禁账号</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="期限">
          <el-radio-group v-model="form.days">
            <el-radio :label="1">1 天</el-radio>
            <el-radio :label="7">7 天</el-radio>
            <el-radio :label="30">30 天</el-radio>
            <el-radio :label="0">永久</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="原因">
          <el-input v-model="form.reason" type="textarea" :rows="3" maxlength="255" show-word-limit placeholder="至少 5 个字" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="danger" :loading="saving" @click="save">确认处罚</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const filters = reactive({ keyword: '', type: '' })
const createVisible = ref(false)
const saving = ref(false)
const form = reactive({ user_id: '', type: 1, days: 7, reason: '' })
const userOptions = ref([])
const userLoading = ref(false)

async function load() {
  loading.value = true
  try {
    const d = await request.get('/admin/market/penalty', { params: { page: page.value, limit: pageSize.value, ...filters } })
    list.value = d.list || []
    total.value = Number(d.total || 0)
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}
function reload() {
  page.value = 1
  load()
}
function reset() {
  filters.keyword = ''
  filters.type = ''
  reload()
}

function openCreate() {
  form.user_id = ''
  form.type = 1
  form.days = 7
  form.reason = ''
  userOptions.value = []
  createVisible.value = true
}
async function searchUser(kw) {
  if (!kw) return
  userLoading.value = true
  try {
    userOptions.value = await request.get('/admin/market/userSearch', { params: { keyword: kw } })
  } catch {
    userOptions.value = []
  } finally {
    userLoading.value = false
  }
}
async function save() {
  if (!form.user_id) return ElMessage.warning('请选择用户')
  if ((form.reason || '').trim().length < 5) return ElMessage.warning('原因至少 5 个字')
  saving.value = true
  try {
    await request.post('/admin/market/penaltySave', {
      user_id: form.user_id,
      type: form.type,
      days: form.days,
      permanent: form.days === 0 ? 1 : 0,
      reason: form.reason,
    })
    ElMessage.success('已处理')
    createVisible.value = false
    await load()
  } catch (e) {
  } finally {
    saving.value = false
  }
}

async function revoke(row) {
  try {
    const { value } = await ElMessageBox.prompt('请填写解除原因（可选）', '解除处罚', {
      inputPlaceholder: '提前解除',
      confirmButtonText: '确认解除',
    })
    await request.post('/admin/market/penaltyRevoke', { id: row.id, reason: value || '提前解除' })
    ElMessage.success('已解除')
    await load()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.pn-page { padding: 0; }
.bar { display: flex; gap: 10px; margin-bottom: 12px; }
.sub { font-size: 12px; color: #909399; }
.pager { margin-top: 12px; justify-content: flex-end; }
</style>
