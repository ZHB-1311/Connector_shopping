<template>
  <div>
    <!-- 概览卡片 -->
    <div class="grid md:grid-cols-3 gap-4 mb-6">
      <div v-for="c in cards" :key="c.label" class="bg-white border border-slate-200 rounded-2xl p-6">
        <div class="text-slate-400 text-sm">{{ c.label }}</div>
        <div class="text-3xl font-bold text-slate-900 mt-2">{{ c.value }}</div>
      </div>
    </div>

    <div class="bg-white border border-slate-200 rounded-2xl p-8 text-center">
      <div class="text-5xl mb-4">👋</div>
      <h2 class="text-xl font-bold text-slate-900">欢迎使用元器件供应链管理后台</h2>
      <p class="text-slate-500 mt-2">从左侧菜单开始管理商品、采购询价与供应商</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminPost } from '../api'

const goodsCount = ref(0)
const purchaseCount = ref(0)
const supplyCount = ref(0)

const cards = ref([])

onMounted(async () => {
  try {
    const g = await adminPost('/goods/index', { limit: 1, name: '', sku: '', glm: '', cate_id: 0, tab_type: 1, type: 1 })
    goodsCount.value = g.goodsNum || 0
  } catch { /* ignore */ }
  try {
    const p = await adminPost('/purchase/index', { limit: 1, type: 0, cate_id: 0, name: '' })
    purchaseCount.value = p.list?.total || 0
  } catch { /* ignore */ }
  try {
    const s = await adminPost('/supply/index', { limit: 1, type: 0, cate_id: 0, name: '' })
    supplyCount.value = s.list?.total || 0
  } catch { /* ignore */ }
  cards.value = [
    { label: '商品总数', value: goodsCount.value },
    { label: '采购询价单', value: purchaseCount.value },
    { label: '供应信息', value: supplyCount.value },
  ]
})
</script>
