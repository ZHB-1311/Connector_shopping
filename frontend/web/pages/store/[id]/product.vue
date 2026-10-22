<template>
  <div class="spr">
    <!-- 分类筛选 -->
    <section class="spr-card">
      <header class="spr-card__hd">
        <h2 class="u-section-title">产品中心</h2>
        <span class="spr-card__hint">共 <b class="num">{{ total }}</b> 款产品</span>
      </header>

      <div class="spr-filter">
        <NuxtLink class="spr-chip" :class="{ 'is-on': cid === 0 }" :to="`/store/${id}/product${wdQuery}`">全部</NuxtLink>
        <template v-for="c in clist" :key="c.cate_id">
          <NuxtLink
            class="spr-chip"
            :class="{ 'is-on': cid === Number(c.cate_id) }"
            :to="`/store/${id}/product?cate_id=${c.cate_id}${wdParam}`"
            :title="c.name"
          >{{ c.name }} <em class="num">{{ c.num }}</em></NuxtLink>
          <NuxtLink
            v-for="s in (c.children || [])"
            :key="s.cate_id"
            class="spr-chip spr-chip--sub"
            :class="{ 'is-on': cid === Number(s.cate_id) }"
            :to="`/store/${id}/product?cate_id=${s.cate_id}${wdParam}`"
            :title="s.name"
          >{{ s.name }} <em class="num">{{ s.num }}</em></NuxtLink>
        </template>
      </div>

      <div class="spr-toolbar">
        <form class="spr-srh" @submit.prevent="doSearch">
          <span class="spr-srh__ico">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          </span>
          <input v-model="keyword" class="spr-srh__input" type="text" maxlength="100" placeholder="输入产品名称 / 型号" @keyup.enter="doSearch" />
          <button class="spr-srh__btn" type="submit">搜索</button>
        </form>

        <div class="spr-view">
          <button class="spr-view__btn" :class="{ 'is-on': !listView }" type="button" title="图文视图" @click="listView = false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /></svg>
          </button>
          <button class="spr-view__btn" :class="{ 'is-on': listView }" type="button" title="列表视图" @click="listView = true">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
          </button>
        </div>
      </div>

      <p v-if="wd" class="spr-wd">
        搜索「<b>{{ wd }}</b>」的结果 <NuxtLink :to="`/store/${id}/product`">清除</NuxtLink>
      </p>
    </section>

    <!-- 产品列表 -->
    <section class="spr-card">
      <ul v-if="list.length" class="spr-list" :class="{ 'is-list': listView }">
        <li v-for="g in list" :key="g.id" class="spr-item">
          <NuxtLink class="spr-item__pic" :to="`/goods/${g.id}`" target="_blank">
            <img v-if="picOf(g) && !imgFail[g.id]" :src="picOf(g)" :alt="g.name" loading="lazy" @error="imgFail[g.id] = true" />
            <span v-else class="spr-item__ph">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            </span>
          </NuxtLink>

          <div class="spr-item__body">
            <NuxtLink class="spr-item__name" :to="`/goods/${g.id}`" target="_blank" :title="g.name">{{ g.name }}</NuxtLink>
            <div class="spr-item__meta">
              <span class="sku">{{ g.sku || '—' }}</span>
              <span v-if="g.cate_name" class="spr-item__cate">{{ g.cate_name }}</span>
              <span v-if="g.brand_name && g.brand_name !== '---'" class="spr-item__brand">{{ g.brand_name }}</span>
            </div>
            <div class="spr-item__foot">
              <span class="spr-item__price"><i>¥</i>{{ money(g.price) }}</span>
              <NuxtLink class="spr-item__go" :to="`/goods/${g.id}`" target="_blank">
                查看详情
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </NuxtLink>
            </div>
          </div>
        </li>
      </ul>

      <p v-else class="spr-empty">没有找到符合条件的产品</p>

      <nav v-if="lastPage > 1" class="list_pagination">
        <ul class="pagination">
          <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
          <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
          <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
        </ul>
      </nav>
    </section>
  </div>
</template>

<script setup lang="ts">
// 品牌专区/行业期刊仅 管理员(group_id=1)/运维(2) 可见
definePageMeta({ middleware: 'staff' })
import { firstImage, money } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))
const cid = computed(() => Number(route.query.cate_id || 0))
const wd = computed(() => String(route.query.wd || ''))

const keyword = ref(wd.value)
const listView = ref(false)

const list = ref<any[]>([])
const clist = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const imgFail = ref<Record<number, boolean>>({})

const wdParam = computed(() => (wd.value ? `&wd=${encodeURIComponent(wd.value)}` : ''))
const wdQuery = computed(() => (wd.value ? `?wd=${encodeURIComponent(wd.value)}` : ''))

