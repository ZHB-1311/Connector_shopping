<template>
  <div class="jv-page">
    <!-- 面包屑 -->
    <div class="jv-bar">
      <div class="container jv-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="jv-bar__sep">&gt;</span>
        <NuxtLink to="/journal">行业期刊</NuxtLink>
        <span class="jv-bar__sep">&gt;</span>
        <span class="jv-bar__cur">全部海报</span>
      </div>
    </div>

    <div class="container jv-wrap">
      <!-- 期刊分类 -->
      <nav class="ja-cates" aria-label="期刊分类筛选">
        <h2 class="ja-cates__ttl">期刊分类</h2>
        <div class="ja-cates__list">
          <NuxtLink class="ja-chip" to="/journal">全部 <em class="num">{{ zs }}</em></NuxtLink>
          <NuxtLink
            v-for="c in clist"
            :key="c.id"
            class="ja-chip"
            :to="`/journal?cid=${c.id}`"
            :title="`${c.name} (${c.count})`"
          >{{ c.name }} <em class="num">{{ c.count }}</em></NuxtLink>
        </div>
      </nav>

      <!-- 空态 -->
      <div v-if="!address.length" class="jv-empty">
        <span class="jv-empty__ico">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
        </span>
        <p class="jv-empty__t">暂无海报</p>
        <NuxtLink class="jv-empty__btn" to="/journal">返回期刊列表</NuxtLink>
      </div>

      <template v-else>
        <!-- 页头 -->
        <header class="jv-hero">
          <div class="jv-hero__txt">
            <p class="jv-hero__eyebrow">POSTER</p>
            <h1 class="jv-hero__ttl">全部海报</h1>
            <p class="jv-hero__sub">全部期刊海报汇总 · 按收录时间排序</p>
          </div>
          <div class="jv-hero__side">
            <div class="jv-hero__stat">
              <b class="num">{{ address.length }}</b>
              <span>收录企业</span>
            </div>
            <button class="jv-sort" type="button" @click="toggleSort">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15M4 16.5l3 3 3-3M17 19.5v-15M14 7.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              按时间{{ ord === 'old' ? '正序' : '倒序' }}
              <svg class="jv-sort__caret" :class="{ 'is-up': ord === 'old' }" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </button>
          </div>
        </header>

        <!-- 状态图例 -->
        <div class="jv-legend">
          <span class="jv-legend__item jv-legend__item--ok">黑色：正常店铺</span>
          <span class="jv-legend__item jv-legend__item--both">绿色：无店铺且无产品</span>
          <span class="jv-legend__item jv-legend__item--nogoods">红色：无产品</span>
          <span class="jv-legend__item jv-legend__item--nourl">蓝色：无店铺</span>
        </div>

        <div class="jv-grid">
          <!-- 左：企业名录 -->
          <aside class="jv-side">
            <div class="jv-side__hd">
              <h2 class="jv-side__ttl">
                企业名录
                <em class="num">{{ address.length }}</em>
              </h2>
            </div>

            <div class="jv-srh">
              <span class="jv-srh__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
              </span>
              <input v-model="cname" class="jv-srh__input" type="text" maxlength="50" placeholder="输入公司名称查找" @keyup.enter="onSearch" />
              <button class="jv-srh__btn" type="button" @click="onSearch">查找</button>
            </div>

            <p class="jv-side__count">
              匹配 <b class="num">{{ filteredAddress.length }}</b> 家
              <button v-if="cname" class="jv-side__clear" type="button" @click="cname = ''">清除</button>
            </p>

            <ul class="jv-names">
              <li v-for="(img, key) in filteredAddress" :key="key" class="jv-names__item">
                <button class="jv-names__btn" :class="`is-${stateOf(img)}`" type="button" :title="img.txt || img.img" @click="openLightbox(address.indexOf(img))">
                  <span class="jv-names__dot"></span>
                  <span class="jv-names__txt">{{ img.txt || img.img }}</span>
                </button>
              </li>
            </ul>

            <p v-if="!filteredAddress.length" class="jv-side__empty">未找到相关公司</p>
          </aside>

          <!-- 右：企业展示 -->
          <main class="jv-main">
            <ul class="jv-list">
              <li v-for="(l, key) in pagedAddress" :key="key" class="jv-card">
                <button class="jv-card__pic" type="button" @click="openLightbox(address.indexOf(l))">
                  <img v-if="l.oimg && !imgFail[key]" :src="l.oimg" :alt="`${l.cate_name}-${l.txt}`" loading="lazy" @error="imgFail[key] = true" />
                  <span v-else class="jv-card__ph">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M3 9.5 5.2 4.6A1.5 1.5 0 0 1 6.6 3.7h10.8a1.5 1.5 0 0 1 1.4.9L21 9.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /></svg>
                  </span>
                  <span v-if="l.cate_name" class="jv-card__cate">{{ l.cate_name }}</span>
                  <span v-if="l.seller_id" class="jv-card__shop">进入店铺</span>
                </button>

                <div class="jv-card__body">
                  <span class="jv-card__no num">{{ (page - 1) * perPage + key + 1 }}</span>
                  <NuxtLink v-if="l.seller_id" class="jv-card__name" :class="`is-${stateOf(l)}`" target="_blank" :to="`/store/${l.seller_id}`" :title="l.txt">
                    {{ l.txt || '—' }}
                  </NuxtLink>
                  <span v-else class="jv-card__name" :class="`is-${stateOf(l)}`" :title="l.txt">{{ l.txt || '—' }}</span>
                </div>
              </li>
            </ul>

            <nav v-if="lastPage > 1" class="list_pagination">
              <ul class="pagination">
                <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(1)">首页</a></li>
                <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
                <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
                <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
                <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(lastPage)">尾页</a></li>
              </ul>
            </nav>
          </main>
        </div>
      </template>

      <!-- 图片查看（同旧站 viewer：可左右翻页） -->
      <div v-if="lightboxIdx >= 0" class="jv-lb" @click="lightboxIdx = -1">
        <button class="jv-lb__nav is-prev" type="button" aria-label="上一张" @click.stop="lbGo(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <figure class="jv-lb__body" @click.stop>
          <img :src="lbImg" alt="海报预览" />
          <figcaption class="jv-lb__cap">
            <span class="jv-lb__title">{{ lbTitle }}</span>
            <span class="jv-lb__count num">{{ lightboxIdx + 1 }} / {{ address.length }}</span>
          </figcaption>
        </figure>
        <button class="jv-lb__nav is-next" type="button" aria-label="下一张" @click.stop="lbGo(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5.5 6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('journal', 'viewer')
