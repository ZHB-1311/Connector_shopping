<script setup>
// 统计卡片：带数字滚动动画
import { watch } from 'vue'
import { useCountUp } from '../../composables/useCountUp'

const props = defineProps({
  value: { type: Number, required: true },
  label: { type: String, required: true },
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' },
  decimals: { type: Number, default: 0 },
  start: { type: Boolean, default: false },
})

const { display, start } = useCountUp(props.value, { decimals: props.decimals })

watch(
  () => props.start,
  (v) => v && start(),
  { immediate: true }
)
</script>

<template>
  <div class="flex flex-col items-center gap-1.5 text-center">
    <span class="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
      {{ prefix }}{{ Number(display).toLocaleString('zh-CN', { maximumFractionDigits: decimals }) }}{{ suffix }}
    </span>
    <span class="text-sm text-ink-soft">{{ label }}</span>
  </div>
</template>
