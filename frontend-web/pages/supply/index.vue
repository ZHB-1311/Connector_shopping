<template>
  <div class="supply-page">
    <section class="section">
      <h2 class="section-title">供货中心</h2>
      <div class="cate-bar">
        <NuxtLink to="/supply" class="chip" :class="{ on: !cateId }">全部</NuxtLink>
        <NuxtLink v-for="c in parentCates" :key="c.id" :to="`/supply?cate_id=${c.id}`" class="chip" :class="{ on: cateId === c.id }">{{ c.name }}</NuxtLink>
      </div>
      <ul v-if="list.length" class="sup-list">
        <li v-for="s in list" :key="s.id">
          <NuxtLink :to="`/supply/${s.id}`" class="thumb">
            <img :src="firstImage(s.pics)" :alt="s.title" />
          </NuxtLink>
          <div class="main">
            <NuxtLink :to="`/supply/${s.id}`" class="title">{{ s.title }}</NuxtLink>
            <div class="muted">{{ (s.ctime || '').slice(0, 10) }} · 数量 {{ s.num }}</div>
          </div>
          <div class="price">¥{{ s.price }}</div>
        </li>
      </ul>
      <div v-else class="empty">暂无供货信息</div>
      <Pagination :page="page" :last-page="lastPage" @change="go" />
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const cateId = computed(() => Number(route.query.cate_id || 0))
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const parentCates = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/webSupply/index', { cate_id: cateId.value, page: page.value, limit: 20 })
    const p = d.list
    list.value = p?.data || p || []
    lastPage.value = p?.last_page || 1
    parentCates.value = d.parentCategories || []
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}
useHead({ title: '供货中心 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.cate-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.chip { padding: 4px 12px; border: 1px solid var(--border); border-radius: 14px; font-size: 13px; }
.chip.on { background: var(--primary); color: #fff; border-color: var(--primary); }
.sup-list { list-style: none; margin: 0; padding: 0; }
.sup-list li { display: flex; align-items: center; gap: 16px; padding: 14px 0; border-bottom: 1px dashed var(--border); }
.sup-list .thumb { width: 80px; height: 80px; flex: none; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.sup-list .thumb img { width: 100%; height: 100%; object-fit: contain; }
.sup-list .main { flex: 1; }
.sup-list .title { font-size: 15px; font-weight: 600; }
.sup-list .price { font-size: 18px; color: var(--primary); font-weight: 700; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
