<template>
  <div class="pr-page">
    <div class="pr-bar">
      <div class="container pr-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="pr-bar__sep">&gt;</span>
        <NuxtLink to="/market">供应求购</NuxtLink>
        <span class="pr-bar__sep">&gt;</span>
        <span class="pr-bar__cur">求购需求</span>
      </div>
    </div>

    <div class="container pr-wrap">
      <header class="pr-hero">
        <div class="pr-hero__main">
          <p class="pr-hero__eyebrow">PURCHASE REQUEST</p>
          <h1 class="pr-hero__ttl">
            求购需求
            <span v-if="!loading" class="pr-hero__badge">共 {{ total }} 条</span>
          </h1>
          <p class="pr-hero__sub">真实采购需求 · 游客可浏览 · 请通过公开联系方式直接联系发布者</p>
        </div>
        <div class="pr-hero__side">
          <form class="pr-srh" @submit.prevent="applyFilter">
            <svg class="pr-srh__icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
              <path d="m15.5 15.5 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
            </svg>
            <input v-model.trim="form.keyword" class="pr-srh__input" type="text" placeholder="搜索标题 / 商品名 / 品牌 / 型号" />
            <button class="pr-srh__btn" type="submit">搜索</button>
          </form>
          <div class="pr-hero__acts">
            <NuxtLink class="pr-cta" to="/purchase/publish">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
              发布采购需求
            </NuxtLink>
            <NuxtLink class="pr-cta pr-cta--ghost" to="/market/sale">查看用户出售</NuxtLink>
          </div>
        </div>
      </header>

      <section class="pr-tools">
        <div class="pr-tools__hd">
          <h2 class="pr-tools__ttl">分类浏览</h2>
          <button class="pr-tools__toggle" type="button" @click="cateOpen = !cateOpen">
            {{ cateOpen ? '收起分类' : '展开全部分类' }}
            <svg viewBox="0 0 24 24" aria-hidden="true" :class="{ 'is-up': cateOpen }">
              <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
        <div class="pr-cates" :class="{ 'is-open': cateOpen }">
          <button class="pr-chip" :class="{ 'is-on': !form.cid }" type="button" @click="setCid(0)">全部</button>
          <button
            v-for="c in cateChips"
            :key="c.id"
            class="pr-chip"
            :class="{ 'is-on': Number(form.cid) === Number(c.id) }"
            type="button"
            :title="c.name"
            @click="setCid(c.id)"
          >{{ c.name }}</button>
        </div>

        <div class="pr-filters">
          <label class="pr-field">
            <span class="pr-field__lb">成色</span>
            <select v-model="form.condition" @change="applyFilter">
              <option value="">不限</option>
              <option value="1">全新</option>
              <option value="2">二手</option>
              <option value="3">不限（发布者）</option>
            </select>
          </label>
          <div class="pr-field">
            <span class="pr-field__lb">预算区间</span>
            <span class="pr-range">
              <input v-model="form.budget_min" type="number" min="0" placeholder="最低" @change="applyFilter" />
              <span class="pr-range__sep">—</span>
              <input v-model="form.budget_max" type="number" min="0" placeholder="最高" @change="applyFilter" />
            </span>
          </div>
          <div class="pr-field pr-field--wide">
            <span class="pr-field__lb">发布时间</span>
            <span class="pr-range">
              <input v-model="form.date_from" type="date" @change="applyFilter" />
              <span class="pr-range__sep">—</span>
              <input v-model="form.date_to" type="date" @change="applyFilter" />
            </span>
          </div>
        </div>

        <div class="pr-toolbar">
          <p class="pr-count"><template v-if="loading">加载中…</template><template v-else>共 <b>{{ total }}</b> 条求购需求</template></p>
          <div class="pr-toolbar__right">
            <label class="pr-sort">
              <span>排序</span>
              <select v-model="form.sort" @change="applyFilter">
                <option value="new">最新发布</option>
                <option value="budget_asc">预算从低到高</option>
              </select>
            </label>
            <button class="pr-reset" type="button" @click="resetFilter">清除筛选</button>
          </div>
        </div>
      </section>

      <div v-if="error" class="pr-empty">加载失败，请稍后重试</div>
      <ul v-else-if="list.length" class="pr-list">
        <li v-for="p in list" :key="p.id" class="pr-row">
          <!-- 左：图片 -->
          <NuxtLink class="pr-row__media" :to="`/purchase/${p.id}`">
            <img v-if="p.image" :src="p.image" :alt="p.product_name || p.title" loading="lazy" />
            <span v-else class="pr-row__noimg">暂无图片</span>
          </NuxtLink>

          <!-- 中：标题 / 商品 / 标签 / 描述 -->
          <div class="pr-row__main">
            <div class="pr-row__hd">
              <h3 class="pr-row__ttl">
                <NuxtLink :to="`/purchase/${p.id}`" :title="p.title">{{ p.title }}</NuxtLink>
              </h3>
              <span class="pr-row__date num">{{ fmtDate(p.creat_time) }} · {{ relTime(p.creat_time) }}</span>
            </div>

            <p v-if="p.product_name" class="pr-row__product">
              {{ p.product_name }}<template v-if="p.model && !(p.item_count > 1)"> · {{ p.model }}</template>
            </p>

            <ul v-if="p.item_count > 1" class="pr-row__items">
              <li v-for="(it, i) in p.items.slice(0, 3)" :key="i">
                <span class="pr-row__item-model">{{ it.model }}</span>
                <span class="pr-row__item-qty">× {{ it.qty }}{{ it.unit || '个' }}</span>
              </li>
              <li v-if="p.item_count > 3" class="pr-row__item-more">等 {{ p.item_count }} 条料号</li>
            </ul>

            <div class="pr-row__tags">
              <span class="pr-tag is-source">用户求购</span>
              <span class="pr-tag">{{ p.cate_name || '未分类' }}</span>
              <span class="pr-tag">{{ conditionText(p.condition_require) }}</span>
              <span v-if="p.item_count > 1" class="pr-tag">共 {{ p.item_count }} 条料号</span>
              <span v-else class="pr-tag">数量 {{ p.qty }}{{ p.unit || '个' }}</span>
              <span class="pr-tag">浏览 {{ p.views || 0 }} · 收藏 {{ p.collect_count || 0 }}</span>
            </div>

            <p v-if="p.description" class="pr-row__desc">{{ p.description }}</p>

            <div class="pr-row__ft">
              <span class="pr-buyer">
                <span class="pr-buyer__tag">匿名采购</span>
                {{ p.publisher_display_name }}
              </span>
              <NuxtLink v-if="p.is_owner" class="pr-row__manage" to="/user/market/purchase">管理我的求购</NuxtLink>
            </div>
          </div>

          <!-- 右：预算 + 报价按钮 -->
          <div class="pr-row__side">
            <span class="pr-side__label">预算</span>
            <span class="pr-side__budget">{{ budgetText(p) }}</span>
            <NuxtLink v-if="p.is_owner" class="pr-row__btn is-manage" to="/user/market/purchase">管理</NuxtLink>
            <NuxtLink v-else class="pr-row__btn" :to="`/purchase/${p.id}`">查看联系方式</NuxtLink>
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

