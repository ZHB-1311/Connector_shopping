<script setup>
// 退款管理
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconRefresh, IconEye, IconCheck, IconX, IconDownload } from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'

const REFUND_TYPE = { 1: '仅退款', 2: '退款退货' }
const REFUND_PASS = { 1: '待审核', 2: '通过', 3: '拒绝', 4: '已取消' }
const REFUND_STEP = { 1: '申请仅退款', 2: '平台审核', 3: '退款完成' }
const GOODS_STEP = { 1: '申请退货退款', 2: '平台确认', 3: '用户退货', 4: '平台审核', 5: '退款完成' }
const PASS_CLS = { 1: 'text-warning', 2: 'text-success', 3: 'text-danger', 4: 'text-ink-faint' }

const rows = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const unCheck = ref(0)
const loading = ref(false)
const f = reactive({ order_no: '', user_id: '', status: 0, date_start: '', date_end: '' })
const limit = 10

const statusTabs = [{ v: 0, l: '全部' }, { v: 1, l: '待审核' }, { v: 2, l: '通过' }, { v: 3, l: '拒绝' }, { v: 4, l: '已取消' }]

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit, page: p }
    if (f.status) param.status = f.status
    if (f.user_id) param.user_id = f.user_id
    if (f.order_no) param.order_no = f.order_no
    if (f.date_start && f.date_end) param.create_time = [f.date_start, f.date_end]
    const d = await adminPost('/refund/index', param)
    rows.value = d.data?.data || []
    total.value = d.data?.total || 0
    lastPage.value = d.data?.last_page || 1
    unCheck.value = d.data?.unCheck || 0
  } catch (e) { alert(e.message) } finally { loading.value = false }
}
function reset() { Object.keys(f).forEach(k => f[k] = 0); f.order_no = f.user_id = ''; load(1) }

function stepText(r) {
  return r.refund_type == 1 ? (REFUND_STEP[r.step] || '') : (GOODS_STEP[r.step] || '')
}
function goodsList(r) { return (r.detail || []).map(g => g.goods_name || g.name).join('、') }

