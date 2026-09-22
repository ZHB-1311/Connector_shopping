<template>
  <div class="at-page">
    <div class="at-bar">
      <div class="container at-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="at-bar__sep">&gt;</span>
        <span class="at-bar__cur">新闻资讯</span>
      </div>
    </div>

    <div class="container at-wrap">
      <!-- ============ 页头 ============ -->
      <header class="at-hero">
        <div class="at-hero__txt">
          <p class="at-hero__eyebrow">NEWS</p>
          <h1 class="at-hero__ttl">新闻资讯</h1>
          <p class="at-hero__sub">行业动态 · 原厂发布 · 行情解读</p>
        </div>
        <NuxtLink class="at-hero__banner" to="/article" aria-label="资讯banner">
          <img v-if="!adFail" :src="adImage" alt="广告" @error="adFail = true" />
          <span v-else class="at-hero__bannerph">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            行业资讯速递
          </span>
        </NuxtLink>
      </header>

      <div class="at-grid">
        <!-- ============ 左：新闻列表 ============ -->
        <main class="at-main">
          <nav class="at-tabs">
            <NuxtLink class="at-tab" :class="{ 'is-on': cid === 0 }" to="/article">全部</NuxtLink>
            <NuxtLink
              v-for="c in clist"
              :key="c.id"
              class="at-tab"
              :class="{ 'is-on': cid === c.id }"
              :to="`/article?cid=${c.id}`"
            >{{ c.name }}</NuxtLink>
          </nav>

          <section class="at-sec">
            <header class="at-sec__hd">
              <h2 class="u-section-title">最新新闻</h2>
              <span class="at-sec__hint">
                <template v-if="word">搜索「{{ word }}」</template>
                <template v-else>共 {{ lastPage }} 页</template>
              </span>
            </header>

            <ul v-if="list.length" class="at-list">
              <li v-for="a in list" :key="a.id" class="at-item">
                <NuxtLink class="at-item__pic" :to="`/article/${a.id}`">
                  <img v-if="a.img && !imgFail[a.id]" :src="a.img" :alt="a.title" loading="lazy" @error="imgFail[a.id] = true" />
                  <span v-else class="at-item__ph">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                  </span>
                </NuxtLink>

                <div class="at-item__body">
                  <h3 class="at-item__ttl">
                    <i v-if="a.pos == 1" class="at-item__top">置顶</i>
                    <NuxtLink :to="`/article/${a.id}`">{{ a.title }}</NuxtLink>
                  </h3>
                  <div class="at-item__meta">
                    <span class="at-item__m">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                      {{ a.create_time }}
                    </span>
                    <span class="at-item__m">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
                      <span class="num">{{ a.views }}</span>
                    </span>
                  </div>
                  <p v-if="a.desc" class="at-item__desc">{{ a.desc }}</p>
                </div>

                <NuxtLink class="at-item__go" :to="`/article/${a.id}`">
                  <span>阅读</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </NuxtLink>
              </li>
            </ul>

            <div v-else class="at-empty">
              <p>暂无相关新闻</p>
            </div>

            <nav v-if="lastPage > 1" class="list_pagination">
              <ul class="pagination">
                <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
                <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
                <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
              </ul>
            </nav>
          </section>
        </main>

        <!-- ============ 右：侧栏 ============ -->
        <aside class="at-side">
          <div class="at-search">
            <div class="at-search__box">
              <span class="at-search__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
              </span>
              <input v-model="word" type="text" class="at-search__input" placeholder="搜索资讯内容" @keyup.enter="search" />
              <button class="at-search__btn" type="button" @click="search">搜索</button>
            </div>
          </div>

          <section class="at-sidecard">
            <h2 class="at-sidecard__ttl">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
              热门新闻
            </h2>
            <ol v-if="hlist.length" class="at-rank">
              <li v-for="(a, i) in hlist" :key="a.id" class="at-rank__item">
                <span class="at-rank__no" :class="{ 'is-top': i < 3 }">{{ i + 1 }}</span>
                <NuxtLink class="at-rank__ttl" :to="`/article/${a.id}`" :title="a.title">{{ a.title }}</NuxtLink>
              </li>
            </ol>
            <p v-else class="at-sidecard__empty">暂无数据</p>
          </section>

          <section class="at-sidecard">
            <h2 class="at-sidecard__ttl">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v6l4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
              最新发布
            </h2>
            <ul v-if="nlist.length" class="at-latest">
              <li v-for="a in nlist" :key="a.id" class="at-latest__item">
                <NuxtLink class="at-latest__ttl" :to="`/article/${a.id}`" :title="a.title">{{ a.title }}</NuxtLink>
              </li>
            </ul>
            <p v-else class="at-sidecard__empty">暂无数据</p>
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('news', 'gong')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))
const word = ref(String(route.query.word || ''))

