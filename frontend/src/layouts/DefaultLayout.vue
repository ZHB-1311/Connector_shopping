<script setup>
// 门户布局：深色工业科技风（近黑底 + 电青色强调，后台 admin 保持独立橙色）
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IconMenu2,
  IconX,
  IconPhone,
  IconClock,
  IconUser,
  IconChevronRight,
  IconShoppingCart,
  IconSearch,
  IconFileText,
  IconSparkles,
  IconArrowRight,
} from '@tabler/icons-vue'
import AppLogo from '../components/ui/AppLogo.vue'

const route = useRoute()
const router = useRouter()
const scrolled = ref(false)
const menuOpen = ref(false)
const keyword = ref('')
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

const redNavs = [
  { to: '/coupon', label: '领券中心', hot: true },
  { to: '/purchase', label: '备货找料' },
  { to: '/goods', label: '立推专区' },
  { to: '/seckill', label: '爆款推荐' },
  { to: '/supply', label: '合作库存' },
  { to: '/coupon', label: 'PLUS会员' },
  { to: '/bom', label: 'BOM配单' },
  { to: '/goods', label: 'PCB/FPC/SMT' },
  { to: '/goods', label: '工业品' },
  { to: '/goods', label: '面板定制' },
  { to: '/goods', label: '全部频道' },
]

const miniLinks = [
  { to: '/user/order', label: '我的订单' },
  { to: '/cart', label: '购物车' },
  { to: '/user/favorite', label: '我的收藏' },
  { to: '/help', label: '联系客服' },
  { to: '/help', label: '帮助中心' },
]

const services = [
  { to: '/help', label: '帮助中心' },
  { to: '/about', label: '联系我们' },
  { to: '/page/1', label: '用户协议' },
  { to: '/page/2', label: '隐私政策' },
]

const isActive = (to) =>
  to === '/' ? route.path === '/' : route.path.startsWith(to)

function goSearch() {
  if (!keyword.value.trim()) return
  router.push('/goods?keyword=' + encodeURIComponent(keyword.value))
}

const sentinel = ref(null)
let navIo = null
onMounted(() => {
  if ('IntersectionObserver' in window && sentinel.value) {
    navIo = new IntersectionObserver(
      ([entry]) => { scrolled.value = !entry.isIntersecting },
      { threshold: 0 }
    )
    navIo.observe(sentinel.value)
  }
})
onUnmounted(() => navIo && navIo.disconnect())
</script>

