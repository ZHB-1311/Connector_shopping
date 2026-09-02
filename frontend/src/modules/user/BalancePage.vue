<script setup>
// 账户余额：余额概览 + 收支明细
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconWallet, IconArrowDownLeft, IconArrowUpRight } from '@tabler/icons-vue'
import { balanceApi } from '../../api/shop'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const logs = ref([])
const total = ref(0)
const page = ref(1)
const limit = 10
const type = ref('') // ''=全部 1=消费 2=充值
const totalInfo = ref({ balance: 0, rechargeAmount: 0, spendAmount: 0 })
const loading = ref(true)
const error = ref('')

const tabs = [
  { label: '全部', value: '' },
  { label: '消费', value: 1 },
  { label: '充值', value: 2 },
]

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  const path = router.currentRoute.value.fullPath
  router.push(`/login?redirect=${encodeURIComponent(path)}`)
  return false
}

// type: 1=消费，2/3/4=充值类
const isIncome = (t) => Number(t) !== 1

async function loadInfo() {
  try {
    totalInfo.value = (await balanceApi.totalInfo()) || totalInfo.value
  } catch {
    /* 概览失败不阻塞明细 */
  }
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await balanceApi.list(type.value, page.value, limit)
    logs.value = d.data || []
    total.value = d.total || 0
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/balance')
      return
    }
    error.value = e.message
  }
  loading.value = false
}

function switchTab(v) {
  type.value = v
  page.value = 1
  load()
}

function goPage(p) {
  page.value = p
  load()
}

const cards = computed(() => [
  { k: '账户余额', v: `¥${Number(totalInfo.value.balance || 0).toFixed(2)}`, sub: '可用于下单支付' },
  { k: '累计充值', v: `¥${Math.abs(Number(totalInfo.value.rechargeAmount || 0)).toFixed(2)}`, sub: '历史充值总额' },
  // 后端对消费流水以负数记账，展示时取绝对值
  { k: '累计消费', v: `¥${Math.abs(Number(totalInfo.value.spendAmount || 0)).toFixed(2)}`, sub: '历史消费总额' },
])

useReveal()
onMounted(() => {
  if (!ensureLogin()) return
  loadInfo()
  load()
})
</script>

<template>
  <div>
    <PageHeader
      title="账户余额"
      desc="余额收支明细与充值记录"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '账户余额' }]"
    />

    <div class="container-px py-12">
      <!-- 概览 -->
      <div class="grid gap-4 sm:grid-cols-3">
        <div
          v-for="(c, i) in cards"
          :key="c.k"
          class="reveal rounded-2xl bg-white p-6 shadow-card ring-1 ring-line"
          :style="{ transitionDelay: `${i * 60}ms` }"
        >
          <div class="flex items-center gap-2 text-sm text-ink-faint">
            <IconWallet :size="16" /> {{ c.k }}
          </div>
          <div class="mt-2.5 font-display text-2xl font-bold text-ink">{{ c.v }}</div>
          <div class="mt-1 text-xs text-ink-faint">{{ c.sub }}</div>
        </div>
      </div>

      <!-- 筛选 -->
      <div class="mt-8 flex items-center gap-2">
        <button
          v-for="t in tabs"
          :key="t.label"
          class="rounded-xl px-5 py-2 text-sm font-medium transition-colors"
          :class="type === t.value
            ? 'bg-tech-500 text-white shadow-tech-glow'
            : 'bg-white text-ink-soft ring-1 ring-line hover:text-tech-500'"
          @click="switchTab(t.value)"
        >
          {{ t.label }}
        </button>
      </div>

      <p v-if="error" class="mt-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <!-- 明细 -->
      <div class="mt-5 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
        <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

        <div v-else-if="!logs.length" class="py-20 text-center text-sm text-ink-faint">
          暂无{{ type === 1 ? '消费' : type === 2 ? '充值' : '' }}记录
        </div>

        <template v-else>
          <!-- 表头 -->
          <div class="hidden grid-cols-[1fr_auto_auto_auto] gap-4 border-b border-line px-6 py-3 text-xs text-ink-faint sm:grid">
            <span>说明</span>
            <span class="w-20 text-right">金额</span>
            <span class="w-40">时间</span>
            <span class="w-32 text-right">关联订单</span>
          </div>

          <div
            v-for="(l, i) in logs"
            :key="l.id"
            class="grid grid-cols-1 gap-2 border-b border-surface-2 px-6 py-4 last:border-0 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-4"
          >
            <div class="flex items-center gap-2">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                :class="isIncome(l.type) ? 'bg-emerald-50 text-emerald-600' : 'bg-danger/5 text-danger'"
              >
                <IconArrowDownLeft v-if="isIncome(l.type)" :size="15" />
                <IconArrowUpRight v-else :size="15" />
              </span>
              <span class="truncate text-sm text-ink">{{ l.remark || (isIncome(l.type) ? '充值' : '消费') }}</span>
            </div>
            <span
              class="w-full text-sm font-semibold sm:w-20 sm:text-right"
              :class="isIncome(l.type) ? 'text-emerald-600' : 'text-danger'"
            >
              {{ isIncome(l.type) ? '+' : '-' }}{{ Math.abs(Number(l.balance || 0)).toFixed(2) }}
            </span>
            <span class="w-full text-xs text-ink-faint sm:w-40">{{ l.create_time }}</span>
            <span class="w-full text-xs text-ink-faint sm:w-32 sm:text-right">{{ l.order_no || '-' }}</span>
            <span class="hidden">{{ i }}</span>
          </div>
        </template>
      </div>

      <!-- 分页 -->
      <div v-if="total > limit" class="mt-6 flex items-center justify-center gap-2">
        <button
          v-for="p in Math.ceil(total / limit)"
          :key="p"
          class="h-9 min-w-9 rounded-lg px-3 text-sm transition-colors"
          :class="p === page ? 'bg-tech-500 font-semibold text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-tech-500'"
          @click="goPage(p)"
        >
          {{ p }}
        </button>
      </div>
    </div>
  </div>
</template>
