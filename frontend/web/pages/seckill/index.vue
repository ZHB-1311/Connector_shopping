<template>
  <div class="sk-page">
    <div class="sk-bar">
      <div class="container sk-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="sk-bar__sep">&gt;</span>
        <span class="sk-bar__cur">促销产品</span>
      </div>
    </div>

    <div class="container sk-wrap">
      <!-- ============ 页头 ============ -->
      <header class="sk-hero">
        <div class="sk-hero__art" aria-hidden="true"></div>
        <div class="sk-hero__txt">
          <p class="sk-hero__eyebrow">FLASH SALE</p>
          <h1 class="sk-hero__ttl">促销产品</h1>
          <p class="sk-hero__sub">整点开抢 · 限量特价 · 售完即止</p>
        </div>
        <div class="sk-hero__now" v-if="activeTime">
          <span class="sk-hero__nowk">当前场次</span>
          <span class="sk-hero__nowv num">{{ timeRange(activeTime) }}</span>
          <span class="sk-hero__nows" :class="`is-s${timeStatus(activeTime)}`">{{ statusText(activeTime) }}</span>
        </div>
      </header>

      <!-- ============ 场次切换 ============ -->
      <nav class="sk-tabs">
        <button
          v-for="t in times"
          :key="t.id"
          type="button"
          class="sk-tab"
          :class="timeClass(t)"
          @click="setTime(t.id)"
        >
          <span class="sk-tab__t num">{{ timeRange(t) }}</span>
          <span class="sk-tab__s">{{ statusText(t) }}</span>
        </button>
        <p v-if="!times.length" class="sk-tabs__none">暂无秒杀场次</p>
      </nav>

      <!-- ============ 商品列表 ============ -->
      <section class="sk-sec">
        <header class="sk-sec__hd">
          <h2 class="u-section-title">秒杀商品</h2>
          <span class="sk-sec__hint">共 {{ total }} 件</span>
        </header>

        <div v-if="list.length" class="sk-grid">
          <article v-for="item in list" :key="item.id" class="sk-card">
            <span class="sk-card__flag">限时</span>

            <NuxtLink class="sk-card__pic" :to="`/seckill/${item.id}`">
              <img v-if="item.pic" :src="item.pic" :alt="item.name" loading="lazy" />
              <span v-else class="sk-card__ph">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              </span>
            </NuxtLink>

            <div class="sk-card__body">
              <NuxtLink class="sk-card__name" :to="`/seckill/${item.id}`" :title="item.name">{{ item.name }}</NuxtLink>

              <div class="sk-card__price">
                <span class="sk-card__cur"><i>¥</i><b class="num">{{ item.seckill_price }}</b></span>
                <del class="sk-card__old num">¥{{ item.original_price }}</del>
              </div>

              <div class="sk-card__meta">
                <span>限量 {{ item.stock }} 件</span>
                <span class="sk-card__pct">已抢 {{ percent(item) }}%</span>
              </div>

              <div class="sk-card__bar">
                <span class="sk-card__barin" :style="{ width: percent(item) + '%' }"></span>
              </div>

              <NuxtLink class="sk-card__btn" :to="`/seckill/${item.id}`">立即抢购</NuxtLink>
            </div>
          </article>
        </div>

        <p v-else class="sk-empty">本场次暂无秒杀商品，请切换其它场次</p>

        <div class="sk-pager">
          <Pagination v-if="lastPage > 1" :page="page" :last-page="lastPage" @change="goPage" />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('seckill')
useHead({ title: '限时秒杀 - 电子元器件之家' })

const route = useRoute()
const router = useRouter()

const limit = 40

const times = ref<any[]>([])
const list = ref<any[]>([])
const total = ref(0)
const activeId = ref(0)
const page = computed(() => Number(route.query.page || 1))
const lastPage = computed(() => Math.max(1, Math.ceil(total.value / limit)))

const activeTime = computed<any>(() => times.value.find((t: any) => t.id === activeId.value) || null)

