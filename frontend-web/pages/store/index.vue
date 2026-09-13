<template>
  <div class="store-street">
    <section class="section">
      <h2 class="section-title">店铺街</h2>
      <div v-if="stores.length" class="grid grid-4">
        <NuxtLink v-for="s in stores" :key="s.id" :to="`/store/${s.id}`" class="store-card">
          <img v-if="s.shop_logo" :src="s.shop_logo" :alt="s.name" class="logo" />
          <div class="name">{{ s.name }}</div>
          <div class="muted">关注 {{ s.follow_num || 0 }}</div>
        </NuxtLink>
      </div>
      <div v-else class="empty">暂无店铺</div>
      <Pagination :page="page" :last-page="lastPage" @change="go" />
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const stores = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/webStore/index', { page: page.value, limit: 20 })
    const p = d.slist
    stores.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    stores.value = []
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '店铺街 - 电子元器件之家' })
await load()
watch(page, load)
</script>

<style scoped>
.store-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.store-card .logo { width: 64px; height: 64px; object-fit: contain; }
.store-card .name { font-weight: 600; text-align: center; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
