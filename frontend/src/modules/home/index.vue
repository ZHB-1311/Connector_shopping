<script setup>
// 首页模块：页面组装
import { onMounted, ref } from 'vue'
import { homeApi } from './api'
import { useReveal } from '../../composables/useReveal'

import HeroSection from './components/HeroSection.vue'
import CategoryGrid from './components/CategoryGrid.vue'
import FeaturedGoods from './components/FeaturedGoods.vue'
import Advantages from './components/Advantages.vue'
import Workflow from './components/Workflow.vue'
import CtaBanner from './components/CtaBanner.vue'

const categories = ref([])
const featured = ref([])

useReveal()

onMounted(async () => {
  try {
    const cates = await homeApi.categories()
    categories.value = cates.filter((c) => c.level === 1).slice(0, 8)
  } catch { /* 分类加载失败忽略 */ }

  try {
    featured.value = await homeApi.featured()
  } catch { /* 精选加载失败忽略 */ }
})
</script>

<template>
  <div>
    <HeroSection />
    <CategoryGrid :categories="categories" />
    <FeaturedGoods :products="featured" />
    <Advantages />
    <Workflow />
    <CtaBanner />
  </div>
</template>
