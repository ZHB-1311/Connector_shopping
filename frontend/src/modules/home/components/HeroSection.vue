<script setup>
// 首页首屏：现代 B2B Hero
import { ref } from 'vue'
import {
  IconSearch,
  IconArrowRight,
  IconShieldCheck,
  IconTruck,
  IconPackage,
} from '@tabler/icons-vue'

const keyword = ref('')

const stats = [
  { v: '10K+', k: '现货型号' },
  { v: '8', k: '大品类' },
  { v: '99%', k: '准时交付' },
  { v: '24h', k: '快速响应' },
]

function goSearch() {
  if (!keyword.value.trim()) return
  window.location.href = '/portal/goods?keyword=' + encodeURIComponent(keyword.value)
}

const floats = [
  { label: '厂家直供', icon: IconPackage, pos: 'left-[4%] top-[18%]', delay: '0s' },
  { label: '正品保障', icon: IconShieldCheck, pos: 'right-[5%] top-[12%]', delay: '0.8s' },
  { label: '当日发货', icon: IconTruck, pos: 'right-[12%] bottom-[16%]', delay: '1.6s' },
]
</script>

<template>
  <section class="relative overflow-hidden bg-ink">
    <!-- 背景：网格 + 光斑 -->
    <div class="absolute inset-0 bg-grid opacity-40" />
    <div class="absolute inset-0"
      style="background:
        radial-gradient(55% 70% at 72% 18%, rgb(59 99 255 / 0.32) 0%, transparent 62%),
        radial-gradient(45% 60% at 18% 82%, rgb(14 165 233 / 0.22) 0%, transparent 58%);" />
    <div class="absolute -top-24 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[120px]" />

    <!-- 浮动数据卡 -->
    <div
      v-for="(f, i) in floats"
      :key="f.label"
      class="absolute z-10 hidden animate-float items-center gap-2 rounded-2xl bg-white/95 px-4 py-3 shadow-lift backdrop-blur lg:flex"
      :class="f.pos"
      :style="{ animationDelay: f.delay }"
    >
      <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <component :is="f.icon" :size="17" />
      </span>
      <span class="text-sm font-semibold text-ink">{{ f.label }}</span>
      <span class="ml-1 h-1.5 w-1.5 rounded-full" :class="i === 0 ? 'bg-success' : i === 1 ? 'bg-brand-500' : 'bg-warning'" />
    </div>

    <div class="relative mx-auto grid max-w-[72rem] items-center gap-12 px-6 py-20 sm:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:px-10">
      <!-- 左侧文案 -->
      <div class="animate-fade-up">
        <span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-brand-200 backdrop-blur">
          <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          一站式电子元器件 B2B 供应链平台
        </span>

        <h1 class="mt-6 font-display text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
          让元器件采购
          <span class="text-gradient">更快 · 更准 · 更省</span>
        </h1>

        <p class="mt-6 max-w-xl text-base leading-relaxed text-white/60">
          覆盖连接器、TYPE-C、排针排母、USB 等多品类，厂家直供、正品保障、一件代发，助力企业高效构建稳定供应链。
        </p>

        <!-- 搜索 -->
        <div class="mt-9 flex max-w-xl items-center rounded-2xl bg-white p-1.5 shadow-lift">
          <IconSearch :size="18" class="ml-3 shrink-0 text-ink-faint" />
          <input
            v-model="keyword"
            @keyup.enter="goSearch"
            type="text"
            placeholder="搜索型号 / SKU / 品牌，如 USBC14-130"
            class="h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
          />
          <button
            @click="goSearch"
            class="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95"
          >
            搜索
          </button>
        </div>

        <!-- 快捷入口 -->
        <div class="mt-7 flex flex-wrap gap-3">
          <RouterLink
            to="/goods"
            class="group inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 transition-all hover:bg-white/15"
          >
            浏览产品
            <IconArrowRight :size="16" class="transition-transform group-hover:translate-x-0.5" />
          </RouterLink>
          <RouterLink
            to="/purchase"
            class="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
          >
            提交采购需求
          </RouterLink>
        </div>
      </div>

      <!-- 右侧数据面板 -->
      <div class="relative hidden lg:block animate-fade-in" style="animation-delay: 0.2s">
        <div class="relative rounded-3xl border border-white/10 bg-white/[0.06] p-8 backdrop-blur-xl">
          <div class="absolute -right-5 -top-5 h-24 w-24 rounded-2xl bg-brand-500/30 blur-2xl" />
          <p class="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
            Supply Chain Overview
          </p>
          <div class="mt-6 grid grid-cols-2 gap-6">
            <div v-for="s in stats" :key="s.k" class="rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/10">
              <p class="font-display text-2xl font-bold text-white">{{ s.v }}</p>
              <p class="mt-1 text-xs text-white/50">{{ s.k }}</p>
            </div>
          </div>
          <div class="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
            <div class="h-full w-[72%] rounded-full bg-gradient-to-r from-brand-500 to-accent" />
          </div>
          <p class="mt-3 text-xs text-white/40">本月交付达成率 72%，持续爬升中</p>
        </div>
      </div>
    </div>

    <!-- 底部波浪分隔 -->
    <svg class="absolute bottom-0 left-0 w-full text-surface" viewBox="0 0 1440 60" fill="currentColor" preserveAspectRatio="none">
      <path d="M0,40 C360,80 1080,0 1440,40 L1440,60 L0,60 Z" />
    </svg>
  </section>
</template>