const detail = ref(null)
async function openDetail(r) {
  detail.value = null
  try {
    const d = await adminPost('/refund/detail', { id: r.order_id, refund: r.id })
    const dd = d && d.data
    // 后端返回 { info: 订单(with detail 商品), status, payWay, refund: 退款单, imgJson }
    detail.value = dd ? {
      ...(dd.refund || {}),
      detail: (dd.info && dd.info.detail) || r.detail || [],
      imgJson: dd.imgJson || [],
    } : r
  } catch { detail.value = r }
}
async function audit(r, type, ok) {
  const action = type == 'goods' ? 'checkRefundGoods' : 'checkRefundMoney'
  const tip = (type == 'goods' ? '退货' : '退款') + (ok ? '同意' : '拒绝')
  const param = { id: r.id, status: ok ? 1 : 2 }
  if (!ok && type == 'money') {
    const reason = prompt('请输入拒绝理由', r.refund_reason || '')
    if (reason === null) return
    if (!reason.trim()) return alert('拒绝理由不能为空')
    param.refund_reason = reason.trim()
  }
  if (!confirm(`确认${tip}申请 ${r.refund_order_no}？`)) return
  try { await adminPost('/refund/' + action, param); alert('操作成功'); load(page.value) } catch (e) { alert(e.message) }
}

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <!-- 筛选 -->
    <div class="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div class="flex items-center gap-2 border-b border-line/70 px-4 py-3">
        <IconSearch :size="15" class="text-ink-faint" /><span class="text-sm font-semibold text-ink">筛选</span>
        <button @click="reset" class="ml-auto text-xs font-medium text-ink-faint hover:text-danger">清空</button>
      </div>
      <div class="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4">
        <label class="block text-xs text-ink-faint">退款单号
          <input v-model="f.order_no" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="退款单号" />
        </label>
        <label class="block text-xs text-ink-faint">用户ID
          <input v-model.number="f.user_id" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="用户ID" />
        </label>
        <label class="block text-xs text-ink-faint">审核状态
          <select v-model="f.status" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部</option><option v-for="(l, v) in REFUND_PASS" :key="v" :value="v">{{ l }}</option>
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
          {{ t.l }}<span v-if="t.v === 1 && unCheck" class="ml-1 rounded-full bg-danger px-1.5 text-xs text-white">{{ unCheck }}</span>
        </button>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
            <th class="px-4 py-3.5 font-medium">退款单号</th>
            <th class="px-4 py-3.5 font-medium">类型</th>
            <th class="px-4 py-3.5 font-medium">商品</th>
            <th class="px-4 py-3.5 font-medium">退款金额</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">阶段</th>
            <th class="px-4 py-3.5 font-medium">用户</th>
            <th class="px-4 py-3.5 font-medium">申请时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 font-mono text-xs text-ink">{{ r.refund_order_no }}</td>
            <td class="px-4 py-3"><span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ REFUND_TYPE[r.refund_type] || '—' }}</span></td>
            <td class="max-w-56 px-4 py-3">
              <div class="flex items-center gap-2.5">
                <img v-if="r.detail?.[0]?.image" :src="imgUrl(r.detail[0].image)" class="h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-line" />
                <div class="min-w-0"><div class="line-clamp-1 text-ink">{{ goodsList(r) }}</div></div>
              </div>
            </td>
            <td class="px-4 py-3 font-semibold text-brand-600">¥{{ Number(r.refund_price || r.amount || 0).toFixed(2) }}</td>
            <td class="px-4 py-3"><span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="PASS_CLS[r.status] || 'text-ink-soft'">{{ r.status_txt || REFUND_PASS[r.status] }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-soft">{{ stepText(r) }}</td>
            <td class="px-4 py-3 text-ink">{{ r.user?.name || '—' }}</td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button @click="openDetail(r)" title="详情" class="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"><IconEye :size="15" /></button>
                <template v-if="r.status == 1">
                  <button v-if="r.refund_type == 2" @click="audit(r, 'goods', true)" title="同意退货" class="rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"><IconCheck :size="15" /></button>
                  <button @click="audit(r, 'money', true)" title="同意退款" class="rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"><IconCheck :size="15" /></button>
                  <button @click="audit(r, 'money', false)" title="拒绝退款" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconX :size="15" /></button>
                </template>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="9" class="px-4 py-20 text-center text-sm text-ink-faint">{{ loading ? '加载中…' : '暂无数据' }}</td></tr>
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

    <!-- 详情抽屉 -->
    <div v-if="detail" class="fixed inset-0 z-50 flex justify-end" @click.self="detail = null">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-xl overflow-auto bg-white shadow-lift">
        <div class="sticky top-0 flex items-center justify-between border-b border-line bg-white px-6 py-4">
          <h2 class="text-lg font-bold text-ink">退款详情</h2>
          <button @click="detail = null" class="text-ink-faint hover:text-ink">关闭</button>
        </div>
        <div class="space-y-6 p-6">
          <section>
            <p class="mb-3 text-sm font-semibold text-ink">退款信息</p>
            <dl class="grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm">
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">退款单号</dt><dd class="font-mono text-ink">{{ detail.refund_order_no }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">类型</dt><dd class="text-ink">{{ REFUND_TYPE[detail.refund_type] }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">状态</dt><dd class="text-ink">{{ detail.status_txt || REFUND_PASS[detail.status] }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">退款金额</dt><dd class="font-semibold text-brand-600">¥{{ Number(detail.refund_price || 0).toFixed(2) }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">订单号</dt><dd class="font-mono text-ink">{{ detail.order_no }}</dd></div>
              <div class="flex gap-2"><dt class="w-20 text-ink-faint">申请时间</dt><dd class="text-ink">{{ detail.create_time }}</dd></div>
            </dl>
          </section>
          <section>
            <p class="mb-3 text-sm font-semibold text-ink">商品明细</p>
            <div class="space-y-3">
              <div v-for="(g, i) in (detail.detail || [])" :key="i" class="flex gap-3 rounded-xl bg-surface-2/50 p-3">
                <img :src="imgUrl(g.image)" class="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-line" />
                <div class="min-w-0 flex-1">
                  <div class="line-clamp-1 text-sm text-ink">{{ g.goods_name || g.name }}</div>
                  <div v-if="g.sku" class="mt-0.5 font-mono text-xs text-ink-faint">{{ g.sku }}</div>
                  <div class="mt-1 text-xs text-ink-soft">申请退款 {{ g.apply_refund_num }} 件</div>
                </div>
              </div>
              <p v-if="!detail.detail?.length" class="text-sm text-ink-faint">无商品明细</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>
