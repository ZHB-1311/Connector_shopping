<script setup>
// 首页首屏：参考源仓库 D:\repos\dzyjzj.com 的左侧分类栏逻辑
// 左：蓝色标题分类树（显示数量 + hover 二级浮层） | 中：大横幅轮播 | 右：登录/快捷入口/公告/采供入口
import { ref, computed, onMounted, onUnmounted } from 'vue'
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
  IconMenu2,
} from '@tabler/icons-vue'

const props = defineProps({
  categories: { type: Array, default: () => [] },
  notices: { type: Array, default: () => [] },
})

const isLogin = ref(!!localStorage.getItem('token'))

const slides = [
  {
    title: '供应商入驻通道',
    subtitle: '覆盖5000+采购商',
    desc: '年交易额提升 30%+ · 全程交易保障 · 立即申请入驻',
    cta: '立即申请入驻',
    to: '/supply',
    theme: 'blue',
  },
  {
    title: '现货精选',
    subtitle: '海量库存 尊享折扣',
    desc: '全品牌 多品类 一站购 · 正品保障 原装直供',
    cta: '去逛逛',
    to: '/goods',
    theme: 'blue',
  },
  {
    title: 'PCB 免费打样',
    subtitle: 'SMT 一站式服务',
    desc: '新用户首单免单券 · 4层板低至 510 元/㎡',
    cta: '免费打样',
    to: '/goods',
    theme: 'green',
  },
]

const current = ref(0)
let timer = null
function start() {
  timer = setInterval(() => { current.value = (current.value + 1) % slides.length }, 5000)
}
function stop() { clearInterval(timer) }
onMounted(start)
onUnmounted(stop)

const topCates = computed(() => props.categories.filter((c) => c.level === 1))
const childrenMap = computed(() => {
  const m = {}
  for (const c of props.categories) {
    if (c.level === 2) (m[c.pid] = m[c.pid] || []).push(c)
  }
  return m
})
const hovered = ref(null)
const hoveredCate = computed(() => topCates.value.find((c) => c.id === hovered.value) || null)
let closeTimer = null
function openCate(id) {
  if (closeTimer) { clearTimeout(closeTimer); closeTimer = null }
  hovered.value = id
}
function closeCate() {
  if (closeTimer) clearTimeout(closeTimer)
  closeTimer = setTimeout(() => { hovered.value = null }, 160)
}

const quickActions = [
  { icon: IconFileText, label: '我的订单', to: '/user/order' },
  { icon: IconDiscount, label: '超值折扣', to: '/coupon' },
  { icon: IconTicket, label: '优惠券', to: '/coupon' },
  { icon: IconUsers, label: '意向客户', to: '/supply' },
]
</script>

