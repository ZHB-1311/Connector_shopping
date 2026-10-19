<template>
  <div class="mk-page">
    <!-- 面包屑 -->
    <div class="mk-bar">
      <div class="container mk-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="mk-bar__sep">&gt;</span>
        <span class="mk-bar__cur">供应求购</span>
      </div>
    </div>

    <div class="container">
      <!-- M5 使用说明 -->
      <section class="mk-sec mk-how">
        <h2 class="mk-how__ttl">如何使用供应求购</h2>
        <ol class="mk-steps">
          <li class="mk-step">
            <span class="mk-step__no">01</span>
            <h3>发布信息</h3>
            <p>登录后发布出售或求购，填写型号、数量与价格，发布即公开。</p>
          </li>
          <li class="mk-step">
            <span class="mk-step__no">02</span>
            <h3>公开联系方式</h3>
            <p>发布者可选择公开手机 / 微信 / QQ / 邮箱，详情页仅展示公开项。</p>
          </li>
          <li class="mk-step">
            <span class="mk-step__no">03</span>
            <h3>线下直接联系</h3>
            <p>买卖双方通过公开联系方式自行沟通、核实与成交，平台不参与交易。</p>
          </li>
        </ol>
      </section>

      <!-- M1 Hero -->
      <header class="mk-hero">
        <div class="mk-hero__main">
          <p class="mk-hero__eyebrow">SUPPLY &amp; PURCHASE</p>
          <h1 class="mk-hero__ttl">供应求购</h1>
          <p class="mk-hero__sub">用户出售 · 用户求购 · 平台自营清仓</p>
          <div class="mk-hero__acts">
            <button class="mk-hero__cta" type="button" @click="goPublish('sale')">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              发布出售
            </button>
            <button class="mk-hero__cta is-ghost" type="button" @click="goPublish('purchase')">发布求购</button>
            <button v-if="summary.clearance_count > 0" class="mk-hero__stat" type="button" @click="scrollToClearance">
              清仓在售 <b>{{ summary.clearance_count }}</b> 件
              <template v-if="summary.lowest_discount_text"> · 低至 <b>{{ summary.lowest_discount_text }}</b></template>
            </button>
          </div>
        </div>
        <div class="mk-hero__side">
          <form class="mk-srh" @submit.prevent="onSearch">
            <select v-model="scope" class="mk-srh__scope" aria-label="搜索范围">
              <option value="all">全部</option>
              <option value="sale">出售</option>
              <option value="purchase">求购</option>
              <option value="clearance">清仓</option>
            </select>
            <input v-model.trim="keyword" class="mk-srh__input" type="text" placeholder="搜索名称 / 型号 / 品牌" />
            <button class="mk-srh__btn" type="submit">搜索</button>
          </form>
          <p class="mk-hero__hint">游客可浏览 · 买卖双方通过公开联系方式直接联系</p>
        </div>
      </header>

      <!-- M2 清仓甩卖 -->
      <section id="mk-clearance" class="mk-sec">
        <div class="mk-sec__hd">
          <div class="mk-sec__title">
            <h2>清仓甩卖</h2>
            <span class="mk-sec__meta" v-if="clearance.total">
              在售 {{ clearance.total }} 件
              <template v-if="summary.lowest_discount_text"> · 低至 {{ summary.lowest_discount_text }}</template>
            </span>
          </div>
          <NuxtLink class="mk-sec__more" to="/clearance">查看全部 →</NuxtLink>
        </div>

        <div class="mk-filter">
          <div class="mk-filter__chips">
            <button v-for="f in quickFilters" :key="f.key" class="mk-chip" :class="{ 'is-on': quick === f.key }" type="button" @click="setQuick(f.key)">
              {{ f.label }}
            </button>
          </div>
          <select v-model="clearCate" class="mk-select" @change="loadClearance">
            <option value="0">全部分类</option>
            <option v-for="c in clearance.filters.cates" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
          </select>
        </div>

        <div v-if="clearanceError" class="mk-error">
          清仓商品加载失败，请稍后重试
          <button type="button" @click="loadClearance">重试</button>
        </div>
        <div v-else-if="clearanceLoading && !clearance.list.length" class="mk-grid">
          <div v-for="i in 8" :key="i" class="mk-skeleton"></div>
        </div>
        <div v-else-if="clearance.list.length" class="mk-grid">
          <ClearanceCard v-for="item in clearance.list" :key="item.id" :item="item" />
        </div>
        <div v-else class="mk-empty">
          <p>暂无清仓商品</p>
          <NuxtLink class="mk-empty__btn" to="/cate/cates">去逛逛其他商品</NuxtLink>
        </div>
      </section>

      <!-- M3 用户出售 -->
      <section class="mk-sec mk-sec--sale">
        <div class="mk-sec__hd">
          <div class="mk-sec__title">
            <h2>最新用户出售</h2>
            <span v-if="summary.sale_open > 0" class="mk-sec__meta">在售 {{ summary.sale_open }} 条</span>
          </div>
          <NuxtLink class="mk-sec__more" to="/market/sale">查看全部 →</NuxtLink>
        </div>

        <div v-if="saleError" class="mk-error">
          出售信息加载失败
          <button type="button" @click="loadSale">重试</button>
        </div>
        <div v-else-if="saleLoading && !sale.list.length" class="mk-grid">
          <div v-for="i in 4" :key="i" class="mk-skeleton"></div>
        </div>
        <div v-else-if="sale.list.length" class="mk-grid">
          <MarketSaleCard v-for="item in sale.list" :key="item.id" :item="item" />
        </div>
        <div v-else class="mk-empty">
          <p>还没有用户出售信息，发布第一条</p>
          <NuxtLink class="mk-empty__btn" to="/market/sale/publish">发布出售</NuxtLink>
        </div>
      </section>

      <!-- M4 最新求购 -->
      <section class="mk-sec mk-sec--purchase">
        <div class="mk-sec__hd">
          <div class="mk-sec__title">
            <h2>最新采购需求</h2>
            <span v-if="summary.purchase_open > 0" class="mk-sec__meta">求购中 {{ summary.purchase_open }} 条</span>
          </div>
          <NuxtLink class="mk-sec__more" to="/purchase">查看全部 →</NuxtLink>
        </div>

        <div v-if="purchaseError" class="mk-error">
          采购需求加载失败
          <button type="button" @click="loadPurchase">重试</button>
        </div>
        <ul v-else-if="purchase.list.length" class="mk-plist">
          <li v-for="p in purchase.list" :key="p.id" class="mk-prow">
            <div class="mk-prow__main">
              <NuxtLink class="mk-prow__ttl" :to="`/purchase/${p.id}`">{{ p.title }}</NuxtLink>
              <div class="mk-prow__meta">
                <span>{{ p.cate_name || '未分类' }}</span>
                <span>数量 {{ p.qty }}{{ p.unit || '个' }}</span>
                <span class="mk-prow__budget">{{ budgetText(p) }}</span>
                <span>{{ relTime(p.creat_time) }}</span>
              </div>
            </div>
            <NuxtLink v-if="p.is_owner" class="mk-prow__btn is-manage" to="/user/market/purchase">管理</NuxtLink>
            <NuxtLink v-else class="mk-prow__btn" :to="`/purchase/${p.id}`">查看联系方式</NuxtLink>
          </li>
        </ul>
        <div v-else-if="purchaseLoading" class="mk-skeleton mk-skeleton--row"></div>
        <div v-else class="mk-empty">
          <p>还没有开放的求购需求，发布第一条</p>
          <NuxtLink class="mk-empty__btn" to="/purchase/publish">发布求购</NuxtLink>
        </div>
      </section>

    </div>
  </div>
