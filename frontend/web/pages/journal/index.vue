<template>
  <div class="jn-page">
    <!-- 面包屑 -->
    <div class="jn-bar">
      <div class="container jn-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="jn-bar__sep">&gt;</span>
        <span class="jn-bar__cur">行业期刊</span>
      </div>
    </div>

    <div class="container jn-wrap">
      <!-- 页头 -->
      <header class="jn-hero">
        <div class="jn-hero__txt">
          <p class="jn-hero__eyebrow">JOURNAL</p>
          <h1 class="jn-hero__ttl">行业期刊</h1>
          <p class="jn-hero__sub">电子元器件企业名录 · 按品类分册 · 期期更新</p>
        </div>
        <ul class="jn-hero__stats">
          <li>
            <b class="num">{{ zs }}</b>
            <span>收录企业</span>
          </li>
          <li>
            <b class="num">{{ clist.length }}</b>
            <span>期刊分册</span>
          </li>
        </ul>
      </header>

      <!-- 分类 -->
      <nav class="jn-cates">
        <NuxtLink class="jn-chip" :class="{ 'is-on': cid < 1 }" to="/journal">全部 <em class="num">{{ zs }}</em></NuxtLink>
        <NuxtLink
          v-for="c in clist"
          :key="c.id"
          class="jn-chip"
          :class="{ 'is-on': Number(c.id) === cid }"
          :to="`/journal?cid=${c.id}`"
          :title="c.name"
        >{{ c.name }} <em class="num">{{ c.count }}</em></NuxtLink>
      </nav>

      <!-- 当前分册标题 -->
      <div class="jn-sub">
        <h2 class="u-section-title">{{ cid > 0 ? name : '全部期刊' }}</h2>
        <span class="jn-sub__hint">
          <template v-if="cid > 0">本册共 {{ ocount }} 家</template>
          <template v-else>共 {{ zs }} 家</template>
        </span>
        <NuxtLink class="jn-sub__post" to="/journal/all">全部海报</NuxtLink>
        <NuxtLink v-if="cid > 0" class="jn-sub__back" to="/journal">查看全部</NuxtLink>
      </div>

      <!-- 分册（同分类下的其它期） -->
      <ul v-if="cid > 0 && conlist.length" class="jn-issues">
        <li v-for="c in conlist" :key="c.id">
          <NuxtLink class="jn-issue" :class="{ 'is-on': Number(c.id) === cid }" :to="`/journal?cid=${c.id}`" :title="c.name">
            {{ c.name }} <em class="num">{{ c.count }}</em>
          </NuxtLink>
        </li>
      </ul>

      <!-- 期刊卡片 -->
      <ul v-if="list.length" class="jn-grid">
        <li v-for="j in list" :key="j.id" class="jn-card">
          <NuxtLink class="jn-card__link" :to="`/journal/${j.id}`">
            <span class="jn-card__pic">
              <img v-if="j.pic && !imgFail[j.id]" :src="j.pic" :alt="`${j.name}封面`" loading="lazy" @error="imgFail[j.id] = true" />
              <span v-else class="jn-card__ph">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
              </span>
              <span class="jn-card__mask">
                <span class="jn-card__go">
                  查看名录
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </span>
              </span>
            </span>
            <span class="jn-card__body">
              <span class="jn-card__name" :title="j.name">{{ j.name }}</span>
              <span class="jn-card__meta">
                <span class="jn-card__cnt"><b class="num">{{ j.count }}</b> 家企业</span>
                <span v-if="j.issn" class="jn-card__issn sku">ISSN {{ j.issn }}</span>
              </span>
            </span>
          </NuxtLink>
        </li>
      </ul>

      <div v-else class="jn-empty">
        <span class="jn-empty__ico">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
        </span>
        <p>暂无期刊</p>
      </div>

      <nav v-if="lastPage > 1" class="list_pagination">
        <ul class="pagination">
          <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
          <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
          <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
        </ul>
      </nav>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('journal')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const conlist = ref<any[]>([])
const name = ref('')
const ocount = ref(0)
const zs = ref(0)
const lastPage = ref(1)
const imgFail = ref<Record<number, boolean>>({})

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
    const d = await apiGet<any>('/api/webJournal/index', { cid: cid.value, page: page.value })
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    clist.value = d.clist || []
    conlist.value = d.conlist || []
    name.value = d.name || ''
    ocount.value = d.ocount || 0
    zs.value = d.zs || 0
  } catch {
    list.value = []
  }
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

