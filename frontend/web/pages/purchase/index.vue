<template>
  <div class="pr-page">
    <div class="pr-bar">
      <div class="container pr-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="pr-bar__sep">&gt;</span>
        <NuxtLink to="/market">二手市场</NuxtLink>
        <span class="pr-bar__sep">&gt;</span>
        <span class="pr-bar__cur">求购需求</span>
      </div>
    </div>

    <div class="container pr-wrap">
      <header class="pr-hero">
        <div class="pr-hero__txt">
          <p class="pr-hero__eyebrow">PURCHASE REQUEST</p>
          <h1 class="pr-hero__ttl">求购需求</h1>
          <p class="pr-hero__sub">真实采购需求 · 登录后可在线报价 · 发布者联系方式不公开</p>
        </div>
        <div class="pr-hero__side">
          <form class="pr-srh" @submit.prevent="applyFilter">
            <input v-model.trim="form.keyword" class="pr-srh__input" type="text" placeholder="搜索标题 / 商品名 / 品牌 / 型号" />
            <button class="pr-srh__btn" type="submit">搜索</button>
          </form>
          <NuxtLink class="pr-hero__btn" to="/purchase/publish">＋ 发布采购需求</NuxtLink>
        </div>
      </header>

      <section class="pr-tools">
        <div class="pr-cates">
          <button class="pr-chip" :class="{ 'is-on': !form.cid }" type="button" @click="setCid(0)">全部</button>
          <button
            v-for="c in clist"
            :key="c.id"
            class="pr-chip"
            :class="{ 'is-on': Number(form.cid) === Number(c.id) }"
            type="button"
            :title="c.name"
            @click="setCid(c.id)"
          >{{ c.name }}</button>
        </div>
      </section>

      <section class="pr-filter">
        <label>
          成色
          <select v-model="form.condition" @change="applyFilter">
            <option value="">不限</option>
            <option value="1">全新</option>
            <option value="2">二手</option>
            <option value="3">不限（发布者）</option>
          </select>
        </label>
        <label>
          预算
          <input v-model="form.budget_min" type="number" min="0" placeholder="最低" />
          <span>—</span>
          <input v-model="form.budget_max" type="number" min="0" placeholder="最高" />
        </label>
        <label>
          发布时间
          <input v-model="form.date_from" type="date" />
          <span>—</span>
          <input v-model="form.date_to" type="date" />
        </label>
        <label>
          排序
          <select v-model="form.sort" @change="applyFilter">
            <option value="new">最新发布</option>
            <option value="budget_asc">预算从低到高</option>
          </select>
        </label>
        <button class="pr-filter__btn" type="button" @click="applyFilter">筛选</button>
        <button class="pr-filter__btn is-ghost" type="button" @click="resetFilter">重置</button>
      </section>

      <div v-if="error" class="pr-empty">加载失败，请稍后重试</div>
      <ul v-else-if="list.length" class="pr-list">
        <li v-for="p in list" :key="p.id" class="pr-item">
          <div class="pr-item__hd">
            <span class="pr-buyer">
              <span class="pr-buyer__tag">匿名采购</span>
              {{ p.publisher_display_name }}
            </span>
            <span class="pr-item__date num">{{ fmtDate(p.creat_time) }} · {{ relTime(p.creat_time) }}</span>
          </div>

          <h3 class="pr-item__ttl">
            <NuxtLink :to="`/purchase/${p.id}`" :title="p.title">{{ p.title }}</NuxtLink>
          </h3>

          <div class="pr-item__meta">
            <span class="pr-meta">分类 <b>{{ p.cate_name || '未分类' }}</b></span>
            <span class="pr-meta">成色 <b>{{ conditionText(p.condition_require) }}</b></span>
            <span class="pr-meta">数量 <b>{{ p.qty }}</b></span>
            <span class="pr-meta pr-meta--price">{{ budgetText(p) }}</span>
          </div>

          <p v-if="p.product_name" class="pr-item__product">{{ p.product_name }}<template v-if="p.model"> · {{ p.model }}</template></p>
          <p v-if="p.description" class="pr-item__desc">{{ p.description }}</p>

          <div class="pr-item__ft">
            <span class="pr-count">{{ p.budget_min != null || p.budget_max != null ? '预算已填写' : '预算面议' }}</span>
            <NuxtLink v-if="p.is_owner" class="pr-item__go is-manage" to="/user/purchase">管理</NuxtLink>
            <NuxtLink v-else class="pr-item__go" :to="`/purchase/${p.id}`">我要报价</NuxtLink>
          </div>
        </li>
      </ul>
      <div v-else class="pr-empty">{{ loading ? '加载中…' : '暂无开放的求购需求' }}</div>

      <footer v-if="lastPage > 1" class="pr-pager">
        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { apiGet } from '~/composables/useApi'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const router = useRouter()
const page = computed(() => Math.max(1, Number(route.query.page || 1)))
const list = ref<any[]>([])
const clist = ref<any[]>([])
const lastPage = ref(1)
const loading = ref(false)
const error = ref(false)

const form = reactive({
  keyword: String(route.query.keyword || ''),
  cid: String(route.query.cid || ''),
  condition: String(route.query.condition || ''),
  budget_min: String(route.query.budget_min || ''),
  budget_max: String(route.query.budget_max || ''),
  date_from: String(route.query.date_from || ''),
  date_to: String(route.query.date_to || ''),
  sort: String(route.query.sort || 'new')
})