function pad(n: number) {
  return String(n).padStart(2, '0')
}
function timeRange(t: any) {
  const start = Number(t.start_hour || 0)
  const end = start + Number(t.continue_hour || 0)
  return `${pad(start)}:00 - ${pad(end)}:00`
}
function timeStatus(t: any) {
  const now = new Date().getHours()
  const start = Number(t.start_hour || 0)
  const end = start + Number(t.continue_hour || 0)
  if (now >= start && now < end) return 2
  if (now >= end) return 3
  return 1
}
function statusText(t: any) {
  const s = timeStatus(t)
  return s === 2 ? '进行中' : s === 3 ? '已结束' : '未开始'
}
function timeClass(t: any) {
  const s = timeStatus(t)
  return {
    'is-on': activeId.value === t.id,
    'is-going': s === 2,
    'is-ended': s === 3,
    'is-future': s === 1
  }
}
function percent(item: any) {
  const stock = Number(item.stock || 0)
  if (!stock) return 0
  return Math.min(100, Math.round((Number(item.sales || 0) / stock) * 100))
}

async function loadTimes() {
  try {
    const d = await apiGet<any>('/api/webSeckill/index')
    times.value = d?.seckill_time || d?.data?.seckill_time || []
    const ongoing = times.value.find((t: any) => timeStatus(t) === 2)
    activeId.value = ongoing?.id || times.value[0]?.id || 0
  } catch {
    times.value = []
  }
}
async function loadList() {
  if (!activeId.value) return
  try {
    const d = await apiGet<any>('/api/webSeckill/list', {
      seckill_time_id: activeId.value,
      limit,
      page: page.value
    })
    list.value = d?.list || []
    total.value = Number(d?.total || 0)
  } catch {
    list.value = []
  }
}
function setTime(id: number) {
  activeId.value = id
  if (route.query.page) router.replace({ query: {} })
  loadList()
}
function goPage(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

await loadTimes()
await loadList()
watch(page, loadList)
</script>

<style scoped>
/* ==================== 促销产品 / 限时秒杀 ==================== */
.sk-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.sk-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.sk-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 13px;
}
.sk-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.sk-bar__in a:hover {
  color: var(--c-accent);
}
.sk-bar__sep {
  color: var(--c-line);
}
.sk-bar__cur {
  color: var(--c-muted);
}

.sk-wrap {
  margin-top: 20px;
}

/* ---------- 页头 ---------- */
.sk-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  padding: 26px 28px;
  margin-bottom: 16px;
  border-radius: var(--r-md);
  background: linear-gradient(120deg, #2a1109 0%, #3d1a0c 46%, #4a1f0d 100%);
  color: #fff;
  overflow: hidden;
  isolation: isolate;
}
.sk-hero__art {
  position: absolute;
  inset: 0;
  z-index: 0;
  background-image:
    radial-gradient(60% 120% at 88% 20%, rgba(249, 115, 22, 0.34) 0%, transparent 62%),
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 100% 100%, 40px 40px, 40px 40px;
}
.sk-hero__txt {
  position: relative;
  z-index: 1;
}
.sk-hero__eyebrow {
  margin: 0 0 4px;
  color: rgba(255, 255, 255, 0.55);
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.16em;
}
.sk-hero__ttl {
  margin: 0 0 8px;
  color: #fff;
  font-size: 28.5px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.sk-hero__sub {
  margin: 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
}
.sk-hero__now {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 14px 22px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: var(--r-sm);
  background: rgba(255, 255, 255, 0.07);
}
.sk-hero__nowk {
  color: rgba(255, 255, 255, 0.55);
  font-size: 12.5px;
}
.sk-hero__nowv {
  color: #fff;
  font-size: 22.5px;
  font-weight: 700;
  line-height: 1.2;
}
.sk-hero__nows {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.7);
}
.sk-hero__nows.is-s2 {
  color: #ffb020;
}
.sk-hero__nows.is-s3 {
  color: rgba(255, 255, 255, 0.45);
}

