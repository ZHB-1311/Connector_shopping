<template>
  <div>
    <section class="section">
      <div class="crumb">
        <NuxtLink to="/">首页</NuxtLink>
        <span>/</span>
        <span>{{ current?.name || '分类' }}</span>
      </div>
      <h1 class="section-title">{{ current?.name || '商品分类' }}</h1>
      <div v-if="children.length" class="chips">
        <NuxtLink v-for="c in children" :key="c.id" :to="`/cate/${c.id}`"
          class="chip" :class="{ active: String(c.id) === String(id) }">{{ c.name }}</NuxtLink>
      </div>
    </section>

    <section class="section">
      <div class="grid grid-5">
        <GoodsCard v-for="g in list" :key="g.id" :goods="g" />
      </div>
      <div v-if="!list.length" class="empty">该分类下暂无商品</div>
      <Pagination v-if="lastPage > 1" :page="page" :last-page="lastPage" @change="go" />
    </section>
  </div>
</template>

<script setup lang="ts">
import { apiGet } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()
const id = computed(() => route.params.id as string)
const page = computed(() => Number(route.query.page || 1))

const { data } = await useAsyncData(
  () => `cate-${id.value}-${page.value}`,
  async () => {
    const cates = await apiGet<any[]>('/api/goodsCate/index')
    const res = await apiGet<any>('/api/goods/getGoodsByCateInfo', { cate_id: id.value, page: page.value, limit: 20 })
    return { cates, res }
  },
  { watch: [id, page] }
)

const current = computed(() => (data.value?.cates || []).find((c: any) => String(c.id) === String(id.value)))
const children = computed(() => (data.value?.cates || []).filter((c: any) => String(c.pid) === String(id.value)))
const list = computed(() => data.value?.res?.data || [])
const lastPage = computed(() => data.value?.res?.last_page || 1)

function go(p: number) {
  router.push({ path: `/cate/${id.value}`, query: { page: p } })
}
useHead(() => ({ title: `${current.value?.name || '分类'} - 电子元器件之家` }))
</script>

<style scoped>
.crumb { color: var(--text-3); margin-bottom: 10px; display: flex; gap: 6px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; }
.chip { padding: 6px 14px; border: 1px solid var(--border); border-radius: 20px; font-size: 13px; }
.chip.active, .chip:hover { border-color: var(--primary); color: var(--primary); }
.empty { color: var(--text-3); padding: 24px 0; text-align: center; }
</style>
