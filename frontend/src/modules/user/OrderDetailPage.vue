<script setup>
// 订单详情：商品 / 收货 / 金额 / 物流 / 操作（支付、取消、收货、评价、退款）
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IconReceipt,
  IconMapPin,
  IconTruck,
  IconBuildingFactory,
  IconShoppingCart,
  IconClipboardList,
  IconStar,
} from '@tabler/icons-vue'
import { userOrderApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const router = useRouter()

const order = ref(null)
const express = ref(null)
const loading = ref(true)
const error = ref('')
const busy = ref('')

// 状态：2待支付 3待发货 4待收货 5部分发货 6交易完成 7已取消
const status = computed(() => Number(order.value?.status || 0))

const canPay = computed(() => status.value === 2)
const canCancel = computed(() => status.value === 2)
const canReceive = computed(() => status.value === 4 || status.value === 5)
const canAppraise = computed(() => status.value === 6 && order.value?.user_comments != 2)
const canRefund = computed(
  () => !!order.value?.can_refund && [3, 4, 5, 6].includes(status.value)
)

const goodsList = computed(() => order.value?.detail || [])

const timeLine = computed(() => {
  const o = order.value
  if (!o) return []
  return [
    { k: '下单时间', v: o.create_time },
    { k: '支付时间', v: o.pay_time || '—' },
    { k: '发货时间', v: o.delivery_time || '—' },
    { k: '完成时间', v: o.received_time || '—' },
  ]
})

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  return false
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await userOrderApi.detail(route.params.id)
    order.value = d.order || null
    // 物流：仅已发货且有轨迹时才有数据，未发货返回空属正常
    try {
      express.value = await userOrderApi.express(route.params.id)
    } catch {
      express.value = null
    }
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/orders')
      return
    }
    error.value = e.message
  }
  loading.value = false
}

async function run(key, fn) {
  if (busy.value) return
  busy.value = key
  try {
    await fn()
    await load()
  } catch (e) {
    alert(e.message)
  }
  busy.value = ''
}

function cancelOrder() {
  if (!confirm(`确定取消订单 ${order.value.order_no} 吗？`)) return
  run('cancel', () => userOrderApi.cancel(order.value.id))
}

async function goPay() {
  if (!confirm(`确定使用余额支付订单 ${order.value.order_no} 吗？`)) return
  busy.value = 'pay'
  try {
    const r = await userOrderApi.goPay(order.value.id, 'balance')
    alert(r.msg || '支付成功')
    await load()
  } catch (e) {
    alert(e.message)
  }
  busy.value = ''
}

function receive() {
  if (!confirm('确认已收到商品？')) return
  run('receive', () => userOrderApi.received(order.value.id))
}

function applyRefund() {
  router.push(`/user/refund/apply?order_id=${order.value.id}`)
}

function appraise() {
  const first = goodsList.value.find((g) => g.user_comments != 2)
  if (!first) return alert('该订单商品均已评价')
  router.push(`/user/appraise?order_id=${order.value.id}&order_detail_id=${first.id}`)
}

useReveal()
onMounted(() => {
  if (ensureLogin()) load()
})
</script>

