<script setup>
// 门户页面布局
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import {
  IconMenu2,
  IconX,
  IconPhone,
  IconClock,
  IconUser,
  IconChevronRight,
  IconShoppingCart,
} from '@tabler/icons-vue'
import AppLogo from '../components/ui/AppLogo.vue'

const route = useRoute()
const scrolled = ref(false)
const menuOpen = ref(false)
const isLogin = ref(!!localStorage.getItem('token'))

const navs = [
  { to: '/', label: '首页' },
  { to: '/goods', label: '产品中心' },
  { to: '/replace', label: '替代料' },
  { to: '/supply', label: '供应链' },
  { to: '/purchase', label: '采购询价' },
  { to: '/coupon', label: '领券中心' },
  { to: '/seckill', label: '秒杀专区' },
  { to: '/brand', label: '品牌专区' },
  { to: '/journal', label: '行业期刊' },
  { to: '/bom', label: 'BOM 查询' },
  { to: '/article', label: '行业资讯' },
  { to: '/about', label: '关于我们' },
]

const services = [
  { to: '/help', label: '帮助中心' },
  { to: '/about', label: '联系我们' },
  { to: '/page/1', label: '用户协议' },
  { to: '/page/2', label: '隐私政策' },
]

const isActive = (to) =>
  to === '/' ? route.path === '/' : route.path.startsWith(to)

function onScroll() {
  scrolled.value = window.scrollY > 8
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div class="min-h-screen flex flex-col bg-surface">
    <!-- 顶部信息条 -->
    <div class="hidden bg-ink text-white/70 md:block">
      <div class="container-px flex h-9 items-center justify-between text-xs">
        <p class="flex items-center gap-2">
          <IconClock :size="13" />
          工作日 8:30 – 18:30，节假日在线值班
        </p>
        <p class="flex items-center gap-2">
          <IconPhone :size="13" />
          采购热线：400-800-2026
        </p>
      </div>
    </div>

    <!-- 主导航 -->
    <header
      class="sticky top-0 z-30 border-b transition-all duration-300"
      :class="scrolled ? 'border-line bg-white/85 shadow-card backdrop-blur-xl' : 'border-transparent bg-white'"
    >
      <div class="container-px flex h-[4.25rem] items-center gap-4">
        <AppLogo class="shrink-0" />

        <!-- 导航：不换行，超出可横向滚动，保证按钮文字始终单行 -->
        <nav class="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex xl:gap-1">
          <RouterLink
            v-for="n in navs"
            :key="n.to"
            :to="n.to"
            class="relative shrink-0 whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-medium transition-colors xl:px-3"
            :class="isActive(n.to) ? 'text-brand-600' : 'text-ink-soft hover:text-ink'"
          >
            {{ n.label }}
            <span
              v-if="isActive(n.to)"
              class="absolute inset-x-3 -bottom-[1.35rem] h-0.5 rounded-full bg-brand-500"
            />
          </RouterLink>
        </nav>

        <div class="flex shrink-0 items-center gap-2.5">
          <RouterLink
            to="/cart"
            class="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-surface-2 hover:text-brand-600"
            :aria-label="`购物车${isLogin ? '' : '（登录后可查看）'}`"
          >
            <IconShoppingCart :size="20" />
          </RouterLink>
          <template v-if="!isLogin">
            <RouterLink
              to="/login"
              class="hidden whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:text-brand-600 sm:block"
            >
              登录
            </RouterLink>
            <RouterLink
              to="/login?tab=reg"
              class="hidden items-center gap-1.5 whitespace-nowrap rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95 sm:inline-flex"
            >
              免费注册
            </RouterLink>
          </template>
          <RouterLink
            v-else
            to="/user"
            class="hidden items-center gap-2 whitespace-nowrap rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-all hover:border-brand-300 hover:text-brand-600 sm:inline-flex"
          >
            <IconUser :size="16" />
            用户中心
          </RouterLink>

          <button
            class="flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-surface-2 lg:hidden"
            @click="menuOpen = !menuOpen"
            :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
          >
            <IconMenu2 v-if="!menuOpen" :size="22" />
            <IconX v-else :size="22" />
          </button>
        </div>
      </div>

      <!-- 移动端菜单 -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <nav v-if="menuOpen" class="border-t border-line bg-white px-4 py-3 lg:hidden">
          <RouterLink
            v-for="n in navs"
            :key="n.to"
            :to="n.to"
            class="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium"
            :class="isActive(n.to) ? 'bg-brand-50 text-brand-600' : 'text-ink-soft'"
            @click="menuOpen = false"
          >
            {{ n.label }}
            <IconChevronRight :size="16" />
          </RouterLink>
          <div class="mt-3 flex gap-3 border-t border-line pt-3">
            <RouterLink
              v-if="!isLogin"
              to="/login"
              class="flex-1 rounded-xl border border-line py-2.5 text-center text-sm font-semibold text-ink"
              @click="menuOpen = false"
            >
              登录
            </RouterLink>
            <RouterLink
              v-if="!isLogin"
              to="/login?tab=reg"
              class="flex-1 rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white"
              @click="menuOpen = false"
            >
              免费注册
            </RouterLink>
            <RouterLink
              v-else
              to="/user"
              class="flex-1 rounded-xl bg-brand-600 py-2.5 text-center text-sm font-semibold text-white"
              @click="menuOpen = false"
            >
              用户中心
            </RouterLink>
            <RouterLink
              to="/cart"
              class="flex-1 rounded-xl border border-brand-300 py-2.5 text-center text-sm font-semibold text-brand-600"
              @click="menuOpen = false"
            >
              购物车
            </RouterLink>
          </div>
        </nav>
      </Transition>
    </header>

    <main class="flex-1">
      <router-view />
    </main>

    <!-- 页脚 -->
    <footer class="bg-ink text-white">
      <div class="container-px grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div class="lg:col-span-2">
          <AppLogo dark size="lg" />
          <p class="mt-5 max-w-sm text-sm leading-relaxed text-white/45">
            一站式电子元器件 B2B 供应链平台，覆盖连接器、TYPE-C、排针排母、USB 等多品类，厂家直供、正品保障、一件代发。
          </p>
          <div class="mt-6 flex gap-3">
            <span class="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-xs text-white/70 ring-1 ring-white/10">
              <IconPhone :size="14" class="text-brand-300" /> 400-800-2026
            </span>
            <span class="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-xs text-white/70 ring-1 ring-white/10">
              <IconClock :size="14" class="text-brand-300" /> 8:30 – 18:30
            </span>
          </div>
        </div>

        <div>
          <h4 class="text-sm font-semibold tracking-wide text-white/85">快速导航</h4>
          <ul class="mt-5 space-y-3 text-sm">
            <li v-for="n in navs" :key="n.to">
              <RouterLink :to="n.to" class="text-white/45 transition-colors hover:text-brand-300">
                {{ n.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-semibold tracking-wide text-white/85">服务支持</h4>
          <ul class="mt-5 space-y-3 text-sm text-white/45">
            <li v-for="s in services" :key="s.to">
              <RouterLink :to="s.to" class="transition-colors hover:text-brand-300">{{ s.label }}</RouterLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="border-t border-white/10">
        <div class="container-px flex h-14 flex-col items-center justify-between gap-2 text-xs text-white/35 sm:flex-row">
          <p>© 2026 元器件供应链平台 · 一站式电子元器件采购</p>
          <p>粤ICP备00000000号</p>
        </div>
      </div>
    </footer>
  </div>
</template>