/* ---------- 场次 ---------- */
.sk-tabs {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 14px 18px;
  margin-bottom: 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.sk-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  min-width: 132px;
  padding: 9px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  font-family: inherit;
  cursor: pointer;
  transition: var(--ease);
}
.sk-tab:hover {
  border-color: var(--c-accent);
}
.sk-tab__t {
  color: var(--c-ink);
  font-size: 15.5px;
  font-weight: 700;
}
.sk-tab__s {
  color: var(--c-label);
  font-size: 12px;
}
.sk-tab.is-going .sk-tab__s {
  color: var(--c-hot);
}
.sk-tab.is-ended .sk-tab__t {
  color: var(--c-label);
}
.sk-tab.is-on {
  border-color: var(--c-hot);
  background: var(--c-hot);
  box-shadow: 0 6px 16px rgba(217, 45, 32, 0.24);
}
.sk-tab.is-on .sk-tab__t,
.sk-tab.is-on .sk-tab__s {
  color: #fff;
}
.sk-tabs__none {
  margin: 0;
  color: var(--c-label);
  font-size: 14px;
}

/* ---------- 商品 ---------- */
.sk-sec {
  padding: 22px 24px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.sk-sec__hd {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.sk-sec__hint {
  color: var(--c-label);
  font-size: 13px;
}
.sk-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
}
.sk-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  overflow: hidden;
  transition: var(--ease);
}
.sk-card:hover {
  border-color: var(--c-hot);
  box-shadow: var(--sh-soft-hover);
  transform: translateY(-3px);
}
.sk-card__flag {
  position: absolute;
  left: 10px;
  top: 10px;
  z-index: 2;
  padding: 2px 9px;
  border-radius: var(--r-xs);
  background: var(--c-hot);
  color: #fff;
  font-size: 11.5px;
  font-weight: 600;
}
.sk-card__pic {
  display: block;
  height: 190px;
  background: var(--c-bg);
  overflow: hidden;
}
.sk-card__pic img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  transition: transform 0.4s ease;
}
.sk-card:hover .sk-card__pic img {
  transform: scale(1.05);
}
.sk-card__ph {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--c-line);
}
.sk-card__ph svg {
  width: 40px;
  height: 40px;
}
.sk-card__body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  padding: 14px 16px 16px;
}
.sk-card__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 44px;
  color: var(--c-ink);
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.55;
  text-decoration: none;
  transition: color 0.18s ease;
}
.sk-card__name:hover {
  color: var(--c-accent);
}
.sk-card__price {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin: 12px 0 10px;
}
.sk-card__cur {
  display: inline-flex;
  align-items: baseline;
  color: var(--c-hot);
}
.sk-card__cur i {
  font-size: 12.5px;
  font-style: normal;
}
.sk-card__cur b {
  font-size: 24.5px;
  font-weight: 800;
  line-height: 1;
}
.sk-card__old {
  color: var(--c-label);
  font-size: 13px;
}
.sk-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--c-label);
  font-size: 12.5px;
}
.sk-card__pct {
  color: var(--c-hot);
}
.sk-card__bar {
  height: 6px;
  margin: 8px 0 14px;
  border-radius: var(--r-pill);
  background: var(--c-hot-soft);
  overflow: hidden;
}
.sk-card__barin {
  display: block;
  height: 100%;
  border-radius: var(--r-pill);
  background: linear-gradient(90deg, var(--c-hot), #f97316);
  transition: width 0.5s ease;
}
.sk-card__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  margin-top: auto;
  border-radius: var(--r-xs);
  background: linear-gradient(90deg, var(--c-hot), #f97316);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.sk-card__btn:hover {
  filter: brightness(1.06);
}
.sk-empty {
  padding: 80px 0;
  margin: 0;
  color: var(--c-label);
  font-size: 14.5px;
  text-align: center;
}
.sk-pager {
  margin-top: 24px;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1400px) {
  .sk-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 1100px) {
  .sk-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .sk-hero,
  .sk-sec {
    padding: 18px;
  }
  .sk-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .sk-tab {
    min-width: 110px;
    padding: 8px 12px;
  }
}
@media (max-width: 480px) {
  .sk-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
