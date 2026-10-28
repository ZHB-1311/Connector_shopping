<template>
  <div class="ad-page">
    <!-- 面包屑 -->
    <div class="ad-bar">
      <div class="container ad-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="ad-bar__sep">&gt;</span>
        <NuxtLink to="/article">新闻资讯</NuxtLink>
        <template v-if="cateinfo?.name">
          <span class="ad-bar__sep">&gt;</span>
          <NuxtLink :to="`/article?cid=${cateinfo.id}`">{{ cateinfo.name }}</NuxtLink>
        </template>
        <template v-if="info?.title">
          <span class="ad-bar__sep">&gt;</span>
          <span class="ad-bar__cur">{{ info.title }}</span>
        </template>
      </div>
    </div>

    <div class="container ad-wrap">
      <!-- 文章不存在 -->
      <div v-if="!info" class="ad-empty">
        <span class="ad-empty__ico">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
        </span>
        <p class="ad-empty__t">文章不存在或已删除</p>
        <NuxtLink class="ad-empty__btn" to="/article">返回新闻资讯</NuxtLink>
      </div>

      <div v-else class="ad-grid">
        <!-- 正文 -->
        <main class="ad-main">
          <article class="ad-card">
            <header class="ad-art__hd">
              <h1 class="ad-art__ttl">{{ info.title }}</h1>

              <div class="ad-art__meta">
                <span class="ad-art__m">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                  {{ info.create_time }}
                </span>
                <span class="ad-art__m">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
                  <span class="num">{{ info.views }}</span>
                </span>
                <NuxtLink v-if="cateinfo?.name" class="ad-art__cate" :to="`/article?cid=${cateinfo.id}`">{{ cateinfo.name }}</NuxtLink>
              </div>

              <div v-if="tags.length" class="ad-art__tags">
                <NuxtLink v-for="(t, i) in tags" :key="i" class="ad-tag" :to="`/article?word=${encodeURIComponent(t)}`"># {{ t }}</NuxtLink>
              </div>
            </header>

            <p v-if="info.desc" class="ad-art__desc">{{ info.desc }}</p>

            <div class="ad-art__body" v-html="info.content || ''"></div>

            <footer class="ad-art__ft">
              <NuxtLink class="ad-art__back" to="/article">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
                返回列表
              </NuxtLink>
            </footer>
          </article>

          <!-- 上一篇 / 下一篇 -->
          <nav class="ad-pn">
            <NuxtLink v-if="hasArticle(prev)" class="ad-pn__item" :to="`/article/${prev.id}`">
              <span class="ad-pn__label">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
                上一篇
              </span>
              <span class="ad-pn__ttl">{{ prev.title }}</span>
            </NuxtLink>
            <span v-else class="ad-pn__item is-off">
              <span class="ad-pn__label">上一篇</span>
              <span class="ad-pn__ttl">没有了</span>
            </span>

            <NuxtLink v-if="hasArticle(next)" class="ad-pn__item is-next" :to="`/article/${next.id}`">
              <span class="ad-pn__label">
                下一篇
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </span>
              <span class="ad-pn__ttl">{{ next.title }}</span>
            </NuxtLink>
            <span v-else class="ad-pn__item is-next is-off">
              <span class="ad-pn__label">下一篇</span>
              <span class="ad-pn__ttl">没有了</span>
            </span>
          </nav>
        </main>

        <!-- 侧栏 -->
        <aside class="ad-side">
          <section class="ad-sidecard">
            <h2 class="ad-sidecard__ttl">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
              热门文章
            </h2>
            <ol v-if="hotnews.length" class="ad-rank">
              <li v-for="(s, i) in hotnews" :key="s.id" class="ad-rank__item">
                <span class="ad-rank__no" :class="{ 'is-top': i < 3 }">{{ i + 1 }}</span>
                <NuxtLink class="ad-rank__ttl" :to="`/article/${s.id}`" :title="s.title">{{ s.title }}</NuxtLink>
              </li>
            </ol>
            <p v-else class="ad-sidecard__empty">暂无数据</p>
          </section>

          <section class="ad-sidecard">
            <h2 class="ad-sidecard__ttl">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              最新文章
            </h2>
            <ul v-if="newnews.length" class="ad-latest">
              <li v-for="s in newnews" :key="s.id" class="ad-latest__item">
                <NuxtLink class="ad-latest__ttl" :to="`/article/${s.id}`" :title="s.title">{{ s.title }}</NuxtLink>
              </li>
            </ul>
            <p v-else class="ad-sidecard__empty">暂无数据</p>
          </section>

          <NuxtLink class="ad-sidebtn" to="/article">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            浏览全部资讯
          </NuxtLink>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('news', 'gong')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`article-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/article/detail', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
const cateinfo = computed(() => data.value?.cateinfo)
const prev = computed(() => data.value?.prev)
const next = computed(() => data.value?.next)
const hotnews = computed<any[]>(() => data.value?.hotnews || [])
const newnews = computed<any[]>(() => data.value?.newnews || [])
const tags = computed<any[]>(() => {
  const t = info.value?.tag
  return Array.isArray(t) ? t.filter(Boolean) : []
})
function hasArticle(v: any): boolean {
  return !!v && typeof v === 'object' && !!v.id
}
useHead(() => ({ title: `${info.value?.title || '文章'} - 电子元器件之家` }))
</script>

<style scoped>
.ad-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.ad-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.ad-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  overflow: hidden;
  color: var(--c-label);
  font-size: 13px;
  white-space: nowrap;
}
.ad-bar__in a {
  flex: 0 0 auto;
  color: var(--c-label);
  text-decoration: none;
}
.ad-bar__in a:hover {
  color: var(--c-accent);
}
.ad-bar__sep {
  flex: 0 0 auto;
  color: var(--c-line);
}
.ad-bar__cur {
  overflow: hidden;
  color: var(--c-muted);
  text-overflow: ellipsis;
}

.ad-wrap {
  padding-top: 20px;
}

/* ---------- 两栏 ---------- */
.ad-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 16px;
  align-items: start;
}
.ad-main {
  min-width: 0;
}

/* ---------- 正文卡 ---------- */
.ad-card {
  padding: 30px 34px 28px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.ad-art__hd {
  padding-bottom: 18px;
  border-bottom: 1px solid var(--c-line-2);
}
.ad-art__ttl {
  margin: 0 0 16px;
  color: var(--c-ink);
  font-size: 27.5px;
  font-weight: 800;
  line-height: 1.42;
  letter-spacing: -0.015em;
}
.ad-art__meta {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}
.ad-art__m {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--c-label);
  font-size: 13px;
}
.ad-art__m svg {
  width: 14px;
  height: 14px;
}
.ad-art__cate {
  padding: 2px 12px;
  border-radius: var(--r-pill);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 12.5px;
  text-decoration: none;
  transition: var(--ease);
}
.ad-art__cate:hover {
  background: var(--c-accent);
  color: #fff;
}
.ad-art__tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 14px;
}
.ad-tag {
  padding: 3px 12px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 12.5px;
  text-decoration: none;
  transition: var(--ease);
}
.ad-tag:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}

.ad-art__desc {
  margin: 22px 0 0;
  padding: 14px 18px;
  border-left: 3px solid var(--c-accent);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 14.5px;
  line-height: 1.85;
}

.ad-art__body {
  margin-top: 22px;
  color: var(--c-ink-2);
  font-size: 15.5px;
  line-height: 2.05;
  word-break: break-word;
}
.ad-art__body :deep(p) {
  margin: 0 0 16px;
}
.ad-art__body :deep(img) {
  max-width: 100%;
  height: auto;
  margin: 8px 0;
  border-radius: var(--r-sm);
}
.ad-art__body :deep(h2),
.ad-art__body :deep(h3),
.ad-art__body :deep(h4) {
  margin: 26px 0 12px;
  color: var(--c-ink);
  font-weight: 700;
  line-height: 1.5;
}
.ad-art__body :deep(h2) {
  font-size: 20.5px;
}
.ad-art__body :deep(h3) {
  font-size: 17.5px;
}
.ad-art__body :deep(a) {
  color: var(--c-accent);
  text-decoration: none;
}
.ad-art__body :deep(a:hover) {
  text-decoration: underline;
}
.ad-art__body :deep(ul),
.ad-art__body :deep(ol) {
  margin: 0 0 16px;
  padding-left: 22px;
}
.ad-art__body :deep(li) {
  margin-bottom: 6px;
}
.ad-art__body :deep(blockquote) {
  margin: 0 0 16px;
  padding: 12px 18px;
  border-left: 3px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-muted);
}
.ad-art__body :deep(table) {
  max-width: 100%;
  margin: 0 0 16px;
  border-collapse: collapse;
}
.ad-art__body :deep(th),
.ad-art__body :deep(td) {
  padding: 8px 12px;
  border: 1px solid var(--c-line);
  font-size: 14px;
}
.ad-art__body :deep(th) {
  background: var(--c-bg);
  color: var(--c-muted);
  font-weight: 600;
}
.ad-art__body :deep(pre) {
  padding: 14px 16px;
  border-radius: var(--r-sm);
  background: var(--c-dark, #0b1f33);
  color: #dbe6f0;
  font-family: var(--font-mono);
  font-size: 13.5px;
  overflow-x: auto;
}
.ad-art__body :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.94em;
}
.ad-art__body :deep(hr) {
  margin: 26px 0;
  border: 0;
  border-top: 1px solid var(--c-line);
}

.ad-art__ft {
  margin-top: 30px;
  padding-top: 18px;
  border-top: 1px solid var(--c-line-2);
}
.ad-art__back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--c-accent);
  font-size: 13.5px;
  text-decoration: none;
}
.ad-art__back svg {
  width: 15px;
  height: 15px;
}
.ad-art__back:hover {
  color: var(--c-accent-dark);
}

/* ---------- 上下篇 ---------- */
.ad-pn {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 16px;
}
.ad-pn__item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  text-decoration: none;
  transition: var(--ease);
}
.ad-pn__item.is-next {
  text-align: right;
}
.ad-pn__item:not(.is-off):hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft);
}
.ad-pn__item.is-off {
  border-style: dashed;
  background: var(--c-card);
  cursor: default;
}
.ad-pn__label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--c-label);
  font-size: 12.5px;
}
.ad-pn__item.is-next .ad-pn__label {
  justify-content: flex-end;
}
.ad-pn__label svg {
  width: 14px;
  height: 14px;
}
.ad-pn__ttl {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 14px;
  font-weight: 500;
}
.ad-pn__item.is-off .ad-pn__ttl {
  color: var(--c-label);
  font-weight: 400;
}

/* ---------- 侧栏 ---------- */
.ad-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.ad-sidecard {
  padding: 18px 20px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.ad-sidecard__ttl {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: 15.5px;
  font-weight: 700;
}
.ad-sidecard__ttl svg {
  width: 17px;
  height: 17px;
  color: var(--c-hot);
}
.ad-sidecard__empty {
  margin: 0;
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}
.ad-rank {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ad-rank__item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 0;
}
.ad-rank__no {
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
  font-size: 11.5px;
  font-weight: 700;
}
.ad-rank__no.is-top {
  background: var(--c-hot-soft);
  color: var(--c-hot);
}
.ad-rank__ttl {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 14px;
  line-height: 1.55;
  text-decoration: none;
  transition: color 0.18s ease;
}
.ad-rank__ttl:hover {
  color: var(--c-accent);
}
.ad-latest {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ad-latest__item {
  position: relative;
  padding: 7px 0 7px 12px;
}
.ad-latest__item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--c-line);
}
.ad-latest__ttl {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 14px;
  line-height: 1.55;
  text-decoration: none;
  transition: color 0.18s ease;
}
.ad-latest__ttl:hover {
  color: var(--c-accent);
}
.ad-sidebtn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 46px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-md);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.ad-sidebtn svg {
  width: 16px;
  height: 16px;
}
.ad-sidebtn:hover {
  background: var(--c-accent);
  color: #fff;
}

/* ---------- 空态 ---------- */
.ad-empty {
  padding: 90px 20px 100px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  text-align: center;
}
.ad-empty__ico {
  display: inline-flex;
  width: 56px;
  height: 56px;
  margin-bottom: 14px;
  color: var(--c-label);
  opacity: 0.45;
}
.ad-empty__ico svg {
  width: 100%;
  height: 100%;
}
.ad-empty__t {
  margin: 0 0 20px;
  color: var(--c-ink-2);
  font-size: 16.5px;
  font-weight: 700;
}
.ad-empty__btn {
  display: inline-flex;
  align-items: center;
  height: 38px;
  padding: 0 24px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.ad-empty__btn:hover {
  background: var(--c-accent-dark);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1000px) {
  .ad-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .ad-card {
    padding: 18px 16px;
  }
  .ad-art__ttl {
    font-size: 20.5px;
  }
  .ad-art__body {
    font-size: 15px;
  }
  .ad-pn {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
