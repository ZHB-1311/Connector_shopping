<script setup>
// 平台优势：分栏叙述（左侧说明，右侧优势竖排），深色工业
import { IconBuildingFactory, IconPackage, IconShieldCheck, IconHeadset, IconArrowRight } from '@tabler/icons-vue'

const items = [
  { icon: IconBuildingFactory, title: '厂家直供', desc: '源头厂商深度合作，去除中间环节，价格透明更优惠。' },
  { icon: IconPackage, title: '现货充足', desc: '常用型号常备库存，支持一件代发，当日出库快速送达。' },
  { icon: IconShieldCheck, title: '品质保障', desc: '原厂原装正品，提供规格书与质量检测，售后无忧。' },
  { icon: IconHeadset, title: '专属客服', desc: '资深采购顾问一对一服务，复杂物料需求快速响应。' },
]
</script>

<template>
  <section class="container-px py-16 sm:py-20">
    <div class="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
      <!-- 左：叙述 -->
      <div class="reveal">
        <span class="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-tech-400">Why Choose Us</span>
        <h2 class="mt-3 text-2xl font-bold tracking-tight text-snow sm:text-3xl">为什么选择我们</h2>
        <p class="mt-4 max-w-md text-sm leading-relaxed text-mist">
          从询价到交付，全链路保障采购效率与供应稳定。我们不只是一家元器件供应商，更是您长期稳定的供应链伙伴。
        </p>
        <RouterLink to="/about" class="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-tech-400 transition-colors hover:text-tech-300">
          了解我们
          <IconArrowRight :size="15" />
        </RouterLink>
      </div>

      <!-- 右：优势竖排（分栏，非 4 等卡片） -->
      <div class="grid gap-4 sm:grid-cols-2">
        <div
          v-for="(a, i) in items"
          :key="a.title"
          class="reveal flex gap-4 rounded-2xl bg-night-3 p-5 ring-1 ring-edge"
          :style="{ transitionDelay: `${i * 80}ms` }"
        >
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tech-500/15 text-tech-400 ring-1 ring-tech-400/30">
            <component :is="a.icon" :size="22" stroke="1.6" />
          </span>
          <div>
            <h3 class="font-semibold text-snow">{{ a.title }}</h3>
            <p class="mt-1 text-sm leading-relaxed text-mist">{{ a.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
