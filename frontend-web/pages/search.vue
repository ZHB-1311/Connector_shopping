<template>
  <div class="search-page">
    <div class="search-head">
      <h1>“{{ keyword }}” 的搜索结果</h1>
      <span class="muted">共 {{ total }} 件商品</span>
    </div>

    <div v-if="list.length" class="grid grid-4">
      <NuxtLink v-for="g in list" :key="g.id" :to="`/goods/${g.id}`" class="goods-card">
        <div class="thumb"><img :src="firstImage(g.slider_image)" :alt="g.name" /></div>
        <div class="body">
          <div class="name" v-html="g.name" />
          <div class="sku" v-html="g.sku" />
          <div class="foot">
            <span class="price">¥{{ g.price }}</span>
            <span class="muted">销量 {{ g.sales || 0 }}</span>
          </div>
        </div>
      </NuxtLink>
    </div>
    <div v-else class="empty">没有找到相关商品，试试其它关键词</div>

    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const keyword = computed(() => String(route.query.keyword || route.query.keywords || '').trim())
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)

async function load() {
  if (!keyword.value) {
    list.value = []
    return
  }
  try {
    const d = await apiGet<any>('/api/webCate/search', { keywords: keyword.value, limit: 40, page: page.value })
    if (d?.goods_id) {
      await navigateTo(`/goods/${d.goods_id}`)
      return
    }
    if (d?.seller_id) {
      await navigateTo(`/store/${d.seller_id}`)
      return
    }
    const p = d?.goods_list
    list.value = p?.data || []
    total.value = p?.total || 0
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}

function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

useHead(() => ({ title: keyword.value ? `${keyword.value} - 搜索结果` : '搜索' }))
await load()
watch(() => route.query, load)
</script>

<style scoped>
.search-page { background: #fff; border-radius: var(--radius); padding: 18px; }
.search-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 16px; }
.search-head h1 { font-size: 20px; margin: 0; }
.empty { text-align: center; color: var(--text-3); padding: 70px 0; }
.name :deep(.fbg-s), .sku :deep(.fbg-s) { color: var(--primary); font-weight: 700; }
</style>