const route = useRoute()
const router = useRouter()
const ord = computed(() => String(route.query.ord || 'new'))

const info = ref<any>(null)
const clist = ref<any[]>([])
const zs = ref(0)
const cname = ref('')
const page = ref(1)
const perPage = 40
const imgFail = ref<Record<number, boolean>>({})
/* 灯箱按 address 下标打开，可左右翻页（对齐旧站 viewer） */
const lightboxIdx = ref(-1)

const address = computed<any[]>(() => info.value?.address || [])

const filteredAddress = computed<any[]>(() => {
  const k = cname.value.trim().toLowerCase()
  if (!k) return address.value
  return address.value.filter((it) => String(it.txt || '').toLowerCase().includes(k))
})
const lastPage = computed(() => Math.max(1, Math.ceil(filteredAddress.value.length / perPage)))
const pagedAddress = computed<any[]>(() => {
  const start = (page.value - 1) * perPage
  return filteredAddress.value.slice(start, start + perPage)
})
const pageList = computed<number[]>(() => {
  const last = lastPage.value
  const cur = page.value
  let start = Math.max(1, cur - 4)
  const end = Math.min(last, start + 8)
  start = Math.max(1, end - 8)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

const lbImg = computed(() => String(address.value[lightboxIdx.value]?.img || ''))
const lbTitle = computed(() => {
  const it: any = address.value[lightboxIdx.value] || {}
  return [it.cate_name, it.txt || it.img].filter(Boolean).join('-')
})

/* class=有店铺，class1=有产品；缺哪个就标哪种颜色 */
function stateOf(it: any): string {
  const hasShop = !!it?.class
  const hasGoods = !!it?.class1
  if (!hasShop && !hasGoods) return 'both'
  if (!hasShop) return 'nourl'
  if (!hasGoods) return 'nogoods'
  return 'ok'
}

function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  page.value = p
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
function openLightbox(idx: number) {
  if (idx >= 0 && idx < address.value.length) lightboxIdx.value = idx
}
function lbGo(d: number) {
  const n = address.value.length
  if (!n || lightboxIdx.value < 0) return
  lightboxIdx.value = ((lightboxIdx.value + d) % n + n) % n
}
function onLbKey(e: KeyboardEvent) {
  if (lightboxIdx.value < 0) return
  if (e.key === 'ArrowLeft') lbGo(-1)
  else if (e.key === 'ArrowRight') lbGo(1)
  else if (e.key === 'Escape') lightboxIdx.value = -1
}
onMounted(() => window.addEventListener('keydown', onLbKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onLbKey))
function onSearch() {
  page.value = 1
}
function toggleSort() {
  router.push({ query: { ...route.query, ord: ord.value === 'old' ? 'new' : 'old' } })
}
watch(cname, () => {
  page.value = 1
})

async function load() {
  try {
    const d = await apiGet<any>('/api/webJournal/all', { ord: ord.value })
    info.value = d.info
    clist.value = d.clist || []
    zs.value = d.zs || 0
    page.value = 1
    lightboxIdx.value = -1
  } catch {
    info.value = null
  }
}
useHead(() => ({ title: `全部海报 - 电子元器件之家` }))
await load()
watch(ord, load)
</script>

<style scoped>
.jv-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.jv-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.jv-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  overflow: hidden;
  color: var(--c-label);
  font-size: 12.5px;
  white-space: nowrap;
}
.jv-bar__in a {
  flex: 0 0 auto;
  color: var(--c-label);
  text-decoration: none;
}
.jv-bar__in a:hover {
  color: var(--c-accent);
}
.jv-bar__sep {
  flex: 0 0 auto;
  color: var(--c-line);
}
.jv-bar__cur {
  overflow: hidden;
  color: var(--c-muted);
  text-overflow: ellipsis;
}

.jv-wrap {
  padding-top: 20px;
}

/* ---------- 期刊分类 ---------- */
.ja-cates {
  margin-bottom: 16px;
  padding: 14px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.ja-cates__ttl {
  margin: 0 0 10px;
  color: var(--c-ink);
  font-size: 15px;
  font-weight: 700;
}
.ja-cates__list {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.ja-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 240px;
  padding: 6px 15px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
  transition: var(--ease);
}
.ja-chip em {
  color: var(--c-label);
  font-size: 11.5px;
  font-style: normal;
}
.ja-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

/* ---------- 页头 ---------- */
.jv-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding: 24px 28px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: linear-gradient(120deg, var(--c-card), var(--c-accent-soft));
  box-shadow: var(--sh-soft);
}
.jv-hero__txt {
  flex: 1 1 auto;
  min-width: 0;
}
.jv-hero__eyebrow {
  margin: 0 0 4px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.jv-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.015em;
}
.jv-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
  line-height: 1.75;
}
.jv-hero__side {
  display: flex;
  align-items: center;
  gap: 18px;
  flex: 0 0 auto;
}
.jv-hero__stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: center;
}
.jv-hero__stat b {
  color: var(--c-accent);
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
}
.jv-hero__stat span {
  color: var(--c-label);
  font-size: 12px;
}
.jv-sort {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease);
}
.jv-sort svg {
  width: 15px;
  height: 15px;
}
.jv-sort__caret {
  width: 12px !important;
  height: 12px !important;
  transition: transform 0.22s ease;
}
.jv-sort__caret.is-up {
  transform: rotate(180deg);
}
.jv-sort:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