async function load() {
  loading.value = true
  error.value = false
  try {
    const params: any = { page: page.value, limit: 20 }
    for (const [k, v] of Object.entries(form)) {
      if (v !== '') params[k] = v
    }
    const d: any = await apiGet('/api/webPurchase/index', params)
    list.value = d.list || []
    lastPage.value = d.last_page || 1
    clist.value = d.clist || []
  } catch {
    error.value = true
    list.value = []
  } finally {
    loading.value = false
  }
}

function applyFilter() {
  const query: any = {}
  for (const [k, v] of Object.entries(form)) {
    if (v !== '' && !(k === 'sort' && v === 'new')) query[k] = v
  }
  query.page = 1
  router.push({ path: '/purchase', query })
}
function resetFilter() {
  form.keyword = ''
  form.cid = ''
  form.condition = ''
  form.budget_min = ''
  form.budget_max = ''
  form.date_from = ''
  form.date_to = ''
  form.sort = 'new'
  router.push({ path: '/purchase' })
}
function setCid(id: number) {
  form.cid = id ? String(id) : ''
  applyFilter()
}
function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

function conditionText(c: any) {
  return { 1: '全新', 2: '二手', 3: '不限' }[Number(c)] || '不限'
}
function budgetText(p: any) {
  const min = p.budget_min
  const max = p.budget_max
  if (min == null && max == null) return '预算面议'
  if (min != null && max != null) return `¥${min}–${max}`
  if (min != null) return `≥¥${min}`
  return `≤¥${max}`
}
function fmtDate(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const d = new Date(n * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function relTime(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - n)
  if (diff < 3600) return `${Math.max(1, Math.floor(diff / 60))} 分钟前`
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`
  return `${Math.floor(diff / 86400)} 天前`
}

useHead({
  title: '求购需求 - 二手市场 | 电子元器件之家',
  meta: [{ name: 'robots', content: 'noindex,follow' }]
})
await load()
watch(() => route.query, load)
</script>

<style scoped>
.pr-page {
  padding-bottom: 40px;
  background: var(--c-bg);
}
.pr-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.pr-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.pr-bar__in a:hover {
  color: var(--c-accent);
}
.pr-bar__cur {
  color: var(--c-muted);
}
.pr-wrap {
  padding-top: 16px;
}
.pr-hero {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding: 22px 26px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pr-hero__txt {
  flex: 1 1 auto;
  min-width: 0;
}
.pr-hero__eyebrow {
  margin: 0 0 4px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.pr-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 24px;
  font-weight: 800;
}
.pr-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.pr-hero__side {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.pr-srh {
  display: flex;
  align-items: center;
  width: 340px;
  height: 42px;
  padding: 0 4px 0 14px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
}
.pr-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.pr-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 13.5px;
}
.pr-srh__btn {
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
.pr-hero__btn {
  display: inline-flex;
  align-items: center;
  height: 42px;
  padding: 0 20px;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 8px 20px rgba(10, 111, 214, 0.24);
}
.pr-tools,
.pr-filter {
  margin-bottom: 14px;
  padding: 12px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pr-cates {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.pr-chip {
  padding: 5px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.pr-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.pr-chip.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.pr-filter {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--c-label);
}
.pr-filter label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.pr-filter input,
.pr-filter select {
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  background: var(--c-card);
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 12.5px;
  outline: none;
}
.pr-filter input[type='number'] {
  width: 90px;
}
.pr-filter input[type='date'] {
  width: 130px;
}
.pr-filter__btn {
  height: 32px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.pr-filter__btn.is-ghost {
  border: 1px solid var(--c-line);
  background: transparent;
  color: var(--c-muted);
}
.pr-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
  transition: var(--ease);
}
.pr-item:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
}
.pr-item__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.pr-buyer {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--c-muted);
  font-size: 12.5px;
}
.pr-buyer__tag {
  padding: 1px 8px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-label);
  font-size: 11px;
}
.pr-item__date {
  color: var(--c-label);
  font-size: 12px;
}
.pr-item__ttl {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.5;
}
.pr-item__ttl a {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-ink);
  text-decoration: none;
}
.pr-item__ttl a:hover {
  color: var(--c-accent);
}
.pr-item__meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-item__meta b {
  color: var(--c-ink-2);
  font-weight: 600;
}
.pr-meta--price {
  color: var(--c-price);
  font-weight: 600;
}
.pr-item__product {
  margin: 0;
  color: var(--c-ink-2);
  font-size: 13px;
}
.pr-item__desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  color: var(--c-muted);
  font-size: 12.5px;
  line-height: 1.7;
}
.pr-item__ft {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px dashed var(--c-line-2);
}
.pr-count {
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-item__go {
  margin-left: auto;
  padding: 7px 20px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
.pr-item__go:hover {
  background: var(--c-accent-dark);
}
.pr-item__go.is-manage {
  border: 1px solid var(--c-line);
  background: transparent;
  color: var(--c-muted);
}
.pr-empty {
  padding: 80px 0;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}
.pr-pager {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
@media (max-width: 900px) {
  .pr-srh {
    width: auto;
    flex: 1 1 240px;
  }
  .pr-list {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
