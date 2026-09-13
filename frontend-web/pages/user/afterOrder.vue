<template>
  <div class="panel">
    <h2 class="blk-title">退款/售后</h2>
    <div v-if="list.length" class="refunds">
      <div v-for="r in list" :key="r.id" class="refund">
        <div class="head">
          <span class="muted">退款单号：{{ r.refund_no || r.id }}</span>
          <span class="status">{{ r.status_txt || '' }}</span>
        </div>
        <div class="goods">
          <div v-for="g in r.goodsList || []" :key="g.id" class="g-item">
            <img :src="firstImage(g.slider_image || g.image)" alt="" />
            <div class="g-info">
              <div class="g-name">{{ g.name }}</div>
              <div class="muted">× {{ g.num }}</div>
            </div>
          </div>
        </div>
        <div class="foot">
          <span>退款金额 <b class="price">¥{{ r.refund_price }}</b></span>
          <NuxtLink :to="`/user/refund/${r.id}`" class="btn">查看详情</NuxtLink>
        </div>
      </div>
    </div>
    <div v-else class="empty">暂无售后记录</div>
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
    const d = await apiGet<any>('/api/orderRefund/index', { page: page.value, limit: 10 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '退款/售后 - 电子元器件之家' })
await load()
watch(page, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.refund { border: 1px solid var(--border); border-radius: var(--radius); margin-bottom: 14px; }
.refund .head { display: flex; justify-content: space-between; padding: 10px 14px; background: #fafafa; font-size: 13px; }
.refund .head .status { color: var(--primary); }
.goods { padding: 6px 14px; }
.g-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px dashed var(--border); }
.g-item:last-child { border-bottom: none; }
.g-item img { width: 56px; height: 56px; object-fit: contain; border: 1px solid var(--border); border-radius: 4px; }
.refund .foot { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-top: 1px solid var(--border); }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
