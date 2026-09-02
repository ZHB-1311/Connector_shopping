<script setup>
// 通用 CRUD 管理页（完整版：多条件搜索 + 全字段列 + 富表单 + 详情）
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  IconSearch, IconRefresh, IconPlus, IconPencil, IconTrash, IconEye,
  IconArrowUp, IconArrowDown,
} from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'
import { crudRegistry } from './registry'

const route = useRoute()
const crudKey = computed(() => route.params.key || route.meta.crud)
const cfg = computed(() => crudRegistry[crudKey.value] || { title: crudKey.value, prefix: crudKey.value, paged: true, canAdd: true, canEdit: true, canDel: true })

const LABELS = {
  id: 'ID', name: '名称', title: '标题', nick_name: '昵称', enname: '英文名', code: '编码', goods_name: '商品名',
  word: '热词', logo: 'Logo', pic: '图片', icon: '图标', big_pic: '大图', image: '图片', sort: '排序',
  status: '状态', is_show: '状态', is_recommend: '推荐', isz: '置顶', is_wholesale: '批发', is_open: '曝光',
  amount: '数量', num: '数量', content: '内容', desc: '描述', desc1: '描述', value: '值', remark: '备注',
  create_time: '创建时间', update_time: '更新时间', time: '时间', register_time: '注册时间',
  pid: '父级', cate_id: '分类', cate_name: '分类', address: '地址', phone: '电话', contacts: '联系人',
  seller_id: '商家', seller_name: '商家', user_id: '用户', user_name: '用户', type: '类型', level: '层级',
  price: '价格', total_price: '总价', balance: '余额', money: '金额', score: '评分', sales: '销量', stock: '库存',
  sub_name: '副标题', seo_title: 'SEO标题', seo_desc: 'SEO描述', seo_keywords: 'SEO关键词', role_node: '权限节点',
}
const IMGKEYS = ['pic', 'logo', 'icon', 'big_pic', 'image', 'img', 'avatar', 'cover', 'thumb', 'slider_image', 'ad_img', 'wximg', 'background', 'goods_img']
const MONEYKEYS = ['price', 'amount', 'balance', 'money', 'refund_price', 'cost_price', 'total_price', 'pay_price', 'wprice', 'total']
const TIMEKEYS = ['create_time', 'update_time', 'time', 'register_time', 'pay_time', 'end_time', 'start_time']
const BOOLKEYS = ['is_recommend', 'is_show', 'isz', 'is_wholesale', 'is_open', 'is_del', 'isc', 'is_display', 'is_commend']
const EXCLUDE = ['password', 'token', 'pwd', 'extend', 'attr', 'json', 'attach', 'content', 'desc', 'value', 'img']

const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const searchExtra = reactive({})
const parentFilter = ref('')
const treeOptions = ref([])
const loading = ref(false)
const modal = ref(false)
const detailRow = ref(null)
const form = reactive({})

function fmtMoney(v) { return '¥' + Number(v || 0).toFixed(2) }
function statusText(s) { return ({ 1: '启用', 2: '禁用', 3: '虚拟' })[s] || (s == 0 ? '正常' : String(s)) }
function statusClass(s) { return s == 2 ? 'text-warning' : (s == 3 ? 'text-ink-faint' : 'text-success') }

function typeOf(k) {
  if (IMGKEYS.includes(k)) return 'img'
  if (MONEYKEYS.includes(k)) return 'money'
  if (TIMEKEYS.includes(k)) return 'time'
  if (BOOLKEYS.includes(k)) return 'bool'
  if (k === 'status') return 'status'
  return 'text'
}

const cols = computed(() => {
  if (cfg.value.columns) return cfg.value.columns
  if (!rows.value.length) return []
  const keys = Object.keys(rows.value[0]).filter(k => !EXCLUDE.includes(k))
  return keys.slice(0, 12).map(k => ({ key: k, label: LABELS[k] || k, type: typeOf(k) }))
})

const searchFields = computed(() => cfg.value.search || [])
const formFields = computed(() => {
  if (cfg.value.form) return cfg.value.form
  if (cfg.value.columns) return cfg.value.columns.filter(c => c.key !== 'id' && c.type !== 'img').map(c => ({ key: c.key, label: c.label, type: c.type === 'money' ? 'number' : (c.type === 'bool' ? 'bool' : 'text') }))
  const src = detailRow.value || rows.value[0] || {}
  const keys = Object.keys(src).filter(k => !EXCLUDE.includes(k) && k !== 'id')
  return keys.map(k => ({ key: k, label: LABELS[k] || k, type: typeOf(k) }))
})

