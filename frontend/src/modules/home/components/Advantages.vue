<script setup>
// 平台优势
import { IconBuildingFactory, IconPackage, IconShieldCheck, IconHeadset } from '@tabler/icons-vue'

const items = [
  { icon: IconBuildingFactory, title: '厂家直供', desc: '源头厂商深度合作，去除中间环节，价格透明更优惠。' },
  { icon: IconPackage, title: '现货充足', desc: '常用型号常备库存，支持一件代发，当日出库快速送达。' },
  { icon: IconShieldCheck, title: '品质保障', desc: '原厂原装正品，提供规格书与质量检测，售后无忧。' },
  { icon: IconHeadset, title: '专属客服', desc: '资深采购顾问一对一服务，复杂物料需求快速响应。' },
]
</script>

<template>
  <section class="container-px py-16 sm:py-20">
    <div class="text-center reveal">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-100">
        <span class="h-1.5 w-1.5 rounded-full bg-brand-500" />核心优势
      </span>
      <h2 class="mt-4 text-2xl font-bold tracking-tight text-ink sm:text-3xl">为什么选择我们</h2>
      <p class="mx-auto mt-3 max-w-xl text-sm text-ink-soft">从询价到交付，全链路保障采购效率与供应稳定</p>
    </div>

    <div class="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="(a, i) in items"
        :key="a.title"
        class="reveal group rounded-2xl bg-white p-7 shadow-card ring-1 ring-line card-hover"
        :style="{ transitionDelay: `${i * 80}ms` }"
      >
        <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-glow">
          <component :is="a.icon" :size="24" stroke="1.6" />
        </span>
        <h3 class="mt-5 text-lg font-semibold text-ink">{{ a.title }}</h3>
        <p class="mt-2 text-sm leading-relaxed text-ink-soft">{{ a.desc }}</p>
      </div>
    </div>
  </section>
</template>
