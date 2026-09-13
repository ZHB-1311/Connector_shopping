<template>
  <div class="purchase-page">
    <section class="section">
      <h2 class="section-title">求购大厅</h2>
      <div class="cate-bar">
        <NuxtLink to="/purchase" class="chip" :class="{ on: !cid }">全部</NuxtLink>
        <NuxtLink v-for="c in clist" :key="c.id" :to="`/purchase?cid=${c.id}`" class="chip" :class="{ on: cid === c.id }">{{ c.name }}</NuxtLink>
      </div>
      <ul v-if="list.length" class="pur-list">
        <li v-for="p in list" :key="p.id">
          <div class="p-main">
            <NuxtLink :to="`/purchase/${p.id}`" class="title">{{ p.title }}</NuxtLink>
            <div class="muted meta">
              {{ p.province || '' }} {{ p.city || '' }} · {{ p.name }} · {{ (p.ctime || '').slice(0, 10) }}
            </div>
          </div>
          <NuxtLink :to="`/purchase/${p.id}`" class="btn">我要报价</NuxtLink>
        </li>
      </ul>
      <div v-else class="empty">暂无求购信息</div>
      <Pagination :page="page" :last-page="lastPage" @change="go" />
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const clist = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/webPurchase/index', { cid: cid.value, page: page.value, limit: 20 })
    const p = d.list
    list.value = p?.data || p || []
    lastPage.value = p?.last_page || 1
    clist.value = d.clist || []
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}
useHead({ title: '求购大厅 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.cate-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.chip { padding: 4px 12px; border: 1px solid var(--border); border-radius: 14px; font-size: 13px; }
.chip.on { background: var(--primary); color: #fff; border-color: var(--primary); }
.pur-list { list-style: none; margin: 0; padding: 0; }
.pur-list li { display: flex; align-items: center; gap: 16px; padding: 14px 0; border-bottom: 1px dashed var(--border); }
.p-main { flex: 1; }
.title { font-size: 15px; font-weight: 600; }
.meta { font-size: 12px; margin-top: 4px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
