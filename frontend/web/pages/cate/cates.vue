<template>
  <div class="container ct-page">
    <!-- 粘性导航条：面包屑 + 总数 + 搜索 -->
    <div class="ct-bar">
      <div class="ct-bar__inner">
        <nav class="ct-crumb">
          <NuxtLink to="/">首页</NuxtLink>
          <span class="ct-crumb__sep">/</span>
          <span class="ct-crumb__cur">全部产品</span>
        </nav>
        <!-- 顶部总数做成入口：点击进入 /cate/0「全部产品」页（走 /api/webCate/goods?id=0 列全部商品） -->
        <NuxtLink class="ct-bar__total" to="/cate/0" title="查看全部商品">
          <b class="num">{{ fmt(total) }}</b>
          <span>个连接器</span>
        </NuxtLink>
        <form class="ct-search" @submit.prevent>
          <svg class="ct-search__ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          <input v-model="search" type="text" maxlength="50" placeholder="搜索分类 / 料号" />
          <button v-if="search" class="ct-search__clear" type="button" aria-label="清空" @click="search = ''">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </button>
          <span class="ct-search__filter" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          </span>
        </form>
      </div>
    </div>

    <div class="ct-body">
      <!-- 左侧：类目抽屉 -->
      <aside class="ct-side">
        <div class="ct-side__search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          <input v-model="sideKw" type="text" placeholder="搜索分类或料号" />
        </div>

        <ul class="ct-nav">
          <li v-for="c in sideCates" :key="c.id" class="ct-nav__item">
            <a
              href="javascript:;"
              class="ct-nav__link"
              :class="{ 'is-active': activeId === c.id }"
              @click="scrollTo(c.id)"
            >
              <span class="ct-nav__ico" v-html="cateIcon(c.name)"></span>
              <span class="ct-nav__name" :title="c.name">{{ c.name }}</span>
              <span class="ct-nav__tag num">{{ fmt(c.amount) }}</span>
            </a>
          </li>
        </ul>
        <div v-if="!sideCates.length" class="ct-side__empty">没有匹配的分类</div>

      </aside>

      <!-- 右侧：分类矩阵 -->
      <main class="ct-main">
        <div v-if="loading" class="ct-grid">
          <div v-for="i in 4" :key="i" class="ct-card ct-card--skel">
            <span class="skeleton ct-skel-head" />
            <div class="ct-skel-pills">
              <span v-for="j in 5" :key="j" class="skeleton" />
            </div>
          </div>
        </div>

        <div v-else-if="filteredCates.length" class="ct-grid">
          <article
            v-for="c in filteredCates"
            :id="`k100${c.id}`"
            :key="c.id"
            class="ct-card"
            :class="{ 'is-active': activeId === c.id }"
            :data-id="c.id"
          >
            <header class="ct-card__head">
              <span class="ct-card__ico" v-html="cateIcon(c.name)"></span>
              <NuxtLink class="ct-card__name" :to="`/cate/${c.id}`" :title="c.name">{{ c.name }}</NuxtLink>
              <span class="ct-card__cnt num">{{ fmt(c.amount) }}</span>
            </header>
            <div v-if="c.children && c.children.length" class="ct-pills">
              <NuxtLink
                v-for="s in c.children"
                :key="s.id"
                class="ct-pill"
                :to="`/cate/${s.id}`"
                :title="s.name"
              >
                <span class="ct-pill__name">{{ s.name }}</span>
                <span class="ct-pill__cnt num">{{ fmt(s.amount) }}</span>
              </NuxtLink>
            </div>
            <div v-else class="ct-card__empty">
              <NuxtLink class="ct-card__enter" :to="`/cate/${c.id}`">
                浏览该分类全部商品
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </NuxtLink>
            </div>
          </article>
        </div>

        <div v-else class="ct-empty">
          <span class="ct-empty__ico">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
          </span>
          <p>没有匹配的分类，换个关键词试试</p>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('goods_cate', 'index')
useHead({ title: '商品分类-电子元器件之家' })

const CATES_CACHE_KEY = 'C:cates'
const { data } = await useAsyncData('cate-cates', async () => {
  const hit = cacheGet(CATES_CACHE_KEY)
  if (hit) return hit
  try {
    const r = await apiGet<any>('/api/webCate/cates', { id: 0 })
    cacheSet(CATES_CACHE_KEY, r)
    return r
  } catch {
    return { list: [], amount: 0 }
  }
})

const loading = computed(() => !data.value)

const cates = computed<any[]>(() =>
  (data.value?.list || []).filter(
    (c: any) => String(c?.name || '').trim() && !/默认分类/.test(String(c.name))
  )
)
const total = computed(() => Number(data.value?.amount || 0))

