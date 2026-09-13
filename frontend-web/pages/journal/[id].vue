<template>
  <div class="journal-detail">
    <div class="section head">
      <h1>{{ info?.name }}</h1>
      <p class="muted">{{ info?.desc1 || '' }}</p>
    </div>

    <section class="section">
      <div class="grid grid-4">
        <div v-for="(it, i) in address" :key="i" class="poster">
          <div class="thumb"><img :src="it.oimg" :alt="it.txt" /></div>
          <div class="body">
            <div class="pname">{{ it.txt }}</div>
            <div class="muted">{{ it.cate_name || '' }}</div>
            <NuxtLink v-if="it.seller_id" :to="`/store/${it.seller_id}`" class="btn">进入店铺</NuxtLink>
          </div>
        </div>
      </div>
      <div v-if="!address.length" class="empty">暂无内容</div>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`journal-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webJournal/info', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
const address = computed<any[]>(() => info.value?.address || [])
useHead(() => ({ title: `${info.value?.name || '期刊'} - 电子元器件之家` }))
</script>

<style scoped>
.head h1 { margin: 0 0 8px; font-size: 22px; }
.poster { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.poster .thumb { aspect-ratio: 3/4; background: #fafafa; }
.poster .thumb img { width: 100%; height: 100%; object-fit: cover; }
.poster .body { padding: 10px; display: flex; flex-direction: column; gap: 6px; }
.pname { font-size: 13px; font-weight: 600; }
.poster .btn { align-self: flex-start; padding: 4px 12px; font-size: 12px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
