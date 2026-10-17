<template>
  <div class="sl-page">
    <div class="sl-bar">
      <div class="container sl-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="sl-bar__sep">&gt;</span>
        <NuxtLink to="/market">二手市场</NuxtLink>
        <span class="sl-bar__sep">&gt;</span>
        <span class="sl-bar__cur">用户出售</span>
      </div>
    </div>

    <div class="container sl-wrap">
      <header class="sl-hero">
        <div class="sl-hero__txt">
          <p class="sl-hero__eyebrow">USER FOR SALE</p>
          <h1 class="sl-hero__ttl">用户出售</h1>
          <p class="sl-hero__sub">用户自主发布的电子元件现货信息，平台仅提供信息展示，交易请自行核实。</p>
        </div>
        <div class="sl-hero__side">
          <form class="sl-srh" @submit.prevent="applyFilter">
            <input v-model.trim="filters.keyword" type="text" placeholder="搜索名称 / 型号 / 品牌" />
            <button type="submit">搜索</button>
          </form>
          <NuxtLink class="sl-hero__btn" to="/market/sale/publish">＋ 发布出售</NuxtLink>
        </div>
      </header>

      <section class="sl-tools">
        <div class="sl-cates">
          <button class="sl-chip" :class="{ 'is-on': !filters.cate_id }" type="button" @click="setCate(0)">全部</button>
          <button
            v-for="c in cateTree"
            :key="c.id"
            class="sl-chip"
            :class="{ 'is-on': Number(filters.cate_id) === Number(c.id) }"
            type="button"
            @click="setCate(c.id)"
          >{{ c.name }}</button>
        </div>
      </section>

      <section class="sl-filter">
        <label>分类
          <select v-model="filters.cate_id" @change="applyFilter">
            <option value="">全部分类</option>
            <option v-for="o in cateOptions" :key="o.id" :value="o.id">{{ o.label }}</option>
          </select>
        </label>
        <label>成色
          <select v-model="filters.condition" @change="applyFilter">
            <option value="">不限</option>
            <option value="0">全新</option>
            <option value="1">二手</option>
          </select>
        </label>
        <label>报价方式
          <select v-model="filters.quote_type" @change="applyFilter">
            <option value="">不限</option>
            <option value="1">单价</option>
            <option value="2">整批总价</option>
            <option value="3">面议</option>
          </select>
        </label>
        <label>地区
          <input v-model.trim="filters.region" type="text" placeholder="省 / 市" @change="applyFilter" />
        </label>
        <label>价格
          <input v-model="filters.price_min" type="number" min="0" placeholder="最低" />
          <span>—</span>
          <input v-model="filters.price_max" type="number" min="0" placeholder="最高" />
        </label>
        <label class="sl-check"><input v-model="filters.has_image" type="checkbox" true-value="1" false-value="" @change="applyFilter" /> 仅看有图</label>
        <label>排序
          <select v-model="filters.sort" @change="applyFilter">
            <option value="new">最新发布</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
            <option value="hot">浏览最多</option>
          </select>
        </label>
        <button class="sl-reset" type="button" @click="resetFilter">重置</button>
      </section>

      <p class="sl-count" v-if="!loading">共 <b>{{ total }}</b> 条出售信息</p>

      <div v-if="loading" class="sl-skeleton">
        <div v-for="i in 8" :key="i" class="sl-sk"></div>
      </div>
      <div v-else-if="error" class="sl-empty">
        <p>{{ error }}</p>
        <button type="button" @click="load">重新加载</button>
      </div>
      <div v-else-if="!list.length" class="sl-empty">
        <p>没有符合条件的出售信息</p>
        <NuxtLink to="/market/sale/publish">发布第一条</NuxtLink>
      </div>
      <div v-else class="sl-grid">
        <MarketSaleCard v-for="item in list" :key="item.id" :item="item" />
      </div>

      <Pagination v-if="lastPage > 1" :page="page" :last-page="lastPage" @change="goPage" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { apiGet } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()

const filters = reactive<any>({
  keyword: String(route.query.keyword || ''),
  cate_id: String(route.query.cate_id || ''),
  condition: String(route.query.condition || ''),
  quote_type: String(route.query.quote_type || ''),
  region: String(route.query.region || ''),
  price_min: String(route.query.price_min || ''),
  price_max: String(route.query.price_max || ''),
  has_image: String(route.query.has_image || ''),
  sort: String(route.query.sort || 'new'),
})
const list = ref<any[]>([])
const cateTree = ref<any[]>([])
const cateOptions = computed(() => {
  const out: any[] = []
  const walk = (nodes: any[], depth: number) => {
    for (const n of nodes || []) {
      const kids = n.children || []
      out.push({ id: n.id, label: '　'.repeat(depth) + n.name, leaf: !kids.length })
      walk(kids, depth + 1)
    }
  }
  walk(cateTree.value, 0)
  return out
})
const total = ref(0)
const page = ref(Number(route.query.page || 1))
const lastPage = ref(1)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const params: any = { page: page.value, limit: 24 }
    for (const [k, v] of Object.entries(filters)) {
      if (v !== '' && v !== null && v !== undefined) params[k] = v
    }
    const d: any = await apiGet('/api/webMarket/saleIndex', params)
    list.value = d.list || []
    total.value = Number(d.total || 0)
    lastPage.value = Number(d.last_page || 1)
    if (Array.isArray(d.cate_tree)) cateTree.value = d.cate_tree
  } catch (e: any) {
    error.value = e?.message || '加载失败'
    list.value = []
  } finally {
    loading.value = false
  }
}

