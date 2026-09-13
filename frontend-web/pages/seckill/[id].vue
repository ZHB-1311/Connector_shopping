<template>
  <div class="sk-detail">
    <section v-if="activity" class="section head">
      <div class="gallery">
        <img :src="firstImage(activity.pic)" :alt="activity.name" />
      </div>
      <div class="info">
        <h1>{{ activity.name }}</h1>
        <div class="price-box">
          <span class="price">¥{{ activity.seckill_price }}</span>
          <span class="old">原价 ¥{{ activity.original_price }}</span>
        </div>
        <div class="muted">库存 {{ activity.stock }} · 已售 {{ activity.sales }} · 限购 {{ activity.once_buy_num || 1 }}</div>
        <button class="btn btn-primary buy" @click="buy">立即购买</button>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">规格</h2>
      <table class="spec">
        <thead><tr><th>规格</th><th>秒杀价</th><th>库存</th></tr></thead>
        <tbody>
          <tr v-for="(r, i) in goodsRuleMap" :key="i">
            <td>{{ r.sku || r.spec || '-' }}</td>
            <td class="price">¥{{ r.seckill_price }}</td>
            <td>{{ r.stock }}</td>
          </tr>
        </tbody>
      </table>
      <div class="content" v-html="content" />
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const { data } = await useAsyncData(`seckill-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webSeckill/goods', { seckill_id: id.value })
  } catch {
    return {}
  }
})
const activity = computed(() => data.value?.activity)
const content = computed(() => data.value?.content || '')
const goodsRuleMap = computed<any[]>(() => data.value?.goodsRuleMap || [])
useHead(() => ({ title: `${activity.value?.name || '秒杀'} - 电子元器件之家` }))

async function buy() {
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  if (!activity.value?.goods_id) return
  try {
    await apiPost('/api/cart/add', { goods_id: activity.value.goods_id, num: 1, name: activity.value.name })
    await refreshCart()
    await navigateTo('/cart')
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
</script>

<style scoped>
.head { display: grid; grid-template-columns: 380px 1fr; gap: 24px; }
.gallery img { width: 100%; border: 1px solid var(--border); border-radius: var(--radius); }
.info h1 { margin: 0 0 14px; font-size: 22px; }
.price-box { background: #fff7f8; padding: 14px; border-radius: var(--radius); display: flex; align-items: baseline; gap: 14px; }
.price-box .price { font-size: 28px; }
.old { color: var(--text-3); text-decoration: line-through; }
.buy { margin-top: 20px; padding: 12px 40px; }
.spec { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
.spec th, .spec td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.spec th { background: #fafafa; }
.content { line-height: 1.9; }
.content :deep(img) { max-width: 100%; }
@media (max-width: 768px) { .head { grid-template-columns: 1fr; } }
</style>