const clist = ref<any[]>([])
const list = ref<any[]>([])
const hlist = ref<any[]>([])
const nlist = ref<any[]>([])
const adv = ref<any[]>([])
const lastPage = ref(1)
/* 图片 404 时降级为占位，避免破图 + alt 文字 */
const adFail = ref(false)
const imgFail = ref<Record<number, boolean>>({})

const adImage = computed(() => adv.value[0]?.pic || '/statics/home/default/image/new.jpg')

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

async function load() {
  try {
    const d = await apiGet<any>('/api/article/index', { cid: cid.value, page: page.value, word: word.value })
    clist.value = d.clist || []
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    hlist.value = d.hlist || []
    nlist.value = d.nlist || []
    adv.value = d.adv || []
  } catch {
    list.value = []
  }
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
}
function search() {
  router.push({ path: '/article', query: { word: word.value } })
}
useHead({ title: '文章资讯 - 电子元器件之家' })
await load()
watch(
  () => route.query,
  () => {
    word.value = String(route.query.word || '')
    load()
  }
)
</script>

<style scoped>
/* ==================== 新闻资讯 ==================== */
.at-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.at-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.at-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.at-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.at-bar__in a:hover {
  color: var(--c-accent);
}
.at-bar__sep {
  color: var(--c-line);
}
.at-bar__cur {
  color: var(--c-muted);
}

.at-wrap {
  margin-top: 20px;
}

/* ---------- 页头 ---------- */
.at-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 560px;
  align-items: center;
  gap: 24px;
  padding: 22px 26px;
  margin-bottom: 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.at-hero__eyebrow {
  margin: 0 0 4px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.at-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.at-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.at-hero__banner {
  display: block;
  height: 96px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  overflow: hidden;
}
.at-hero__banner img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.at-hero__bannerph {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 100%;
  background: linear-gradient(100deg, var(--c-accent-soft), var(--c-blue-soft));
  color: var(--c-accent);
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
}
.at-hero__bannerph svg {
  width: 18px;
  height: 18px;
}

/* ---------- 两栏 ---------- */
.at-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 16px;
  align-items: start;
}
.at-main {
  min-width: 0;
}

/* ---------- 分类 Tab ---------- */
.at-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 12px 16px;
  margin-bottom: 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.at-tab {
  padding: 7px 18px;
  border-radius: var(--r-pill);
  color: var(--c-muted);
  font-size: 13.5px;
  text-decoration: none;
  transition: var(--ease);
}
.at-tab:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.at-tab.is-on {
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}

