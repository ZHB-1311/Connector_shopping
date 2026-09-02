<script setup>
// 我的订单页
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconShoppingBag, IconChevronRight } from '@tabler/icons-vue'
import { userOrderApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'

const router = useRouter()

const tabs = [
  { label: '全部', status: '' },
  { label: '待支付', status: '2' },
  { label: '待发货', status: '3' },
  { label: '待收货', status: '4' },
  { label: '已完成', status: '6' },
  { label: '已取消', status: '7,8' },
]
const activeTab = ref('')
const orders = ref([])
const loading = ref(true)
const error = ref('')
const busyId = ref(0)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await userOrderApi.list(activeTab.value, 1, 20)
    orders.value = d.data || []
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

function switchTab(s) {
  activeTab.value = s
  load()
}

async function cancelOrder(o) {
  if (!confirm(`确定取消订单 ${o.order_no} 吗？`)) return
  busyId.value = o.id
  try {
    await userOrderApi.cancel(o.id)
    alert('订单已取消')
    load()
  } catch (e) {
    alert(e.message)
  }
  busyId.value = 0
}

async function goPay(o) {
  if (!confirm(`确定使用余额支付订单 ${o.order_no} 吗？`)) return
  busyId.value = o.id
  try {
    const r = await userOrderApi.goPay(o.id, 'balance')
    alert(r.msg || '支付成功')
    load()
  } catch (e) {
    alert(e.message)
  }
  busyId.value = 0
}

async function receive(o) {
  if (!confirm(`确认已收到订单 ${o.order_no} 的商品？`)) return
  busyId.value = o.id
  try {
    await userOrderApi.received(o.id)
    alert('确认收货成功')
    load()
  } catch (e) {
    alert(e.message)
  }
  busyId.value = 0
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader title="我的订单" desc="查看订单状态与物流信息" :crumbs="[{ label: '首页', to: '/' }, { label: '我的订单' }]" />

    <div class="container-px py-10">
      <!-- Tab -->
      <div class="flex flex-wrap gap-2">
        <button
          v-for="t in tabs"
          :key="t.status"
          class="rounded-full px-5 py-2 text-sm font-medium transition-all"
          :class="activeTab === t.status ? 'bg-tech-500 text-white shadow-tech-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-tech-500'"
          @click="switchTab(t.status)"
        >
          {{ t.label }}
        </button>
      </div>

      <!-- 列表 -->
      <div v-if="loading" class="flex justify-center py-24">
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-tech-200 border-t-tech-500"></div>
      </div>

      <div v-else-if="!orders.length" class="mx-auto mt-8 max-w-md rounded-3xl bg-white py-16 text-center shadow-card ring-1 ring-line">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconShoppingBag :size="30" />
        </span>
        <p class="mt-5 text-ink-soft">{{ error || '暂无相关订单' }}</p>
        <RouterLink v-if="!error" to="/goods" class="mt-6 inline-flex items-center gap-2 rounded-xl bg-tech-500 px-8 py-3 text-sm font-semibold text-white shadow-tech-glow hover:bg-tech-400">
          去逛逛
        </RouterLink>
      </div>

      <div v-else class="mt-6 space-y-4">
        <div v-for="o in orders" :key="o.id" class="rounded-2xl bg-white shadow-card ring-1 ring-line">
          <!-- 订单头 -->
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-3.5">
            <div class="flex items-center gap-3 text-xs text-ink-faint">
              <span class="font-mono">{{ o.order_no }}</span>
              <span>{{ o.create_time }}</span>
            </div>
            <span class="text-sm font-semibold" :class="Number(o.status) === 2 ? 'text-danger' : 'text-tech-500'">{{ o.status_txt }}</span>
          </div>

          <!-- 商品 -->
          <div class="flex flex-wrap items-center gap-4 px-6 py-4">
            <div class="flex flex-1 flex-wrap items-center gap-4">
              <div v-for="(d, di) in o.detail" :key="di" class="flex items-center gap-3">
                <div class="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line">
                  <img v-if="d.goods_image" :src="imgUrl(d.goods_image)" :alt="d.goods_name" class="h-full w-full object-cover" />
                  <span v-else class="flex h-full items-center justify-center text-lg font-bold text-tech-200">{{ String(d.goods_name || '?').charAt(0) }}</span>
                </div>
                <div class="max-w-[220px]">
                  <p class="line-clamp-2 text-sm font-medium text-ink">{{ d.goods_name }}</p>
                  <p class="mt-0.5 text-xs text-ink-faint">¥{{ Number(d.goods_price || 0).toFixed(2) }} × {{ d.goods_num }}</p>
                </div>
              </div>
            </div>
            <div class="text-right">
              <p class="text-sm text-ink-soft">实付 <b class="font-display text-lg font-bold text-ink">¥{{ Number(o.pay_price || 0).toFixed(2) }}</b></p>
              <p class="mt-0.5 text-xs text-ink-faint">{{ o.pay_txt }}</p>
            </div>
          </div>

          <!-- 操作栏 -->
          <div class="flex items-center justify-end gap-2.5 border-t border-line px-6 py-3">
            <RouterLink
              :to="`/user/orders/${o.id}`"
              class="rounded-xl px-5 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-tech-500"
            >
              订单详情
            </RouterLink>

            <template v-if="String(o.status) === '2'">
              <button
                class="rounded-xl px-5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger"
                :disabled="busyId === o.id"
                @click="cancelOrder(o)"
              >
                取消订单
              </button>
              <button
                class="rounded-xl bg-tech-500 px-6 py-2 text-sm font-semibold text-white shadow-tech-glow transition-colors hover:bg-tech-400 disabled:opacity-50"
                :disabled="busyId === o.id"
                @click="goPay(o)"
              >
                去支付
              </button>
            </template>

            <button
              v-if="String(o.status) === '4'"
              class="rounded-xl bg-tech-500 px-6 py-2 text-sm font-semibold text-white shadow-tech-glow transition-colors hover:bg-tech-400 disabled:opacity-50"
              :disabled="busyId === o.id"
              @click="receive(o)"
            >
              确认收货
            </button>

            <RouterLink
              v-if="String(o.status) === '6'"
              :to="`/user/orders/${o.id}`"
              class="rounded-xl border border-tech-300 px-5 py-2 text-sm font-semibold text-tech-500 transition-colors hover:bg-tech-50"
            >
              去评价
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
