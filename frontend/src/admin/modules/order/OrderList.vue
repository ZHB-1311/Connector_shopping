<script setup>
// 订单管理（完整样板页）
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconRefresh, IconTruck, IconCheck, IconTrash, IconEye, IconDownload, IconFilter } from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'

const STATUS = { 1: '待确认', 2: '待支付', 3: '待发货', 4: '待收货', 5: '部分发货', 6: '交易完成', 7: '已取消', 8: '已关闭', 9: '库存不足' }
const TYPE = { 1: '普通订单', 2: '拼团订单', 3: '秒杀订单', 4: '砍价订单', 5: '供应订单' }
const PAY_STATUS = { 1: '待支付', 2: '已支付', 3: '已退款', 4: '部分退款', 5: '部分支付', 6: '支付异常' }
const PAY_WAY = { 1: '微信', 2: '支付宝', 3: '余额' }
const STATUS_CLS = { 2: 'text-warning', 3: 'text-brand-600', 4: 'text-accent', 6: 'text-success', 7: 'text-ink-faint' }

const rows = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const unDelivery = ref(0)
const loading = ref(false)
const f = reactive({ order_no: '', pay_order_no: '', user_id: '', seller_id: '', status: 0, pay_status: 0, pay_way: 0, type: 0, date_start: '', date_end: '' })
const limit = 10

const typeTabs = [
  { v: 0, l: '全部' }, { v: 1, l: '普通订单' }, { v: 2, l: '拼团订单' },
  { v: 3, l: '秒杀订单' }, { v: 4, l: '砍价订单' }, { v: 6, l: '批发订单' }, { v: 5, l: '回收站' },
]
const statusTabs = [
  { v: 0, l: '全部' }, { v: 2, l: '待支付' }, { v: 3, l: '待发货' }, { v: 4, l: '待收货' },
  { v: 5, l: '部分发货' }, { v: 6, l: '交易完成' }, { v: 7, l: '已取消' },
]

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit, page: p }
    if (f.type) param.type = f.type
    if (f.status) param.status = f.status
    if (f.pay_status) param.pay_status = f.pay_status
    if (f.pay_way) param.pay_way = f.pay_way
    if (f.order_no) param.order_no = f.order_no
    if (f.pay_order_no) param.pay_order_no = f.pay_order_no
    if (f.user_id) param.user_id = f.user_id
    if (f.seller_id) param.seller_id = f.seller_id
    if (f.date_start && f.date_end) param.create_time = [f.date_start, f.date_end]
    const d = await adminPost('/order/index', param)
    rows.value = d.data?.data || []
    total.value = d.data?.total || 0
    lastPage.value = d.data?.last_page || 1
    unDelivery.value = d.data?.unDelivery || 0
  } catch (e) { alert(e.message) } finally { loading.value = false }
}
function reset() { Object.keys(f).forEach(k => f[k] = 0); f.order_no = f.pay_order_no = f.user_id = f.seller_id = ''; load(1) }

function goodsSummary(o) {
  if (!o.detail?.length) return '—'
  const g = o.detail[0]
  return `${g.goods_name || ''}${o.detail.length > 1 ? ` 等${o.detail.length}件` : ''}`
}

const detail = ref(null)
async function openDetail(o) {
  detail.value = null
  try {
    const d = await adminPost('/order/detail', { id: o.id })
    detail.value = d.data || o
  } catch { detail.value = o }
}

