<template>
  <section class="section">
    <template v-if="ainfo">
      <NuxtLink :to="`/store/${id}/news`" class="back">← 返回资讯列表</NuxtLink>
      <h1 class="title">{{ ainfo.title }}</h1>
      <div class="muted">{{ (ainfo.create_time || '').slice(0, 10) }}</div>
      <div class="content" v-html="ainfo.content || ainfo.desc || ''" />
    </template>
    <template v-else>
      <h2 class="section-title">店铺资讯</h2>
      <ul class="news-list">
        <li v-for="n in list" :key="n.id">
          <NuxtLink :to="`/store/${id}/news?news-id=${n.id}`">{{ n.title }}</NuxtLink>
          <span class="muted">{{ (n.create_time || '').slice(0, 10) }}</span>
        </li>
      </ul>
      <div v-if="!list.length" class="empty">暂无资讯</div>
    </template>
  </section>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const nid = computed(() => Number(route.query['news-id'] || 0))

const { data } = await useAsyncData(`store-news-${id.value}-${nid.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/news', { id: id.value, 'news-id': nid.value })
  } catch {
    return {}
  }
})
const list = computed<any[]>(() => data.value?.list || [])
const ainfo = computed(() => (nid.value ? data.value?.ainfo : null))
</script>

<style scoped>
.back { display: inline-block; margin-bottom: 14px; color: var(--text-2); }
.title { font-size: 22px; margin: 0 0 8px; }
.content { margin-top: 16px; line-height: 1.9; }
.content :deep(img) { max-width: 100%; }
.news-list { list-style: none; margin: 0; padding: 0; }
.news-list li { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed var(--border); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
</style>
