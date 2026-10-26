<template>
  <div class="al-page">
    <div class="al-bar">
      <div class="container al-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="al-bar__sep">&gt;</span>
        <NuxtLink to="/promo">宣传栏</NuxtLink>
        <span class="al-bar__sep">&gt;</span>
        <span class="al-bar__cur">商城公告</span>
      </div>
    </div>

    <div class="container al-wrap">
      <section class="al-sec">
        <header class="al-hd">
          <h1 class="al-hd__ttl">商城公告</h1>
          <span v-if="!pending && !failed && total" class="al-hd__count">共 {{ total }} 条</span>
        </header>

        <ul v-if="list.length" class="al-list">
          <li v-for="item in list" :key="item.id" class="al-item">
            <NuxtLink
              class="al-link"
              :to="{ path: `/promo/announcements/${item.id}`, query: { back: String(page) } }"
            >
              <span v-if="item.is_top" class="al-top">置顶</span>
              <span class="al-name" :title="item.title">{{ item.title }}</span>
              <time class="al-date">{{ dateOf(item.create_time) }}</time>
              <svg class="al-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 5.5 7 6.5-7 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </NuxtLink>
          </li>
        </ul>

        <div v-else-if="pending" class="al-skeleton" aria-busy="true">
          <span v-for="i in 6" :key="i" class="al-skeleton__row" />
        </div>

        <div v-else-if="failed" class="al-state">
          <p>公告加载失败，请稍后重试</p>
          <button class="al-state__btn" type="button" @click="retry">重新加载</button>
        </div>

        <div v-else class="al-state al-state--empty">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5A1.5 1.5 0 0 0 5.5 16H8l5.2 3.6c.7.5 1.8 0 1.8-.9V5.3c0-.9-1.1-1.4-1.8-.9L8 8H5.5A1.5 1.5 0 0 0 4 9.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
          <p>暂无公告</p>
        </div>

        <footer v-if="lastPage > 1" class="al-pager">
          <Pagination :page="page" :last-page="lastPage" @change="go" />
        </footer>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: '商城公告 - 电子元器件之家',
  meta: [{ name: 'description', content: '电子元器件之家商城公告列表。' }]
})

const route = useRoute()
const router = useRouter()

const page = computed(() => Math.max(1, Number(route.query.page || 1)))

const { data, pending, refresh } = await useAsyncData(
  'announcement-list',
  async () => {
    try {
      const d: any = await apiGet('/api/webAnnouncement/index', { page: page.value, pageSize: 10 })
      return {
        list: d.list || [],
        total: Number(d.total || 0),
        totalPages: Number(d.total_pages || 1),
        failed: false
      }
    } catch {
      return { list: [], total: 0, totalPages: 1, failed: true }
    }
  },
  { watch: [page] }
)

const list = computed<any[]>(() => data.value?.list || [])
const total = computed(() => Number(data.value?.total || 0))
const lastPage = computed(() => Number(data.value?.totalPages || 1))
const failed = computed(() => !!data.value?.failed)

function dateOf(v: any): string {
  const s = String(v || '')
  return s ? s.slice(0, 10) : ''
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1) || p === page.value) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

function retry() {
  refresh()
}
</script>

<style scoped>
.al-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.al-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.al-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.al-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.al-bar__in a:hover {
  color: var(--c-accent);
}
.al-bar__sep {
  color: var(--c-line);
}
.al-bar__cur {
  color: var(--c-muted);
}

.al-wrap {
  margin-top: 20px;
}

/* ---------- 列表卡片 ---------- */
.al-sec {
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.al-hd {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 20px 26px;
  border-bottom: 1px solid var(--c-line-2);
}
.al-hd__ttl {
  margin: 0;
  color: var(--c-ink);
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.al-hd__ttl::before {
  content: '';
  display: inline-block;
  width: 3px;
  height: 16px;
  margin-right: 9px;
  border-radius: 2px;
  background: var(--c-accent);
  vertical-align: -2px;
}
.al-hd__count {
  color: var(--c-label);
  font-size: 12.5px;
}

.al-list {
  margin: 0;
  padding: 4px 0;
  list-style: none;
}
.al-item + .al-item {
  border-top: 1px dashed var(--c-line-2);
}
.al-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 26px;
  color: var(--c-muted);
  text-decoration: none;
  transition: var(--ease);
}
.al-link:hover {
  background: var(--c-bg);
}
.al-top {
  flex: 0 0 auto;
  padding: 1px 7px;
  border-radius: var(--r-xs);
  background: var(--c-accent);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.6;
}
.al-name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--c-ink);
  font-size: 14px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.al-link:hover .al-name {
  color: var(--c-accent);
}
.al-date {
  flex: 0 0 auto;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 12px;
}
.al-arrow {
  flex: 0 0 auto;
  width: 15px;
  height: 15px;
  color: var(--c-line);
  transition: var(--ease);
}
.al-link:hover .al-arrow {
  color: var(--c-accent);
  transform: translateX(2px);
}

/* ---------- 状态 ---------- */
.al-skeleton {
  display: flex;
  flex-direction: column;
}
.al-skeleton__row {
  height: 48px;
  margin: 1px 26px;
  border-radius: var(--r-xs);
  background: linear-gradient(90deg, var(--c-line-2) 25%, var(--c-bg) 37%, var(--c-line-2) 63%);
  background-size: 400% 100%;
  animation: al-shimmer 1.4s ease infinite;
}
@keyframes al-shimmer {
  from { background-position: 100% 50%; }
  to { background-position: 0 50%; }
}
.al-state {
  padding: 64px 20px;
  color: var(--c-label);
  font-size: 14px;
  text-align: center;
}
.al-state p {
  margin: 0 0 14px;
}
.al-state--empty svg {
  width: 40px;
  height: 40px;
  margin-bottom: 10px;
  color: var(--c-line);
}
.al-state__btn,
.al-state a {
  display: inline-block;
  height: 34px;
  padding: 0 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13px;
  line-height: 32px;
  text-decoration: none;
  cursor: pointer;
  transition: var(--ease);
}
.al-state__btn:hover,
.al-state a:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.al-pager {
  padding: 6px 20px 16px;
  border-top: 1px solid var(--c-line-2);
}

@media (max-width: 760px) {
  .al-hd,
  .al-link {
    padding-left: 16px;
    padding-right: 16px;
  }
  .al-date {
    font-size: 11px;
  }
}
</style>
