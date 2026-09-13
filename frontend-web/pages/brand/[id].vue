<template>
  <div class="brand-info">
    <section class="section head">
      <img v-if="info?.icon" :src="info.icon" :alt="info.name" class="logo" />
      <div>
        <h1>{{ info?.name || '品牌' }}</h1>
        <p class="muted">{{ info?.sub_name || '' }} {{ info?.enname || '' }}</p>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">品牌商品</h2>
      <div v-if="list.length" class="grid grid-4">
        <GoodsCard v-for="g in list" :key="g.id" :goods="g" />
      </div>
      <div v-else class="empty">暂无商品</div>
      <Pagination :page="page" :last-page="lastPage" @change="go" />
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))

const info = ref<any>(null)
const list = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/webBrand/info', { id: id.value, limit: 40, order: 'id desc', page: page.value })
    info.value = d.info
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    useHead({ title: `${info.value?.name || '品牌'} - 电子元器件之家` })
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
await load()
watch([id, page], load)
</script>

<style scoped>
.head { display: flex; align-items: center; gap: 18px; }
.head .logo { height: 56px; object-fit: contain; }
.head h1 { margin: 0; font-size: 22px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
