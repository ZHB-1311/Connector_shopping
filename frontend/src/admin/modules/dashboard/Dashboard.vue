<script setup>
// 仪表盘
import { ref, onMounted, computed } from 'vue'
import { IconPackage, IconClipboardList, IconBuildingFactory, IconSparkles, IconArrowUpRight } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const goodsCount = ref(0)
const purchaseCount = ref(0)
const supplyCount = ref(0)

const cards = computed(() => [
  { icon: IconPackage, label: '商品总数', value: goodsCount.value, color: 'from-brand-500 to-brand-700' },
  { icon: IconClipboardList, label: '采购询价单', value: purchaseCount.value, color: 'from-accent to-brand-600' },
  { icon: IconBuildingFactory, label: '供应信息', value: supplyCount.value, color: 'from-emerald-500 to-teal-600' },
])

onMounted(async () => {
  try {
    const g = await adminPost('/goods/index', { limit: 1, name: '', sku: '', glm: '', cate_id: 0, tab_type: 1, type: 1 })
    goodsCount.value = g.goodsNum || 0
  } catch { /* ignore */ }
  try {
    const p = await adminPost('/purchase/index', { limit: 1, type: 0, cate_id: 0, name: '' })
    purchaseCount.value = p.list?.total || 0
  } catch { /* ignore */ }
  try {
    const s = await adminPost('/supply/index', { limit: 1, type: 0, cate_id: 0, name: '' })
    supplyCount.value = s.list?.total || 0
  } catch { /* ignore */ }
})
</script>

<template>
  <div class="space-y-6">
    <!-- 概览卡片 -->
    <div class="grid gap-5 md:grid-cols-3">
      <div
        v-for="c in cards"
        :key="c.label"
        class="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-card ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-lift"
      >
        <div class="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-10" :class="c.color" />
        <div class="flex items-start justify-between">
          <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-glow" :class="c.color">
            <component :is="c.icon" :size="22" stroke="1.8" />
          </span>
          <span class="flex items-center gap-0.5 rounded-lg bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">
            <IconArrowUpRight :size="12" /> 实时
          </span>
        </div>
        <div class="mt-5 font-display text-3xl font-bold tracking-tight text-ink">
          {{ c.value.toLocaleString() }}
        </div>
        <div class="mt-1 text-sm text-ink-soft">{{ c.label }}</div>
      </div>
    </div>

    <!-- 欢迎区 -->
    <div class="relative overflow-hidden rounded-3xl bg-brand-600 p-10 text-white shadow-lift">
      <div class="absolute inset-0 bg-grid opacity-20" />
      <div class="absolute inset-0" style="background: radial-gradient(70% 120% at 85% 0%, rgb(255 255 255 / 0.16) 0%, transparent 55%);" />
      <div class="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div class="flex items-center gap-2.5">
            <IconSparkles :size="22" class="text-brand-200" />
            <h2 class="text-xl font-bold">欢迎使用元器件供应链管理后台</h2>
          </div>
          <p class="mt-2 text-sm text-white/70">从左侧菜单开始管理商品、采购询价与供应商</p>
        </div>
        <RouterLink
          to="/goods"
          class="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-lift transition-all hover:bg-brand-50 active:scale-95"
        >
          前往商品管理
        </RouterLink>
      </div>
    </div>
  </div>
</template>