function extractList(res) {
  if (!res) return []
  if (Array.isArray(res)) return res
  if (cfg.value.listPath === 'list') return (res.list && (res.list.data || res.list)) || []
  if (cfg.value.listPath === 'raw') return Array.isArray(res) ? res : (res.data || [])
  if (cfg.value.listPath === 'rule') return (res.list && (res.list.data || res.list)) || []
  if (res.data && Array.isArray(res.data.data)) return res.data.data
  if (Array.isArray(res.data)) return res.data
  if (res.list && Array.isArray(res.list.data)) return res.list.data
  return []
}

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit: 10, page: p }
    if (kw.value) param[cfg.value.searchKey || 'keywords'] = kw.value
    if (parentFilter.value) param[cfg.value.parentField] = parentFilter.value
    searchFields.value.forEach(sf => { if (searchExtra[sf.key]) param[sf.key] = searchExtra[sf.key] })
    const d = await adminPost('/' + cfg.value.prefix + '/index', param)
    rows.value = extractList(d)
    lastPage.value = (d.last_page || (d.data && d.data.last_page) || (d.list && d.list.last_page) || 1)
  } catch (e) { alert(e.message) } finally { loading.value = false }
}

function openAdd() {
  Object.keys(form).forEach(k => delete form[k])
  modal.value = true
}
function openEdit(row) {
  Object.keys(form).forEach(k => delete form[k])
  Object.assign(form, row)
  modal.value = true
}
async function save() {
  const param = { ...form }
  if (cfg.value.parentField && !param[cfg.value.parentField]) param[cfg.value.parentField] = parentFilter.value || 0
  try {
    await adminPost('/' + cfg.value.prefix + '/' + (form.id ? 'edit' : 'add'), param)
    alert('保存成功')
    modal.value = false
    load(page.value)
  } catch (e) { alert(e.message) }
}
async function del(row) {
  if (!confirm('确认删除该记录？')) return
  try { await adminPost('/' + cfg.value.prefix + '/del', { id: row.id }); alert('已删除'); load(page.value) }
  catch (e) { alert(e.message) }
}
async function toggleStatus(row) {
  const f = cfg.value.statusField || 'status'
  const val = row[f] == 2 ? 1 : 2
  try { await adminPost('/' + cfg.value.prefix + '/edit', { id: row.id, [f]: val }); load(page.value) }
  catch (e) { alert(e.message) }
}
async function sortMove(row, dir) {
  const idx = rows.value.findIndex(r => r.id === row.id)
  const other = rows.value[idx + dir]
  if (!other) return
  const tmp = row.sort ?? 0
  try {
    await adminPost('/' + cfg.value.prefix + '/edit', { id: row.id, sort: other.sort ?? tmp })
    await adminPost('/' + cfg.value.prefix + '/edit', { id: other.id, sort: tmp })
    load(page.value)
  } catch (e) { alert(e.message) }
}

async function loadTree() {
  if (!cfg.value.parentField) return
  try {
    const d = await adminPost('/' + cfg.value.prefix + '/index', { limit: 999 })
    treeOptions.value = (extractList(d) || []).map(r => ({ id: r.id, name: r.name || r.title }))
  } catch {}
}

onMounted(() => { loadTree(); load(1) })
watch(() => crudKey.value, () => { loadTree(); load(1) })
</script>

