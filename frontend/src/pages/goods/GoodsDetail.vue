<template>
  <div class="max-w-7xl mx-auto px-6 py-10">
    <div v-if="g" class="grid md:grid-cols-2 gap-10">
      <!-- 图库 -->
      <div>
        <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden aspect-square flex items-center justify-center">
          <img :src="currentImg" :alt="g.name" class="w-full h-full object-cover" />
        </div>
        <div v-if="images.length > 1" class="flex gap-3 mt-3 overflow-x-auto">
          <div
            v-for="(img, i) in images"
            :key="i"
            @click="currentImg = img"
            :class="['w-20 h-20 rounded-xl border-2 overflow-hidden cursor-pointer shrink-0', img === currentImg ? 'border-brand' : 'border-slate-200']"
          >
            <img :src="img" class="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <!-- 信息 -->
      <div>
        <nav class="text-sm text-slate-400 mb-3">
          <router-link to="/" class="hover:text-brand">首页</router-link>
          <span class="mx-1">/</span>
          <router-link to="/goods" class="hover:text-brand">产品中心</router-link>
        </nav>
        <h1 class="text-2xl font-bold text-slate-900 leading-snug">{{ g.name }}</h1>

        <div v-if="g.sku" class="mt-2 text-sm text-slate-500">型号 / SKU：<span class="font-medium text-slate-700">{{ g.sku }}</span></div>
        <div v-if="g.bname" class="text-sm text-slate-500 mt-1">品牌：<span class="text-brand font-medium">{{ g.bname }}</span></div>

        <div class="mt-6 bg-brand/5 border border-brand/20 rounded-2xl p-5">
          <div class="flex items-end gap-3">
            <span class="text-sm text-slate-500 mb-1">价格</span>
            <span class="text-4xl font-bold text-brand">¥{{ Number(g.price).toFixed(2) }}</span>
            <span class="text-sm text-slate-500 mb-2">{{ g.unit }}</span>
          </div>
          <div class="mt-3 grid grid-cols-3 gap-3 text-sm">
            <div v-if="g.moq > 0"><span class="text-slate-400">起订量 </span><span class="font-medium text-slate-700">{{ g.moq }}</span></div>
            <div v-if="g.stock"><span class="text-slate-400">库存 </span><span class="font-medium text-slate-700">{{ g.stock }}</span></div>
            <div v-if="g.sales"><span class="text-slate-400">销量 </span><span class="font-medium text-slate-700">{{ g.sales }}</span></div>
          </div>
        </div>

        <div class="flex gap-4 mt-6">
          <router-link
            :to="`/purchase?sku=${g.sku || g.id}`"
            class="flex-1 text-center px-6 py-3 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-colors"
          >
            立即询价
          </router-link>
          <router-link
            to="/purchase"
            class="flex-1 text-center px-6 py-3 border border-brand text-brand rounded-xl font-medium hover:bg-brand/5 transition-colors"
          >
            加入询价单
          </router-link>
        </div>

        <div class="mt-6 flex items-center gap-6 text-sm text-slate-500">
          <span v-if="g.goodPercent">好评率 {{ g.goodPercent }}%</span>
          <span>支持一件代发</span>
          <span>厂家直供</span>
        </div>
      </div>
    </div>

    <div v-else-if="!loading" class="text-center py-24 text-slate-400">未找到该商品</div>

    <!-- 详情区 -->
    <section v-if="g" class="mt-12 bg-white border border-slate-200 rounded-2xl p-8">
      <h2 class="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-4 mb-6">产品参数</h2>
      <div class="grid md:grid-cols-2 gap-x-10 gap-y-3 text-sm">
        <div v-for="row in specRows" :key="row.k" class="flex py-2 border-b border-slate-50">
          <span class="text-slate-400 w-32 shrink-0">{{ row.k }}</span>
          <span class="text-slate-700">{{ row.v }}</span>
        </div>
      </div>

      <template v-if="hasDocs">
        <h2 class="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-4 mt-10 mb-6">资料下载</h2>
        <div class="flex flex-wrap gap-3">
          <a v-if="g.epdf" :href="imgUrl(g.epdf)" target="_blank" class="px-5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-brand hover:text-brand transition-colors">
            📄 规格书 PDF
          </a>
          <a v-if="g.ppdf" :href="imgUrl(g.ppdf)" target="_blank" class="px-5 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-brand hover:text-brand transition-colors">
            📄 说明书 PDF
          </a>
        </div>
      </template>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../../api'
import { imgUrl, parseImages } from '../../api/image'

const route = useRoute()
const g = ref(null)
const loading = ref(true)
const currentImg = ref('')

const images = computed(() => {
  if (!g.value) return []
  return parseImages(g.value.slider_image)
})

const hasDocs = computed(() => g.value && (g.value.epdf || g.value.ppdf))

const specRows = computed(() => {
  if (!g.value) return []
  const map = [
    ['型号', g.value.sku],
    ['品牌', g.value.bname],
    ['单位', g.value.unit],
    ['材质', g.value.caizhi],
    ['规格', g.value.rule],
    ['替代型号', g.value.rsku],
    ['货号/代码', g.value.pcode || g.value.code],
    ['净重(kg)', g.value.weight && Number(g.value.weight) > 0 ? g.value.weight : ''],
    ['起订量', g.value.moq || ''],
    ['库存', g.value.stock || ''],
  ]
  return map.filter(([, v]) => v !== '' && v !== null && v !== undefined)
})

onMounted(async () => {
  try {
    const d = await api.get('/goods/detail', { id: route.params.id })
    g.value = d.goodsDetail
    if (images.value.length) currentImg.value = images.value[0]
  } catch {
    g.value = null
  }
  loading.value = false
})
</script>
