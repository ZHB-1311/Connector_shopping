<script setup>
// 热门分类
import {
  IconPlug,
  IconUsb,
  IconPlugConnected,
  IconCpu,
  IconBolt,
  IconCircuitBattery,
  IconDeviceGamepad,
  IconBox,
} from '@tabler/icons-vue'

defineProps({
  categories: { type: Array, default: () => [] },
})

// 按名称匹配图标，保证高端线性风格统一
const iconMap = [
  { keys: ['type', 'typec', '连接器', '插'], icon: IconPlugConnected },
  { keys: ['usb', '接口'], icon: IconUsb },
  { keys: ['排针', '排母', '排线', '端子'], icon: IconPlug },
  { keys: ['电源', '充电', '电池'], icon: IconCircuitBattery },
  { keys: ['芯片', 'ic', '集成', '单片机', 'cpu'], icon: IconCpu },
  { keys: ['电容', '电阻', '电感', '被动', '元件'], icon: IconBolt },
  { keys: ['开关', '按键', 'game'], icon: IconDeviceGamepad },
]

const iconOf = (name) => {
  const n = (name || '').toLowerCase()
  const hit = iconMap.find((m) => m.keys.some((k) => n.includes(k)))
  return (hit && hit.icon) || IconBox
}
</script>

<template>
  <section class="container-px py-16 sm:py-20">
    <div class="flex items-end justify-between gap-6">
      <div class="reveal">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-100">
          <span class="h-1.5 w-1.5 rounded-full bg-brand-500" />品类速览
        </span>
        <h2 class="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">热门品类</h2>
        <p class="mt-2 text-sm text-ink-soft">按应用场景与规格，快速定位所需物料</p>
      </div>
      <RouterLink to="/goods" class="reveal hidden shrink-0 items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 sm:inline-flex">
        查看全部
        <span aria-hidden>→</span>
      </RouterLink>
    </div>

    <div class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-5">
      <RouterLink
        v-for="(c, i) in categories"
        :key="c.id"
        :to="`/goods?cate=${c.id}`"
        class="reveal group relative overflow-hidden rounded-2xl bg-white p-6 shadow-card ring-1 ring-line card-hover"
        :style="{ transitionDelay: `${i * 60}ms` }"
      >
        <div class="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span class="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100 text-brand-600 transition-all duration-300 group-hover:from-brand-600 group-hover:to-brand-500 group-hover:text-white">
          <component :is="iconOf(c.name)" :size="24" stroke="1.6" />
        </span>
        <h3 class="relative mt-4 font-semibold text-ink transition-colors group-hover:text-brand-600">
          {{ c.name }}
        </h3>
        <p v-if="c.child_count != null" class="relative mt-1 text-xs text-ink-faint">{{ c.child_count }} 个子类</p>
      </RouterLink>
    </div>
  </section>
</template>