const search = ref('')
const sideKw = ref('')

const filteredCates = computed(() => {
  const kw = search.value.trim().toLowerCase()
  if (!kw) return cates.value
  return cates.value.filter(
    (c) =>
      String(c.name || '').toLowerCase().includes(kw) ||
      (c.children || []).some((s: any) => String(s.name || '').toLowerCase().includes(kw))
  )
})

/* sideAll：按左侧搜索框关键词过滤分类（分类名或任一子分类名命中即保留），无关键词时返回全部分类 */
const sideAll = computed(() => {
  const kw = sideKw.value.trim().toLowerCase()
  if (!kw) return cates.value
  return cates.value.filter(
    (c) =>
      String(c.name || '').toLowerCase().includes(kw) ||
      (c.children || []).some((s: any) => String(s.name || '').toLowerCase().includes(kw))
  )
})
/* sideCates：左侧列表直接展示全部分类（已去掉折叠按钮，默认全部展开） */
const sideCates = computed(() => sideAll.value)

/* ---------- 线性图标 ---------- */
const ICONS = {
  chip: '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  usb: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="13" height="6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 10.5h3.4A1.6 1.6 0 0 1 21 12.1v.8a1.6 1.6 0 0 1-1.6 1.6H16" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  card: '<svg viewBox="0 0 24 24"><path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 6h4.8v4H9.6z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  display: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 10v3M10 10v3M14 10v3M17 10v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  net: '<svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8V5.4M12 8V5.4M16 8V5.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  cable: '<svg viewBox="0 0 24 24"><path d="M6.5 7h6.8a3.5 3.5 0 0 1 0 7H9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="4.6" width="3.6" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  audio: '<svg viewBox="0 0 24 24"><path d="M5 13.2v-1.2a7 7 0 0 1 14 0v1.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="17" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><rect x="4" y="9.6" width="16" height="4.8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 9.6V5.6M11 9.6V5.6M14.5 9.6V5.6M18 9.6V5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  dsub: '<svg viewBox="0 0 24 24"><path d="M4.2 8.6h15.6A1.6 1.6 0 0 1 21.4 10.2v3.6a1.6 1.6 0 0 1-1.6 1.6H4.2a1.6 1.6 0 0 1-1.6-1.6v-3.6A1.6 1.6 0 0 1 4.2 8.6Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7.4" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="16.6" cy="12" r="1.1" fill="currentColor"/></svg>',
  power: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2v4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  battery: '<svg viewBox="0 0 24 24"><rect x="2.6" y="7" width="17" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M21.4 10.6v2.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  switch: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15.4" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  hdd: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.6" cy="15" r="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
  rf: '<svg viewBox="0 0 24 24"><path d="M12 21v-8.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6 9.6a7 7 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="14.4" r="1.4" fill="currentColor"/></svg>'
}
const ICON_RULES: [RegExp, keyof typeof ICONS][] = [
  [/TYPE\s*-?\s*C|USB|MICRO|MINI|LIGHTNING|雷电/i, 'usb'],
  [/卡座|SIM|TF|SD|记忆|卡槽/i, 'card'],
  [/HDMI|高清|VGA|DVI|DISPLAY|视频/i, 'display'],
  [/网络|网口|RJ45|水晶|LAN/i, 'net'],
  [/FPC|FFC|排线|线束|线材|连接线|CABLE/i, 'cable'],
  [/耳机|音频|AUDIO|JACK|3\.5/i, 'audio'],
  [/wafer|排针|排母|针座|PIN|插针/i, 'pin'],
  [/D-?SUB|DSUB|DB\d|航空/i, 'dsub'],
  [/DC|电源|POWER/i, 'power'],
  [/BAT|电池|纽扣/i, 'battery'],
  [/开关|按键|轻触|拨动/i, 'switch'],
  [/SATA|硬盘/i, 'hdd'],
  [/SMA|BNC|射频|天线|RF|同轴/i, 'rf']
]
function cateIcon(name: string): string {
  const s = String(name || '')
  for (const [re, key] of ICON_RULES) if (re.test(s)) return ICONS[key]
  return ICONS.chip
}

/* ---------- 滚动定位 + 滚动监听高亮 ---------- */
const activeId = ref<number>(0)
let spy: IntersectionObserver | null = null

function scrollTo(id: number) {
  activeId.value = id
  if (!import.meta.client) return
  const el = document.getElementById(`k100${id}`)
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 96, behavior: 'smooth' })
}

