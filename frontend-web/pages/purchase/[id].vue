<template>
  <div class="purchase-detail">
    <section v-if="info" class="section">
      <h1 class="title">{{ info.title }}</h1>
      <div class="meta muted">
        <span>{{ info.province || '' }} {{ info.city || '' }}</span>
        <span>· 联系人 {{ info.name }}</span>
        <span>· {{ info.tel }}</span>
        <span>· {{ (info.ctime || '').slice(0, 10) }}</span>
      </div>

      <h3 class="blk">求购明细</h3>
      <table class="tbl">
        <thead><tr><th>产品名称</th><th>品牌</th><th>数量</th><th>备注</th></tr></thead>
        <tbody>
          <tr v-for="(r, i) in products" :key="i">
            <td>{{ r.productname || r.name }}</td>
            <td>{{ r.brand || '-' }}</td>
            <td>{{ r.buynum || r.num }}</td>
            <td>{{ r.remark || '-' }}</td>
          </tr>
        </tbody>
      </table>

      <div v-if="info.content" class="content" v-html="info.content" />

      <div class="actions">
        <NuxtLink to="/login?redirect=/purchase" class="btn btn-primary">登录后报价</NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`purchase-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webPurchase/info', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
const products = computed<any[]>(() => {
  const p = info.value?.product
  if (!p) return []
  if (Array.isArray(p)) return p
  try {
    return JSON.parse(p)
  } catch {
    return []
  }
})
useHead(() => ({ title: `${info.value?.title || '求购详情'} - 电子元器件之家` }))
</script>

<style scoped>
.title { font-size: 22px; margin: 0 0 10px; }
.meta { display: flex; gap: 10px; font-size: 13px; margin-bottom: 18px; }
.blk { font-size: 15px; margin: 18px 0 10px; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.content { margin-top: 16px; line-height: 1.9; }
.actions { margin-top: 24px; }
</style>
