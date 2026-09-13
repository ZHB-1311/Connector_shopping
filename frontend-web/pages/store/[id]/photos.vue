<template>
  <section class="section">
    <h2 class="section-title">店铺相册</h2>
    <div v-if="photos.length" class="grid grid-4">
      <a v-for="(p, i) in photos" :key="i" :href="p" target="_blank" class="photo">
        <img :src="p" alt="" />
      </a>
    </div>
    <div v-else class="empty">暂无相册</div>
  </section>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`store-photos-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/photos', { id: id.value })
  } catch {
    return {}
  }
})
const photos = computed<string[]>(() => {
  const p = data.value?.info?.photos
  if (!p) return []
  if (Array.isArray(p)) return p
  try {
    const a = JSON.parse(p)
    return Array.isArray(a) ? a : [p]
  } catch {
    return [p]
  }
})
</script>

<style scoped>
.photo { aspect-ratio: 1/1; border-radius: var(--radius); overflow: hidden; background: #fafafa; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
