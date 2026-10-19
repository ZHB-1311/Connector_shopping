<template>
  <div class="sl-page">
    <div class="sl-bar">
      <div class="container sl-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="sl-bar__sep">&gt;</span>
        <NuxtLink to="/market">供应求购</NuxtLink>
        <span class="sl-bar__sep">&gt;</span>
        <span class="sl-bar__cur">用户出售</span>
      </div>
    </div>

    <div class="container sl-wrap">
      <header class="sl-hero">
        <div class="sl-hero__main">
          <p class="sl-hero__eyebrow">USER FOR SALE</p>
          <h1 class="sl-hero__ttl">
            用户出售
            <span v-if="!loading" class="sl-hero__badge">共 {{ total }} 条</span>
          </h1>
          <p class="sl-hero__sub">用户自主发布的电子元件现货信息，平台仅提供信息展示，交易请自行核实。</p>
        </div>
        <div class="sl-hero__side">
          <form class="sl-srh" @submit.prevent="applyFilter">
            <svg class="sl-srh__icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
              <path d="m15.5 15.5 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
            <input v-model.trim="filters.keyword" type="text" placeholder="搜索名称 / 型号 / 品牌" />
            <button type="submit">搜索</button>
          </form>
          <div class="sl-hero__acts">
            <NuxtLink class="sl-cta" to="/market/sale/publish">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              发布出售
            </NuxtLink>
            <NuxtLink class="sl-cta sl-cta--ghost" to="/purchase">查看采购需求</NuxtLink>
          </div>
        </div>
      </header>

      <section class="sl-tools">
        <div class="sl-tools__hd">
          <h2 class="sl-tools__ttl">分类浏览</h2>
          <button class="sl-tools__toggle" type="button" @click="cateOpen = !cateOpen">
            {{ cateOpen ? '收起分类' : '展开全部分类' }}
            <svg viewBox="0 0 24 24" aria-hidden="true" :class="{ 'is-up': cateOpen }">
              <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
        <div class="sl-cates" :class="{ 'is-open': cateOpen }">
          <button class="sl-chip" :class="{ 'is-on': !filters.cate_id }" type="button" @click="setCate(0)">全部</button>
          <button
            v-for="c in cateChips"
            :key="c.id"
            class="sl-chip"
            :class="{ 'is-on': Number(filters.cate_id) === Number(c.id) }"
            type="button"
            @click="setCate(c.id)"
          >{{ c.name }}</button>
        </div>

        <div class="sl-filters">
          <label class="sl-field">
            <span class="sl-field__lb">成色</span>
            <select v-model="filters.condition" @change="applyFilter">
              <option value="">不限</option>
              <option value="0">全新</option>
              <option value="1">二手</option>
            </select>
          </label>
          <label class="sl-field">
            <span class="sl-field__lb">报价方式</span>
            <select v-model="filters.quote_type" @change="applyFilter">
              <option value="">不限</option>
              <option value="1">单价</option>
              <option value="2">整批总价</option>
              <option value="3">面议</option>
            </select>
          </label>
          <div class="sl-field">
            <span class="sl-field__lb">地区</span>
            <RegionCascader v-model="regionValue" placeholder="省 / 市 / 区" />
          </div>
          <div class="sl-field">
            <span class="sl-field__lb">价格区间</span>
            <span class="sl-price">
              <input v-model="filters.price_min" type="number" min="0" placeholder="最低" @change="applyFilter" />
              <span class="sl-price__sep">—</span>
              <input v-model="filters.price_max" type="number" min="0" placeholder="最高" @change="applyFilter" />
            </span>
          </div>
          <label class="sl-field sl-field--check">
            <span class="sl-field__lb">图片</span>
            <span class="sl-check">
              <input v-model="filters.has_image" type="checkbox" true-value="1" false-value="" @change="applyFilter" />
              <span class="sl-check__txt">仅看有图</span>
            </span>
          </label>
        </div>

        <div class="sl-toolbar">
          <p class="sl-count"><template v-if="loading">加载中…</template><template v-else>共 <b>{{ total }}</b> 条出售信息</template></p>
          <div class="sl-toolbar__right">
            <label class="sl-sort">
              <span>排序</span>
              <select v-model="filters.sort" @change="applyFilter">
                <option value="new">最新发布</option>
                <option value="price_asc">价格从低到高</option>
                <option value="price_desc">价格从高到低</option>
                <option value="hot">浏览最多</option>
              </select>
            </label>
            <button class="sl-reset" type="button" @click="resetFilter">清除筛选</button>
          </div>
        </div>
      </section>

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
/* 地区级联：URL 只存一个 region 字符串，取选中的最深一级（区 > 市 > 省），后端按省/市/区模糊匹配 */
const regionValue = ref<string[]>(filters.region ? [filters.region] : [])
watch(regionValue, (v) => {
  const next = String([v?.[2], v?.[1], v?.[0]].find((s) => s && s.trim()) || '').trim()
  if (next === filters.region) return
  filters.region = next
  applyFilter()
})
const cateTree = ref<any[]>([])
const cateOpen = ref(false)
/** 分类墙只展示业务分类，隐藏系统默认分类 */
const cateChips = computed(() => cateTree.value.filter((c: any) => !/默认分类/.test(String(c.name || ''))))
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
  regionValue.value = []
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
  title: '用户出售 - 供应求购 | 电子元器件之家',
  meta: [{ name: 'description', content: '用户自主发布的电子元件出售信息，支持按分类、成色、报价方式、地区与价格筛选。' }],
})
</script>

