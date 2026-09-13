<template>
  <div class="panel">
    <h2 class="blk-title">我的优惠券</h2>
    <div class="tabs">
      <span v-for="t in tabs" :key="t.value" class="tab" :class="{ on: status === t.value }" @click="status = t.value">{{ t.label }}</span>
    </div>
    <div v-if="list.length" class="coupon-grid">
      <div v-for="c in list" :key="c.id" class="coupon" :class="{ disabled: c.status != 1 }">
        <div class="left">
          <template v-if="c.type == 2"><b>{{ c.discount }}</b>折</template>
          <template v-else><b>¥{{ c.amount }}</b></template>
          <span class="cond">{{ c.is_threshold == 1 ? `满${c.threshold_amount}可用` : '无门槛' }}</span>
        </div>
        <div class="right">
          <div class="name">{{ c.name }}</div>
          <div class="muted validity">{{ (c.start_time || '').slice(0, 10) }} ~ {{ (c.end_time || '').slice(0, 10) }}</div>
        </div>
      </div>
    </div>
    <div v-else class="empty">暂无优惠券</div>
  </div>
</template>

<script setup lang="ts">
const status = ref(1)
const tabs = [
  { label: '未使用', value: 1 },
  { label: '已使用', value: 2 },
  { label: '已过期', value: 3 }
]
const list = ref<any[]>([])

async function load() {
  try {
    const d = await apiGet<any>('/api/webCoupon/my', { status: status.value, limit: 50 })
    const p = d.list || d
    list.value = p?.data || (Array.isArray(p) ? p : [])
  } catch {
    list.value = []
  }
}
useHead({ title: '我的优惠券 - 电子元器件之家' })
await load()
watch(status, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 12px; font-size: 16px; }
.tabs { display: flex; gap: 6px; margin-bottom: 16px; }
.tab { padding: 8px 16px; cursor: pointer; border-radius: var(--radius); color: var(--text-2); }
.tab.on { background: #fff7f8; color: var(--primary); font-weight: 600; }
.coupon-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
.coupon { display: flex; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.coupon.disabled { opacity: .5; }
.coupon .left { width: 120px; background: linear-gradient(135deg, #c8102e, #e6435c); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 16px 0; }
.coupon .left b { font-size: 24px; }
.coupon .cond { font-size: 12px; opacity: .9; margin-top: 4px; }
.coupon .right { flex: 1; padding: 14px; }
.coupon .name { font-weight: 600; margin-bottom: 6px; }
.validity { font-size: 12px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
@media (max-width: 992px) { .coupon-grid { grid-template-columns: 1fr; } }
</style>