const route = useRoute()
const router = useRouter()
const page = computed(() => Math.max(1, Number(route.query.page || 1)))
const list = ref<any[]>([])
const clist = ref<any[]>([])
const total = ref(0)
const cateOpen = ref(false)
const lastPage = ref(1)
const loading = ref(false)
const error = ref(false)

/** 分类墙只展示业务分类，隐藏系统默认分类 */
const cateChips = computed(() => clist.value.filter((c: any) => !/默认分类/.test(String(c.name || ''))))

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
    total.value = Number(d.total || 0)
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
  title: '求购需求 - 供应求购 | 电子元器件之家',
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
  font-size: 13px;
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
/* ---------- Hero ---------- */
.pr-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 36px;
  margin-bottom: 16px;
  padding: 30px 34px;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-lg);
  background:
    radial-gradient(120% 180% at 100% 0%, rgba(10, 111, 214, 0.13), transparent 58%),
    linear-gradient(135deg, var(--c-card) 30%, var(--c-accent-soft));
  box-shadow: var(--sh-soft);
}
.pr-hero::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 5px;
  background: linear-gradient(180deg, var(--c-accent), var(--c-accent-dark));
}
.pr-hero__main {
  flex: 1 1 420px;
  min-width: 0;
}
.pr-hero__eyebrow {
  margin: 0 0 8px;
  color: var(--c-accent);
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.2em;
}
.pr-hero__ttl {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 8px;
  color: var(--c-ink);
  font-size: var(--fs-xl);
  font-weight: 800;
  letter-spacing: -0.01em;
}
.pr-hero__badge {
  padding: 3px 12px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0;
}
.pr-hero__sub {
  margin: 0;
  max-width: 620px;
  color: var(--c-muted);
  font-size: var(--fs-xs);
  line-height: 1.7;
}
.pr-hero__side {
  display: flex;
  flex: 0 1 420px;
  flex-direction: column;
  gap: 12px;
  min-width: 300px;
}
.pr-srh {
  display: flex;
  align-items: center;
  height: 46px;
  padding: 0 4px 0 14px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.pr-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.pr-srh__icon {
  flex: 0 0 auto;
  width: 17px;
  height: 17px;
  color: var(--c-label);
}
.pr-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 10px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: var(--fs-xs);
}
.pr-srh__btn {
  flex: 0 0 auto;
  height: 36px;
  padding: 0 20px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: var(--fs-xs);
  font-weight: 600;
  cursor: pointer;
}
.pr-srh__btn:hover {
  background: var(--c-accent-dark);
}
.pr-hero__acts {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.pr-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 20px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: var(--fs-xs);
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.pr-cta svg {
  width: 14px;
  height: 14px;
}
.pr-cta:hover {
  background: var(--c-accent-dark);
  transform: translateY(-1px);
}
.pr-cta--ghost {
  border: 1px solid var(--c-line);
  background: var(--c-card);
  color: var(--c-ink-2);
}
.pr-cta--ghost:hover {
  border-color: var(--c-accent);
  background: var(--c-card);
  color: var(--c-accent);
}

/* ---------- 筛选区 ---------- */
.pr-tools {
  margin-bottom: 16px;
  padding: 18px 22px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-lg);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pr-tools__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.pr-tools__ttl {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--c-ink);
  font-size: var(--fs-sm);
  font-weight: 700;
}
.pr-tools__ttl::before {
  content: '';
  width: 3px;
  height: 15px;
  border-radius: 2px;
  background: var(--c-accent);
}
.pr-tools__toggle {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: 0;
  border-radius: var(--r-sm);
  background: transparent;
  color: var(--c-accent);
  font-family: inherit;
  font-size: var(--fs-xs);
  cursor: pointer;
}
.pr-tools__toggle:hover {
  background: var(--c-accent-soft);
}
.pr-tools__toggle svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}
.pr-tools__toggle svg.is-up {
  transform: rotate(180deg);
}
.pr-cates {
  display: flex;
  flex-wrap: nowrap;
  gap: 8px;
  margin-top: 12px;
  padding-bottom: 4px;
  overflow-x: auto;
  scrollbar-width: thin;
}
.pr-cates:not(.is-open) {
  padding-right: 56px;
}
.pr-cates.is-open {
  flex-wrap: wrap;
  overflow-x: visible;
}
.pr-cates::-webkit-scrollbar {
  height: 5px;
}
.pr-cates::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: var(--c-line);
}
.pr-chip {
  flex: 0 0 auto;
  padding: 6px 15px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-bg);
  color: var(--c-muted);
  font-family: inherit;
  font-size: var(--fs-xs);
  white-space: nowrap;
  cursor: pointer;
  transition: var(--ease);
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
.pr-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px 18px;
  margin-top: 14px;
  padding-top: 16px;
  border-top: 1px dashed var(--c-line);
}
.pr-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.pr-field--wide {
  grid-column: span 2;
}
.pr-field__lb {
  color: var(--c-label);
  font-size: 12.5px;
  letter-spacing: 0.02em;
}
.pr-field select,
.pr-field input {
  width: 100%;
  height: 38px;
  padding: 0 10px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  outline: none;
  background: var(--c-card);
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: var(--fs-xs);
}
.pr-field select {
  cursor: pointer;
}
.pr-field select:focus,
.pr-field input:focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(10, 111, 214, 0.08);
}
.pr-range {
  display: flex;
  align-items: center;
  gap: 8px;
}
.pr-range input {
  flex: 1 1 0;
  min-width: 0;
}
.pr-range__sep {
  flex: 0 0 auto;
  color: var(--c-label);
}
.pr-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--c-line);
}
.pr-count {
  margin: 0;
  color: var(--c-muted);
  font-size: var(--fs-xs);
}
.pr-count b {
  color: var(--c-accent-dark);
}
.pr-toolbar__right {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 56px;
}
.pr-sort {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-sort select {
  height: 34px;
  padding: 0 28px 0 10px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  outline: none;
  background: var(--c-card);
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: var(--fs-xs);
  cursor: pointer;
}
.pr-sort select:focus {
  border-color: var(--c-accent);
}
.pr-reset {
  height: 34px;
  padding: 0 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: var(--fs-xs);
  cursor: pointer;
  transition: var(--ease);
}
.pr-reset:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
/* 横向图文列表（Card Grid → List Layout） */
.pr-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-row {
  display: flex;
  align-items: stretch;
  gap: 18px;
  padding: 16px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
  transition: var(--ease);
}
.pr-row:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
}
.pr-row__media {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 150px;
  height: 112px;
  overflow: hidden;
  border: 1px solid var(--c-line-2);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  text-decoration: none;
}
.pr-row__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s ease;
}
.pr-row:hover .pr-row__media img {
  transform: scale(1.04);
}
.pr-row__noimg {
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-row__main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}
.pr-row__hd {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}
.pr-row__ttl {
  margin: 0;
  min-width: 0;
  font-size: 16.5px;
  font-weight: 700;
  line-height: 1.45;
}
.pr-row__ttl a {
  display: block;
  overflow: hidden;
  color: var(--c-ink);
  text-decoration: none;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pr-row__ttl a:hover {
  color: var(--c-accent);
}
.pr-row__date {
  flex: 0 0 auto;
  color: var(--c-label);
  font-size: 12.5px;
  white-space: nowrap;
}
.pr-row__product {
  margin: 0;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 13.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pr-row__tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pr-tag {
  padding: 2px 10px;
  border-radius: var(--r-pill);
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 12.5px;
  white-space: nowrap;
}
.pr-tag.is-source {
  background: var(--c-green-soft);
  color: var(--c-green);
  font-weight: 600;
}
.pr-tag--budget {
  background: rgba(233, 51, 35, 0.08);
  color: var(--c-hot);
  font-weight: 600;
}
.pr-row__desc {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  color: var(--c-muted);
  font-size: 13px;
  line-height: 1.6;
}
.pr-row__ft {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px dashed var(--c-line-2);
}
.pr-buyer {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--c-muted);
  font-size: 13px;
}
.pr-buyer__tag {
  padding: 1px 8px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-label);
  font-size: 11.5px;
}
.pr-row__manage {
  margin-left: auto;
  color: var(--c-accent);
  font-size: 13px;
  text-decoration: none;
}
.pr-row__manage:hover {
  text-decoration: underline;
}
.pr-row__side {
  display: flex;
  align-items: flex-end;
  flex: 0 0 150px;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  padding-left: 18px;
  border-left: 1px dashed var(--c-line-2);
  text-align: right;
}
.pr-side__label {
  color: var(--c-label);
  font-size: 12px;
}
.pr-side__budget {
  color: var(--c-price);
  font-size: 17.5px;
  font-weight: 800;
  line-height: 1.2;
  word-break: break-all;
}
.pr-row__btn {
  display: inline-block;
  margin-top: 4px;
  padding: 8px 24px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.pr-row__btn:hover {
  background: var(--c-accent-dark);
}
.pr-row__btn.is-manage {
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
  font-size: 14px;
  text-align: center;
}
.pr-pager {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
@media (max-width: 900px) {
  .pr-hero {
    flex-direction: column;
    align-items: stretch;
    gap: 22px;
    padding: 24px;
  }
  .pr-hero__main {
    flex: 0 0 auto;
  }
  .pr-hero__side {
    flex: 0 0 auto;
    min-width: 0;
  }
  .pr-field--wide {
    grid-column: span 1;
  }
  .pr-row {
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px;
  }
  .pr-row__media {
    flex-basis: 112px;
    height: 88px;
  }
  .pr-row__main {
    flex: 1 1 200px;
  }
  .pr-row__side {
    flex: 1 1 100%;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 10px 0 0;
    border-left: 0;
    border-top: 1px dashed var(--c-line-2);
    text-align: left;
  }
  .pr-side__label {
    display: none;
  }
  .pr-row__btn {
    margin-top: 0;
  }
}
@media (max-width: 640px) {
  .pr-hero {
    padding: 20px 18px;
  }
  .pr-hero__ttl {
    flex-wrap: wrap;
    font-size: var(--fs-lg);
  }
  .pr-tools {
    padding: 16px 14px 14px;
  }
  .pr-toolbar__right {
    width: 100%;
    justify-content: space-between;
    padding-right: 0;
  }
  .pr-row__ttl a {
    white-space: normal;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .pr-row__date {
    display: none;
  }
}
.pr-row__items {
  margin: 0 0 8px;
  padding: 0;
  list-style: none;
}
.pr-row__items li {
  display: flex;
  gap: 10px;
  align-items: baseline;
  color: var(--c-ink);
  font-size: 13.5px;
  line-height: 1.9;
}
.pr-row__item-model {
  color: var(--c-accent);
  font-weight: 600;
  word-break: break-all;
}
.pr-row__item-qty {
  color: var(--c-muted);
  white-space: nowrap;
}
.pr-row__item-more {
  color: var(--c-muted);
  font-size: 12.5px;
}
</style>
