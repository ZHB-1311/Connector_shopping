<template>
  <div class="article-detail">
    <article class="section">
      <h1 class="title">{{ info?.title }}</h1>
      <div class="meta muted">
        <span>{{ (info?.create_time || '').slice(0, 10) }}</span>
        <span v-if="cateinfo?.name"> · {{ cateinfo.name }}</span>
      </div>
      <div class="content" v-html="info?.content || info?.desc || ''" />
      <div class="prevnext">
        <NuxtLink v-if="prev?.id" :to="`/article/${prev.id}`">上一篇：{{ prev.title }}</NuxtLink>
        <NuxtLink v-if="next?.id" :to="`/article/${next.id}`">下一篇：{{ next.title }}</NuxtLink>
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`article-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/article/detail', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
const cateinfo = computed(() => data.value?.cateinfo)
const prev = computed(() => data.value?.prev)
const next = computed(() => data.value?.next)
useHead(() => ({ title: `${info.value?.title || '文章'} - 电子元器件之家` }))
</script>

<style scoped>
.title { font-size: 24px; margin: 0 0 10px; }
.meta { font-size: 13px; margin-bottom: 18px; }
.content { line-height: 1.9; font-size: 15px; }
.content :deep(img) { max-width: 100%; height: auto; }
.prevnext { margin-top: 30px; padding-top: 16px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; color: var(--text-2); }
</style>
