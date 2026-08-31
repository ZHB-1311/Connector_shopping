<template>
  <div>
    <!-- Hero 首屏 -->
    <section class="relative overflow-hidden bg-[#0b1e3d]">
      <div class="absolute inset-0 opacity-20"
        style="background: radial-gradient(60% 80% at 70% 20%, #1e5eff 0%, transparent 60%), radial-gradient(50% 60% at 20% 80%, #0ea5e9 0%, transparent 55%);">
      </div>
      <div class="relative max-w-7xl mx-auto px-6 py-24 text-center">
        <p class="text-brand-300 text-sm font-medium tracking-widest uppercase mb-4 text-sky-300">
          一站式电子元器件 B2B 供应链
        </p>
        <h1 class="text-4xl md:text-6xl font-bold text-white leading-tight">
          更快 · 更准 · 更省
          <span class="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-blue-400">
            专业电子元器件采购平台
          </span>
        </h1>
        <p class="mt-6 text-slate-300 max-w-2xl mx-auto text-lg">
          覆盖连接器、TYPE-C、排针排母、USB 等多品类，厂家直供，一件代发，助力企业高效采购。
        </p>

        <!-- 搜索栏 -->
        <div class="mt-10 max-w-2xl mx-auto flex bg-white rounded-2xl shadow-2xl overflow-hidden">
          <input
            v-model="keyword"
            @keyup.enter="goSearch"
            type="text"
            placeholder="搜索型号 / SKU / 品牌，如 USBC14-130"
            class="flex-1 px-5 py-4 outline-none text-slate-800 text-sm"
          />
          <button
            @click="goSearch"
            class="bg-brand hover:bg-brand-dark text-white px-8 transition-colors text-sm font-medium"
          >
            搜索
          </button>
        </div>

        <div class="mt-8 flex justify-center gap-4">
          <router-link to="/goods" class="px-6 py-3 bg-white text-brand font-medium rounded-xl hover:shadow-lg transition-shadow">
            浏览产品
          </router-link>
          <router-link to="/purchase" class="px-6 py-3 border border-white/30 text-white rounded-xl hover:bg-white/10 transition-colors">
            提交采购需求
          </router-link>
        </div>
      </div>
    </section>

    <!-- 平台数据条 -->
    <section class="bg-white border-b border-slate-100">
      <div class="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        <div v-for="s in stats" :key="s.k" class="space-y-1">
          <div class="text-2xl md:text-3xl font-bold text-brand">{{ s.v }}</div>
          <div class="text-sm text-slate-500">{{ s.k }}</div>
        </div>
      </div>
    </section>

    <!-- 热门分类 -->
    <section class="max-w-7xl mx-auto px-6 py-16">
      <div class="flex items-end justify-between mb-8">
        <div>
          <h2 class="text-2xl md:text-3xl font-bold text-slate-900">热门品类</h2>
          <p class="text-slate-500 mt-1 text-sm">按应用场景与规格快速定位</p>
        </div>
        <router-link to="/goods" class="text-brand text-sm font-medium hover:underline">查看全部 →</router-link>
      </div>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <router-link
          v-for="c in categories"
          :key="c.id"
          :to="`/goods?cate=${c.id}`"
          class="group bg-white border border-slate-200 rounded-2xl p-6 text-center hover:border-brand hover:shadow-lg transition-all"
        >
          <div class="text-3xl mb-3">{{ c.icon || '🔧' }}</div>
          <div class="font-medium text-slate-800 group-hover:text-brand">{{ c.name }}</div>
        </router-link>
      </div>
    </section>

    <!-- 精选产品 -->
    <section class="bg-white py-16">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex items-end justify-between mb-8">
          <div>
            <h2 class="text-2xl md:text-3xl font-bold text-slate-900">精选产品</h2>
            <p class="text-slate-500 mt-1 text-sm">厂家直供，现货充足</p>
          </div>
          <router-link to="/goods" class="text-brand text-sm font-medium hover:underline">更多产品 →</router-link>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-5">
          <router-link
            v-for="g in featured"
            :key="g.id"
            :to="`/goods/${g.id}`"
            class="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-brand hover:shadow-xl transition-all"
          >
            <div class="aspect-square bg-slate-50 flex items-center justify-center overflow-hidden">
              <img :src="imgUrl(g.slider_image)" :alt="g.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform" />
            </div>
            <div class="p-4">
              <div class="text-sm text-slate-700 line-clamp-2 h-10 leading-5">{{ g.name }}</div>
              <div class="mt-2 flex items-baseline gap-2">
                <span class="text-brand font-bold">¥{{ Number(g.price).toFixed(2) }}</span>
                <span v-if="g.original_price" class="text-xs text-slate-400 line-through">{{ g.original_price }}</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- 平台优势 -->
    <section class="max-w-7xl mx-auto px-6 py-16">
      <h2 class="text-2xl md:text-3xl font-bold text-slate-900 text-center mb-12">为什么选择我们</h2>
      <div class="grid md:grid-cols-3 gap-6">
        <div v-for="a in advantages" :key="a.title" class="bg-white border border-slate-200 rounded-2xl p-8 hover:shadow-lg transition-shadow">
          <div class="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center text-2xl mb-4">{{ a.icon }}</div>
          <h3 class="font-semibold text-slate-900 text-lg">{{ a.title }}</h3>
          <p class="mt-2 text-sm text-slate-500 leading-relaxed">{{ a.desc }}</p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="max-w-7xl mx-auto px-6 pb-20">
      <div class="bg-gradient-to-r from-brand to-brand-dark rounded-3xl p-12 text-center text-white">
        <h3 class="text-2xl md:text-3xl font-bold">有特殊采购需求？</h3>
        <p class="mt-3 text-white/80">提交询价单，专属客服 1 小时内响应报价</p>
        <router-link to="/purchase" class="inline-block mt-6 px-8 py-3 bg-white text-brand font-medium rounded-xl hover:shadow-lg transition-shadow">
          立即询价
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../../api'
import { imgUrl } from '../../api/image'

const keyword = ref('')
const categories = ref([])
const featured = ref([])

const stats = [
  { v: '10K+', k: '现货型号' },
  { v: '8', k: '大品类' },
  { v: '99%', k: '准时交付' },
  { v: '24h', k: '快速响应' },
]

const advantages = [
  { icon: '🏭', title: '厂家直供', desc: '源头厂商合作，去除中间环节，价格透明更优惠。' },
  { icon: '📦', title: '现货充足', desc: '常用型号常备库存，支持一件代发，快速出货。' },
  { icon: '🛡️', title: '品质保障', desc: '原厂原装正品，提供规格书与质量检测，售后无忧。' },
]

function goSearch() {
  window.location.href = '/portal/goods?keyword=' + encodeURIComponent(keyword.value)
}

onMounted(async () => {
  try {
    const cates = await api.get('/goods_cate/index')
    categories.value = cates.filter((c) => c.level === 1).slice(0, 8)
  } catch { /* 分类加载失败忽略 */ }

  try {
    featured.value = await api.get('/goods/getRecommendGoods')
  } catch { /* 精选加载失败忽略 */ }
})
</script>