function applyFilter() {
  page.value = 1
  syncUrl()
  load()
}
function resetFilter() {
  Object.assign(filters, {
    keyword: '', cate_id: '', condition: '', quote_type: '', region: '',
    price_min: '', price_max: '', has_image: '', sort: 'new',
  })
  applyFilter()
}
function setCate(id: number) {
  filters.cate_id = id ? String(id) : ''
  applyFilter()
}
function goPage(p: number) {
  page.value = p
  syncUrl()
  load()
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
function syncUrl() {
  const q: any = {}
  for (const [k, v] of Object.entries(filters)) if (v !== '' && v !== null && v !== undefined) q[k] = v
  if (page.value > 1) q.page = page.value
  router.replace({ path: route.path, query: q })
}

watch(() => route.query, (q) => {
  if (Number(q.page || 1) !== page.value) {
    page.value = Number(q.page || 1)
    load()
  }
})

await load()
useHead({
  title: '用户出售 - 二手市场 | 电子元器件之家',
  meta: [{ name: 'description', content: '用户自主发布的电子元件出售信息，支持按分类、成色、报价方式、地区与价格筛选。' }],
})
</script>

<style scoped>
.sl-page { padding-bottom: 44px; background: var(--c-bg); }
.sl-bar { background: var(--c-card); border-bottom: 1px solid var(--c-line); }
.sl-bar__in { display: flex; gap: 8px; align-items: center; padding: 10px 0; font-size: var(--fs-xs); color: var(--c-muted); }
.sl-bar__cur { color: var(--c-ink); font-weight: 600; }
.sl-wrap { padding-top: 18px; }
.sl-hero { display: flex; justify-content: space-between; gap: 24px; align-items: center; background: linear-gradient(120deg, #0b2a4a, #0a6fd6); border-radius: var(--r-lg); padding: 26px 28px; color: #fff; }
.sl-hero__eyebrow { margin: 0; font-size: 12px; letter-spacing: 2px; opacity: .7; }
.sl-hero__ttl { margin: 6px 0; font-size: var(--fs-xl); }
.sl-hero__sub { margin: 0; font-size: var(--fs-xs); opacity: .85; max-width: 640px; }
.sl-hero__side { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.sl-srh { display: flex; background: #fff; border-radius: var(--r-pill); overflow: hidden; }
.sl-srh input { border: 0; outline: 0; padding: 10px 16px; width: 240px; font-size: var(--fs-xs); }
.sl-srh button { border: 0; background: var(--c-ink); color: #fff; padding: 0 18px; cursor: pointer; font-size: var(--fs-xs); }
.sl-hero__btn { background: #fff; color: var(--c-accent-dark); padding: 10px 18px; border-radius: var(--r-pill); font-size: var(--fs-xs); font-weight: 600; text-decoration: none; }
.sl-tools { margin-top: 16px; background: var(--c-card); border: 1px solid var(--c-line); border-radius: var(--r-md); padding: 10px 12px; }
.sl-cates { display: flex; flex-wrap: wrap; gap: 8px; }
.sl-chip { border: 1px solid var(--c-line); background: #fff; color: var(--c-muted); border-radius: var(--r-pill); padding: 5px 14px; font-size: var(--fs-xs); cursor: pointer; }
.sl-chip.is-on { background: var(--c-accent-soft); border-color: var(--c-accent); color: var(--c-accent-dark); font-weight: 600; }
.sl-filter { margin-top: 12px; background: var(--c-card); border: 1px solid var(--c-line); border-radius: var(--r-md); padding: 14px 16px; display: flex; flex-wrap: wrap; gap: 14px 22px; align-items: center; font-size: var(--fs-xs); color: var(--c-muted); }
.sl-filter label { display: flex; align-items: center; gap: 6px; }
.sl-filter select, .sl-filter input[type="text"], .sl-filter input[type="number"] { border: 1px solid var(--c-line); border-radius: var(--r-sm); padding: 7px 10px; font-size: var(--fs-xs); color: var(--c-ink); outline: none; background: #fff; }
.sl-filter input[type="number"] { width: 86px; }
.sl-filter select:focus, .sl-filter input:focus { border-color: var(--c-accent); }
.sl-reset { margin-left: auto; border: 1px solid var(--c-line); background: #fff; color: var(--c-muted); border-radius: var(--r-sm); padding: 7px 16px; cursor: pointer; }
.sl-count { color: var(--c-muted); font-size: var(--fs-xs); margin: 16px 2px 10px; }
.sl-count b { color: var(--c-accent-dark); }
.sl-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.sl-skeleton { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.sl-sk { height: 320px; border-radius: var(--r-md); background: linear-gradient(90deg, #eef2f7 25%, #f7f9fc 37%, #eef2f7 63%); background-size: 400% 100%; animation: sk 1.4s infinite; }
@keyframes sk { 0% { background-position: 100% 0 } 100% { background-position: 0 0 } }
.sl-empty { background: var(--c-card); border: 1px dashed var(--c-line); border-radius: var(--r-md); padding: 60px 20px; text-align: center; color: var(--c-muted); font-size: var(--fs-sm); }
.sl-empty a, .sl-empty button { display: inline-block; margin-top: 12px; color: var(--c-accent-dark); background: none; border: 0; cursor: pointer; font-size: var(--fs-xs); }
@media (max-width: 1200px) { .sl-grid, .sl-skeleton { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) { .sl-hero { flex-direction: column; align-items: flex-start; } .sl-grid, .sl-skeleton { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .sl-grid, .sl-skeleton { grid-template-columns: 1fr; } .sl-srh input { width: 150px; } }
</style>