</template>

<script setup lang="ts">
import { apiGet } from '~/composables/useApi'

const { loggedIn } = useAuth()

const summary = ref<any>({ clearance_count: 0, lowest_discount_text: '', purchase_open: 0, sale_open: 0 })
const clearance = reactive<any>({ list: [], total: 0, filters: { cates: [] } })
const sale = reactive<any>({ list: [], total: 0 })
const purchase = reactive<any>({ list: [], total: 0 })
const clearanceLoading = ref(false)
const saleLoading = ref(false)
const purchaseLoading = ref(false)
const clearanceError = ref(false)
const saleError = ref(false)
const purchaseError = ref(false)

const quick = ref<'all' | 'in' | 'featured'>('all')
const clearCate = ref('0')
const keyword = ref('')
const scope = ref<'all' | 'purchase' | 'clearance' | 'sale'>('all')

const quickFilters = [
  { key: 'all', label: '全部' },
  { key: 'in', label: '有货' },
  { key: 'featured', label: '精选' }
] as const

async function loadSummary() {
  try {
    const d: any = await apiGet('/api/webMarket/summary')
    summary.value = { ...summary.value, ...d }
  } catch {
    /* 统计失败不影响主体 */
  }
}

async function loadClearance() {
  clearanceLoading.value = true
  clearanceError.value = false
  try {
    const params: any = { limit: 8, page: 1 }
    if (quick.value === 'in') params.stock = 'in'
    if (quick.value === 'featured') params.featured = 1
    if (clearCate.value !== '0') params.cate_id = clearCate.value
    const d: any = await apiGet('/api/webClearance/index', params)
    clearance.list = d.list || []
    clearance.total = d.total || 0
    clearance.filters = d.filters || { cates: [] }
  } catch {
    clearanceError.value = true
    clearance.list = []
  } finally {
    clearanceLoading.value = false
  }
}

