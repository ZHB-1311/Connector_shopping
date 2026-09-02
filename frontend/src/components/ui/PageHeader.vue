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
  <section class="relative overflow-hidden bg-tech-wash">
    <div class="absolute inset-0 bg-grid-tech opacity-30" />
    <div class="relative container-px flex flex-col items-center py-14 text-center sm:py-16">
      <p v-if="crumbs.length" class="flex items-center gap-1.5 text-xs text-mist">
        <template v-for="(c, i) in crumbs" :key="i">
          <RouterLink :to="c.to || '#'" class="transition-colors hover:text-tech-500">
            {{ c.label }}
          </RouterLink>
          <IconChevronRight v-if="i < crumbs.length - 1" :size="12" />
        </template>
      </p>
      <h1 class="mt-4 font-display text-3xl font-bold tracking-tight text-snow sm:text-4xl">{{ title }}</h1>
      <p v-if="desc" class="mt-3 max-w-xl text-sm leading-relaxed text-mist sm:text-[15px]">{{ desc }}</p>
    </div>
    <svg class="absolute bottom-0 left-0 w-full text-night" viewBox="0 0 1440 40" fill="currentColor" preserveAspectRatio="none">
      <path d="M0,30 C360,60 1080,0 1440,30 L1440,40 L0,40 Z" />
    </svg>
  </section>
</template>
