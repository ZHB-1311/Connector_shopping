<script setup>
// 下单结果页
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { IconCircleCheck, IconReceipt, IconShoppingBag, IconArrowRight } from '@tabler/icons-vue'

const route = useRoute()
const orderNo = computed(() => String(route.query.no || ''))
const amount = computed(() => route.query.amount || '0.00')
const payWay = computed(() => route.query.pay_way || '')
</script>

<template>
  <div class="container-px py-16">
    <div class="mx-auto max-w-lg rounded-3xl bg-white p-10 text-center shadow-card ring-1 ring-line">
      <span class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
        <IconCircleCheck :size="44" class="text-green-500" />
      </span>
      <h1 class="mt-6 font-display text-2xl font-bold text-ink">订单提交成功</h1>
      <p class="mt-2 text-sm text-ink-soft">
        使用 {{ payWay || '账户余额' }} 支付
        <b class="font-display text-xl font-bold text-brand-600">¥{{ amount }}</b>
      </p>

      <div class="mt-6 rounded-2xl bg-surface-2 px-5 py-4 text-left">
        <div class="flex items-center justify-between text-sm">
          <span class="flex items-center gap-1.5 text-ink-soft">
            <IconReceipt :size="15" /> 订单号
          </span>
          <span class="font-mono text-ink">{{ orderNo }}</span>
        </div>
      </div>

      <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <RouterLink to="/user/orders" class="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95">
          <IconShoppingBag :size="16" /> 查看订单
        </RouterLink>
        <RouterLink to="/goods" class="inline-flex items-center justify-center gap-2 rounded-xl border border-line px-8 py-3 text-sm font-semibold text-ink-soft transition-colors hover:border-brand-300 hover:text-brand-600">
          继续购物 <IconArrowRight :size="16" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>
