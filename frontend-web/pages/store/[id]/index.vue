<template>
  <section class="section">
    <h2 class="section-title">店铺简介</h2>
    <div v-if="info" class="info-grid">
      <div class="row"><span class="k">店铺名称</span><span>{{ info.name }}</span></div>
      <div class="row"><span class="k">联系人</span><span>{{ info.contacts || info.linkman || '-' }}</span></div>
      <div class="row"><span class="k">联系电话</span><span>{{ info.phone || info.tel || '-' }}</span></div>
      <div class="row"><span class="k">所在地区</span><span>{{ info.province || '' }} {{ info.city || '' }}</span></div>
      <div class="row"><span class="k">详细地址</span><span>{{ info.address || info.detail || '-' }}</span></div>
    </div>
    <div v-if="info?.desc" class="desc" v-html="info.desc" />
    <div v-else-if="info?.miaoshu" class="desc" v-html="info.miaoshu" />
  </section>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`store-about-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/about', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
</script>

<style scoped>
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 30px; }
.row { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px dashed var(--border); }
.k { color: var(--text-3); width: 80px; flex: none; }
.desc { margin-top: 18px; line-height: 1.9; }
@media (max-width: 768px) { .info-grid { grid-template-columns: 1fr; } }
</style>
