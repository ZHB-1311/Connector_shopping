<template>
  <div class="integral-page">
    <section class="section banner">
      <div>
        <h1>积分商城</h1>
        <p class="muted">可用积分：<b class="price">{{ integral }}</b></p>
      </div>
      <button class="btn btn-primary" @click="sign">每日签到</button>
    </section>

    <section class="section">
      <div class="cate-bar">
        <NuxtLink to="/integral" class="chip" :class="{ on: !cid }">全部</NuxtLink>
        <NuxtLink v-for="c in clist" :key="c.id" :to="`/integral?cid=${c.id}`" class="chip" :class="{ on: cid === c.id }">{{ c.name }}</NuxtLink>
      </div>
      <div v-if="list.length" class="grid grid-4">
        <div v-for="g in list" :key="g.id" class="integral-card">
          <div class="thumb"><img :src="g.image || firstImage(g.slider_image)" :alt="g.name" /></div>
          <div class="body">
            <div class="name">{{ g.name }}</div>
            <div class="foot">
              <span class="price">{{ g.integral }} 积分</span>
              <button class="btn btn-primary" @click="exchange(g)">兑换</button>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty">暂无积分商品</div>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { loggedIn, fetchUser } = useAuth()
const { user } = useAuth()
const cid = computed(() => Number(route.query.cid || 0))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const integral = computed(() => user.value?.integral ?? 0)

async function load() {
  try {
    const d = await apiGet<any>('/api/webIntegral/index', { cid: cid.value })
    const p = d.list
    list.value = p?.data || p || []
    clist.value = d.clist || []
  } catch {
    list.value = []
  }
}

async function sign() {
  if (!loggedIn.value) return navigateTo('/login?redirect=/integral')
  try {
    const r: any = await apiPost('/api/webIntegral/sign')
    alert(r?.msg || '签到成功')
    await fetchUser(true)
  } catch (e: any) {
    alert(e?.message || '签到失败')
  }
}

async function exchange(g: any) {
  if (!loggedIn.value) return navigateTo('/login?redirect=/integral')
  if (!confirm(`确认使用 ${g.integral} 积分兑换「${g.name}」？`)) return
  try {
    const r: any = await apiPost('/api/webIntegral/exchange', { id: g.id, num: 1 })
    alert(r?.msg || '兑换成功')
    await fetchUser(true)
  } catch (e: any) {
    alert(e?.message || '兑换失败')
  }
}

useHead({ title: '积分商城 - 电子元器件之家' })
await load()
watch(cid, load)
</script>

<style scoped>
.banner { display: flex; align-items: center; justify-content: space-between; background: linear-gradient(90deg, #fff3f5, #fff); }
.banner h1 { margin: 0 0 6px; font-size: 22px; }
.cate-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.chip { padding: 4px 12px; border: 1px solid var(--border); border-radius: 14px; font-size: 13px; }
.chip.on { background: var(--primary); color: #fff; border-color: var(--primary); }
.integral-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.integral-card .thumb { aspect-ratio: 1/1; background: #fafafa; }
.integral-card .thumb img { width: 100%; height: 100%; object-fit: contain; }
.integral-card .body { padding: 10px; }
.integral-card .name { font-size: 13px; height: 38px; overflow: hidden; }
.integral-card .foot { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
.integral-card .btn { padding: 4px 12px; font-size: 12px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
