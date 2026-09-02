<script setup>
// 首页首屏：立创式三栏（浅色冷调科技风）
// 左：分类树 | 中：大横幅轮播 | 右：登录/公告/我的功能
import { ref, onMounted, onUnmounted } from 'vue'
import {
  IconChevronRight,
  IconUserCircle,
  IconShoppingCart,
  IconDiscount,
  IconTicket,
  IconUsers,
  IconFileText,
  IconBuildingStore,
  IconHelpCircle,
  IconArrowRight,
  IconVolume,
  IconCpu,
} from '@tabler/icons-vue'

const props = defineProps({
  categories: { type: Array, default: () => [] },
  notices: { type: Array, default: () => [] },
})

const isLogin = ref(!!localStorage.getItem('token'))

const slides = [
  {
    title: '金秋惠采购',
    subtitle: '助力产学研',
    desc: '学生认证送券包 · 开发板/工具特惠 · 满额送 E 卡',
    cta: '立即参与',
    to: '/coupon',
    accent: 'tech',
  },
  {
    title: '现货精选',
    subtitle: '海量库存 尊享折扣',
    desc: '全品牌 多品类 一站购 · 正品保障 原装直供',
    cta: '去逛逛',
    to: '/goods',
    accent: 'blue',
  },
  {
    title: 'PCB 免费打样',
    subtitle: 'SMT 一站式服务',
    desc: '新用户首单免单券 · 4层板低至 510 元/㎡',
    cta: '免费打样',
    to: '/goods',
    accent: 'deep',
  },
]

const accents = {
  tech: {
    dot: 'bg-tech-400',
    text: 'text-tech-500',
    chip: 'bg-tech-50 text-tech-600 ring-tech-200',
    ring: 'ring-tech-200',
    btn: 'bg-tech-500 text-white hover:bg-tech-400',
  },
  blue: {
    dot: 'bg-tech-500',
    text: 'text-tech-600',
    chip: 'bg-tech-100 text-tech-700 ring-tech-200',
    ring: 'ring-tech-200',
    btn: 'bg-tech-600 text-white hover:bg-tech-500',
  },
  deep: {
    dot: 'bg-tech-700',
    text: 'text-tech-700',
    chip: 'bg-tech-100 text-tech-800 ring-tech-300',
    ring: 'ring-tech-300',
    btn: 'bg-tech-700 text-white hover:bg-tech-600',
  },
}

const current = ref(0)
let timer = null
function start() {
  timer = setInterval(() => { current.value = (current.value + 1) % slides.length }, 5000)
}
function stop() { clearInterval(timer) }
onMounted(start)
onUnmounted(stop)

const quickActions = [
  { icon: IconFileText, label: '我的订单', to: '/user/order' },
  { icon: IconDiscount, label: '超值折扣', to: '/coupon' },
  { icon: IconTicket, label: '优惠券', to: '/coupon' },
  { icon: IconUsers, label: '我的收藏', to: '/user/favorite' },
  { icon: IconBuildingStore, label: '供应商专区', to: '/supply' },
  { icon: IconHelpCircle, label: '帮助中心', to: '/help' },
]
</script>