<template>
  <div class="space-y-4">
    <!-- 搜索栏 -->
    <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex flex-wrap items-center gap-3">
        <div v-if="searchFields.length || true" class="flex items-center rounded-xl border border-line bg-surface/50 px-3 focus-within:border-brand-400">
          <IconSearch :size="15" class="text-ink-faint" />
          <input v-model="kw" @keyup.enter="load(1)" type="text" :placeholder="cfg.searchPlaceholder || '关键词搜索'"
            class="h-9.5 w-48 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
        </div>
        <select v-for="sf in searchFields" :key="sf.key" v-model="searchExtra[sf.key]" @change="load(1)"
          class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
          <option value="">{{ sf.label }}</option>
          <option v-for="o in sf.options" :key="o.v" :value="o.v">{{ o.l }}</option>
        </select>
        <select v-if="cfg.parentField && treeOptions.length" v-model="parentFilter" @change="load(1)"
          class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
          <option value="">全部分类</option>
          <option v-for="o in treeOptions" :key="o.id" :value="o.id">{{ o.name }}</option>
        </select>
        <button @click="load(1)" class="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"><IconSearch :size="15" /> 查询</button>
        <button @click="load(page)" class="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"><IconRefresh :size="15" /> 刷新</button>
        <div class="ml-auto flex items-center gap-3">
          <span class="text-sm text-ink-faint">共 {{ rows.length }} 条</span>
          <button v-if="cfg.canAdd" @click="openAdd" class="inline-flex items-center gap-1 rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"><IconPlus :size="15" /> 新增</button>
        </div>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th v-for="c in cols" :key="c.key" class="whitespace-nowrap px-4 py-3.5 font-medium">{{ c.label }}</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td v-for="c in cols" :key="c.key" class="whitespace-nowrap px-4 py-3" :class="c.type === 'money' ? 'font-semibold text-brand-600' : (c.type === 'text' ? 'text-ink-soft' : '')">
              <img v-if="c.type === 'img'" v-show="row[c.key]" :src="imgUrl(row[c.key])" class="h-10 w-10 rounded-lg object-cover ring-1 ring-line" />
              <span v-else-if="c.type === 'img' && !row[c.key]" class="text-ink-faint">—</span>
              <span v-else-if="c.type === 'status'" class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="statusClass(row[c.key])">{{ statusText(row[c.key]) }}</span>
              <span v-else-if="c.type === 'bool'" class="inline-flex rounded-lg px-2.5 py-1 text-xs font-medium" :class="row[c.key] == 1 ? 'bg-success/10 text-success' : 'bg-surface-2 text-ink-faint'">{{ row[c.key] == 1 ? '是' : '否' }}</span>
              <span v-else-if="c.type === 'money'">{{ fmtMoney(row[c.key]) }}</span>
              <span v-else-if="c.type === 'time'" class="text-xs text-ink-faint">{{ row[c.key] }}</span>
              <span v-else :title="String(row[c.key] ?? '')" class="block max-w-40 truncate">{{ row[c.key] ?? '—' }}</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1.5">
                <button @click="detailRow = row" title="详情" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600"><IconEye :size="15" /></button>
                <button v-if="cfg.canEdit" @click="openEdit(row)" title="编辑" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600"><IconPencil :size="15" /></button>
                <button v-if="cfg.statusField && (row[cfg.statusField]==1||row[cfg.statusField]==2)" @click="toggleStatus(row)" class="rounded-lg px-2 py-1 text-xs font-medium text-warning transition-colors hover:bg-warning/10">{{ row[cfg.statusField]==2 ? '启用' : '禁用' }}</button>
                <button v-if="cfg.canSort && row.sort != null" @click="sortMove(row, -1)" title="上移" class="rounded-lg p-1.5 text-ink-faint hover:text-brand-600"><IconArrowUp :size="14" /></button>
                <button v-if="cfg.canSort && row.sort != null" @click="sortMove(row, 1)" title="下移" class="rounded-lg p-1.5 text-ink-faint hover:text-brand-600"><IconArrowDown :size="14" /></button>
                <button v-if="cfg.canDel" @click="del(row)" title="删除" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"><IconTrash :size="15" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td :colspan="cols.length + 1" class="px-4 py-20 text-center text-sm text-ink-faint">
              <p>{{ loading ? '加载中…' : '暂无数据' }}</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
      <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
    </div>

    <!-- 表单弹窗 -->
    <div v-if="modal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="modal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift max-h-[85vh] overflow-auto">
        <h3 class="text-lg font-bold text-ink">{{ form.id ? '编辑' : '新增' }} - {{ cfg.title }}</h3>
        <div class="mt-4 grid grid-cols-1 gap-3">
          <label v-for="f in formFields" :key="f.key" class="block text-sm text-ink-soft">
            {{ f.label }}
            <select v-if="f.type === 'select'" v-model="form[f.key]" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400">
              <option value="">请选择</option>
              <option v-for="o in f.options" :key="o.v" :value="o.v">{{ o.l }}</option>
            </select>
            <select v-else-if="f.type === 'bool'" v-model="form[f.key]" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400">
              <option :value="1">是</option>
              <option :value="0">否</option>
            </select>
            <textarea v-else-if="f.type === 'textarea'" v-model="form[f.key]" rows="4" class="mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"></textarea>
            <input v-else :type="f.type === 'number' ? 'number' : 'text'" v-model="form[f.key]" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" :placeholder="f.placeholder || ''" />
          </label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="save" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="modal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="detailRow" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="detailRow = null">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift max-h-[85vh] overflow-auto">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold text-ink">{{ cfg.title }}详情</h3>
          <button @click="detailRow = null" class="text-ink-faint hover:text-ink">关闭</button>
        </div>
        <dl class="mt-4 space-y-2 text-sm">
          <div v-for="(v, k) in detailRow" :key="k" class="flex gap-3 border-b border-line/60 py-2">
            <dt class="w-28 shrink-0 text-ink-faint">{{ LABELS[k] || k }}</dt>
            <dd class="min-w-0 flex-1 break-all text-ink-soft"><img v-if="IMGKEYS.includes(k)" :src="imgUrl(v)" class="h-16 w-16 rounded-lg object-cover ring-1 ring-line" /><span v-else>{{ v ?? '—' }}</span></dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>
