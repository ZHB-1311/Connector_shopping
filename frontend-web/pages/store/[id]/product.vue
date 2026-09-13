<template>
  <section class="section">
    <div class="cate-bar">
      <span class="chip" :class="{ on: !cid }" @click="setCate(0)">全部</span>
      <span v-for="c in cates" :key="c.id" class="chip" :class="{ on: cid === c.id }" @click="setCate(c.id)">{{ c.name }}</span>
    </div>
    <div v-if="list.length" class="grid grid-4">
      <GoodsCard v-for="g in list" :key="g.id" :goods="g" />
    </div>
    <div v-else class="empty">暂无商品</div>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </section>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))
const cid = computed(() => Number(route.query.cid || 0))

const list = ref<any[]>([])
const cates = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/webStore/product', { id: id.value, page: page.value, limit: 40, cid: cid.value })
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    cates.value = d.clist || []
  } catch {
    list.value = []
  }
}
function setCate(v: number) {
  router.push({ query: { ...route.query, cid: v || undefined, page: 1 } })
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}
await load()
watch(() => route.query, load)
</script>

<style scoped>
.cate-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.chip { padding: 4px 12px; border: 1px solid var(--border); border-radius: 14px; font-size: 13px; cursor: pointer; }
.chip.on { background: var(--primary); color: #fff; border-color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