async function loadSale() {
  saleLoading.value = true
  saleError.value = false
  try {
    const d: any = await apiGet('/api/webMarket/saleIndex', { limit: 8, page: 1 })
    sale.list = d.list || []
    sale.total = d.total || 0
  } catch {
    saleError.value = true
    sale.list = []
  } finally {
    saleLoading.value = false
  }
}

async function loadPurchase() {
  purchaseLoading.value = true
  purchaseError.value = false
  try {
    const d: any = await apiGet('/api/webPurchase/index', { limit: 6, page: 1, sort: 'new' })
    purchase.list = d.list || []
    purchase.total = d.total || 0
  } catch {
    purchaseError.value = true
    purchase.list = []
  } finally {
    purchaseLoading.value = false
  }
}

function setQuick(key: 'all' | 'in' | 'featured') {
  quick.value = key
  loadClearance()
}

function scrollToClearance() {
  if (!import.meta.client) return
  document.getElementById('mk-clearance')?.scrollIntoView({ behavior: 'smooth' })
}

function goPublish(kind: 'sale' | 'purchase' = 'sale') {
  const target = kind === 'sale' ? '/market/sale/publish' : '/purchase/publish'
  navigateTo(loggedIn.value ? target : '/login?redirect=' + encodeURIComponent(target))
}

function onSearch() {
  const q = keyword.value
  if (!q) return
  if (scope.value === 'clearance') {
    navigateTo({ path: '/clearance', query: { keyword: q } })
  } else if (scope.value === 'sale') {
    navigateTo({ path: '/market/sale', query: { keyword: q } })
  } else if (scope.value === 'purchase') {
    navigateTo({ path: '/purchase', query: { keyword: q } })
  } else {
    navigateTo({ path: '/market/search', query: { keyword: q } })
  }
}

function budgetText(p: any) {
  const min = p.budget_min
  const max = p.budget_max
  if (min == null && max == null) return '预算面议'
  if (min != null && max != null) return `预算 ¥${min}–${max}`
  if (min != null) return `预算 ≥¥${min}`
  return `预算 ≤¥${max}`
}