<template>
  <section class="relative overflow-hidden bg-tech-wash">
    <div class="absolute inset-0 bg-grid-tech opacity-30" />

    <div class="container-px relative grid gap-4 py-6 lg:grid-cols-[14rem_1fr_16rem]">
      <!-- 左侧分类树 -->
      <aside class="hidden rounded-2xl bg-night-3 py-3 ring-1 ring-edge shadow-card lg:block">
        <div class="flex items-center justify-between px-4 pb-2 text-sm font-bold text-snow">
          <span class="flex items-center gap-2">
            <IconCpu :size="15" class="text-tech-500" />
            全部分类
          </span>
          <IconChevronRight :size="14" class="text-fog" />
        </div>
        <nav class="space-y-0.5 px-2">
          <RouterLink
            v-for="c in categories.slice(0, 14)"
            :key="c.id"
            :to="`/goods?cate=${c.id}`"
            class="group flex items-center justify-between rounded-md px-2 py-2 text-sm text-mist transition-colors hover:bg-tech-50 hover:text-tech-600"
          >
            <span class="truncate">{{ c.name }}</span>
            <IconChevronRight :size="12" class="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
          </RouterLink>
        </nav>
      </aside>

      <!-- 中间大横幅轮播 -->
      <div class="relative overflow-hidden rounded-2xl bg-night-3 ring-1 ring-edge shadow-card">
        <div
          class="flex h-full min-h-[22rem] transition-transform duration-500 ease-out sm:min-h-[26rem]"
          :style="{ transform: `translateX(-${current * 100}%)` }"
        >
          <div
            v-for="(s, i) in slides"
            :key="i"
            class="relative min-w-full flex-shrink-0 px-6 py-8 sm:px-10 sm:py-10"
          >
            <div class="absolute inset-0 bg-grid-tech opacity-30" />
            <div class="relative z-10 max-w-sm">
              <span
                class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                :class="[accents[s.accent].chip, accents[s.accent].ring]"
              >
                <span class="h-1.5 w-1.5 rounded-full" :class="accents[s.accent].dot" />
                超级会员日
              </span>
              <h2 class="mt-4 text-3xl font-bold leading-tight text-snow sm:text-4xl">
                {{ s.title }}
              </h2>
              <p class="mt-1 text-lg font-semibold" :class="accents[s.accent].text">{{ s.subtitle }}</p>
              <p class="mt-4 text-sm leading-relaxed text-mist">{{ s.desc }}</p>
              <RouterLink
                :to="s.to"
                class="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold shadow-tech-glow transition-transform active:scale-95"
                :class="accents[s.accent].btn"
              >
                {{ s.cta }}
                <IconArrowRight :size="16" />
              </RouterLink>
            </div>

            <!-- 装饰：芯片图形 -->
            <div class="absolute bottom-4 right-4 top-4 w-1/2 opacity-90 sm:right-8">
              <div
                class="absolute right-0 top-1/2 h-40 w-40 -translate-y-1/2 rounded-full sm:h-56 sm:w-56"
                :class="accents[s.accent].dot"
                style="opacity: 0.08; filter: blur(2px);"
              />
              <div
                class="absolute bottom-8 right-4 rounded-2xl bg-night-3 p-4 shadow-card ring-1 ring-edge sm:bottom-12 sm:right-8 sm:p-6"
              >
                <IconShoppingCart :size="48" :class="accents[s.accent].text" />
              </div>
            </div>
          </div>
        </div>

        <!-- 轮播指示器 -->
        <div class="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
          <button
            v-for="(_, i) in slides"
            :key="i"
            class="h-2 rounded-full transition-all"
            :class="i === current ? 'w-6 bg-tech-500' : 'w-2 bg-edge'"
            @click="current = i"
            :aria-label="`切换到第${i + 1}张`"
          />
        </div>
      </div>

      <!-- 右侧功能区 -->
      <aside class="hidden flex-col gap-4 lg:flex">
        <!-- 登录/欢迎 -->
        <div class="rounded-2xl bg-night-3 p-5 ring-1 ring-edge shadow-card">
          <div class="flex items-center gap-3">
            <span class="flex h-12 w-12 items-center justify-center rounded-full bg-tech-50 text-tech-500">
              <IconUserCircle :size="28" />
            </span>
            <div>
              <p class="text-sm font-semibold text-snow">Hi~ 欢迎来到电子元件之家！</p>
              <p class="text-xs text-fog">登录后可查看专属权益</p>
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3">
            <RouterLink
              to="/login"
              class="rounded-lg bg-tech-500 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-tech-400"
            >
              登录
            </RouterLink>
            <RouterLink
              to="/login?tab=reg"
              class="rounded-lg border border-tech-500 py-2 text-center text-sm font-semibold text-tech-500 transition-colors hover:bg-tech-50"
            >
              注册
            </RouterLink>
          </div>
        </div>

        <!-- 公告 -->
        <div class="rounded-2xl bg-night-3 p-4 ring-1 ring-edge shadow-card">
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-snow">公告</h3>
            <RouterLink to="/article" class="text-xs text-fog hover:text-tech-500">更多 ></RouterLink>
          </div>
          <ul class="mt-3 space-y-2">
            <li v-for="(n, i) in notices.slice(0, 3)" :key="i" class="flex items-start gap-2 text-xs text-mist">
              <IconVolume :size="12" class="mt-0.5 shrink-0 text-tech-500" />
              <span class="line-clamp-1">{{ n }}</span>
            </li>
          </ul>
        </div>

        <!-- 我的功能 -->
        <div class="flex-1 rounded-2xl bg-night-3 p-4 ring-1 ring-edge shadow-card">
          <h3 class="text-sm font-bold text-snow">我的功能</h3>
          <div class="mt-3 grid grid-cols-4 gap-3">
            <RouterLink
              v-for="a in quickActions"
              :key="a.label"
              :to="a.to"
              class="flex flex-col items-center gap-1.5 text-center"
            >
              <span class="flex h-9 w-9 items-center justify-center rounded-full bg-night-2 text-tech-500 transition-colors hover:bg-tech-500 hover:text-white">
                <component :is="a.icon" :size="18" />
              </span>
              <span class="text-[11px] text-mist">{{ a.label }}</span>
            </RouterLink>
          </div>
        </div>
      </aside>
    </div>
  </section>
</template>