/* ---------- 图例 ---------- */
.jv-legend {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 12px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.jv-legend__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 12px;
  border-radius: var(--r-pill);
  font-size: 12px;
}
.jv-legend__item::before {
  content: '';
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.jv-legend__item--ok {
  background: var(--c-line-2);
  color: var(--c-ink-2);
}
.jv-legend__item--both {
  background: var(--c-green-soft);
  color: var(--c-green);
}
.jv-legend__item--nogoods {
  background: var(--c-hot-soft);
  color: var(--c-hot);
}
.jv-legend__item--nourl {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}

/* ---------- 两栏 ---------- */
.jv-grid {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

/* ---------- 左：名录 ---------- */
.jv-side {
  padding: 18px 18px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.jv-side__hd {
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
}
.jv-side__ttl {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--c-ink);
  font-size: 15px;
  font-weight: 700;
}
.jv-side__ttl em {
  padding: 1px 9px;
  border-radius: var(--r-pill);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 11.5px;
  font-style: normal;
}
.jv-srh {
  position: relative;
  display: flex;
  align-items: center;
  height: 38px;
  margin-bottom: 10px;
  padding: 0 4px 0 34px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  transition: var(--ease);
}
.jv-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.jv-srh__ico {
  position: absolute;
  left: 12px;
  display: inline-flex;
  width: 15px;
  height: 15px;
  color: var(--c-label);
}
.jv-srh__ico svg {
  width: 100%;
  height: 100%;
}
.jv-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 12.5px;
}
.jv-srh__btn {
  flex: 0 0 auto;
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--r-xs);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
  transition: var(--ease);
}
.jv-srh__btn:hover {
  background: var(--c-accent-dark);
}
.jv-side__count {
  margin: 0 0 8px;
  color: var(--c-label);
  font-size: 12px;
}
.jv-side__count b {
  color: var(--c-accent);
}
.jv-side__clear {
  margin-left: 8px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--c-accent);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
}
.jv-side__clear:hover {
  text-decoration: underline;
}
.jv-names {
  max-height: 620px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}