<template>
  <div>
    <PageHeader
      title="订单详情"
      desc="查看订单状态、物流与金额明细"
      :crumbs="[{ label: '首页', to: '/' }, { label: '我的订单', to: '/user/orders' }, { label: '订单详情' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <template v-else-if="order">
        <!-- 状态条 -->
        <section class="reveal overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent p-6 text-white shadow-lift sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="flex items-center gap-2.5">
                <IconReceipt :size="22" />
                <span class="font-display text-2xl font-bold">{{ order.status_txt }}</span>
              </div>
              <p class="mt-2 text-sm text-white/70">订单号：{{ order.order_no }}</p>
            </div>
            <div class="text-right">
              <div class="font-display text-3xl font-bold">
                ¥{{ Number(order.pay_price || 0).toFixed(2) }}
              </div>
              <div class="text-sm text-white/70">{{ order.pay_txt || '—' }}</div>
            </div>
          </div>
        </section>

        <!-- 收货信息 + 时间轴 -->
        <div class="mt-6 grid gap-6 lg:grid-cols-2">
          <section class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
            <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
              <span class="h-4 w-1 rounded-full bg-brand-500" /> 收货信息
            </h3>
            <div v-if="order.address" class="mt-5 space-y-2 text-sm">
              <p class="flex items-start gap-2">
                <IconMapPin :size="16" class="mt-0.5 shrink-0 text-brand-600" />
                <span class="text-ink">
                  {{ order.address.user_name }} {{ order.address.phone }}<br />
                  <span class="text-ink-soft">
                    {{ order.address.province }}{{ order.address.city }}{{ order.address.county }}{{ order.address.detail }}
                  </span>
                </span>
              </p>
            </div>
            <div v-if="order.sellerInfo" class="mt-4 flex items-center gap-2 border-t border-line pt-4 text-sm">
              <IconBuildingFactory :size="16" class="text-brand-600" />
              <span class="text-ink-soft">供应商：</span>
              <span class="font-medium text-ink">{{ order.sellerInfo.name }}</span>
            </div>
          </section>

          <section
            class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line"
            style="transition-delay: 80ms"
          >
            <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
              <span class="h-4 w-1 rounded-full bg-brand-500" /> 订单进度
            </h3>
            <div class="mt-5 space-y-2.5 text-sm">
              <div v-for="t in timeLine" :key="t.k" class="flex items-center justify-between">
                <span class="text-ink-faint">{{ t.k }}</span>
                <span class="text-ink">{{ t.v }}</span>
              </div>
            </div>
          </section>
        </div>

        <!-- 物流 -->
        <section v-if="express && express.detail" class="reveal mt-6 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
          <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
            <span class="h-4 w-1 rounded-full bg-brand-500" /> 物流信息
          </h3>
          <div class="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
            <span class="text-ink-soft">快递公司：<b class="text-ink">{{ express.express_name || '—' }}</b></span>
            <span class="text-ink-soft">运单号：<b class="text-ink">{{ express.delivery_no || '—' }}</b></span>
          </div>
          <ol class="mt-5 space-y-4 border-l-2 border-brand-100 pl-5">
            <li v-for="(e, i) in express.detail" :key="i" class="relative text-sm">
              <span
                class="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full"
                :class="i === 0 ? 'bg-brand-600' : 'bg-line'"
              />
              <p :class="i === 0 ? 'text-ink' : 'text-ink-soft'">{{ e.content || e.status || e }}</p>
              <p class="mt-0.5 text-xs text-ink-faint">{{ e.time || '' }}</p>
            </li>
          </ol>
        </section>

        <!-- 商品清单 -->
        <section class="reveal mt-6 overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
          <h3 class="flex items-center gap-2 border-b border-line px-6 py-5 font-bold text-ink sm:px-8">
            <span class="h-4 w-1 rounded-full bg-brand-500" /> 商品清单
          </h3>
          <div
            v-for="g in goodsList"
            :key="g.id"
            class="flex items-center gap-4 border-b border-surface-2 px-6 py-5 last:border-0 sm:px-8"
          >
            <RouterLink :to="`/goods/${g.goods_id}`" class="shrink-0">
              <img :src="imgUrl(g.logo)" :alt="g.goods_name" class="h-20 w-20 rounded-xl bg-surface object-cover" />
            </RouterLink>
            <div class="min-w-0 flex-1">
              <RouterLink
                :to="`/goods/${g.goods_id}`"
                class="line-clamp-2 text-sm font-medium text-ink transition-colors hover:text-brand-600"
              >
                {{ g.goods_name }}
              </RouterLink>
              <p v-if="g.rule" class="mt-1 text-xs text-ink-faint">{{ g.rule }}</p>
            </div>
            <div class="w-24 text-right">
              <div class="text-sm text-ink">¥{{ Number(g.price || 0).toFixed(2) }}</div>
              <div class="mt-0.5 text-xs text-ink-faint">× {{ g.cart_num }}</div>
            </div>
          </div>

          <!-- 金额 -->
          <div class="space-y-2 bg-surface px-6 py-5 text-sm sm:px-8">
            <div class="flex justify-between text-ink-soft">
              <span>商品金额</span><span>¥{{ Number(order.order_price || 0).toFixed(2) }}</span>
            </div>
            <div class="flex justify-between text-ink-soft">
              <span>运费</span><span>¥{{ Number(order.pay_postage || 0).toFixed(2) }}</span>
            </div>
            <div v-if="Number(order.coupon_amount || 0) > 0" class="flex justify-between text-ink-soft">
              <span>优惠</span><span>-¥{{ Number(order.coupon_amount || 0).toFixed(2) }}</span>
            </div>
            <div class="flex justify-between border-t border-line pt-3 text-base">
              <span class="text-ink-soft">实付</span>
              <b class="font-display text-lg font-bold text-brand-600">¥{{ Number(order.pay_price || 0).toFixed(2) }}</b>
            </div>
          </div>
        </section>

        <!-- 操作栏 -->
        <div class="mt-6 flex flex-wrap items-center justify-end gap-3">
          <RouterLink
            to="/user/orders"
            class="rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-ink"
          >
            返回列表
          </RouterLink>

          <button
            v-if="canCancel"
            class="rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger disabled:opacity-50"
            :disabled="!!busy"
            @click="cancelOrder"
          >
            取消订单
          </button>

          <button
            v-if="canPay"
            class="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50"
            :disabled="!!busy"
            @click="goPay"
          >
            {{ busy === 'pay' ? '支付中…' : '去支付' }}
          </button>

          <button
            v-if="canReceive"
            class="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50"
            :disabled="!!busy"
            @click="receive"
          >
            确认收货
          </button>

          <button
            v-if="canAppraise"
            class="inline-flex items-center gap-1.5 rounded-xl border border-brand-300 bg-white px-6 py-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50"
            @click="appraise"
          >
            <IconStar :size="16" /> 评价
          </button>

          <button
            v-if="canRefund"
            class="inline-flex items-center gap-1.5 rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger"
            @click="applyRefund"
          >
            <IconClipboardList :size="16" /> 申请售后
          </button>
        </div>
      </template>

      <div v-else-if="!error" class="rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconShoppingCart :size="30" />
        </span>
        <p class="mt-5 text-sm text-ink-soft">订单不存在或已被删除</p>
        <RouterLink
          to="/user/orders"
          class="mt-6 inline-block rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
        >
          返回我的订单
        </RouterLink>
      </div>
    </div>
  </div>
</template>
