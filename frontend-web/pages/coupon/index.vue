<template>
  <div class="coupon-page">
    <section class="section">
      <h2 class="section-title">领券中心</h2>
      <div v-if="list.length" class="coupon-grid">
        <div v-for="c in list" :key="c.id" class="coupon">
          <div class="left">
            <div class="val">
              <template v-if="c.type == 2"><b>{{ c.discount }}</b>折</template>
              <template v-else><b>¥{{ c.amount }}</b></template>
            </div>
            <div class="cond">{{ c.is_threshold == 1 ? `满${c.threshold_amount}可用` : '无门槛' }}</div>
          </div>
          <div class="right">
            <div class="name">{{ c.name }}</div>
            <div class="muted validity">{{ validity(c) }}</div>
          </div>
        </div>
      </div>
      <div v-else class="empty">暂无可领取的优惠券</div>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '领券中心 - 电子元器件之家' })
const { data } = await useAsyncData('coupon-index', async () => {
  try {
    return await apiGet<any>('/api/webCoupon/index')
  } catch {
    return []
  }
})
const list = computed<any[]>(() => (Array.isArray(data.value) ? data.value : data.value?.list || []))

function validity(c: any) {
  if (c.validity_type == 1) return `${(c.start_time || '').slice(0, 10)} ~ ${(c.end_time || '').slice(0, 10)}`
  return `领取后 ${c.receive_useful_day || 0} 天内有效`
}
</script>

<style scoped>
.coupon-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.coupon { display: flex; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.coupon .left { width: 120px; background: linear-gradient(135deg, #c8102e, #e6435c); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 16px 0; }
.coupon .val b { font-size: 26px; }
.coupon .cond { font-size: 12px; opacity: .9; margin-top: 4px; }
.coupon .right { flex: 1; padding: 14px; display: flex; flex-direction: column; gap: 6px; }
.coupon .name { font-weight: 600; }
.validity { font-size: 12px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
@media (max-width: 992px) { .coupon-grid { grid-template-columns: 1fr; } }
</style>
