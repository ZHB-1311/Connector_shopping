<script setup>
import { IconCircuitBattery } from '@tabler/icons-vue'

defineProps({
  dark: { type: Boolean, default: false }, // 深色背景上使用
  size: { type: String, default: 'md' }, // md | lg
})
</script>

<template>
  <RouterLink to="/" class="inline-flex items-center gap-2.5">
    <span
      class="flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow"
      :class="size === 'lg' ? 'h-11 w-11' : 'h-9 w-9'"
    >
      <IconCircuitBattery :size="size === 'lg' ? 26 : 20" stroke="1.8" class="text-white" />
    </span>
    <span class="leading-none">
      <span
        class="block font-display font-bold tracking-tight"
        :class="[
          size === 'lg' ? 'text-xl' : 'text-lg',
          dark ? 'text-white' : 'text-ink',
        ]"
      >
        元器件<span :class="dark ? 'text-brand-300' : 'text-brand-600'">供应链</span>
      </span>
      <span
        class="mt-1 block text-[10px] font-medium tracking-[0.18em]"
        :class="dark ? 'text-white/50' : 'text-ink-faint'"
      >
        COMPONENTS SUPPLY CHAIN
      </span>
    </span>
  </RouterLink>
</template>