onMounted(async () => {
  if (!('IntersectionObserver' in window)) return
  spy = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) activeId.value = Number((e.target as HTMLElement).dataset.id || 0)
      }
    },
    { rootMargin: '-96px 0px -70% 0px', threshold: 0 }
  )
  await nextTick()
  observeCards()
})
onBeforeUnmount(() => spy?.disconnect())

function observeCards() {
  if (!import.meta.client || !spy) return
  spy.disconnect()
  document.querySelectorAll('.ct-card[data-id]').forEach((el) => spy!.observe(el))
}
watch(filteredCates, async () => {
  await nextTick()
  observeCards()
})

function fmt(n: any) {
  return Number(n || 0).toLocaleString()
}
</script>

<style scoped>
.ct-page {
  padding-top: 18px;
}

/* ---------- 粘性导航条 ---------- */
.ct-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  margin-bottom: 16px;
  padding: 12px 20px;
  border-radius: var(--r-md);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
  backdrop-filter: saturate(1.6) blur(10px);
}
.ct-bar__inner {
  display: flex;
  align-items: center;
  gap: 20px;
}
.ct-crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  font-size: 13.5px;
}
.ct-crumb a {
  color: var(--c-label);
  text-decoration: none;
}
.ct-crumb a:hover {
  color: var(--c-accent);
}
.ct-crumb__sep {
  color: var(--c-line);
}
.ct-crumb__cur {
  color: var(--c-ink-2);
  font-weight: 600;
}
.ct-bar__total {
  display: flex;
  align-items: baseline;
  gap: 5px;
  flex: 1 1 auto;
  color: var(--c-label);
  font-size: 13.5px;
  /* NuxtLink 渲染成 <a>：去掉默认下划线，悬停整组变主色提示可点 */
  text-decoration: none;
  cursor: pointer;
}
.ct-bar__total b {
  color: var(--c-ink);
  font-size: 19.5px;
  font-weight: 700;
  transition: color 0.2s ease;
}
.ct-bar__total:hover b,
.ct-bar__total:hover span {
  color: var(--c-accent);
}
.ct-search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  width: 320px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-bg);
  transition: var(--ease, all 0.2s ease-in-out);
}
/* 同 store/type 页：hover 淡蓝、聚焦转主色 + 4px 外环 */
.ct-search:hover {
  border-color: #bcd6f0;
}
.ct-search:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.ct-search:focus-within .ct-search__ico {
  color: var(--c-accent);
}
.ct-search__ico {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.ct-search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 8px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-size: 14px;
}
/* 焦点环只留容器，输入框自身清掉全局 outline 与 3px 淡蓝 box-shadow */
.ct-search input:focus,
.ct-search input:focus-visible {
  outline: none;
  box-shadow: none;
}
.ct-search__clear,
.ct-search__filter {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--c-label);
  cursor: pointer;
}
.ct-search__clear svg,
.ct-search__filter svg {
  width: 14px;
  height: 14px;
}
.ct-search__clear:hover {
  background: var(--c-line);
  color: var(--c-muted);
}
.ct-search__filter {
  border-left: 1px solid var(--c-line);
  border-radius: 0;
  margin-left: 4px;
  padding-left: 8px;
  width: auto;
  color: var(--c-label);
}

