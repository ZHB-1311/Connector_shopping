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
      class="flex items-center justify-center rounded-xl bg-tech-500 shadow-tech-glow"
      :class="size === 'lg' ? 'h-11 w-11' : 'h-9 w-9'"
    >
      <IconCircuitBattery :size="size === 'lg' ? 26 : 20" stroke="1.8" class="text-night" />
    </span>
    <span class="leading-none">
      <span
        class="block font-display font-bold tracking-tight"
        :class="[
          size === 'lg' ? 'text-xl' : 'text-lg',
          dark ? 'text-snow' : 'text-snow',
        ]"
      >
        元器件<span class="text-tech-400">供应链</span>
      </span>
      <span
        class="mt-1 block text-[10px] font-medium tracking-[0.18em] text-fog"
      >
        COMPONENTS SUPPLY CHAIN
      </span>
    </span>
  </RouterLink>
</template>