<template>
  <section class="relative overflow-visible bg-tech-wash py-5">
    <div class="container-px relative grid gap-4 lg:grid-cols-[15rem_1fr_16rem]">
      <!-- 左侧分类树（参考源仓库：蓝色标题 + 一级显示数量 + hover 二级浮层） -->
      <aside class="relative hidden h-full flex-col overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-line lg:flex" @mouseleave="closeCate">
        <div class="flex items-center gap-2 rounded-t-xl bg-tech-500 px-3 py-3 text-sm font-bold text-white">
          <IconMenu2 :size="16" />
          全部产品分类
        </div>
        <nav class="flex-1 overflow-y-auto px-2 py-1">
          <div
            v-for="c in topCates"
            :key="c.id"
            @mouseenter="openCate(c.id)"
          >
            <RouterLink
              :to="`/goods?cate=${c.id}`"
              class="flex items-center justify-between rounded-md px-2 py-2 text-sm transition-colors"
              :class="hovered === c.id ? 'bg-tech-50 text-tech-500' : 'text-ink hover:bg-tech-50 hover:text-tech-500'"
            >
              <span class="truncate">{{ c.name }}</span>
              <IconChevronRight
                v-if="childrenMap[c.id]?.length"
                :size="12"
                class="shrink-0"
                :class="hovered === c.id ? 'text-tech-400' : 'text-ink-faint'"
              />
            </RouterLink>
          </div>
        </nav>

        <!-- 二级分类浮层 -->
        <div
          v-if="hoveredCate && childrenMap[hoveredCate.id]?.length"
          class="absolute left-full top-0 z-40 hidden w-[34rem] rounded-xl bg-white p-5 shadow-lift ring-1 ring-line lg:block"
        >
          <RouterLink
            :to="`/goods?cate=${hoveredCate.id}`"
            class="mb-3 flex items-center justify-between border-b border-line pb-2 text-sm font-bold text-ink transition-colors hover:text-tech-500"
          >
            全部{{ hoveredCate.name }}
            <IconChevronRight :size="14" class="text-ink-faint" />
          </RouterLink>
          <div class="grid grid-cols-3 gap-x-4 gap-y-2 pt-1">
            <RouterLink
              v-for="sub in childrenMap[hoveredCate.id]"
              :key="sub.id"
              :to="`/goods?cate=${sub.id}`"
              class="truncate rounded-md px-2 py-1.5 text-xs text-ink-soft transition-colors hover:bg-tech-50 hover:text-tech-500"
            >
              {{ sub.name }}
            </RouterLink>
          </div>
        </div>
      </aside>

      <!-- 中间大横幅轮播 -->
      <div class="relative h-full min-h-[26rem] overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-line">
        <div
          class="flex h-full transition-transform duration-500 ease-out"
          :style="{ transform: `translateX(-${current * 100}%)` }"
        >
          <div
            v-for="(s, i) in slides"
            :key="i"
            class="relative min-w-full flex-shrink-0 px-8 py-10"
            :class="s.theme === 'green' ? 'bg-gradient-to-br from-emerald-50 to-emerald-100' : 'bg-gradient-to-br from-blue-50 to-blue-100'"
          >
            <div class="relative z-10 max-w-sm">
              <span class="inline-flex items-center rounded-full bg-tech-500 px-3 py-1 text-xs font-bold text-white">
                超级会员日
              </span>
              <h2 class="mt-4 text-3xl font-bold leading-tight text-ink sm:text-4xl">
                {{ s.title }}
              </h2>
              <p class="mt-2 text-lg font-semibold text-tech-500">{{ s.subtitle }}</p>
              <p class="mt-4 text-sm leading-relaxed text-ink-soft">{{ s.desc }}</p>
              <RouterLink
                :to="s.to"
                class="mt-6 inline-flex items-center gap-2 rounded-full bg-tech-500 px-6 py-2.5 text-sm font-bold text-white shadow-tech-glow transition-transform active:scale-95 hover:bg-tech-600"
              >
                {{ s.cta }}
                <IconArrowRight :size="16" />
              </RouterLink>
            </div>

            <!-- 装饰 -->
            <div class="absolute bottom-6 right-6 top-6 w-1/2 opacity-90">
              <div
                class="absolute right-0 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-tech-500"
                style="opacity: 0.08; filter: blur(2px);"
              />
              <div class="absolute bottom-8 right-8 rounded-2xl bg-white p-5 shadow-card">
                <IconShoppingCart :size="48" class="text-tech-500" />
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
            :class="i === current ? 'w-6 bg-tech-500' : 'w-2 bg-ink-faint'"
            @click="current = i"
            :aria-label="`切换到第${i + 1}张`"
          />
        </div>
      </div>

      <!-- 右侧功能区（参考截图） -->
      <aside class="hidden h-full flex-col gap-3 lg:flex">
        <!-- 登录/欢迎 -->
        <div class="rounded-xl bg-white p-4 shadow-card ring-1 ring-line">
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-full bg-tech-50 text-tech-500">
              <IconUserCircle :size="24" />
            </span>
            <div>
              <p class="text-sm font-semibold text-ink">hi~ 您好</p>
              <p class="text-xs text-ink-soft">欢迎来到电子元件之家</p>
            </div>
          </div>
          <div class="mt-3 grid grid-cols-2 gap-3">
            <RouterLink
              to="/login"
              class="rounded-lg bg-tech-500 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-tech-600"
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

        <!-- 快捷入口 -->
        <div class="rounded-xl bg-white p-4 shadow-card ring-1 ring-line">
          <div class="grid grid-cols-4 gap-2">
            <RouterLink
              v-for="a in quickActions"
              :key="a.label"
              :to="a.to"
              class="flex flex-col items-center gap-1 text-center"
            >
              <span class="flex h-9 w-9 items-center justify-center rounded-full bg-tech-50 text-tech-500 transition-colors hover:bg-tech-500 hover:text-white">
                <component :is="a.icon" :size="18" />
              </span>
              <span class="whitespace-nowrap text-[11px] text-ink-soft">{{ a.label }}</span>
            </RouterLink>
          </div>
        </div>

        <!-- 公告 -->
        <div class="rounded-xl bg-white p-4 shadow-card ring-1 ring-line">
          <div class="flex items-center justify-between">
            <h3 class="flex items-center gap-1.5 text-sm font-bold text-ink">
              <IconVolume :size="14" class="text-tech-500" />
              公告
            </h3>
            <RouterLink to="/article" class="text-xs text-ink-soft hover:text-tech-500">MORE></RouterLink>
          </div>
          <ul class="mt-2 space-y-1.5">
            <li v-for="(n, i) in notices.slice(0, 3)" :key="i" class="flex items-start gap-2 text-xs text-ink-soft">
              <span class="mt-1 h-1 w-1 shrink-0 rounded-full bg-tech-500" />
              <span class="line-clamp-1">{{ n }}</span>
            </li>
          </ul>
        </div>

        <!-- 采购商/供应商入口 -->
        <div class="grid flex-1 grid-cols-2 gap-3">
          <RouterLink
            to="/purchase"
            class="flex flex-col items-center justify-center gap-2 rounded-xl bg-white p-3 shadow-card ring-1 ring-line transition-all hover:ring-tech-200"
          >
            <IconShoppingCart :size="28" class="text-tech-500" />
            <span class="text-xs font-semibold text-ink">我是采购商</span>
            <span class="text-[10px] text-ink-soft">发布需求</span>
          </RouterLink>
          <RouterLink
            to="/supply"
            class="flex flex-col items-center justify-center gap-2 rounded-xl bg-white p-3 shadow-card ring-1 ring-line transition-all hover:ring-tech-200"
          >
            <IconBuildingStore :size="28" class="text-tech-500" />
            <span class="text-xs font-semibold text-ink">我是供应商</span>
            <span class="text-[10px] text-ink-soft">加入供应商</span>
          </RouterLink>
        </div>
      </aside>
    </div>
  </section>
</template>
