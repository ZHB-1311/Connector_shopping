<script setup>
// 用户中心
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IconUser,
  IconWallet,
  IconStar,
  IconChartBar,
  IconDiamond,
  IconClipboardList,
  IconShoppingCart,
  IconMapPin,
  IconHeart,
  IconLogout,
  IconArrowRight,
  IconId,
  IconRotate2,
  IconHistory,
  IconMail,
  IconFileText,
  IconReceipt,
} from '@tabler/icons-vue'
import { api } from '../../api'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const user = ref({})
const isLogin = computed(() => !!localStorage.getItem('token'))

const stats = computed(() => [
  { icon: IconWallet, k: '余额', v: Number(user.value.balance || 0).toFixed(2) },
  { icon: IconStar, k: '积分', v: user.value.integral || 0 },
  { icon: IconChartBar, k: '经验值', v: user.value.experience || 0 },
  { icon: IconDiamond, k: '会员等级', v: user.value.vip_level || 0 },
])

const menu = [
  { icon: IconShoppingCart, t: '我的订单', to: '/user/orders' },
  { icon: IconRotate2, t: '售后退款', to: '/user/refund' },
  { icon: IconMapPin, t: '收货地址', to: '/user/address' },
  { icon: IconHeart, t: '我的收藏', to: '/user/collect' },
  { icon: IconWallet, t: '账户余额', to: '/user/balance' },
  { icon: IconHistory, t: '我的足迹', to: '/user/footprint' },
  { icon: IconId, t: '个人资料', to: '/user/profile' },
  { icon: IconReceipt, t: '开票资料', to: '/user/invoice' },
  { icon: IconMail, t: '站内消息', to: '/message' },
  { icon: IconFileText, t: '报价单', to: '/quotation' },
  { icon: IconClipboardList, t: '采购询价', to: '/purchase' },
]

useReveal()

onMounted(async () => {
  if (!isLogin.value) return
  try {
    user.value = await api.get('/user/getBaseInfo')
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login')
    }
  }
})

function logout() {
  localStorage.removeItem('token')
  user.value = {}
  router.push('/')
}
</script>

<template>
  <div>
    <PageHeader
      title="用户中心"
      desc="管理您的账户、询价与服务"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心' }]"
    />

    <div class="container-px py-12">
      <!-- 未登录 -->
      <div v-if="!isLogin" class="reveal mx-auto max-w-md rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconUser :size="30" />
        </span>
        <p class="mt-5 text-ink-soft">请先登录账号</p>
        <RouterLink to="/login" class="mt-6 inline-flex items-center gap-2 rounded-xl bg-tech-500 px-8 py-3 text-sm font-semibold text-white shadow-tech-glow transition-all hover:bg-tech-400 active:scale-95">
          立即登录
        </RouterLink>
      </div>

      <!-- 已登录 -->
      <template v-else>
        <!-- 用户卡片 -->
        <div class="reveal relative overflow-hidden rounded-3xl bg-tech-500 p-8 text-white shadow-lift">
          <div class="absolute inset-0 bg-grid-tech opacity-20" />
          <div class="absolute inset-0" style="background: radial-gradient(70% 120% at 85% 0%, rgb(255 255 255 / 0.16) 0%, transparent 55%);" />
          <div class="relative flex items-center gap-6">
            <div class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/15 text-3xl ring-2 ring-white/25">
              <img v-if="user.avatar" :src="imgUrl(user.avatar)" class="h-full w-full object-cover" />
              <IconUser v-else :size="34" />
            </div>
            <div class="min-w-0 flex-1">
              <h2 class="text-xl font-bold">{{ user.nickname || '用户' }}</h2>
              <p class="mt-1 text-sm text-white/70">
                {{ user.phone ? user.phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') : '' }}
              </p>
            </div>
            <div class="hidden text-right md:block">
              <div class="font-display text-3xl font-bold">¥{{ Number(user.balance || 0).toFixed(2) }}</div>
              <div class="text-sm text-white/70">账户余额</div>
            </div>
          </div>
        </div>

        <!-- 数据区 -->
        <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <div v-for="(s, i) in stats" :key="s.k" class="reveal rounded-2xl bg-white p-5 text-center shadow-card ring-1 ring-line" :style="{ transitionDelay: `${i * 60}ms` }">
            <component :is="s.icon" :size="20" stroke="1.6" class="mx-auto text-tech-500" />
            <div class="mt-2.5 font-display text-xl font-bold text-ink">{{ s.v }}</div>
            <div class="mt-0.5 text-xs text-ink-faint">{{ s.k }}</div>
          </div>
        </div>

        <!-- 快捷入口 -->
        <div class="reveal mt-6 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-7">
          <h3 class="font-bold text-ink">我的服务</h3>
          <div class="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            <RouterLink
              v-for="m in menu"
              :key="m.t"
              :to="m.to"
              class="group block rounded-2xl border border-line p-5 text-center transition-all hover:border-tech-300 hover:bg-tech-50/50"
            >
              <component :is="m.icon" :size="24" stroke="1.6" class="mx-auto text-ink-soft transition-colors group-hover:text-tech-500" />
              <div class="mt-2.5 text-sm font-medium text-ink-soft transition-colors group-hover:text-tech-500">{{ m.t }}</div>
            </RouterLink>
          </div>
        </div>

        <!-- 退出 -->
        <button
          @click="logout"
          class="reveal mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-medium text-ink-soft shadow-card ring-1 ring-line transition-all hover:border-danger/30 hover:text-danger active:scale-[0.99]"
        >
          <IconLogout :size="16" /> 退出登录
        </button>
      </template>
    </div>
  </div>
</template>