const pageList = computed<number[]>(() => {
  const last = lastPage.value || 1
  const cur = page.value
  let start = Math.max(1, cur - 3)
  const end = Math.min(last, start + 6)
  start = Math.max(1, end - 6)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

function picOf(g: any) {
  return firstImage(g?.slider_image) || ''
}

async function load() {
  keyword.value = wd.value
  try {
    const d = await apiGet<any>('/api/webStore/product', {
      id: id.value,
      page: page.value,
      limit: 30,
      cid: cid.value,
      wd: wd.value || undefined
    })
    clist.value = d.clist || []
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    total.value = p?.total ?? list.value.length
  } catch {
    list.value = []
    clist.value = []
    total.value = 0
  }
}

function doSearch() {
  router.push({ query: { ...route.query, wd: keyword.value || undefined, page: undefined } })
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

await load()
watch(() => route.query, load)
</script>

<style scoped>
.spr {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.spr-card {
  padding: 22px 24px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.spr-card__hd {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--c-line-2);
}
.spr-card__hd .u-section-title {
  font-size: 18px;
  padding-left: 12px;
}
.spr-card__hd .u-section-title::before {
  width: 3px;
  height: 18px;
}
.spr-card__hint {
  margin-left: auto;
  color: var(--c-label);
  font-size: 12.5px;
}
.spr-card__hint b {
  color: var(--c-price);
  font-size: 14px;
}

/* ---------- 分类筛选 ---------- */
.spr-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.spr-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 220px;
  padding: 6px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
  transition: var(--ease);
}
.spr-chip em {
  color: var(--c-label);
  font-size: 11.5px;
  font-style: normal;
}
.spr-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.spr-chip.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.spr-chip.is-on em {
  color: rgba(255, 255, 255, 0.8);
}
.spr-chip--sub {
  padding: 4px 12px;
  border-style: dashed;
  font-size: 12.5px;
}

/* ---------- 工具条 ---------- */
.spr-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.spr-srh {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 300px;
  max-width: 420px;
  height: 40px;
  padding: 0 4px 0 38px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.spr-srh:hover {
  border-color: #bcd6f0;
}
.spr-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.spr-srh__ico {
  position: absolute;
  left: 14px;
  display: inline-flex;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.spr-srh__ico svg {
  width: 100%;
  height: 100%;
}
.spr-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 13px;
}
.spr-srh__btn {
  flex: 0 0 auto;
  height: 32px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.spr-srh__btn:hover {
  background: var(--c-accent-dark);
}
.spr-view {
  display: inline-flex;
  gap: 4px;
  margin-left: auto;
  padding: 3px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.spr-view__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 30px;
  border: 0;
  border-radius: var(--r-xs);
  background: transparent;
  color: var(--c-label);
  cursor: pointer;
  transition: var(--ease);
}
.spr-view__btn svg {
  width: 16px;
  height: 16px;
}
.spr-view__btn:hover {
  color: var(--c-accent);
}
.spr-view__btn.is-on {
  background: var(--c-card);
  color: var(--c-accent);
  box-shadow: var(--sh-soft);
}
.spr-wd {
  margin: 12px 0 0;
  color: var(--c-label);
  font-size: 12.5px;
}
.spr-wd b {
  color: var(--c-accent);
}
.spr-wd a {
  margin-left: 8px;
  color: var(--c-accent);
}

/* ---------- 产品 ---------- */
.spr-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.spr-item {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  overflow: hidden;
  transition: var(--ease);
}
.spr-item:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
  transform: translateY(-2px);
}
.spr-item__pic {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 160px;
  background: var(--c-bg);
  overflow: hidden;
}
.spr-item__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.spr-item:hover .spr-item__pic img {
  transform: scale(1.05);
}
.spr-item__ph {
  display: inline-flex;
  width: 36px;
  height: 36px;
  color: var(--c-label);
  opacity: 0.45;
}
.spr-item__ph svg {
  width: 100%;
  height: 100%;
}
.spr-item__body {
  display: flex;
  flex-direction: column;
  gap: 7px;
  flex: 1 1 auto;
  padding: 12px 14px 14px;
}
.spr-item__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
  color: var(--c-ink);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.5;
  text-decoration: none;
}
.spr-item__name:hover {
  color: var(--c-accent);
}
.spr-item__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  overflow: hidden;
}
.spr-item__cate,
.spr-item__brand {
  overflow: hidden;
  padding: 1px 7px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.spr-item__foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 9px;
  border-top: 1px dashed var(--c-line-2);
}
.spr-item__price {
  color: var(--c-price);
  font-size: 17px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.spr-item__price i {
  margin-right: 1px;
  font-size: 11px;
  font-style: normal;
}
.spr-item__go {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: auto;
  color: var(--c-label);
  font-size: 12px;
  text-decoration: none;
  transition: var(--ease);
}
.spr-item__go svg {
  width: 13px;
  height: 13px;
}
.spr-item__go:hover {
  color: var(--c-accent);
}

/* ---------- 列表视图 ---------- */
.spr-list.is-list {
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.spr-list.is-list .spr-item {
  flex-direction: row;
  align-items: stretch;
}
.spr-list.is-list .spr-item:hover {
  transform: none;
}
.spr-list.is-list .spr-item__pic {
  flex: 0 0 170px;
  height: 130px;
}
.spr-list.is-list .spr-item__body {
  padding: 14px 18px;
}
.spr-list.is-list .spr-item__name {
  min-height: 0;
  -webkit-line-clamp: 1;
}

.spr-empty {
  margin: 0;
  padding: 70px 0;
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}

@media (max-width: 760px) {
  .spr-card {
    padding: 16px;
  }
  .spr-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .spr-list.is-list .spr-item__pic {
    flex: 0 0 110px;
    height: 100px;
  }
  .spr-srh {
    max-width: none;
  }
}
</style>
