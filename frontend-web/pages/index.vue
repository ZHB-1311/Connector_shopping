<template>
  <div>
    <!-- 分类导航 -->
    <section class="section">
      <h2 class="section-title">商品分类</h2>
      <div class="cate-grid">
        <NuxtLink v-for="c in topCates" :key="c.id" :to="`/cate/${c.id}`" class="cate-item">
          {{ c.name }}
        </NuxtLink>
      </div>
    </section>

    <!-- 推荐商品 -->
    <section class="section">
      <h2 class="section-title">推荐商品</h2>
      <div class="grid grid-5">
        <GoodsCard v-for="g in recommend" :key="g.id" :goods="g" />
      </div>
      <div v-if="!recommend.length" class="empty">暂无数据</div>
    </section>

    <!-- 热销商品 -->
    <section class="section">
      <h2 class="section-title">热销商品</h2>
      <div class="grid grid-5">
        <GoodsCard v-for="g in hot" :key="g.id" :goods="g" />
      </div>
      <div v-if="!hot.length" class="empty">暂无数据</div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { apiGet } from '~/composables/useApi'

const { data } = await useAsyncData('home', async () => {
  const safe = async (fn: () => Promise<any>, fallback: any = []) => {
    try { return await fn() } catch { return fallback }
  }
  const [cates, recommend, hotPage] = await Promise.all([
    safe(() => apiGet<any>('/api/goodsCate/index'), []),
    safe(() => apiGet<any>('/api/goods/getRecommendGoods', { limit: 10 }), []),
    safe(() => apiGet<any>('/api/goods/getHot', { limit: 10 }), [])
  ])
  return { cates, recommend, hot: hotPage?.data || [] }
})

const asArray = (v: any): any[] => (Array.isArray(v) ? v : [])
const topCates = computed(() => asArray(data.value?.cates).filter((c: any) => Number(c.pid) === 0))
const recommend = computed(() => asArray(data.value?.recommend))
const hot = computed(() => asArray(data.value?.hot))

useHead({ title: '电子元器件之家 - 首页' })
</script>

<style scoped>
.cate-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 10px; }
.cate-item { padding: 14px 6px; text-align: center; border: 1px solid var(--border); border-radius: var(--radius); font-size: 13px; }
.cate-item:hover { border-color: var(--primary); color: var(--primary); }
.empty { color: var(--text-3); padding: 24px 0; text-align: center; }
@media (max-width: 992px) { .cate-grid { grid-template-columns: repeat(4, 1fr); } }
</style>
