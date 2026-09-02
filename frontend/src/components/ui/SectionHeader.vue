<script setup>
// 区块标题：小标签 + 标题 + 副标题（可选右侧操作区）
defineProps({
  label: { type: String, default: '' },
  title: { type: String, required: true },
  desc: { type: String, default: '' },
  align: { type: String, default: 'left' }, // left | center
})
</script>

<template>
  <div
    class="reveal"
    :class="
      align === 'center'
        ? 'flex flex-col items-center text-center'
        : 'flex items-end justify-between gap-6'
    "
  >
    <div class="max-w-2xl">
      <span
        v-if="label"
        class="text-[13px] font-semibold tracking-wide text-tech-400"
      >
        {{ label }}
      </span>
      <h2
        class="mt-3 text-2xl font-bold tracking-tight text-snow sm:text-3xl lg:text-[2rem]"
      >
        {{ title }}
      </h2>
      <p v-if="desc" class="mt-3 text-sm leading-relaxed text-mist sm:text-[15px]">
        {{ desc }}
      </p>
    </div>
    <slot name="action" />
  </div>
</template>
