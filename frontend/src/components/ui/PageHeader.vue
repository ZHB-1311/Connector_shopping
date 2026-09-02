<script setup>
// 内页统一页头：渐变深底 + 标题 + 面包屑
import { IconChevronRight } from '@tabler/icons-vue'

defineProps({
  title: { type: String, required: true },
  desc: { type: String, default: '' },
  crumbs: { type: Array, default: () => [] }, // [{ label, to? }]
})
</script>

<template>
  <section class="relative overflow-hidden bg-ink">
    <div class="absolute inset-0 bg-grid opacity-30" />
    <div class="absolute inset-0"
      style="background: radial-gradient(50% 90% at 80% 0%, rgb(59 99 255 / 0.28) 0%, transparent 60%), radial-gradient(40% 70% at 15% 100%, rgb(14 165 233 / 0.18) 0%, transparent 55%);" />
    <div class="relative container-px flex flex-col items-center py-14 text-center sm:py-16">
      <p v-if="crumbs.length" class="flex items-center gap-1.5 text-xs text-white/50">
        <template v-for="(c, i) in crumbs" :key="i">
          <RouterLink :to="c.to || '#'" class="transition-colors hover:text-brand-300">
            {{ c.label }}
          </RouterLink>
          <IconChevronRight v-if="i < crumbs.length - 1" :size="12" />
        </template>
      </p>
      <h1 class="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{{ title }}</h1>
      <p v-if="desc" class="mt-3 max-w-xl text-sm leading-relaxed text-white/55 sm:text-[15px]">{{ desc }}</p>
    </div>
    <svg class="absolute bottom-0 left-0 w-full text-surface" viewBox="0 0 1440 40" fill="currentColor" preserveAspectRatio="none">
      <path d="M0,30 C360,60 1080,0 1440,30 L1440,40 L0,40 Z" />
    </svg>
  </section>
</template>
