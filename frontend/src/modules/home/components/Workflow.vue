<script setup>
// 采购流程
import { IconFileText, IconCode, IconCurrencyYen, IconTruckDelivery } from '@tabler/icons-vue'

const steps = [
  { icon: IconFileText, title: '提交需求', desc: '填写型号、数量与目标价' },
  { icon: IconCode, title: '智能匹配', desc: '系统 24h 内匹配最优供应商' },
  { icon: IconCurrencyYen, title: '比价下单', desc: '多家报价对比，锁定最低成本' },
  { icon: IconTruckDelivery, title: '交付验收', desc: '品质检测后准时交付' },
]
</script>

<template>
  <section class="bg-ink py-16 text-white sm:py-20">
    <div class="container-px">
      <div class="text-center reveal">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-200 ring-1 ring-white/15">
          <span class="h-1.5 w-1.5 rounded-full bg-brand-400" />采购流程
        </span>
        <h2 class="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">四步完成采购</h2>
        <p class="mx-auto mt-3 max-w-xl text-sm text-white/50">标准化的采购服务流程，省心省力</p>
      </div>

      <div class="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <!-- 连接线 -->
        <div class="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent lg:block" />

        <div
          v-for="(s, i) in steps"
          :key="s.title"
          class="reveal relative flex flex-col items-center text-center"
          :style="{ transitionDelay: `${i * 100}ms` }"
        >
          <span class="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
            <component :is="s.icon" :size="26" stroke="1.6" />
          </span>
          <span class="mt-3 font-display text-xs font-semibold tracking-[0.2em] text-brand-300">0{{ i + 1 }}</span>
          <h3 class="mt-1.5 font-semibold">{{ s.title }}</h3>
          <p class="mt-1.5 max-w-[13rem] text-xs leading-relaxed text-white/45">{{ s.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