/* ---------- 主体两栏 ---------- */
.ct-body {
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

/* ---------- 左侧类目抽屉 ---------- */
.ct-side {
  position: sticky;
  top: 76px;
  padding: 14px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.ct-side__search {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 11px;
  margin-bottom: 10px;
  border-radius: var(--r-pill);
  background: var(--c-bg);
  transition: background 0.2s ease, box-shadow 0.2s ease;
}
.ct-side__search svg {
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  color: var(--c-label);
}
.ct-side__search input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 13.5px;
}
/* 侧栏搜索是「无边框灰底」样式，聚焦用内描边 + 外环表达，避免加 border 引起 1px 抖动 */
.ct-side__search:focus-within {
  background: #fff;
  box-shadow: inset 0 0 0 1px var(--c-accent), 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.ct-side__search:focus-within svg {
  color: var(--c-accent);
}
.ct-side__search input:focus,
.ct-side__search input:focus-visible {
  outline: none;
  box-shadow: none;
}
.ct-nav {
  margin: 0;
  padding: 0;
  list-style: none;
  max-height: calc(100vh - 232px);
  min-height: 320px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.ct-nav::-webkit-scrollbar {
  width: 5px;
}
.ct-nav::-webkit-scrollbar-thumb {
  border-radius: var(--r-xs);
  background: var(--c-line);
}
.ct-nav__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  height: 38px;
  padding: 0 9px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 14.5px;
  -webkit-font-smoothing: antialiased;   /* 与首页分类一致：灰度抗锯齿，笔画更细 */
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-nav__link::before {
  content: '';
  position: absolute;
  left: 0;
  top: 9px;
  bottom: 9px;
  width: 3px;
  border-radius: 0 var(--r-xs) var(--r-xs) 0;
  background: transparent;
  transition: background 0.2s ease;
}
.ct-nav__link:hover {
  background: var(--c-bg);
  font-weight: 600;
}
.ct-nav__link.is-active {
  background: var(--c-blue-soft);
  color: var(--c-accent);
  font-weight: 600;
}
.ct-nav__link.is-active::before {
  background: var(--c-accent);
}
.ct-nav__ico {
  display: inline-flex;
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.ct-nav__link.is-active .ct-nav__ico,
.ct-nav__link:hover .ct-nav__ico {
  color: var(--c-accent);
}
.ct-nav__ico :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.ct-nav__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  /* 拉丁字母/数字也走中文字体，TYPE C/HDMI/FPC 不用 Segoe UI 的西文字形 */
  font-family: 'Microsoft YaHei', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
}
.ct-nav__tag {
  flex: 0 0 auto;
  padding: 2px 8px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: var(--fs-xs);
  line-height: 1.5;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-nav__link:hover .ct-nav__tag {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.ct-nav__link.is-active .ct-nav__tag {
  background: #fff;
  color: var(--c-accent);
}
.ct-side__empty {
  padding: 18px 0;
  color: var(--c-label);
  font-size: 13px;
  text-align: center;
}
.ct-side__more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 100%;
  height: 34px;
  margin-top: 8px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-side__more:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.ct-side__more svg {
  width: 12px;
  height: 12px;
  transition: transform 0.24s ease;
}
.ct-side__more svg.is-open {
  transform: rotate(180deg);
}

/* ---------- 右侧分类矩阵 ---------- */
.ct-main {
  min-width: 0;
}
.ct-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 16px;
}
.ct-card {
  padding: 18px 20px 20px;
  border: 1px solid transparent;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
  transition: box-shadow 0.24s ease, transform 0.24s ease, border-color 0.24s ease;
}
.ct-card:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover, 0 12px 32px rgba(0, 0, 0, 0.08));
  transform: translateY(-2px);
}
/* 左侧类目抽屉选中/定位到的卡片：常亮蓝色边框（对齐首页卡片悬浮提示） */
.ct-card.is-active {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 1px var(--c-accent-soft), var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.ct-card__head {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-bottom: 13px;
  margin-bottom: 14px;
  border-bottom: 1px solid var(--c-line);
}
.ct-card__ico {
  display: inline-flex;
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  color: var(--c-accent);
}
.ct-card__ico :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.ct-card__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--c-ink);
  font-size: 16.5px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ct-card__name:hover {
  color: var(--c-accent);
}
.ct-card__cnt {
  flex: 0 0 auto;
  padding: 2px 10px;
  border-radius: var(--r-pill);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.7;
}
.ct-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ct-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 13.5px;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-pill__cnt {
  color: var(--c-label);
  font-size: 11.5px;
}
.ct-pill:hover {
  background: var(--c-accent);
  color: #fff;
  transform: translateY(-1px);
}
.ct-pill:hover .ct-pill__cnt {
  color: rgba(255, 255, 255, 0.82);
}
.ct-card__empty {
  color: var(--c-label);
  font-size: 13px;
}
.ct-card__enter {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--c-accent);
  font-size: 13.5px;
  text-decoration: none;
}
.ct-card__enter svg {
  width: 13px;
  height: 13px;
  transition: transform 0.2s ease;
}
.ct-card__enter:hover svg {
  transform: translateX(3px);
}
.ct-card--skel {
  pointer-events: none;
}
.ct-skel-head {
  display: block;
  width: 42%;
  height: 20px;
  margin-bottom: 16px;
}
.ct-skel-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ct-skel-pills span {
  width: 82px;
  height: 26px;
  border-radius: var(--r-pill);
}
.ct-empty {
  padding: 90px 0;
  color: var(--c-label);
  text-align: center;
}
.ct-empty__ico {
  display: inline-flex;
  width: 44px;
  height: 44px;
  margin-bottom: 12px;
  color: var(--c-line);
}
.ct-empty__ico svg {
  width: 100%;
  height: 100%;
}
.ct-empty p {
  margin: 0;
  font-size: 14.5px;
}

@media (max-width: 1200px) {
  .ct-body {
    grid-template-columns: minmax(0, 1fr);
  }
  .ct-side {
    position: static;
  }
  .ct-nav {
    max-height: 320px;
  }
  .ct-bar__inner {
    flex-wrap: wrap;
  }
  .ct-search {
    width: 100%;
  }
}
</style>