<style scoped>
.sl-page { padding-bottom: 44px; background: var(--c-bg); }
.sl-bar { background: var(--c-card); border-bottom: 1px solid var(--c-line); }
.sl-bar__in { display: flex; gap: 8px; align-items: center; padding: 10px 0; font-size: var(--fs-xs); color: var(--c-muted); }
.sl-bar__cur { color: var(--c-ink); font-weight: 600; }
.sl-wrap { padding-top: 18px; }

/* ---------- Hero ---------- */
.sl-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 36px;
  padding: 30px 34px;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-lg);
  background:
    radial-gradient(120% 180% at 100% 0%, rgba(10, 111, 214, 0.13), transparent 58%),
    linear-gradient(135deg, var(--c-card) 30%, var(--c-accent-soft));
  box-shadow: var(--sh-soft);
}
.sl-hero::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 5px;
  background: linear-gradient(180deg, var(--c-accent), var(--c-accent-dark));
}
.sl-hero__main { flex: 1 1 420px; min-width: 0; }
.sl-hero__eyebrow { margin: 0 0 8px; color: var(--c-accent); font-family: var(--font-mono); font-size: 11px; font-weight: 600; letter-spacing: 0.2em; }
.sl-hero__ttl { display: flex; align-items: center; gap: 12px; margin: 0 0 8px; color: var(--c-ink); font-size: var(--fs-xl); font-weight: 800; letter-spacing: -0.01em; }
.sl-hero__badge { padding: 3px 12px; border-radius: var(--r-pill); background: var(--c-accent); color: #fff; font-size: 12px; font-weight: 600; letter-spacing: 0; }
.sl-hero__sub { margin: 0; max-width: 620px; color: var(--c-muted); font-size: var(--fs-xs); line-height: 1.7; }
.sl-hero__side { display: flex; flex: 0 1 420px; flex-direction: column; gap: 12px; min-width: 300px; }
.sl-srh { display: flex; align-items: center; height: 46px; padding: 0 4px 0 14px; border: 1.5px solid var(--c-line); border-radius: var(--r-pill); background: var(--c-card); transition: var(--ease); }
.sl-srh:focus-within { border-color: var(--c-accent); box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1); }
.sl-srh__icon { flex: 0 0 auto; width: 17px; height: 17px; color: var(--c-label); }
.sl-srh input { flex: 1 1 auto; min-width: 0; height: 100%; padding: 0 10px; border: 0; outline: none; background: transparent; color: var(--c-ink); font-family: inherit; font-size: var(--fs-xs); }
.sl-srh button { flex: 0 0 auto; height: 36px; padding: 0 20px; border: 0; border-radius: var(--r-pill); background: var(--c-accent); color: #fff; font-family: inherit; font-size: var(--fs-xs); font-weight: 600; cursor: pointer; }
.sl-srh button:hover { background: var(--c-accent-dark); }
.sl-hero__acts { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.sl-cta { display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 20px; border-radius: var(--r-pill); background: var(--c-accent); color: #fff; font-size: var(--fs-xs); font-weight: 600; text-decoration: none; transition: var(--ease); }
.sl-cta svg { width: 14px; height: 14px; }
.sl-cta:hover { background: var(--c-accent-dark); transform: translateY(-1px); }
.sl-cta--ghost { border: 1px solid var(--c-line); background: var(--c-card); color: var(--c-ink-2); }
.sl-cta--ghost:hover { border-color: var(--c-accent); background: var(--c-card); color: var(--c-accent); }

/* ---------- 筛选区 ---------- */
.sl-tools { margin-top: 16px; padding: 18px 22px 16px; border: 1px solid var(--c-line); border-radius: var(--r-lg); background: var(--c-card); box-shadow: var(--sh-soft); }
.sl-tools__hd { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.sl-tools__ttl { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--c-ink); font-size: var(--fs-sm); font-weight: 700; }
.sl-tools__ttl::before { content: ''; width: 3px; height: 15px; border-radius: 2px; background: var(--c-accent); }
.sl-tools__toggle { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; border: 0; border-radius: var(--r-sm); background: transparent; color: var(--c-accent); font-family: inherit; font-size: var(--fs-xs); cursor: pointer; }
.sl-tools__toggle:hover { background: var(--c-accent-soft); }
.sl-tools__toggle svg { width: 14px; height: 14px; transition: transform 0.2s ease; }
.sl-tools__toggle svg.is-up { transform: rotate(180deg); }
.sl-cates { display: flex; flex-wrap: nowrap; gap: 8px; margin-top: 12px; padding-bottom: 4px; overflow-x: auto; scrollbar-width: thin; }
.sl-cates:not(.is-open) { padding-right: 56px; }
.sl-cates.is-open { flex-wrap: wrap; overflow-x: visible; }
.sl-cates::-webkit-scrollbar { height: 5px; }
.sl-cates::-webkit-scrollbar-thumb { border-radius: 3px; background: var(--c-line); }
.sl-chip { flex: 0 0 auto; padding: 6px 15px; border: 1px solid var(--c-line); border-radius: var(--r-pill); background: var(--c-bg); color: var(--c-muted); font-family: inherit; font-size: var(--fs-xs); white-space: nowrap; cursor: pointer; transition: var(--ease); }
.sl-chip:hover { border-color: var(--c-accent); color: var(--c-accent); }
.sl-chip.is-on { border-color: var(--c-accent); background: var(--c-accent); color: #fff; font-weight: 600; }
.sl-filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px 18px; margin-top: 14px; padding-top: 16px; border-top: 1px dashed var(--c-line); }
.sl-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.sl-field__lb { color: var(--c-label); font-size: 12px; letter-spacing: 0.02em; }
.sl-field select,
.sl-field input[type="text"],
.sl-field input[type="number"] { width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--c-line); border-radius: var(--r-sm); outline: none; background: var(--c-card); color: var(--c-ink-2); font-family: inherit; font-size: var(--fs-xs); }
.sl-field select { cursor: pointer; }
.sl-field select:focus,
.sl-field input:focus { border-color: var(--c-accent); box-shadow: 0 0 0 3px rgba(10, 111, 214, 0.08); }
.sl-price { display: flex; align-items: center; gap: 8px; }
.sl-price input { flex: 1 1 0; min-width: 0; }
.sl-price__sep { flex: 0 0 auto; color: var(--c-label); }
.sl-field--check { justify-content: flex-end; }
.sl-check { display: flex; align-items: center; gap: 8px; width: 100%; height: 38px; padding: 0 12px; border: 1px solid var(--c-line); border-radius: var(--r-sm); background: var(--c-card); color: var(--c-ink-2); font-size: var(--fs-xs); cursor: pointer; }
.sl-check input { width: 15px; height: 15px; accent-color: var(--c-accent); cursor: pointer; }
.sl-check__txt { white-space: nowrap; }
.sl-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--c-line); }
.sl-count { margin: 0; color: var(--c-muted); font-size: var(--fs-xs); }
.sl-count b { color: var(--c-accent-dark); }
.sl-toolbar__right { display: flex; align-items: center; gap: 12px; padding-right: 56px; }
.sl-sort { display: flex; align-items: center; gap: 8px; color: var(--c-label); font-size: 12px; }
.sl-sort select { height: 34px; padding: 0 28px 0 10px; border: 1px solid var(--c-line); border-radius: var(--r-sm); outline: none; background: var(--c-card); color: var(--c-ink-2); font-family: inherit; font-size: var(--fs-xs); cursor: pointer; }
.sl-sort select:focus { border-color: var(--c-accent); }
.sl-reset { height: 34px; padding: 0 16px; border: 1px solid var(--c-line); border-radius: var(--r-sm); background: var(--c-card); color: var(--c-muted); font-family: inherit; font-size: var(--fs-xs); cursor: pointer; transition: var(--ease); }
.sl-reset:hover { border-color: var(--c-accent); color: var(--c-accent); }
.sl-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 16px; }
.sl-skeleton { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; margin-top: 16px; }
.sl-sk { height: 320px; border-radius: var(--r-md); background: linear-gradient(90deg, #eef2f7 25%, #f7f9fc 37%, #eef2f7 63%); background-size: 400% 100%; animation: sk 1.4s infinite; }
@keyframes sk { 0% { background-position: 100% 0 } 100% { background-position: 0 0 } }
.sl-empty { margin-top: 16px; background: var(--c-card); border: 1px dashed var(--c-line); border-radius: var(--r-md); padding: 60px 20px; text-align: center; color: var(--c-muted); font-size: var(--fs-sm); }
.sl-empty a, .sl-empty button { display: inline-block; margin-top: 12px; color: var(--c-accent-dark); background: none; border: 0; cursor: pointer; font-size: var(--fs-xs); }
@media (max-width: 1200px) { .sl-grid, .sl-skeleton { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) {
  .sl-hero { flex-direction: column; align-items: stretch; gap: 22px; padding: 24px; }
  .sl-hero__main { flex: 0 0 auto; }
  .sl-hero__side { flex: 0 0 auto; min-width: 0; }
  .sl-grid, .sl-skeleton { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .sl-hero { padding: 20px 18px; }
  .sl-hero__ttl { flex-wrap: wrap; font-size: var(--fs-lg); }
  .sl-tools { padding: 16px 14px 14px; }
  .sl-toolbar__right { width: 100%; justify-content: space-between; padding-right: 0; }
  .sl-grid, .sl-skeleton { grid-template-columns: 1fr; }
}
</style>
