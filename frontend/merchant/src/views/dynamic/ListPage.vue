<template>
  <div>
    <DataTable :data="rows" :loading="loading" :total="total" :page="page" :page-size="pageSize"
      :show-pager="showPager" @change="onPagerChange">
      <template #toolbar>
        <span class="title">{{ screen?.title || $route.meta?.title || '数据列表' }}</span>
        <div class="ops">
          <el-button v-if="cfg?.canCreate" type="primary" :icon="Plus" @click="openForm()">新增</el-button>
          <el-input v-model="keyword" placeholder="输入关键词搜索" clearable style="width:220px"
            :prefix-icon="Search" @keyup.enter="reload" @clear="reload" />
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
/* 后端返回的字段名是 snake_case 英文，直接显示（Seller Id / Sub Name）在商户端很不友好，
   这里给常见字段一张中文标签表；未登记的字段才回落到「首字母大写」的英文。 */
const FIELD_LABELS = {
  id: 'ID',
  name: '名称',
  title: '标题',
  sub_name: '副标题',
  sku: '料号',
  osku: '原厂料号',
  glm: '盖楼码',
  spu: 'SPU',
  pcode: '商品编号',
  type: '类型',
  cate: '分类',
  cate_id: '分类ID',
  cate_name: '分类',
  seller_id: '商户ID',
  seller_name: '商户',
  brand_id: '品牌ID',
  brand_name: '品牌',
  price: '价格',
  highest_price: '最高价',
  cost_price: '成本价',
  original_price: '原价',
  stock: '库存',
  sales: '销量',
  views: '浏览量',
  collects: '收藏数',
  moq: '起订量',
  scmoq: '生产起订量',
  unit: '单位',
  weight: '重量',
  bzs: '包装数',
  bzdw: '包装单位',
  bzfs: '包装方式',
  caizhi: '材质',
  shudi: '属地',
  is_show: '上架',
  is_del: '删除',
  is_hot: '热卖',
  is_recommend: '推荐',
  is_new: '新品',
  is_free: '免费赠送',
  is_discount: '促销',
  slider_image: '主图',
  logoimg: '缩略图',
  video_src: '视频',
  content: '内容',
  remark: '备注',
  beizhu: '备注',
  sort: '排序',
  sord: '盖楼排序',
  status: '状态',
  create_time: '创建时间',
  update_time: '更新时间',
  pay_time: '支付时间',
  order_no: '订单号',
  order_sn: '订单号',
  pay_price: '实付金额',
  total_price: '订单金额',
  pay_status: '支付状态',
  order_status: '订单状态',
  user_id: '用户ID',
  user_name: '用户',
  nickname: '昵称',
  phone: '手机号',
  mobile: '手机号',
  email: '邮箱',
  contacts: '联系人',
  address: '地址',
  account: '账号',
  role_id: '角色ID',
  is_super: '超管',
  last_login_ip: '最后登录IP',
  last_login_time: '最后登录时间'
}
function label(k) {
  const key = String(k)
  if (FIELD_LABELS[key]) return FIELD_LABELS[key]
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}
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
.title {
  position: relative;
  padding-left: 11px;
  color: var(--m-ink);
  font-size: 15px;
  font-weight: 700;
}
.title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 15px;
  transform: translateY(-50%);
  border-radius: 2px;
  background: var(--m-brand);
}
.ops {
  margin-left: auto;
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