.jv-names__item + .jv-names__item {
  border-top: 1px dashed var(--c-line-2);
}
.jv-names__btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 6px;
  border: 0;
  border-radius: var(--r-xs);
  background: transparent;
  font-family: inherit;
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition: var(--ease);
}
.jv-names__btn:hover {
  background: var(--c-bg);
}
.jv-names__dot {
  flex: 0 0 auto;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.jv-names__txt {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.jv-names__btn.is-ok {
  color: var(--c-ink-2);
}
.jv-names__btn.is-ok .jv-names__dot {
  background: var(--c-ink-2);
}
.jv-names__btn.is-both {
  color: var(--c-green);
}
.jv-names__btn.is-both .jv-names__dot {
  background: var(--c-green);
}
.jv-names__btn.is-nogoods {
  color: var(--c-hot);
}
.jv-names__btn.is-nogoods .jv-names__dot {
  background: var(--c-hot);
}
.jv-names__btn.is-nourl {
  color: var(--c-accent);
}
.jv-names__btn.is-nourl .jv-names__dot {
  background: var(--c-accent);
}
.jv-side__empty {
  margin: 0;
  padding: 26px 0;
  color: var(--c-label);
  font-size: 12.5px;
  text-align: center;
}

/* ---------- 右：企业卡 ---------- */
.jv-main {
  min-width: 0;
}
.jv-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
  margin: 0 0 4px;
  padding: 0;
  list-style: none;
}
.jv-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
  overflow: hidden;
  transition: var(--ease);
}
.jv-card:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
  transform: translateY(-2px);
}
.jv-card__pic {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  padding: 0;
  border: 0;
  background: var(--c-bg);
  cursor: zoom-in;
  overflow: hidden;
}
.jv-card__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.jv-card:hover .jv-card__pic img {
  transform: scale(1.05);
}
.jv-card__ph {
  display: inline-flex;
  width: 34px;
  height: 34px;
  color: var(--c-label);
  opacity: 0.45;
}
.jv-card__ph svg {
  width: 100%;
  height: 100%;
}
.jv-card__cate {
  position: absolute;
  top: 8px;
  left: 8px;
  max-width: calc(100% - 16px);
  padding: 2px 9px;
  border-radius: var(--r-pill);
  background: rgba(11, 31, 51, 0.62);
  color: #fff;
  font-size: 11px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.jv-card__shop {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 2px 9px;
  border-radius: var(--r-pill);
  background: rgba(10, 111, 214, 0.92);
  color: #fff;
  font-size: 11px;
  opacity: 0;
  transition: var(--ease);
}
.jv-card:hover .jv-card__shop {
  opacity: 1;
}
.jv-card__body {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 11px 12px 13px;
}
.jv-card__no {
  flex: 0 0 auto;
  padding: 0 5px;
  border-radius: var(--r-xs);
  background: var(--c-line-2);
  color: var(--c-label);
  font-size: 10.5px;
  line-height: 17px;
}
.jv-card__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-ink);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.5;
  text-decoration: none;
}
a.jv-card__name:hover {
  color: var(--c-accent);
}
.jv-card__name.is-both {
  color: var(--c-green);
}
.jv-card__name.is-nogoods {
  color: var(--c-hot);
}
.jv-card__name.is-nourl {
  color: var(--c-accent);
}

/* ---------- 空态 ---------- */
.jv-empty {
  padding: 90px 20px 100px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  text-align: center;
}
.jv-empty__ico {
  display: inline-flex;
  width: 52px;
  height: 52px;
  margin-bottom: 12px;
  color: var(--c-label);
  opacity: 0.45;
}
.jv-empty__ico svg {
  width: 100%;
  height: 100%;
}
.jv-empty__t {
  margin: 0 0 20px;
  color: var(--c-ink-2);
  font-size: 15px;
  font-weight: 600;
}
.jv-empty__btn {
  display: inline-flex;
  align-items: center;
  height: 38px;
  padding: 0 24px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.jv-empty__btn:hover {
  background: var(--c-accent-dark);
}

/* ---------- 图片查看 ---------- */
.jv-lb {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 40px;
  background: rgba(0, 0, 0, 0.82);
  cursor: zoom-out;
}
.jv-lb__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  cursor: default;
}
.jv-lb img {
  max-width: 86vw;
  max-height: 84vh;
  object-fit: contain;
  border-radius: var(--r-xs);
  background: #fff;
}
.jv-lb__cap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 10px;
  color: rgba(255, 255, 255, 0.92);
  font-size: 13px;
}
.jv-lb__title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.jv-lb__count {
  flex: 0 0 auto;
  color: rgba(255, 255, 255, 0.65);
  font-size: 12px;
}
.jv-lb__nav {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
  cursor: pointer;
  transition: var(--ease);
}
.jv-lb__nav:hover {
  background: var(--c-accent);
}
.jv-lb__nav svg {
  width: 22px;
  height: 22px;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1000px) {
  .jv-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .jv-names {
    max-height: 300px;
  }
}
@media (max-width: 760px) {
  .jv-hero {
    padding: 18px;
  }
  .jv-hero__ttl {
    font-size: 20px;
  }
  .jv-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>
