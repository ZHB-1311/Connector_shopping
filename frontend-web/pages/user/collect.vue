<template>
  <div class="panel">
    <h2 class="blk-title">我的收藏</h2>
    <div v-if="list.length" class="grid grid-4">
      <div v-for="c in list" :key="c.id" class="collect-card">
        <NuxtLink :to="`/goods/${c.goods_id}`" class="thumb">
          <img :src="c.goods_pic || c.image" :alt="c.goods_name" />
        </NuxtLink>
        <div class="body">
          <NuxtLink :to="`/goods/${c.goods_id}`" class="name">{{ c.goods_name || c.name }}</NuxtLink>
          <div class="price">¥{{ c.price }}</div>
          <button class="btn" @click="remove(c)">取消收藏</button>
        </div>
      </div>
    </div>
    <div v-else class="empty">还没有收藏商品</div>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/userCollect/myCollect', { page: page.value, limit: 20 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
async function remove(c: any) {
  try {
    await apiGet('/api/userCollect/remove', { id: c.id })
    list.value = list.value.filter((x) => x.id !== c.id)
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '我的收藏 - 电子元器件之家' })
await load()
watch(page, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.collect-card { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.collect-card .thumb { display: block; aspect-ratio: 1/1; background: #fafafa; }
.collect-card .thumb img { width: 100%; height: 100%; object-fit: contain; }
.collect-card .body { padding: 10px; display: flex; flex-direction: column; gap: 6px; }
.collect-card .name { font-size: 13px; height: 38px; overflow: hidden; }
.collect-card .btn { font-size: 12px; padding: 4px 10px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
