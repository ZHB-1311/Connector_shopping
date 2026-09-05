<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button v-for="t in tabs" :key="t.value" @click="tab = t.value; load(1)"
        :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', tab === t.value ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ t.label }}</button>
    </div>

    <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
        <IconSearch :size="15" class="text-ink-faint" />
        <input v-model="kw" @keyup.enter="load(1)" type="text" :placeholder="tab === 'apply' ? '商家名' : '商家名 / 编号'"
          class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
      </div>
      <select v-model="status" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
        <option value="">全部状态</option>
        <option v-for="o in statusOpts" :key="o.v" :value="o.v">{{ o.l }}</option>
      </select>
      <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
      <button v-if="tab === 'list'" @click="openEdit(null)" class="ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20">新增商家</button>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">商家名称</th>
            <th class="px-4 py-3.5 font-medium">分类</th>
            <th class="px-4 py-3.5 font-medium">联系人</th>
            <th class="px-4 py-3.5 font-medium">电话</th>
            <th class="px-4 py-3.5 font-medium">评分</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">申请时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in rows" :key="s.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ s.id }}</td>
            <td class="px-4 py-3 font-medium text-ink">{{ s.name || s.seller_name }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ (s.cate && s.cate.cate_name) || (s.cateInfo && s.cateInfo.name) || '—' }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ s.contacts }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ s.phone }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ s.score || '—' }}</td>
            <td class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="statusClass(s.status)">{{ statusText(s.status) }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ s.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button v-if="tab === 'list'" @click="openEdit(s)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">编辑</button>
                <button v-if="tab === 'list'" @click="toggleStatus(s)" class="rounded-lg bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20">{{ s.status == 2 ? '启用' : '禁用' }}</button>
                <button v-if="tab === 'apply'" @click="openAudit(s)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">审核</button>
                <button v-if="tab === 'apply'" @click="delApply(s)" class="inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"><IconTrash :size="13" /> 删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="9" class="px-4 py-16 text-center text-sm text-ink-faint">暂无数据</td></tr>
        </tbody>
      </table>
    </div>

    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
      <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
    </div>

    <div v-if="editModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="editModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">编辑商家 - {{ cur.name }}</h3>
        <div class="mt-4 space-y-3">
          <label class="block text-sm text-ink-soft">门店账号<input v-model="cur.account_name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label class="block text-sm text-ink-soft">重置密码<input v-model="cur.password" type="password" placeholder="留空不改" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label class="block text-sm text-ink-soft">状态
            <select v-model="cur.status" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="1">正常</option>
              <option value="2">禁用</option>
              <option value="3">虚拟</option>
            </select>
          </label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="saveEdit" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="editModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <div v-if="auditModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="auditModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">入驻审核 - {{ cur.seller_name }}</h3>
        <div class="mt-4 space-y-3">
          <label class="block text-sm text-ink-soft">结果
            <select v-model="auditStatus" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="2">通过</option>
              <option value="3">拒绝</option>
              <option value="4">待打款</option>
            </select>
          </label>
          <template v-if="auditStatus === '2'">
            <label class="block text-sm text-ink-soft">商户账号<input v-model="auditAccount" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
            <label class="block text-sm text-ink-soft">商户密码<input v-model="auditPassword" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          </template>
          <template v-if="auditStatus === '3'">
            <label class="block text-sm text-ink-soft">拒绝理由<input v-model="auditRemark" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          </template>
          <template v-if="auditStatus === '4'">
            <label class="block text-sm text-ink-soft">备注<input v-model="auditRemark" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          </template>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="saveAudit" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">提交</button>
          <button @click="auditModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { IconSearch, IconTrash } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const tabs = [
  { value: 'list', label: '商户列表' },
  { value: 'apply', label: '入驻申请' },
]
const tab = ref('list')
const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const status = ref('')
const statusOpts = ref([
  { v: '1', l: '正常' }, { v: '2', l: '禁用' }, { v: '3', l: '虚拟' },
])
const editModal = ref(false)
const auditModal = ref(false)
const cur = reactive({ id: null, name: '', account_name: '', password: '', status: '1' })
const auditStatus = ref('2')
const auditRemark = ref('')
const auditAccount = ref('')
const auditPassword = ref('')

async function load(p = 1) {
  page.value = p
  try {
    const url = tab.value === 'apply' ? '/seller/apply' : '/seller/index'
    const param = { limit: 10, page: p }
    if (kw.value) param.name = kw.value
    if (status.value) param.status = status.value
    const d = await adminPost(url, param)
    rows.value = (d.list && d.list.data) || []
    lastPage.value = (d.list && d.list.last_page) || 1
  } catch (e) { alert(e.message) }
}

function statusText(s) {
  return ({ 1: '正常', 2: '禁用', 3: '虚拟', 4: '待打款' })[s] || '未知'
}
function statusClass(s) {
  return s == 2 ? 'text-warning' : (s == 3 ? 'text-ink-faint' : 'text-success')
}

function openEdit(s) {
  cur.id = s.id; cur.name = s.name; cur.account_name = ''; cur.password = ''; cur.status = String(s.status)
  editModal.value = true
}
async function toggleStatus(s) {
  try {
    await adminPost('/seller/edit', { id: s.id, status: s.status == 2 ? 1 : 2 })
    alert('操作成功')
    load(page.value)
  } catch (e) { alert(e.message) }
}
async function saveEdit() {
  const param = { id: cur.id, status: cur.status, account_name: cur.account_name }
  if (cur.password) param.password = cur.password
  try {
    await adminPost('/seller/edit', param)
    alert('保存成功')
    editModal.value = false
    load(page.value)
  } catch (e) { alert(e.message) }
}

function openAudit(s) {
  cur.id = s.id; cur.seller_name = s.seller_name
  auditStatus.value = '2'; auditRemark.value = ''; auditAccount.value = ''; auditPassword.value = ''
  auditModal.value = true
}
async function saveAudit() {
  const param = { id: cur.id, status: auditStatus.value }
  if (auditStatus.value === '2') {
    // 通过并创建商户：需账号密码
    if (!auditAccount.value || !auditPassword.value) return alert('请填写商户账号和密码')
    param.makeSeller = 1
    param.account = auditAccount.value
    param.password = auditPassword.value
  } else if (auditStatus.value === '3') {
    if (!auditRemark.value) return alert('拒绝时必须填写理由')
    param.remark = auditRemark.value
  } else if (auditRemark.value) {
    param.remark = auditRemark.value
  }
  try {
    await adminPost('/seller/pass', param)
    alert('审核成功')
    auditModal.value = false
    load(page.value)
  } catch (e) { alert(e.message) }
}
async function delApply(s) {
  if (!confirm(`确认删除「${s.seller_name}」的入驻申请？`)) return
  try { await adminPost('/seller/delApply', { id: s.id }); alert('已删除'); load(page.value) } catch (e) { alert(e.message) }
}

load()
</script>
