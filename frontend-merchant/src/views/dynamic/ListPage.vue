<template>
  <div>
    <DataTable :data="rows" :loading="loading" :total="total" :page="page" :page-size="pageSize"
      :show-pager="showPager" @change="onPagerChange">
      <template #toolbar>
        <span class="title">{{ screen?.title || $route.meta?.title || '数据列表' }}</span>
        <span class="ep" :title="screen?.endpoint">{{ screen?.endpoint || '（该屏暂无自动列表接口）' }}</span>
        <div class="ops">
          <el-button v-if="cfg?.canCreate" type="primary" :icon="Plus" @click="openForm()">新增</el-button>
          <el-input v-model="keyword" placeholder="关键词" clearable style="width:200px"
            @keyup.enter="reload" @clear="reload" />
          <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
          <el-button :icon="Refresh" @click="reload">刷新</el-button>
        </div>
      </template>

      <el-table-column v-for="col in columns" :key="col" :prop="col" :label="label(col)" min-width="130"
        :show-overflow-tooltip="true">
        <template #default="scope">{{ fmt(scope.row[col]) }}</template>
      </el-table-column>
      <el-table-column v-if="cfg && (cfg.canEdit || cfg.canDelete)" label="操作" width="150" fixed="right">
        <template #default="scope">
          <el-button v-if="cfg.canEdit" link type="primary" @click="openForm(scope.row)">编辑</el-button>
          <el-button v-if="cfg.canDelete" link type="danger" @click="removeRow(scope.row)">删除</el-button>
        </template>
      </el-table-column>

      <template #empty>
        <el-empty v-if="!screen?.endpoint" description="此菜单当前没有可自动列表的后端接口（外链/复杂页），待按业务适配。" />
        <el-empty v-else-if="loadWarn" :description="loadWarn" />
        <el-empty v-else description="暂无数据（可能是通用壳未能拉取，或需指定筛选参数）" :image-size="70" />
      </template>
    </DataTable>

    <!-- 新增 / 编辑 动态表单 -->
    <FormDialog ref="formRef" v-model="formVisible" :editing="editing"
      :title="(editing ? '编辑' : '新增') + ' · ' + (screen?.title || '')" width="520px" label-width="110px"
      :model="form" :fields="formFields" :rules="formRules" :loading="saving" @submit="save" />
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'
import { crudRegistry } from '@/screens/crudRegistry'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const route = useRoute()
const screen = computed(() => route.meta?.screen || {})
const endpoint = computed(() => screen.value.endpoint || '')
const cfg = computed(() => crudRegistry[screen.value.component] || null)
const formFields = computed(() => (cfg.value?.fields || []))

const rows = ref([])
const columns = ref([])
const loading = ref(false)
const loadWarn = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const showPager = ref(false)
const keyword = ref('')

const formVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const form = ref({})
const formRef = ref()

const formRules = computed(() => {
  const r = {}
  for (const f of formFields.value) {
    if (f.required) {
      r[f.key] = [{ required: true, message: `请填写${f.label}`, trigger: ['blur', 'change'] }]
    }
  }
  return r
})

// ---- 列表 ----
function label(k) { return String(k).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) }
function fmt(v) {
  if (v === null || v === undefined) return ''
  if (typeof v === 'object') { try { const s = JSON.stringify(v); return s.length > 120 ? s.slice(0, 120) + '…' : s } catch { return '[object]' } }
  const s = String(v)
  return s.length > 220 ? s.slice(0, 220) + '…' : s
}
function buildColumns(rowsArr) {
  if (!rowsArr || !rowsArr.length) return []
  const first = rowsArr[0] || {}
  const skip = new Set(['password', 'salt', 'token'])
  return Object.keys(first).filter((k) => !skip.has(k)).filter((k) => {
    const v = first[k]; if (typeof v === 'object' && v !== null) return false; return String(v).length <= 400
  })
}
async function load() {
  if (!endpoint.value) return
  loading.value = true; loadWarn.value = ''
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) { body.keyword = keyword.value; body.name = keyword.value }
    const payload = await request.post(endpoint.value, body)
    const r = pickList(payload)
    const t = pickTotal(payload, null)
    rows.value = r || []; columns.value = buildColumns(r)
    total.value = t != null ? Number(t) : 0
    showPager.value = t != null
  } catch (e) { rows.value = []; columns.value = []; showPager.value = false; loadWarn.value = '列表加载失败（该屏可能需 GET 或额外参数，需单独适配）' }
  finally { loading.value = false }
}
function reload() { page.value = 1; load() }
function onPagerChange(p, s) { page.value = p; pageSize.value = s; load() }
watch(endpoint, () => { page.value = 1; keyword.value = ''; load() }, { immediate: true })

// ---- 新增 / 编辑 / 删除（仅登记过的屏） ----
function defaultsFor() {
  const d = {}
  for (const f of formFields.value) d[f.key] = f.default !== undefined ? f.default : (f.type === 'switch' ? 0 : '')
  return d
}
function openForm(row) {
  if (row) { editing.value = true; form.value = { ...defaultsFor(), ...pickFields(row) } }
  else { editing.value = false; form.value = defaultsFor() }
  formVisible.value = true
}
function pickFields(row) {
  const out = {}
  for (const f of formFields.value) if (row[f.key] !== undefined) out[f.key] = row[f.key]
  if (row.id !== undefined) out.id = row.id
  return out
}
async function save() {
  try { await formRef.value.validate() } catch (e) { return }
  saving.value = true
  try {
    const url = editing.value ? cfg.value.editUrl : cfg.value.addUrl
    const payload = { ...form.value }
    // 不要把 id 之类的系统字段当作新值发给后台由它处理；仅提交登记字段
    const clean = {}
    for (const f of formFields.value) clean[f.key] = payload[f.key]
    if (editing.value) clean.id = payload.id
    await request.post(url, clean)
    ElMessage.success(editing.value ? '保存成功' : '新增成功')
    formVisible.value = false
    load()
  } catch (e) { /* 拦截器已提示 */ } finally { saving.value = false }
}
async function removeRow(row) {
  await ElMessageBox.confirm('确定删除该条数据？', '提示', { type: 'warning' })
  const url = cfg.value.delUrl
  try {
    if (cfg.value.delMethod === 'query') await request.get(url, { params: { id: row.id } })
    else await request.post(url, { id: row.id })
    ElMessage.success('删除成功'); load()
  } catch (e) { /* ignore */ }
}
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ep { color: #909399; font-size: 12px; max-width: 40%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