async function ship(o) {
  const name = prompt('快递公司', '')
  if (name === null) return
  const no = prompt('快递单号', '')
  if (no === null) return
  try {
    await adminPost('/order/express', { type: 1, order_id: o.id, delivery_name: name, delivery_no: no })
    alert('发货成功'); load(page.value)
  } catch (e) { alert(e.message) }
}
async function complete(o) {
  if (!confirm(`确认将订单 ${o.order_no} 标记为已完成？`)) return
  try { await adminPost('/order/complete', { id: o.id }); alert('操作成功'); load(page.value) } catch (e) { alert(e.message) }
}
async function del(o) {
  if (!confirm(`确认删除订单 ${o.order_no}？`)) return
  try { await adminPost('/order/del', { id: o.id }); load(page.value) } catch (e) { alert(e.message) }
}
async function exportExcel() {
  try {
    const param = { limit: 100000, page: 1 }
    if (f.type) param.type = f.type
    if (f.status) param.status = f.status
    const r = await fetch('/admin/order/export?' + new URLSearchParams(param), { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
    const j = await r.json()
    if (j.url) { window.open(j.url, '_blank') }
    else if (j.msg) alert(j.msg || '导出成功')
  } catch (e) { alert('导出失败：' + e.message) }
}

onMounted(() => { load(1) })
</script>

<template>
  <div class="space-y-4">
    <!-- 筛选栏 -->
    <div class="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div class="flex items-center gap-2 border-b border-line/70 px-4 py-3">
        <IconFilter :size="15" class="text-ink-faint" />
        <span class="text-sm font-semibold text-ink">筛选</span>
        <button @click="reset" class="ml-auto text-xs font-medium text-ink-faint transition-colors hover:text-danger">清空</button>
      </div>
      <div class="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4">
        <label class="block text-xs text-ink-faint">订单号
          <input v-model="f.order_no" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="请输入订单号" />
        </label>
        <label class="block text-xs text-ink-faint">支付单号
          <input v-model="f.pay_order_no" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="支付单号" />
        </label>
        <label class="block text-xs text-ink-faint">用户ID
          <input v-model.number="f.user_id" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="用户ID" />
        </label>
        <label class="block text-xs text-ink-faint">商家ID
          <input v-model.number="f.seller_id" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="商家ID" />
        </label>
        <label class="block text-xs text-ink-faint">订单状态
          <select v-model="f.status" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部状态</option>
            <option v-for="(l, v) in STATUS" :key="v" :value="v">{{ l }}</option>
          </select>
        </label>
        <label class="block text-xs text-ink-faint">支付状态
          <select v-model="f.pay_status" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部</option>
            <option v-for="(l, v) in PAY_STATUS" :key="v" :value="v">{{ l }}</option>
          </select>
        </label>
        <label class="block text-xs text-ink-faint">支付方式
          <select v-model="f.pay_way" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部</option>
            <option v-for="(l, v) in PAY_WAY" :key="v" :value="v">{{ l }}</option>
          </select>
        </label>
        <div class="block text-xs text-ink-faint">下单时间
          <div class="mt-1.5 flex items-center gap-1.5">
            <input type="date" v-model="f.date_start" class="h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400" />
            <span class="text-ink-faint">至</span>
            <input type="date" v-model="f.date_end" class="h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400" />
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2 border-t border-line/70 px-4 py-3">
        <button @click="load(1)" class="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500"><IconSearch :size="15" /> 查询</button>
        <button @click="load(page)" class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"><IconRefresh :size="15" /> 刷新</button>
        <button @click="exportExcel" class="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"><IconDownload :size="15" /> 导出</button>
      </div>
    </div>

    <!-- 统计行 -->
    <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
      <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <p class="text-xs text-ink-faint">全部订单</p>
        <p class="mt-1 text-2xl font-bold text-ink">{{ total }}</p>
      </div>
      <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <p class="text-xs text-ink-faint">待发货</p>
        <p class="mt-1 text-2xl font-bold text-brand-600">{{ unDelivery }}</p>
      </div>
      <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <p class="text-xs text-ink-faint">交易完成</p>
        <p class="mt-1 text-2xl font-bold text-success">—</p>
      </div>
      <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <p class="text-xs text-ink-faint">回收站</p>
        <p class="mt-1 text-2xl font-bold text-ink-faint">—</p>
      </div>
    </div>

    <!-- 类型 / 状态 Tab -->
    <div class="rounded-2xl bg-white p-3 shadow-card ring-1 ring-line">
      <div class="flex flex-wrap gap-1.5">
        <button v-for="t in typeTabs" :key="'t' + t.v" @click="f.type = t.v; load(1)"
          :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', f.type === t.v ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ t.l }}</button>
      </div>
      <div class="mt-2 flex flex-wrap gap-1.5 border-t border-line/60 pt-2">
        <button v-for="s in statusTabs" :key="'s' + s.v" @click="f.status = s.v; load(1)"
          :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', f.status === s.v ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ s.l }}</button>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
            <th class="px-4 py-3.5 font-medium">订单号</th>
            <th class="px-4 py-3.5 font-medium">类型</th>
            <th class="px-4 py-3.5 font-medium">商品</th>
            <th class="px-4 py-3.5 font-medium">用户</th>
            <th class="px-4 py-3.5 font-medium">实付金额</th>
            <th class="px-4 py-3.5 font-medium">支付方式</th>
            <th class="px-4 py-3.5 font-medium">支付状态</th>
            <th class="px-4 py-3.5 font-medium">订单状态</th>
            <th class="px-4 py-3.5 font-medium">下单时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="o in rows" :key="o.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3"><span class="font-mono text-xs text-ink">{{ o.order_no }}</span><div v-if="o.refund_status" class="mt-0.5 text-xs font-medium text-danger">含售后</div></td>
            <td class="px-4 py-3 text-xs text-ink-soft">{{ o.ctype == 1 ? '批发订单' : (TYPE[o.type] || '—') }}</td>
            <td class="max-w-56 px-4 py-3">
              <div class="flex items-center gap-2.5">
                <img v-if="o.detail?.[0]?.image" :src="imgUrl(o.detail[0].image)" class="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-line" />
                <div class="min-w-0">
                  <div class="line-clamp-1 text-ink">{{ goodsSummary(o) }}</div>
                  <div v-if="o.detail?.[0]?.sku" class="mt-0.5 truncate font-mono text-xs text-ink-faint">{{ o.detail[0].sku }}</div>
                </div>
              </div>
            </td>
            <td class="px-4 py-3"><div class="text-ink">{{ o.user?.name || '—' }}</div><div class="text-xs text-ink-faint">{{ o.user?.phone }}</div></td>
            <td class="px-4 py-3 font-semibold text-brand-600">¥{{ Number(o.pay_price || 0).toFixed(2) }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ PAY_WAY[o.pay_way] || o.pay_way }}</td>
            <td class="px-4 py-3"><span class="text-ink-soft">{{ PAY_STATUS[o.pay_status] || o.pay_status }}</span></td>
            <td class="px-4 py-3">
              <span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="STATUS_CLS[o.status] || 'text-ink-soft'">{{ o.status_txt || STATUS[o.status] }}</span>
            </td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ o.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button @click="openDetail(o)" title="详情" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600"><IconEye :size="15" /></button>
                <button v-if="o.status == 3" @click="ship(o)" title="发货" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-success/10 hover:text-success"><IconTruck :size="15" /></button>
                <button v-if="o.status == 4" @click="complete(o)" title="完成" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-warning/10 hover:text-warning"><IconCheck :size="15" /></button>
                <button @click="del(o)" title="删除" class="rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"><IconTrash :size="15" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="10" class="px-4 py-20 text-center text-sm text-ink-faint">{{ loading ? '加载中…' : '暂无订单' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between px-1">
      <span class="text-sm text-ink-faint">共 {{ total }} 条，第 {{ page }} / {{ lastPage }} 页</span>
      <div class="flex items-center gap-3">
        <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
        <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
      </div>
    </div>

    <!-- 详情抽屉 -->
    <div v-if="detail" class="fixed inset-0 z-50 flex justify-end" @click.self="detail = null">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-xl overflow-auto bg-white shadow-lift">
        <div class="sticky top-0 flex items-center justify-between border-b border-line bg-white px-6 py-4">
          <h2 class="text-lg font-bold text-ink">订单详情</h2>
          <button @click="detail = null" class="text-ink-faint hover:text-ink">关闭</button>
        </div>
        <div class="space-y-6 p-6">
          <!-- 基本信息 -->
          <section>
            <p class="mb-3 text-sm font-semibold text-ink">基本信息</p>
            <dl class="grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm">
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">订单号</dt><dd class="font-mono text-ink">{{ detail.order_no }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">状态</dt><dd class="text-ink">{{ detail.status_txt || STATUS[detail.status] }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">类型</dt><dd class="text-ink">{{ detail.ctype == 1 ? '批发订单' : TYPE[detail.type] }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">支付方式</dt><dd class="text-ink">{{ PAY_WAY[detail.pay_way] || detail.pay_way }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">用户</dt><dd class="text-ink">{{ detail.user?.name }}（{{ detail.user?.phone }}）</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">下单时间</dt><dd class="text-ink">{{ detail.create_time }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">实付金额</dt><dd class="font-semibold text-brand-600">¥{{ Number(detail.pay_price || 0).toFixed(2) }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">总金额</dt><dd class="text-ink">¥{{ Number(detail.total_price || 0).toFixed(2) }}</dd></div>
            </dl>
          </section>
          <!-- 收货/物流 -->
          <section v-if="detail.delivery_name || detail.user?.address">
            <p class="mb-3 text-sm font-semibold text-ink">收货信息</p>
            <dl class="grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm">
              <div v-if="detail.delivery_name" class="flex gap-2"><dt class="w-20 text-ink-faint">快递</dt><dd class="text-ink">{{ detail.delivery_name }}</dd></div>
              <div v-if="detail.delivery_no" class="flex gap-2"><dt class="w-20 text-ink-faint">单号</dt><dd class="font-mono text-ink">{{ detail.delivery_no }}</dd></div>
            </dl>
          </section>
          <!-- 商品明细 -->
          <section>
            <p class="mb-3 text-sm font-semibold text-ink">商品明细</p>
            <div class="space-y-3">
              <div v-for="(g, i) in (detail.detail || [])" :key="i" class="flex gap-3 rounded-xl bg-surface-2/50 p-3">
                <img :src="imgUrl(g.image)" class="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-line" />
                <div class="min-w-0 flex-1">
                  <div class="line-clamp-1 text-sm text-ink">{{ g.goods_name }}</div>
                  <div v-if="g.sku" class="mt-0.5 font-mono text-xs text-ink-faint">{{ g.sku }}</div>
                  <div class="mt-1 text-xs text-ink-soft">¥{{ Number(g.price).toFixed(2) }} × {{ g.num }}</div>
                </div>
                <div class="text-right text-sm font-semibold text-ink">¥{{ Number((g.price || 0) * (g.num || 0)).toFixed(2) }}</div>
              </div>
              <p v-if="!detail.detail?.length" class="text-sm text-ink-faint">无商品明细</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