/* ---------- 列表 ---------- */
.at-sec {
  padding: 22px 24px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.at-sec__hd {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.at-sec__hint {
  color: var(--c-label);
  font-size: 12.5px;
}
.at-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.at-item {
  display: grid;
  grid-template-columns: 190px minmax(0, 1fr) auto;
  gap: 18px;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid var(--c-line-2);
}
.at-item:last-child {
  border-bottom: 0;
}
.at-item__pic {
  display: block;
  height: 118px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  overflow: hidden;
}
.at-item__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.at-item:hover .at-item__pic img {
  transform: scale(1.05);
}
.at-item__ph {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--c-line);
}
.at-item__ph svg {
  width: 34px;
  height: 34px;
}
.at-item__body {
  min-width: 0;
}
.at-item__ttl {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.45;
}
.at-item__ttl a {
  color: var(--c-ink);
  text-decoration: none;
  transition: color 0.18s ease;
}
.at-item__ttl a:hover {
  color: var(--c-accent);
}
.at-item__top {
  flex: 0 0 auto;
  padding: 1px 7px;
  border-radius: var(--r-xs);
  background: var(--c-hot);
  color: #fff;
  font-size: 11px;
  font-style: normal;
  font-weight: 600;
}
.at-item__meta {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 10px;
}
.at-item__m {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--c-label);
  font-size: 12.5px;
}
.at-item__m svg {
  width: 14px;
  height: 14px;
}
.at-item__desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
  line-height: 1.7;
}
.at-item__go {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
  transition: var(--ease);
}
.at-item__go svg {
  width: 15px;
  height: 15px;
}
.at-item__go:hover {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.at-empty {
  padding: 80px 0;
  color: var(--c-label);
  font-size: 14px;
  text-align: center;
}

/* ---------- 侧栏 ---------- */
.at-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.at-search__box {
  display: flex;
  align-items: center;
  height: 46px;
  padding: 0 4px 0 40px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.at-search__box {
  position: relative;
}
.at-search__box:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(10, 111, 214, 0.12);
}
.at-search__ico {
  position: absolute;
  left: 15px;
  display: inline-flex;
  width: 17px;
  height: 17px;
  color: var(--c-label);
}
.at-search__ico svg {
  width: 100%;
  height: 100%;
}
.at-search__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 14px;
}
.at-search__btn {
  flex: 0 0 auto;
  height: 38px;
  padding: 0 20px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.at-search__btn:hover {
  background: var(--c-accent-dark);
}

.at-sidecard {
  padding: 18px 20px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.at-sidecard__ttl {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: 15px;
  font-weight: 700;
}
.at-sidecard__ttl svg {
  width: 17px;
  height: 17px;
  color: var(--c-hot);
}
.at-sidecard__empty {
  margin: 0;
  color: var(--c-label);
  font-size: 13px;
  text-align: center;
}
.at-rank {
  margin: 0;
  padding: 0;
  list-style: none;
}
.at-rank__item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 0;
}
.at-rank__no {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  border-radius: var(--r-xs);
  background: var(--c-line-2);
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
}
.at-rank__no.is-top {
  background: var(--c-hot-soft);
  color: var(--c-hot);
}
.at-rank__ttl {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 13.5px;
  line-height: 1.55;
  text-decoration: none;
  transition: color 0.18s ease;
}
.at-rank__ttl:hover {
  color: var(--c-accent);
}
.at-latest {
  margin: 0;
  padding: 0;
  list-style: none;
}
.at-latest__item {
  padding: 7px 0 7px 12px;
  position: relative;
}
.at-latest__item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--c-line);
}
.at-latest__ttl {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 13.5px;
  line-height: 1.55;
  text-decoration: none;
  transition: color 0.18s ease;
}
.at-latest__ttl:hover {
  color: var(--c-accent);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1200px) {
  .at-hero {
    grid-template-columns: minmax(0, 1fr);
  }
  .at-hero__banner {
    height: 80px;
  }
}
@media (max-width: 1000px) {
  .at-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .at-item {
    grid-template-columns: 120px minmax(0, 1fr);
    gap: 12px;
  }
  .at-item__pic {
    height: 88px;
  }
  .at-item__go {
    display: none;
  }
  .at-sec,
  .at-hero {
    padding: 16px;
  }
}
</style>
