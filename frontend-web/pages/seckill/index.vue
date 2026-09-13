<template>
  <div class="seckill-page">
    <section class="section">
      <h2 class="section-title">限时秒杀</h2>
      <div class="time-bar">
        <span v-for="t in times" :key="t.id" class="chip" :class="{ on: timeId === t.id }" @click="setTime(t.id)">
          {{ (t.start_time || '').slice(11, 16) }} - {{ (t.end_time || '').slice(11, 16) }}
        </span>
      </div>
      <div v-if="list.length" class="grid grid-4">
        <NuxtLink v-for="g in list" :key="g.id" :to="`/seckill/${g.id}`" class="sk-card">
          <div class="thumb"><img :src="firstImage(g.pic)" :alt="g.name" /></div>
          <div class="body">
            <div class="name">{{ g.name }}</div>
            <div class="foot">
              <span class="price">¥{{ g.seckill_price }}</span>
              <span class="old">¥{{ g.original_price }}</span>
            </div>
            <div class="muted">库存 {{ g.stock }} · 已售 {{ g.sales }}</div>
          </div>
        </NuxtLink>
      </div>
      <div v-else class="empty">当前时段暂无秒杀商品</div>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const times = ref<any[]>([])
const list = ref<any[]>([])
const timeId = ref(Number(route.query.time || 0))

async function loadTimes() {
  try {
    const d = await apiGet<any>('/api/webSeckill/index')
    times.value = d?.seckill_time || []
    if (!timeId.value && times.value.length) timeId.value = times.value[0].id
  } catch {
    times.value = []
  }
}
async function loadList() {
  if (!timeId.value) return
  try {
    const d = await apiGet<any>('/api/webSeckill/list', { seckill_time_id: timeId.value, limit: 40 })
    list.value = d?.list || []
  } catch {
    list.value = []
  }
}
function setTime(id: number) {
  timeId.value = id
  router.replace({ query: { time: id } })
  loadList()
}
useHead({ title: '限时秒杀 - 电子元器件之家' })
await loadTimes()
await loadList()
</script>

<style scoped>
.time-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
.chip { padding: 6px 16px; border: 1px solid var(--border); border-radius: 16px; cursor: pointer; font-size: 13px; }
.chip.on { background: var(--primary); color: #fff; border-color: var(--primary); }
.sk-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.sk-card .thumb { aspect-ratio: 1/1; background: #fafafa; }
.sk-card .thumb img { width: 100%; height: 100%; object-fit: contain; }
.sk-card .body { padding: 10px; }
.sk-card .name { font-size: 13px; height: 38px; overflow: hidden; }
.sk-card .foot { display: flex; align-items: baseline; gap: 8px; margin: 6px 0; }
.sk-card .old { color: var(--text-3); text-decoration: line-through; font-size: 12px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
