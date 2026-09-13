<template>
  <section class="section">
    <h2 class="section-title">行业期刊</h2>
    <div v-if="list.length" class="grid grid-4">
      <NuxtLink v-for="j in list" :key="j.id" :to="`/journal/${j.id}`" class="journal-card">
        <div class="thumb"><img :src="j.pic" :alt="j.name" /></div>
        <div class="body">
          <div class="jname">{{ j.name }}</div>
          <div class="muted">{{ (j.create_time || '').slice(0, 10) }}</div>
        </div>
      </NuxtLink>
    </div>
    <div v-else class="empty">暂无期刊</div>
  </section>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`store-journal-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/journal', { id: id.value })
  } catch {
    return {}
  }
})
const list = computed<any[]>(() => data.value?.list || [])
</script>

<style scoped>
.journal-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.journal-card .thumb { aspect-ratio: 3/4; background: #fafafa; }
.journal-card .thumb img { width: 100%; height: 100%; object-fit: cover; }
.journal-card .body { padding: 10px; }
.jname { font-size: 13px; margin-bottom: 4px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