<template>
  <div class="min-h-screen flex flex-col bg-night text-snow">
    <!-- 滚动哨兵 -->
    <div ref="sentinel" class="h-px w-full" aria-hidden="true" />

    <!-- 顶部公告条：工业电青 -->
    <div class="border-b border-tech-200/60 bg-tech-50/70">
      <div class="container-px flex h-9 items-center justify-between text-xs">
        <p class="flex items-center gap-2">
          <IconSparkles :size="14" class="text-tech-500" />
          <span class="font-medium text-tech-800/90">只做连接器，更专业，更优惠！精准选型，资料齐全，全球现货云仓</span>
        </p>
        <span class="hidden items-center gap-1 font-mono-tech text-tech-600 sm:flex">
          <IconClock :size="12" class="text-tech-500" /> 2026.08.04
        </span>
      </div>
    </div>

    <!-- 顶部 mini bar -->
    <div class="hidden border-b border-edge bg-white md:block">
      <div class="container-px flex h-8 items-center justify-between text-xs text-mist">
        <p class="flex items-center gap-1">
          您好，欢迎来到电子元件之家！
          <RouterLink to="/login" class="text-tech-400 hover:text-tech-300">请登录</RouterLink>
          <span class="text-edge">|</span>
          <RouterLink to="/login?tab=reg" class="text-tech-400 hover:text-tech-300">免费注册</RouterLink>
        </p>
        <nav class="flex items-center gap-4">
          <RouterLink v-for="l in miniLinks" :key="l.to" :to="l.to" class="transition-colors hover:text-tech-300">{{ l.label }}</RouterLink>
          <span class="text-edge">|</span>
          <span class="flex items-center gap-1 font-mono-tech">
            <IconPhone :size="12" class="text-tech-400" /> 400-800-2026
          </span>
        </nav>
      </div>
    </div>

    <!-- 主 Header -->
    <header
      class="sticky top-0 z-30 border-b bg-night transition-all duration-300"
      :class="scrolled ? 'border-edge shadow-tech-lift' : 'border-transparent'"
    >
      <!-- 第一行：Logo + 标语 / 搜索 / BOM / 购物车 -->
      <div class="container-px flex h-20 items-center gap-6">
        <div class="flex shrink-0 items-center gap-4">
          <AppLogo />
          <div class="hidden flex-col justify-center border-l border-edge pl-4 lg:flex">
            <span class="text-sm font-bold text-tech-300">电子元件之家</span>
            <span class="text-[10px] text-fog">专注于连接器现货供应</span>
          </div>
        </div>

        <!-- 搜索 -->
        <div class="hidden min-w-0 flex-1 justify-center lg:flex">
          <form
            class="flex w-full max-w-2xl items-center overflow-hidden rounded-lg border border-tech-500/40 bg-night-3 transition-all focus-within:border-tech-400 focus-within:shadow-tech-glow"
            @submit.prevent="goSearch"
          >
            <div class="flex h-10 shrink-0 items-center gap-1 border-r border-edge bg-night-2 px-3 text-sm text-mist">
              <span>全部商品</span>
              <IconChevronRight :size="12" class="rotate-90" />
            </div>
            <input
              v-model="keyword"
              type="text"
              placeholder="请输入名称/型号/sku等"
              class="h-10 w-full bg-transparent px-3 text-sm text-snow outline-none placeholder:text-fog"
            />
            <button
              type="submit"
              class="flex h-10 shrink-0 items-center gap-1.5 bg-tech-500 px-6 text-sm font-semibold text-night transition-all hover:bg-tech-400 active:scale-95"
            >
              <IconSearch :size="16" />
              搜索
            </button>
          </form>
        </div>

        <div class="flex shrink-0 items-center gap-3">
          <RouterLink
            to="/bom"
            class="hidden items-center gap-1.5 rounded-lg border border-edge bg-night-3 px-4 py-2 text-sm font-medium text-mist transition-colors hover:border-tech-400 hover:text-tech-300 lg:inline-flex"
          >
            <IconFileText :size="16" />
            上传BOM
          </RouterLink>
          <RouterLink
            to="/cart"
            class="relative flex items-center gap-2 rounded-lg border border-edge bg-night-3 px-4 py-2 text-sm font-medium text-snow transition-colors hover:border-tech-400 hover:text-tech-300"
          >
            <IconShoppingCart :size="18" />
            <span class="hidden sm:inline">购物车</span>
            <span class="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-tech-500 px-1 text-[10px] font-bold text-night">0</span>
          </RouterLink>
          <template v-if="!isLogin">
            <RouterLink
              to="/login"
              class="hidden items-center gap-1.5 whitespace-nowrap rounded-lg bg-tech-500 px-5 py-2 text-sm font-semibold text-night shadow-tech-glow transition-all hover:bg-tech-400 active:scale-95 sm:inline-flex"
            >
              登录 / 注册
            </RouterLink>
          </template>
          <RouterLink
            v-else
            to="/user"
            class="hidden items-center gap-2 whitespace-nowrap rounded-lg border border-edge bg-night-3 px-4 py-2 text-sm font-semibold text-snow transition-all hover:border-tech-400 hover:text-tech-300 sm:inline-flex"
          >
            <IconUser :size="16" />
            用户中心
          </RouterLink>

          <button
            class="flex h-10 w-10 items-center justify-center rounded-lg text-snow transition-colors hover:bg-night-3 lg:hidden"
            @click="menuOpen = !menuOpen"
            :aria-label="menuOpen ? '关闭菜单' : '打开菜单'"
          >
            <IconMenu2 v-if="!menuOpen" :size="22" />
            <IconX v-else :size="22" />
          </button>
        </div>
      </div>

      <!-- 第二行：分类导航（电青描边条） -->
      <nav class="hidden border-y border-edge bg-white lg:block">
        <div class="container-px flex items-center gap-0.5 overflow-x-auto text-sm text-mist">
          <RouterLink
            v-for="n in redNavs"
            :key="n.label"
            :to="n.to"
            class="relative shrink-0 whitespace-nowrap px-3 py-2.5 font-medium transition-colors hover:text-tech-300"
            :class="isActive(n.to) ? 'text-tech-400' : ''"
          >
            <span class="flex items-center gap-1">
              <span v-if="n.hot" class="flex h-4 items-center rounded bg-tech-400 px-1 text-[10px] font-bold text-night">券</span>
              {{ n.label }}
            </span>
          </RouterLink>
        </div>
      </nav>

      <!-- 移动端菜单 -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="-translate-y-2 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <div v-if="menuOpen" class="border-t border-edge bg-night-2 px-4 py-3 lg:hidden">
          <form
            class="flex items-center overflow-hidden rounded-lg border border-tech-500/40 bg-night-3"
            @submit.prevent="goSearch"
          >
            <input
              v-model="keyword"
              type="text"
              placeholder="搜索型号 / 品牌 / SKU"
              class="h-10 w-full bg-transparent px-3 text-sm text-snow outline-none placeholder:text-fog"
            />
            <button
              type="submit"
              class="flex h-10 shrink-0 items-center rounded-r-lg bg-tech-500 px-4 text-sm font-semibold text-night"
            >
              搜索
            </button>
          </form>

          <nav class="mt-2">
            <RouterLink
              v-for="n in navs"
              :key="n.to"
              :to="n.to"
              class="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium"
              :class="isActive(n.to) ? 'bg-night-3 text-tech-400' : 'text-mist'"
              @click="menuOpen = false"
            >
              {{ n.label }}
              <IconChevronRight :size="16" />
            </RouterLink>
          </nav>

          <div class="mt-3 flex gap-3 border-t border-edge pt-3">
            <RouterLink
              v-if="!isLogin"
              to="/login"
              class="flex-1 rounded-xl bg-tech-500 py-2.5 text-center text-sm font-semibold text-night"
              @click="menuOpen = false"
            >
              登录 / 注册
            </RouterLink>
            <RouterLink
              v-else
              to="/user"
              class="flex-1 rounded-xl bg-tech-500 py-2.5 text-center text-sm font-semibold text-night"
              @click="menuOpen = false"
            >
              用户中心
            </RouterLink>
            <RouterLink
              to="/cart"
              class="flex-1 rounded-xl border border-tech-400/50 py-2.5 text-center text-sm font-semibold text-tech-400"
              @click="menuOpen = false"
            >
              购物车
            </RouterLink>
          </div>
        </div>
      </Transition>
    </header>

    <main class="flex-1">
      <router-view />
    </main>

    <!-- 页脚：深色工业 -->
    <footer class="border-t border-edge bg-night-2">
      <div class="container-px grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div class="lg:col-span-2">
          <AppLogo dark size="lg" />
          <p class="mt-5 max-w-sm text-sm leading-relaxed text-mist">
            一站式电子元器件 B2B 供应链平台，覆盖连接器、TYPE-C、排针排母、USB 等多品类，厂家直供、正品保障、一件代发。
          </p>
          <div class="mt-6 flex gap-3">
            <span class="flex items-center gap-2 rounded-xl bg-night-3 px-4 py-2.5 text-xs text-mist ring-1 ring-edge">
              <IconPhone :size="14" class="text-tech-400" /> 400-800-2026
            </span>
            <span class="flex items-center gap-2 rounded-xl bg-night-3 px-4 py-2.5 text-xs text-mist ring-1 ring-edge">
              <IconClock :size="14" class="text-tech-400" /> 8:30-18:30
            </span>
          </div>
        </div>

        <div>
          <h4 class="text-sm font-semibold tracking-wide text-snow/90">快速导航</h4>
          <ul class="mt-5 space-y-3 text-sm">
            <li v-for="n in navs" :key="n.to">
              <RouterLink :to="n.to" class="text-mist transition-colors hover:text-tech-300">
                {{ n.label }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="text-sm font-semibold tracking-wide text-snow/90">服务支持</h4>
          <ul class="mt-5 space-y-3 text-sm text-mist">
            <li v-for="s in services" :key="s.to">
              <RouterLink :to="s.to" class="transition-colors hover:text-tech-300">{{ s.label }}</RouterLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="border-t border-edge">
        <div class="container-px flex h-14 flex-col items-center justify-between gap-2 text-xs text-fog sm:flex-row">
          <p>© 2026 元器件供应链平台 · 一站式电子元器件采购</p>
          <p class="flex items-center gap-1">
            粤ICP备00000000号
            <IconArrowRight :size="11" class="rotate-180" />
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>