useHead({ title: '行业期刊 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.jn-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.jn-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.jn-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.jn-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.jn-bar__in a:hover {
  color: var(--c-accent);
}
.jn-bar__sep {
  color: var(--c-line);
}
.jn-bar__cur {
  color: var(--c-muted);
}

.jn-wrap {
  padding-top: 20px;
}

/* ---------- 页头 ---------- */
.jn-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 24px 28px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: linear-gradient(120deg, var(--c-card), var(--c-accent-soft));
  box-shadow: var(--sh-soft);
}
.jn-hero__eyebrow {
  margin: 0 0 4px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.jn-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.015em;
}
.jn-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.jn-hero__stats {
  display: flex;
  align-items: center;
  gap: 34px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.jn-hero__stats li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: center;
}
.jn-hero__stats b {
  color: var(--c-accent);
  font-family: var(--font-mono);
  font-size: 26px;
  font-weight: 700;
  line-height: 1.1;
}
.jn-hero__stats span {
  color: var(--c-label);
  font-size: 12px;
}

/* ---------- 分类 ---------- */
.jn-cates {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 14px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.jn-chip {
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
.jn-chip em {
  color: var(--c-label);
  font-size: 11.5px;
  font-style: normal;
}
.jn-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.jn-chip.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.jn-chip.is-on em {
  color: rgba(255, 255, 255, 0.82);
}

/* ---------- 分册标题 ---------- */
.jn-sub {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.jn-sub .u-section-title {
  font-size: 20px;
}
.jn-sub__hint {
  color: var(--c-label);
  font-size: 12.5px;
}
.jn-sub__post {
  display: inline-flex;
  align-items: center;
  height: 30px;
  margin-left: auto;
  padding: 0 16px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.jn-sub__post:hover {
  background: var(--c-accent-dark);
  border-color: var(--c-accent-dark);
  color: #fff;
}
.jn-sub__back {
  color: var(--c-accent);
  font-size: 12.5px;
  text-decoration: none;
}
.jn-sub__back:hover {
  text-decoration: underline;
}

.jn-issues {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 0 0 16px;
  padding: 0;
  list-style: none;
}
.jn-issue {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 13px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-pill);
  color: var(--c-muted);
  font-size: 12.5px;
  text-decoration: none;
  transition: var(--ease);
}
.jn-issue em {
  color: var(--c-label);
  font-size: 11px;
  font-style: normal;
}
.jn-issue:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.jn-issue.is-on {
  border-style: solid;
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}

/* ---------- 期刊卡片 ---------- */
.jn-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 18px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.jn-card__link {
  display: flex;
  flex-direction: column;
  height: 100%;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
  overflow: hidden;
  text-decoration: none;
  transition: var(--ease);
}
.jn-card__link:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-hover);
  transform: translateY(-3px);
}
.jn-card__pic {
  position: relative;
  display: block;
  aspect-ratio: 3 / 4;
  background: var(--c-bg);
  overflow: hidden;
}
.jn-card__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.45s ease;
}
.jn-card__link:hover .jn-card__pic img {
  transform: scale(1.05);
}
.jn-card__ph {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--c-label);
  opacity: 0.45;
}
.jn-card__ph svg {
  width: 38px;
  height: 38px;
}
.jn-card__mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(11, 31, 51, 0.46);
  opacity: 0;
  transition: opacity 0.25s ease;
}
.jn-card__link:hover .jn-card__mask {
  opacity: 1;
}
.jn-card__go {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 18px;
  border-radius: var(--r-pill);
  background: #fff;
  color: var(--c-accent);
  font-size: 12.5px;
  font-weight: 600;
}
.jn-card__go svg {
  width: 14px;
  height: 14px;
}
.jn-card__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1 1 auto;
  padding: 12px 14px 14px;
}
.jn-card__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
  color: var(--c-ink);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.5;
}
.jn-card__link:hover .jn-card__name {
  color: var(--c-accent);
}
.jn-card__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: auto;
  padding-top: 9px;
  border-top: 1px dashed var(--c-line-2);
}
.jn-card__cnt {
  color: var(--c-label);
  font-size: 11.5px;
}
.jn-card__cnt b {
  color: var(--c-price);
  font-size: 13px;
}
.jn-card__issn {
  overflow: hidden;
  margin-left: auto;
  font-size: 10.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---------- 空态 ---------- */
.jn-empty {
  padding: 90px 20px 100px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  text-align: center;
}
.jn-empty__ico {
  display: inline-flex;
  width: 52px;
  height: 52px;
  margin-bottom: 12px;
  color: var(--c-label);
  opacity: 0.45;
}
.jn-empty__ico svg {
  width: 100%;
  height: 100%;
}
.jn-empty p {
  margin: 0;
  color: var(--c-label);
  font-size: 13.5px;
}

@media (max-width: 760px) {
  .jn-hero {
    padding: 18px;
  }
  .jn-hero__ttl {
    font-size: 21px;
  }
  .jn-hero__stats {
    gap: 24px;
  }
  .jn-hero__stats b {
    font-size: 21px;
  }
  .jn-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
}
</style>
