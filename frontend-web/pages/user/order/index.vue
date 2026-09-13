<template>
  <div class="panel">
    <div class="tabs">
      <span v-for="t in tabs" :key="t.value" class="tab" :class="{ on: status === t.value }" @click="setStatus(t.value)">{{ t.label }}</span>
    </div>

    <div v-if="list.length" class="orders">
      <div v-for="o in list" :key="o.id" class="order">
        <div class="head">
          <span class="muted">{{ o.create_time }}</span>
          <span class="muted">订单号：{{ o.order_no }}</span>
          <span class="status">{{ o.status_txt || statusText(o.status) }}</span>
        </div>
        <div class="goods">
          <div v-for="g in o.detail || []" :key="g.id" class="g-item">
            <img :src="firstImage(g.slider_image || g.image)" alt="" />
            <div class="g-info">
              <div class="g-name">{{ g.name }}</div>
              <div class="muted">× {{ g.num }}</div>
            </div>
            <div class="price">¥{{ g.price }}</div>
          </div>
        </div>
        <div class="foot">
          <span>实付 <b class="price">¥{{ o.pay_price }}</b></span>
          <div class="actions">
            <NuxtLink :to="`/user/order/${o.id}`" class="btn">订单详情</NuxtLink>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="empty">暂无订单</div>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const status = computed(() => (route.query.status !== undefined ? Number(route.query.status) : -1))
const page = computed(() => Number(route.query.page || 1))

const tabs = [
  { label: '全部', value: -1 },
  { label: '待付款', value: 0 },
  { label: '待发货', value: 1 },
  { label: '待收货', value: 2 },
  { label: '已完成', value: 3 }
]
const list = ref<any[]>([])
const lastPage = ref(1)

function statusText(s: number) {
  return ['待付款', '待发货', '待收货', '已完成'][s] || ''
}
function setStatus(v: number) {
  router.push({ query: { status: v === -1 ? undefined : v, page: undefined } })
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

async function load() {
  try {
    const d = await apiGet<any>('/api/userOrder/index', { status: status.value, page: page.value, limit: 10 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
useHead({ title: '我的订单 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.tabs { display: flex; gap: 6px; border-bottom: 1px solid var(--border); margin-bottom: 16px; }
.tab { padding: 10px 16px; cursor: pointer; color: var(--text-2); border-bottom: 2px solid transparent; }
.tab.on { color: var(--primary); border-color: var(--primary); font-weight: 600; }
.order { border: 1px solid var(--border); border-radius: var(--radius); margin-bottom: 14px; }
.order .head { display: flex; gap: 20px; padding: 10px 14px; background: #fafafa; font-size: 13px; }
.order .head .status { margin-left: auto; color: var(--primary); }
.goods { padding: 6px 14px; }
.g-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px dashed var(--border); }
.g-item:last-child { border-bottom: none; }
.g-item img { width: 56px; height: 56px; object-fit: contain; border: 1px solid var(--border); border-radius: 4px; }
.g-info { flex: 1; }
.g-name { font-size: 13px; }
.order .foot { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-top: 1px solid var(--border); }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