function relTime(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - n)
  if (diff < 60) return '刚刚'
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)} 天前`
  const d = new Date(n * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

useHead({
  title: '供应求购 - 用户出售 / 求购 / 平台清仓 | 电子元器件之家',
  meta: [
    { name: 'description', content: '电子元器件之家供应求购：浏览用户出售与求购信息、平台自营清仓商品，通过公开联系方式直接联系发布者。' }
  ]
})

await Promise.all([loadSummary(), loadClearance(), loadSale(), loadPurchase()])
</script>

<style scoped>
.mk-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}
.mk-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.mk-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.mk-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.mk-bar__in a:hover {
  color: var(--c-accent);
}
.mk-bar__cur {
  color: var(--c-muted);
}

/* ---------- Hero ---------- */
.mk-hero {
  display: flex;
  align-items: stretch;
  gap: 24px;
  flex-wrap: wrap;
  margin-top: 16px;
  padding: 26px 30px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: linear-gradient(135deg, var(--c-card), var(--c-bg));
  box-shadow: var(--sh-soft);
}
.mk-hero__main {
  flex: 1 1 420px;
  min-width: 0;
}
.mk-hero__eyebrow {
  margin: 0 0 6px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.mk-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 30px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.mk-hero__sub {
  margin: 0 0 18px;
  color: var(--c-muted);
  font-size: 14px;
}
.mk-hero__acts {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.mk-hero__cta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 44px;
  padding: 0 24px;
  border: 0;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(10, 111, 214, 0.24);
  transition: var(--ease);
}
.mk-hero__cta svg {
  width: 15px;
  height: 15px;
}
.mk-hero__cta:hover {
  transform: translateY(-1px);
}
.mk-hero__cta.is-ghost {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow: none;
}
.mk-hero__stat {
  border: 0;
  background: transparent;
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13.5px;
  cursor: pointer;
}
.mk-hero__stat b {
  color: var(--c-hot);
  font-weight: 700;
}
.mk-hero__side {
  display: flex;
  flex: 0 1 400px;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  min-width: 280px;
}
.mk-srh {
  display: flex;
  align-items: center;
  height: 44px;
  padding: 0 4px 0 6px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.mk-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.mk-srh__scope {
  height: 30px;
  padding: 0 6px;
  border: 0;
  border-right: 1px solid var(--c-line-2);
  outline: none;
  background: transparent;
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
}
.mk-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 12px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 13.5px;
}
.mk-srh__btn {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.mk-srh__btn:hover {
  background: var(--c-accent-dark);
}
.mk-hero__hint {
  margin: 0;
  color: var(--c-label);
  font-size: 12px;
}

/* ---------- 区块 ---------- */
.mk-sec {
  margin-top: 22px;
  padding: 22px 24px 26px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.mk-sec__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}
.mk-sec__title {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}
.mk-sec__title h2 {
  margin: 0;
  color: var(--c-ink);
  font-size: 20px;
  font-weight: 800;
}
.mk-sec__meta {
  color: var(--c-label);
  font-size: 12.5px;
}
.mk-sec__more {
  flex: 0 0 auto;
  color: var(--c-accent);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
.mk-sec__more:hover {
  text-decoration: underline;
}
.mk-filter {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.mk-filter__chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.mk-chip {
  padding: 6px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease);
}
.mk-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.mk-chip.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.mk-select {
  height: 36px;
  padding: 0 30px 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
}

.mk-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.mk-skeleton {
  height: 268px;
  border-radius: var(--r-md);
  background: linear-gradient(90deg, var(--c-line-2) 25%, var(--c-bg) 37%, var(--c-line-2) 63%);
  background-size: 400% 100%;
  animation: mk-shimmer 1.4s ease infinite;
}
.mk-skeleton--row {
  height: 90px;
}
@keyframes mk-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
.mk-empty {
  padding: 56px 20px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-md);
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}
.mk-empty p {
  margin: 0 0 14px;
}
.mk-empty__btn {
  display: inline-block;
  padding: 8px 22px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13px;
  text-decoration: none;
}
.mk-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid var(--c-hot);
  border-radius: var(--r-sm);
  background: rgba(231, 76, 60, 0.06);
  color: var(--c-hot);
  font-size: 13px;
}
.mk-error button {
  padding: 4px 12px;
  border: 1px solid currentColor;
  border-radius: var(--r-xs);
  background: transparent;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
}

/* ---------- 求购 ---------- */
.mk-gate {
  padding: 40px 20px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-bg);
  text-align: center;
}
.mk-gate__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 16px;
  font-weight: 700;
}
.mk-gate__sub {
  margin: 0 0 18px;
  color: var(--c-label);
  font-size: 13px;
}
.mk-gate__btn {
  display: inline-block;
  padding: 9px 26px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
}
.mk-plist {
  margin: 0;
  padding: 0;
  list-style: none;
}
.mk-prow {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 14px 4px;
  border-bottom: 1px dashed var(--c-line-2);
}
.mk-prow:last-child {
  border-bottom: 0;
}
.mk-prow__main {
  flex: 1 1 auto;
  min-width: 0;
}
.mk-prow__ttl {
  display: block;
  overflow: hidden;
  color: var(--c-ink);
  font-size: 14.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.mk-prow__ttl:hover {
  color: var(--c-accent);
}
.mk-prow__meta {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 6px;
  color: var(--c-label);
  font-size: 12.5px;
}
.mk-prow__budget {
  color: var(--c-price);
  font-weight: 600;
}
.mk-prow__btn {
  flex: 0 0 auto;
  padding: 7px 18px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-pill);
  color: var(--c-accent);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.mk-prow__btn:hover {
  background: var(--c-accent);
  color: #fff;
}
.mk-prow__btn.is-manage {
  border-color: var(--c-line);
  color: var(--c-muted);
}
.mk-prow__btn.is-manage:hover {
  border-color: var(--c-accent);
  background: transparent;
  color: var(--c-accent);
}

/* ---------- 使用说明 ---------- */
.mk-how {
  background: var(--c-bg);
}
.mk-how__ttl {
  margin: 0 0 18px;
  color: var(--c-ink);
  font-size: 18px;
  font-weight: 800;
}
.mk-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.mk-step {
  position: relative;
  padding: 20px 20px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.mk-step__no {
  display: inline-block;
  margin-bottom: 10px;
  color: var(--c-accent);
  font-family: var(--font-mono);
  font-size: 22px;
  font-weight: 700;
  opacity: 0.5;
}
.mk-step h3 {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 15px;
  font-weight: 700;
}
.mk-step p {
  margin: 0;
  color: var(--c-muted);
  font-size: 13px;
  line-height: 1.7;
}

@media (max-width: 1199px) {
  .mk-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .mk-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .mk-steps {
    grid-template-columns: minmax(0, 1fr);
  }
  .mk-hero__side {
    flex: 1 1 100%;
  }
}
@media (max-width: 640px) {
  .mk-hero {
    padding: 20px 16px;
  }
  .mk-hero__ttl {
    font-size: 24px;
  }
  .mk-sec {
    padding: 16px;
  }
  .mk-grid {
    gap: 10px;
  }
  .mk-prow {
    flex-wrap: wrap;
    gap: 10px;
  }
}
</style>
