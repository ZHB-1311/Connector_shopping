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
        class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold tracking-wide text-brand-600 ring-1 ring-brand-100"
      >
        <span class="h-1.5 w-1.5 rounded-full bg-brand-500" />
        {{ label }}
      </span>
      <h2
        class="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-[2rem]"
      >
        {{ title }}
      </h2>
      <p v-if="desc" class="mt-3 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
        {{ desc }}
      </p>
    </div>
    <slot name="action" />
  </div>
</template>
