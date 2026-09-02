<script setup>
// CTA 横幅
import { IconArrowRight } from '@tabler/icons-vue'
</script>

<template>
  <section class="container-px py-16 sm:py-20">
    <div class="reveal relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent px-8 py-14 text-center text-white shadow-lift sm:px-16">
      <!-- 装饰 -->
      <div class="absolute inset-0 bg-grid opacity-20" />
      <div class="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
      <div class="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <div class="relative">
        <h2 class="text-2xl font-bold tracking-tight sm:text-3xl">有特殊采购需求？</h2>
        <p class="mx-auto mt-3 max-w-lg text-sm text-white/75 sm:text-base">
          提交询价单，专属客服 1 小时内响应报价，助您快速锁定最优货源
        </p>
        <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
          <RouterLink
            to="/purchase"
            class="group inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-brand-700 shadow-lift transition-all hover:bg-brand-50 active:scale-95"
          >
            立即询价
            <IconArrowRight :size="17" class="transition-transform group-hover:translate-x-0.5" />
          </RouterLink>
          <RouterLink
            to="/supply"
            class="inline-flex items-center gap-2 rounded-xl border border-white/25 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition-all hover:bg-white/10"
          >
            了解供应链
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>
