<template>
  <div class="cl-page">
    <div class="cl-bar">
      <div class="container cl-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="cl-bar__sep">&gt;</span>
        <NuxtLink to="/market">二手市场</NuxtLink>
        <span class="cl-bar__sep">&gt;</span>
        <span class="cl-bar__cur">清仓甩卖</span>
      </div>
    </div>

    <div class="container">
      <header class="cl-hero">
        <div>
          <p class="cl-hero__eyebrow">CLEARANCE SALE</p>
          <h1 class="cl-hero__ttl">清仓甩卖</h1>
          <p class="cl-hero__sub">平台自营库存清仓 · 价格全局生效 · 数量有限</p>
        </div>
        <div class="cl-hero__stat" v-if="total > 0">
          共 <b>{{ total }}</b> 件
          <template v-if="lowestText"> · 低至 <b>{{ lowestText }}</b></template>
        </div>
      </header>

      <section class="cl-panel">
        <form class="cl-filters" @submit.prevent="applyFilter">
          <input v-model.trim="form.keyword" class="cl-input cl-input--kw" type="text" placeholder="搜索商品名称 / 料号" />
          <select v-model="form.cate_id" class="cl-input">
            <option value="">全部分类</option>
            <option v-for="c in cates" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
          </select>
          <select v-model="form.stock" class="cl-input">
            <option value="">全部库存</option>
            <option value="in">有货</option>
            <option value="out">已售罄</option>
          </select>
          <select v-model="form.sort" class="cl-input">
            <option value="">最新加入</option>
            <option value="featured">精选优先</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
          </select>
          <label class="cl-check">
            <input v-model="form.featured" type="checkbox" :true-value="1" :false-value="0" />
            仅看精选
          </label>
          <div class="cl-price">
            <input v-model="form.price_min" class="cl-input cl-input--price" type="number" min="0" placeholder="最低价" />
            <span>—</span>
            <input v-model="form.price_max" class="cl-input cl-input--price" type="number" min="0" placeholder="最高价" />
          </div>
          <button class="cl-btn" type="submit">筛选</button>
          <button class="cl-btn is-ghost" type="button" @click="resetFilter">重置</button>
        </form>
      </section>

      <div v-if="error" class="cl-error">
        商品加载失败，请稍后重试
        <button type="button" @click="load">重试</button>
      </div>
      <div v-else-if="loading" class="cl-grid">
        <div v-for="i in 8" :key="i" class="cl-skeleton"></div>
      </div>
      <div v-else-if="list.length" class="cl-grid">
        <ClearanceCard v-for="item in list" :key="item.id" :item="item" />
      </div>
      <div v-else class="cl-empty">
        <p>没有符合条件的清仓商品</p>
        <NuxtLink class="cl-empty__btn" to="/cate/cates">去逛逛其他商品</NuxtLink>
      </div>

      <footer v-if="lastPage > 1" class="cl-pager">
        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { apiGet } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()

const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const loading = ref(true)
const error = ref(false)
const cates = ref<any[]>([])
const lowestText = ref('')

const page = computed(() => Math.max(1, Number(route.query.page || 1)))
const form = reactive({
  keyword: String(route.query.keyword || ''),
  cate_id: String(route.query.cate_id || ''),
  stock: String(route.query.stock || ''),
  sort: String(route.query.sort || ''),
  featured: Number(route.query.featured || 0) === 1 ? 1 : 0,
  price_min: String(route.query.price_min || ''),
  price_max: String(route.query.price_max || '')
})

async function load() {
  loading.value = true
  error.value = false
  try {
    const params: any = { page: page.value, limit: 24 }
    for (const [k, v] of Object.entries(form)) {
      if (v !== '' && v !== 0) params[k] = v
    }
    if (form.featured === 1) params.featured = 1
    const d: any = await apiGet('/api/webClearance/index', params)
    list.value = d.list || []
    total.value = d.total || 0
    lastPage.value = d.last_page || 1
    cates.value = d.filters?.cates || []
  } catch {
    error.value = true
    list.value = []
  } finally {
    loading.value = false
  }
  try {
    const s: any = await apiGet('/api/webMarket/summary')
    lowestText.value = s.lowest_discount_text || ''
  } catch { /* ignore */ }
}

function applyFilter() {
  const query: any = {}
  for (const [k, v] of Object.entries(form)) {
    if (v !== '' && v !== 0) query[k] = v
  }
  query.page = 1
  router.push({ path: '/clearance', query })
}

function resetFilter() {
  form.keyword = ''
  form.cate_id = ''
  form.stock = ''
  form.sort = ''
  form.featured = 0
  form.price_min = ''
  form.price_max = ''
  router.push({ path: '/clearance' })
}

function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

useHead({
  title: '清仓甩卖 - 平台自营清仓 | 电子元器件之家',
  meta: [{ name: 'description', content: '电子元器件之家平台自营清仓专区：真实折后价，价格全局生效，数量有限。' }]
})

await load()
watch(() => route.query, load)
</script>

<style scoped>
.cl-page {
  padding-bottom: 44px;
  background: var(--c-bg);
}
.cl-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.cl-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.cl-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.cl-bar__in a:hover {
  color: var(--c-accent);
}
.cl-bar__cur {
  color: var(--c-muted);
}
.cl-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin: 16px 0;
  padding: 24px 28px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.cl-hero__eyebrow {
  margin: 0 0 4px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.cl-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 26px;
  font-weight: 800;
}
.cl-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.cl-hero__stat {
  color: var(--c-muted);
  font-size: 13.5px;
}
.cl-hero__stat b {
  color: var(--c-hot);
}
.cl-panel {
  margin-bottom: 16px;
  padding: 14px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.cl-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.cl-input {
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 13px;
  outline: none;
}
.cl-input:focus {
  border-color: var(--c-accent);
}
.cl-input--kw {
  width: 240px;
}
.cl-input--price {
  width: 96px;
}
.cl-price {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--c-label);
  font-size: 12px;
}
.cl-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-muted);
  font-size: 13px;
  cursor: pointer;
}
.cl-btn {
  height: 36px;
  padding: 0 20px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.cl-btn:hover {
  background: var(--c-accent-dark);
}
.cl-btn.is-ghost {
  border: 1px solid var(--c-line);
  background: transparent;
  color: var(--c-muted);
}
.cl-btn.is-ghost:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.cl-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
.cl-skeleton {
  height: 268px;
  border-radius: var(--r-md);
  background: linear-gradient(90deg, var(--c-line-2) 25%, var(--c-bg) 37%, var(--c-line-2) 63%);
  background-size: 400% 100%;
  animation: cl-shimmer 1.4s ease infinite;
}
@keyframes cl-shimmer {
  0% { background-position: 100% 0; }
  100% { background-position: 0 0; }
}
.cl-empty {
  padding: 70px 20px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-md);
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}
.cl-empty p {
  margin: 0 0 14px;
}
.cl-empty__btn {
  display: inline-block;
  padding: 8px 22px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13px;
  text-decoration: none;
}
.cl-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border: 1px solid var(--c-hot);
  border-radius: var(--r-sm);
  background: rgba(231, 76, 60, 0.06);
  color: var(--c-hot);
  font-size: 13px;
}
.cl-error button {
  padding: 4px 12px;
  border: 1px solid currentColor;
  border-radius: var(--r-xs);
  background: transparent;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
}
.cl-pager {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}

@media (max-width: 1199px) {
  .cl-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .cl-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .cl-input--kw {
    width: 100%;
  }
}
@media (max-width: 640px) {
  .cl-hero {
    padding: 18px 16px;
  }
  .cl-grid {
    gap: 10px;
  }
}
</style>
