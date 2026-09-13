<template>
  <div>
    <section class="section">
      <form class="search-bar" @submit.prevent="doSearch">
        <input v-model="kw" type="text" placeholder="搜索型号 / 料号 / 商品名" />
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <div v-if="keyword" class="muted result-tip">“{{ keyword }}” 共 {{ total }} 条结果</div>
    </section>

    <section class="section">
      <div class="grid grid-5">
        <GoodsCard v-for="g in list" :key="g.id" :goods="g" />
      </div>
      <div v-if="keyword && !list.length" class="empty">没有找到相关商品</div>
      <div v-if="!keyword" class="empty">请输入关键词开始搜索</div>
      <Pagination v-if="lastPage > 1" :page="page" :last-page="lastPage" @change="go" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { apiPost } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()
const keyword = computed(() => String(route.query.keyword || '').trim())
const page = computed(() => Number(route.query.page || 1))
const kw = ref(keyword.value)

const { data } = await useAsyncData(
  () => `search-${keyword.value}-${page.value}`,
  async () => {
    if (!keyword.value) return { list: [], total: 0, lastPage: 1 }
    // search 接口直接返回分页对象（无 code 包裹）
    const res: any = await apiPost('/api/index/search', { keyword: keyword.value, page: page.value, limit: 20 })
    return { list: res?.data || [], total: res?.total || 0, lastPage: res?.last_page || 1 }
  },
  { watch: [keyword, page] }
)

const list = computed(() => data.value?.list || [])
const total = computed(() => data.value?.total || 0)
const lastPage = computed(() => data.value?.lastPage || 1)

function doSearch() {
  const k = kw.value.trim()
  if (!k) return
  router.push({ path: '/search', query: { keyword: k } })
}
function go(p: number) {
  router.push({ path: '/search', query: { keyword: keyword.value, page: p } })
}
useHead(() => ({ title: keyword.value ? `搜索：${keyword.value}` : '搜索 - 电子元器件之家' }))
</script>

<style scoped>
.search-bar { display: flex; max-width: 640px; }
.search-bar input { flex: 1; height: 40px; padding: 0 12px; border: 1px solid var(--border); border-right: none; border-radius: var(--radius) 0 0 var(--radius); outline: none; }
.search-bar .btn { border-radius: 0 var(--radius) var(--radius) 0; height: 40px; }
.result-tip { margin-top: 10px; }
.empty { color: var(--text-3); padding: 24px 0; text-align: center; }
</style>
