<template>
  <div class="max-w-7xl mx-auto px-6 py-12">
    <div class="text-center mb-12">
      <h1 class="text-3xl font-bold text-slate-900">供应链中心</h1>
      <p class="text-slate-500 mt-3">优质供应商与热门品类一览，助您高效选型与采购</p>
    </div>

    <div class="grid lg:grid-cols-2 gap-8">
      <!-- 供应商排行榜 -->
      <section class="bg-white border border-slate-200 rounded-2xl p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-semibold text-slate-900">🏆 供应商排行榜</h2>
          <span class="text-xs text-slate-400">按综合评分</span>
        </div>
        <div class="space-y-3">
          <div v-for="(s, i) in suppliers" :key="s.id" class="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50">
            <div class="w-7 text-center shrink-0">
              <span v-if="i < 3" class="text-lg">{{ ['🥇','🥈','🥉'][i] }}</span>
              <span v-else class="text-slate-400 font-medium">{{ i + 1 }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-slate-800 font-medium truncate">{{ s.supplier_name }}</div>
              <div class="text-xs text-slate-400 mt-0.5">
                <span class="text-amber-500">★ {{ s.avg_rating }}</span>
                <span class="mx-2">·</span>响应 {{ s.avg_response_time }}min
              </div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-semibold text-brand">{{ s.credibility }}</div>
              <div class="text-xs text-slate-400">信誉分</div>
            </div>
          </div>
        </div>
        <div v-if="!suppliers.length" class="text-center py-10 text-slate-400">暂无数据</div>
      </section>

      <!-- 热门品类 -->
      <section class="bg-white border border-slate-200 rounded-2xl p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-semibold text-slate-900">🔥 热门品类</h2>
          <span class="text-xs text-slate-400">按热度排序</span>
        </div>
        <div class="space-y-3">
          <div v-for="(c, i) in categories" :key="c.id" class="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50">
            <div class="w-7 text-center shrink-0">
              <span class="text-slate-400 font-medium">{{ i + 1 }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-slate-800 font-medium truncate">{{ c.name }}</div>
              <div class="text-xs text-slate-400 mt-0.5">{{ c.supplier_count || 0 }} 家供应商</div>
            </div>
            <router-link :to="`/goods?cate=${c.id}`" class="text-sm text-brand hover:underline shrink-0">选购 →</router-link>
          </div>
        </div>
        <div v-if="!categories.length" class="text-center py-10 text-slate-400">暂无数据</div>
      </section>
    </div>

    <!-- CTA -->
    <div class="mt-10 bg-gradient-to-r from-brand to-brand-dark rounded-3xl p-10 text-center text-white">
      <h3 class="text-2xl font-bold">需要对接优质供应商？</h3>
      <p class="mt-2 text-white/80">提交采购需求，我们为您匹配最合适的供应商</p>
      <router-link to="/purchase" class="inline-block mt-6 px-8 py-3 bg-white text-brand font-medium rounded-xl hover:shadow-lg transition-shadow">
        立即询价
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const suppliers = ref([])
const categories = ref([])

async function fetchJson(url) {
  try {
    const r = await fetch(url)
    const text = await r.text()
    const j = JSON.parse(text.replace(/^\uFEFF/, ''))
    return j.code === 1 ? (j.data || []) : []
  } catch {
    return []
  }
}

onMounted(async () => {
  suppliers.value = await fetchJson('/index/supply/getSupplierRanking')
  categories.value = await fetchJson('/index/supply/getCategoryHotRank')
})
</script>
