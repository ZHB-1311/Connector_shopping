<script setup>
// 售后 / 退款记录：列表 + 取消申请 + 详情
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconClipboardList, IconX } from '@tabler/icons-vue'
import { refundApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const list = ref([])
const total = ref(0)
const page = ref(1)
const limit = 10
const loading = ref(true)
const error = ref('')
const detail = ref(null)
const busyId = ref(0)

const tabs = [
  { label: '全部', value: '' },
  { label: '待审批', value: 1 },
  { label: '已退款', value: 2 },
  { label: '已拒绝', value: 3 },
  { label: '已取消', value: 4 },
]
const status = ref('')

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  router.push('/login?redirect=/user/refund')
  return false
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await refundApi.list(status.value, page.value, limit)
    list.value = d.data || []
    total.value = d.total || 0
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/refund')
      return
    }
    error.value = e.message
  }
  loading.value = false
}

function switchTab(v) {
  status.value = v
  page.value = 1
  load()
}

function goPage(p) {
  page.value = p
  load()
}

async function cancel(item) {
  if (!confirm(`确定取消该售后申请吗？`)) return
  busyId.value = item.id
  try {
    await refundApi.cancel(item.id)
    await load()
  } catch (e) {
    alert(e.message)
  }
  busyId.value = 0
}

async function viewDetail(item) {
  try {
    detail.value = await refundApi.detail(item.id)
  } catch (e) {
    alert(e.message)
  }
}

const refundTypeTxt = (t) => (Number(t) === 2 ? '退货退款' : '仅退款')

useReveal()
onMounted(() => {
  if (ensureLogin()) load()
})
</script>

<template>
  <div>
    <PageHeader
      title="售后退款"
      desc="查看售后申请进度与退款记录"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '售后退款' }]"
    />

    <div class="container-px py-12">
      <div class="flex items-center gap-2">
        <button
          v-for="t in tabs"
          :key="t.label"
          class="rounded-xl px-4 py-2 text-sm font-medium transition-colors"
          :class="status === t.value
            ? 'bg-brand-600 text-white shadow-glow'
            : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
          @click="switchTab(t.value)"
        >
          {{ t.label }}
        </button>
      </div>

      <p v-if="error" class="mt-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div
        v-else-if="!list.length"
        class="mt-5 rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
      >
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconClipboardList :size="30" />
        </span>
        <p class="mt-5 text-sm text-ink-soft">暂无售后记录</p>
      </div>

      <div v-else class="mt-5 space-y-4">
        <div
          v-for="r in list"
          :key="r.id"
          class="reveal rounded-2xl bg-white p-6 shadow-card ring-1 ring-line"
        >
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <div class="flex items-center gap-2.5">
              <span class="rounded-lg bg-brand-600/10 px-2.5 py-1 text-xs font-semibold text-brand-600">
                {{ refundTypeTxt(r.refund_type) }}
              </span>
              <span class="text-sm font-medium text-ink">{{ r.status_txt }}</span>
            </div>
            <span class="text-xs text-ink-faint">{{ r.create_time }}</span>
          </div>

          <div
            v-for="(g, gi) in (r.goodsList || [])"
            :key="gi"
            class="mt-4 flex items-center gap-4"
          >
            <img :src="imgUrl(g.logo)" :alt="g.goods_name" class="h-16 w-16 rounded-xl bg-surface object-cover" />
            <div class="min-w-0 flex-1">
              <p class="line-clamp-1 text-sm font-medium text-ink">{{ g.goods_name }}</p>
              <p v-if="g.rule" class="mt-0.5 text-xs text-ink-faint">{{ g.rule }}</p>
            </div>
            <span class="text-xs text-ink-faint">× {{ g.cart_num }}</span>
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div class="text-sm text-ink-soft">
              退款金额
              <b class="ml-1 font-display text-base font-bold text-brand-600">
                ¥{{ Number(r.refund_price || 0).toFixed(2) }}
              </b>
              <span class="ml-3 text-xs text-ink-faint">退 {{ r.refund_num }} 件</span>
            </div>
            <div class="flex gap-2.5">
              <button
                class="rounded-xl bg-white px-5 py-2 text-sm text-ink-soft ring-1 ring-line transition-colors hover:text-brand-600 hover:ring-brand-300"
                @click="viewDetail(r)"
              >
                查看详情
              </button>
              <button
                v-if="Number(r.status) === 1"
                class="rounded-xl bg-white px-5 py-2 text-sm text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger disabled:opacity-50"
                :disabled="busyId === r.id"
                @click="cancel(r)"
              >
                取消申请
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div v-if="total > limit" class="mt-6 flex items-center justify-center gap-2">
        <button
          v-for="p in Math.ceil(total / limit)"
          :key="p"
          class="h-9 min-w-9 rounded-lg px-3 text-sm transition-colors"
          :class="p === page ? 'bg-brand-600 font-semibold text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
          @click="goPage(p)"
        >
          {{ p }}
        </button>
      </div>
    </div>

    <!-- 详情弹层 -->
    <div
      v-if="detail"
      class="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
      @click.self="detail = null"
    >
      <div class="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8">
        <div class="flex items-center justify-between border-b border-line pb-5">
          <h3 class="font-bold text-ink">售后详情</h3>
          <button class="text-ink-faint transition-colors hover:text-ink" @click="detail = null">
            <IconX :size="20" />
          </button>
        </div>

        <div class="mt-5 space-y-3 text-sm">
          <div class="flex justify-between">
            <span class="text-ink-faint">售后单号</span>
            <span class="text-ink">{{ detail.refund_order_no || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-ink-faint">关联订单</span>
            <span class="text-ink">{{ detail.orderInfo?.order_no || '-' }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-ink-faint">退款金额</span>
            <span class="font-semibold text-brand-600">¥{{ Number(detail.refund_price || 0).toFixed(2) }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-ink-faint">退款原因</span>
            <span class="max-w-[60%] text-right text-ink">{{ detail.apply_refund_reason || '-' }}</span>
          </div>
          <div v-if="detail.remark" class="flex justify-between gap-4">
            <span class="shrink-0 text-ink-faint">退款说明</span>
            <span class="text-right text-ink">{{ detail.remark }}</span>
          </div>

          <!-- 退货地址 -->
          <template v-if="detail.refund_address">
            <div class="rounded-xl bg-surface p-4">
              <p class="mb-2 text-xs text-ink-faint">退货寄回地址</p>
              <p class="text-ink">
                {{ detail.refund_address.name || '' }} {{ detail.refund_address.phone || '' }}
              </p>
              <p class="mt-1 text-ink-soft">{{ detail.refund_address.detail || detail.refund_address.address || '' }}</p>
            </div>
          </template>

          <div v-if="(detail.order_detail || []).length" class="border-t border-line pt-4">
            <p class="mb-3 text-xs text-ink-faint">退款商品</p>
            <div
              v-for="(g, gi) in detail.order_detail"
              :key="gi"
              class="flex items-center gap-3 py-2"
            >
              <img :src="imgUrl(g.logo)" :alt="g.goods_name" class="h-12 w-12 rounded-lg bg-surface object-cover" />
              <div class="min-w-0 flex-1">
                <p class="line-clamp-1 text-sm text-ink">{{ g.goods_name }}</p>
              </div>
              <span class="text-xs text-ink-faint">申请退 {{ g.apply_refund_num }} 件</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
