<script setup>
// 首页模块：页面组装（立创式结构 · 浅色冷调科技风）
import { onMounted, ref } from 'vue'
import { homeApi } from './api'
import { useReveal } from '../../composables/useReveal'

import HeroSection from './components/HeroSection.vue'
import ServiceBar from './components/ServiceBar.vue'
import ActivityGrid from './components/ActivityGrid.vue'
import BrandWall from './components/BrandWall.vue'
import FeaturedGoods from './components/FeaturedGoods.vue'
import NewsSection from './components/NewsSection.vue'
import Advantages from './components/Advantages.vue'

const categories = ref([])
const featured = ref([])
const brands = ref([])
const news = ref([])

// 公告：借行业资讯前 3 条标题
const notices = ref([])

useReveal()

onMounted(async () => {
  try {
    const cates = await homeApi.categories()
    categories.value = cates.filter((c) => c.level === 1).slice(0, 8)
  } catch { /* 分类加载失败忽略 */ }

  try {
    featured.value = await homeApi.featured()
  } catch { /* 精选加载失败忽略 */ }

  try {
    brands.value = await homeApi.brands()
  } catch { /* 品牌加载失败忽略 */ }

  try {
    const d = await homeApi.news()
    const list = d?.list?.data || d?.data || []
    news.value = list
    notices.value = list.slice(0, 3).map((n) => n.title)
  } catch { /* 资讯加载失败忽略 */ }
})
</script>

<template>
  <div>
    <HeroSection :categories="categories" :notices="notices" />
    <ServiceBar />
    <ActivityGrid />
    <BrandWall :brands="brands" />
    <FeaturedGoods :products="featured" />
    <NewsSection :news="news" />
    <Advantages />
  </div>
</template>
