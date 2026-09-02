<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="t in tabs"
        :key="t.value"
        @click="tab = t.value; load(1)"
        :class="[
          'rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all',
          tab === t.value ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600',
        ]"
      >{{ t.label }}</button>
    </div>

    <!-- 充值记录 -->
    <template v-if="tab === 'recharge'">
      <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
          <IconSearch :size="15" class="text-ink-faint" />
          <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="用户名 / 充值单号"
            class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
        </div>
        <select v-model="status" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
          <option value="">全部状态</option>
          <option value="1">待支付</option>
          <option value="2">支付成功</option>
          <option value="3">支付失败</option>
          <option value="4">超时关闭</option>
        </select>
        <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
      </div>

      <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <th class="px-4 py-3.5 font-medium">充值单号</th>
              <th class="px-4 py-3.5 font-medium">用户</th>
              <th class="px-4 py-3.5 font-medium">金额</th>
              <th class="px-4 py-3.5 font-medium">支付方式</th>
              <th class="px-4 py-3.5 font-medium">状态</th>
              <th class="px-4 py-3.5 font-medium">创建时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
              <td class="px-4 py-3 font-mono text-xs text-ink">{{ r.recharge_no }}</td>
              <td class="px-4 py-3 text-ink-soft">{{ r.username }}</td>
              <td class="px-4 py-3 font-semibold text-brand-600">¥{{ Number(r.amount || 0).toFixed(2) }}</td>
              <td class="px-4 py-3 text-ink-soft">{{ r.pay_way == 2 ? '支付宝' : '微信' }}</td>
              <td class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ rechargeStatus(r.status) }}</span></td>
              <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            </tr>
            <tr v-if="!rows.length"><td colspan="6" class="px-4 py-16 text-center text-sm text-ink-faint">暂无充值记录</td></tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- 提现审核 -->
    <template v-else>
      <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
          <IconSearch :size="15" class="text-ink-faint" />
          <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="商家名 / 提现单号"
            class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
        </div>
        <select v-model="status" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
          <option value="">全部状态</option>
          <option value="1">待审核</option>
          <option value="2">打款中</option>
          <option value="3">打款完成</option>
          <option value="4">审核失败</option>
        </select>
        <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
        <button @click="batch(2)" :disabled="!picked.length" class="rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20 disabled:opacity-40">批量打款</button>
        <button @click="batch(4)" :disabled="!picked.length" class="rounded-xl bg-danger/10 px-4 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/20 disabled:opacity-40">批量拒绝</button>
      </div>

      <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <th class="px-4 py-3.5 font-medium"><input type="checkbox" :checked="allPicked" @change="toggleAll" /></th>
              <th class="px-4 py-3.5 font-medium">提现单号</th>
              <th class="px-4 py-3.5 font-medium">商家</th>
              <th class="px-4 py-3.5 font-medium">金额</th>
              <th class="px-4 py-3.5 font-medium">收款账户</th>
              <th class="px-4 py-3.5 font-medium">状态</th>
              <th class="px-4 py-3.5 font-medium">申请时间</th>
              <th class="px-4 py-3.5 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="w in rows" :key="w.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
              <td class="px-4 py-3"><input type="checkbox" :value="w.id" v-model="picked" :disabled="w.status != 1" /></td>
              <td class="px-4 py-3 font-mono text-xs text-ink">{{ w.order_no }}</td>
              <td class="px-4 py-3 text-ink-soft">{{ w.sellerInfo && w.sellerInfo.name }}</td>
              <td class="px-4 py-3 font-semibold text-brand-600">¥{{ Number(w.amount || 0).toFixed(2) }}</td>
              <td class="px-4 py-3 text-xs text-ink-faint">{{ w.bank_name }} {{ w.bank_no }}</td>
              <td class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ withdrawStatus(w.status) }}</span></td>
              <td class="px-4 py-3 text-xs text-ink-faint">{{ w.create_time }}</td>
              <td class="px-4 py-3">
                <div class="flex gap-2" v-if="w.status == 1">
                  <button @click="single(w.id, 2)" class="rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20">打款</button>
                  <button @click="single(w.id, 4)" class="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20">拒绝</button>
                </div>
                <span v-else class="text-xs text-ink-faint">{{ w.remark || '—' }}</span>
              </td>
            </tr>
            <tr v-if="!rows.length"><td colspan="8" class="px-4 py-16 text-center text-sm text-ink-faint">暂无提现申请</td></tr>
          </tbody>
        </table>
      </div>
    </template>

    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
      <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { IconSearch } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const tabs = [
  { value: 'recharge', label: '余额充值' },
  { value: 'withdraw', label: '商家提现' },
]
const tab = ref('recharge')
const rows = ref([])
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const status = ref('')
const picked = ref([])

async function load(p = 1) {
  page.value = p
  picked.value = []
  try {
    const param = { limit: 10, page: p }
    if (kw.value) param.keywords = kw.value
    if (status.value) param.status = status.value
    const url = tab.value === 'recharge' ? '/financelog/index' : '/financelog/withdraw'
    const d = await adminPost(url, param)
    rows.value = d.data || []
    total.value = d.total || 0
    lastPage.value = d.last_page || 1
  } catch (e) { alert(e.message) }
}

function rechargeStatus(s) {
  return ({ 1: '待支付', 2: '支付成功', 3: '支付失败', 4: '超时关闭' })[s] || '未知'
}
function withdrawStatus(s) {
  return ({ 1: '待审核', 2: '打款中', 3: '打款完成', 4: '审核失败' })[s] || '未知'
}

const allPicked = computed(() => rows.value.length > 0 && rows.value.every(r => picked.value.includes(r.id)))
function toggleAll(e) {
  picked.value = e.target.checked ? rows.value.filter(r => r.status == 1).map(r => r.id) : []
}

async function single(id, s) {
  await doCheck([id], s)
}
async function batch(s) {
  if (!picked.value.length) return
  await doCheck([...picked.value], s)
}
async function doCheck(ids, s) {
  const msg = s == 2 ? '确认打款？' : '确认拒绝？将填写备注'
  const remark = s == 4 ? prompt('拒绝原因') : ''
  if (s == 4 && remark === null) return
  try {
    await adminPost('/financelog/check', { ids, status: s, remark: remark || '' })
    alert('审核成功')
    load(page.value)
  } catch (e) { alert(e.message) }
}

load()
</script>
