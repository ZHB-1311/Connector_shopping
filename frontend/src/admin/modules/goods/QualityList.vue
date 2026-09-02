<script setup>
// 商户入驻申请审核
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconRefresh, IconCheck, IconTrash, IconEye, IconFilter } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const STATUS = { 1: '待审核', 2: '已通过', 3: '已拒绝' }
const STATUS_CLS = { 1: 'text-warning', 2: 'text-success', 3: 'text-danger' }

const rows = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const prePass = ref(0)
const loading = ref(false)
const f = reactive({ kw: '', status: 0, date_start: '', date_end: '' })
const limit = 10

const statusTabs = [{ v: 0, l: '全部' }, { v: 1, l: '待审核' }, { v: 2, l: '已通过' }, { v: 3, l: '已拒绝' }]

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit, page: p }
    if (f.kw) param.name = f.kw
    if (f.status) param.status = f.status
    if (f.date_start && f.date_end) param.time = [f.date_start, f.date_end + ' 23:59:59']
    const d = await adminPost('/quality/index', param)
    const list = d.list || d.data?.list || {}
    rows.value = (list.data || (Array.isArray(list) ? list : []) || []) || []
    total.value = list.total || d.total || 0
    lastPage.value = list.last_page || d.last_page || 1
    prePass.value = d.prePass || d.data?.prePass || 0
  } catch (e) { alert(e.message) } finally { loading.value = false }
}
function reset() { Object.keys(f).forEach(k => f[k] = 0); f.kw = ''; f.date_start = ''; f.date_end = ''; load(1) }

async function pass(r) {
  if (!confirm(`确认通过申请人「${r.nickname || r.user_name}」的入驻申请？`)) return
  try { await adminPost('/quality/pass', { id: r.id }); alert('已通过'); load(page.value) } catch (e) { alert(e.message) }
}
async function del(r) {
  if (!confirm('确认删除该申请？')) return
  try { await adminPost('/quality/delApply', { id: r.id }); load(page.value) } catch (e) { alert(e.message) }
}
const detail = ref(null)

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <!-- 筛选 -->
    <div class="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div class="flex items-center gap-2 border-b border-line/70 px-4 py-3">
        <IconFilter :size="15" class="text-ink-faint" /><span class="text-sm font-semibold text-ink">筛选</span>
        <button @click="reset" class="ml-auto text-xs font-medium text-ink-faint hover:text-danger">清空</button>
      </div>
      <div class="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4">
        <label class="block text-xs text-ink-faint">用户名
          <input v-model="f.kw" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="昵称" />
        </label>
        <label class="block text-xs text-ink-faint">审核状态
          <select v-model="f.status" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部</option><option :value="1">待审核</option><option :value="2">已通过</option><option :value="3">已拒绝</option>
          </select>
        </label>
        <div class="block text-xs text-ink-faint">申请时间
          <div class="mt-1.5 flex items-center gap-1.5">
            <input type="date" v-model="f.date_start" class="h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400" />
            <span class="text-ink-faint">至</span>
            <input type="date" v-model="f.date_end" class="h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400" />
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2 border-t border-line/70 px-4 py-3">
        <button @click="load(1)" class="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"><IconSearch :size="15" /> 查询</button>
        <button @click="load(page)" class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"><IconRefresh :size="15" /> 刷新</button>
      </div>
    </div>

    <!-- 状态 Tab -->
    <div class="rounded-2xl bg-white p-3 shadow-card ring-1 ring-line">
      <div class="flex flex-wrap gap-1.5">
        <button v-for="t in statusTabs" :key="t.v" @click="f.status = t.v; load(1)"
          :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', f.status === t.v ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">
          {{ t.l }}<span v-if="t.v === 1 && prePass" class="ml-1 rounded-full bg-danger px-1.5 text-xs text-white">{{ prePass }}</span>
        </button>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">用户名</th>
            <th class="px-4 py-3.5 font-medium">用户ID</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">申请时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="px-4 py-3 font-medium text-ink">{{ r.nickname || r.user_name || r.name || '—' }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ r.user_id || r.aid || '—' }}</td>
            <td class="px-4 py-3"><span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="STATUS_CLS[r.status] || 'text-ink-soft'">{{ STATUS[r.status] || '—' }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button @click="detail = r" title="详情" class="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"><IconEye :size="15" /></button>
                <button v-if="r.status == 1" @click="pass(r)" title="通过" class="rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"><IconCheck :size="15" /></button>
                <button @click="del(r)" title="删除" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconTrash :size="15" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="6" class="px-4 py-20 text-center text-sm text-ink-faint">{{ loading ? '加载中…' : '暂无数据' }}</td></tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between px-1">
      <span class="text-sm text-ink-faint">共 {{ total }} 条，第 {{ page }} / {{ lastPage }} 页</span>
      <div class="flex gap-3">
        <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">上一页</button>
        <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">下一页</button>
      </div>
    </div>

    <!-- 详情 -->
    <div v-if="detail" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="detail = null">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-ink">入驻申请详情</h3><button @click="detail = null" class="text-ink-faint hover:text-ink">关闭</button></div>
        <dl class="mt-4 space-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm">
          <div v-for="(v, k) in detail" :key="k" v-show="v !== null && v !== ''" class="flex gap-3">
            <dt class="w-28 shrink-0 text-ink-faint">{{ k }}</dt><dd class="min-w-0 flex-1 break-all text-ink-soft">{{ v }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>
