<template>
  <div class="sp-page">
    <!-- 面包屑 -->
    <div class="sp-bar">
      <div class="container sp-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="sp-bar__sep">&gt;</span>
        <NuxtLink to="/store">品牌专区</NuxtLink>
        <span class="sp-bar__sep">&gt;</span>
        <span class="sp-bar__cur">{{ info?.name || '店铺' }}</span>
      </div>
    </div>

    <div class="container sp-wrap">
      <!-- 店铺不存在 -->
      <div v-if="!info" class="sp-empty">
        <span class="sp-empty__ico">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M3 9.5 5.2 4.6A1.5 1.5 0 0 1 6.6 3.7h10.8a1.5 1.5 0 0 1 1.4.9L21 9.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M9.6 13.6h4.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
        </span>
        <p class="sp-empty__t">店铺不存在或已关闭</p>
        <p class="sp-empty__d">该店铺可能已下线，去品牌专区看看其它店铺吧</p>
        <NuxtLink class="sp-empty__btn" to="/store">返回品牌专区</NuxtLink>
      </div>

      <template v-else>
        <!-- 店铺头 -->
        <header class="sp-hero">
          <span class="sp-hero__logo">
            <img v-if="logo && !logoFail" :src="logo" :alt="info.name" @error="logoFail = true" />
            <span v-else class="sp-hero__ph">{{ (info.name || '?').slice(0, 1) }}</span>
          </span>

          <div class="sp-hero__main">
            <h1 class="sp-hero__name" :title="info.name">{{ info.name }}</h1>

            <div class="sp-hero__tags">
              <span class="sp-tag sp-tag--type">{{ shopType }}</span>
              <span class="sp-tag sp-tag--verify">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
                {{ isCompany ? '已核验营业执照' : '已实名认证' }}
              </span>
              <span v-if="info.ys" class="sp-tag sp-tag--ys" :title="info.ys">{{ info.ys }}</span>
            </div>

            <div class="sp-hero__stats">
              <span class="sp-stat">
                <b class="num">{{ fmtScore(info.score) }}</b>
                <em>综合评分</em>
              </span>
              <span class="sp-stat">
                <b class="num">{{ info.follow_num || 0 }}</b>
                <em>关注人数</em>
              </span>
              <span class="sp-stat">
                <b class="num">{{ info.view || 0 }}</b>
                <em>店铺浏览</em>
              </span>
              <span v-if="info.create_time" class="sp-stat">
                <b class="num">{{ String(info.create_time).slice(0, 10) }}</b>
                <em>入驻时间</em>
              </span>
            </div>
          </div>

          <div class="sp-hero__side">
            <form class="sp-srh" @submit.prevent="search">
              <span class="sp-srh__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
              </span>
              <input v-model="kw" class="sp-srh__input" type="text" placeholder="在店内搜索产品型号 / 名称" @keyup.enter="search" />
              <button class="sp-srh__btn" type="submit">搜索</button>
            </form>

            <button class="sp-follow" :class="{ 'is-on': isFollow }" type="button" @click="onFollow">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path v-if="!isFollow" d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /><path v-else d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              {{ isFollow ? '已关注' : '关注店铺' }}
            </button>
          </div>
        </header>

        <!-- 店铺导航 -->
        <nav class="sp-tabs">
          <NuxtLink
            v-for="t in tabs"
            :key="t.to"
            class="sp-tab"
            :class="{ 'is-on': isActive(t.match) }"
            :to="`/store/${id}${t.to}`"
          >{{ t.label }}</NuxtLink>

          <span class="sp-tabs__right">
            <button v-if="hasContact" class="sp-tabs__contact" type="button" @click="contactOpen = !contactOpen">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 13v-1.2a7.5 7.5 0 0 1 15 0V13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><rect x="3" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.8" /><rect x="17.6" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="M19.3 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
              联系方式
            </button>
          </span>
        </nav>

        <!-- 联系方式浮层 -->
        <div v-if="contactOpen" class="sp-contactpop">
          <div v-if="info.contacts" class="sp-contactpop__row"><span>联系人</span><b>{{ info.contacts }}</b></div>
          <div v-if="info.phone || info.tel" class="sp-contactpop__row"><span>电话</span><b class="num">{{ info.phone || info.tel }}</b></div>
          <div v-if="info.qq" class="sp-contactpop__row"><span>QQ</span><b class="num">{{ info.qq }}</b></div>
          <div v-if="info.email" class="sp-contactpop__row"><span>邮箱</span><b>{{ info.email }}</b></div>
          <div v-if="info.address" class="sp-contactpop__row"><span>地址</span><b>{{ info.address }}</b></div>
        </div>

        <!-- 左栏 + 内容 -->
        <div class="sp-grid">
          <StoreAside :id="id" :info="info" :clist="clist" />
          <main class="sp-main">
            <NuxtPage />
          </main>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
// 品牌专区/行业期刊仅 管理员(group_id=1)/运维(2) 可见
definePageMeta({ middleware: 'staff' })
usePageCss('store')
const route = useRoute()
const { loggedIn } = useAuth()

const id = computed(() => Number(route.params.id))

const info = ref<any>(null)
const clist = ref<any[]>([])
const isFollow = ref(false)
const logoFail = ref(false)
const contactOpen = ref(false)
const kw = ref('')

const logo = computed(() => String(info.value?.shop_logo || '').trim())
const isCompany = computed(() => Number(info.value?.type_id) === 2)
const shopType = computed(() => (isCompany.value ? '企业用户' : '个人用户'))
const hasContact = computed(() =>
  Boolean(info.value && (info.value.contacts || info.value.phone || info.value.tel || info.value.qq || info.value.email || info.value.address))
)

const tabs = [
  { label: '店铺首页', to: '', match: 'home' },
  { label: '产品中心', to: '/product', match: 'product' },
  { label: '期刊', to: '/journal', match: 'journal' },
  { label: '新闻资讯', to: '/news', match: 'news' }
]
function isActive(match: string) {
  const p = route.path
  if (match === 'home') return p === `/store/${id.value}`
  return p.includes(`/${match}`)
}

function fmtScore(v: any) {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n.toFixed(1) : '—'
}

async function load() {
  try {
    const d = await apiGet<any>('/api/webStore/detail', { id: id.value })
    info.value = d?.info || null
    clist.value = d?.clist || []
    isFollow.value = !!d?.isFollow
  } catch {
    info.value = null
    clist.value = []
  }
  if (info.value) {
    useHead({ title: `${info.value.name || '店铺'} - 电子元器件之家` })
  }
}

function search() {
  const wd = kw.value.trim()
  navigateTo(`/store/${id.value}/product${wd ? `?wd=${encodeURIComponent(wd)}` : ''}`)
}

async function onFollow() {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  try {
    await apiPost('/api/webStore/follow', { seller_id: id.value, type: isFollow.value ? 2 : 1 })
    isFollow.value = !isFollow.value
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '操作失败')
  }
}

await load()
watch(id, async () => {
  contactOpen.value = false
  kw.value = ''
  await load()
})
</script>

<style scoped>
.sp-page {
  padding-bottom: 40px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.sp-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.sp-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 13px;
}
.sp-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.sp-bar__in a:hover {
  color: var(--c-accent);
}
.sp-bar__sep {
  color: var(--c-line);
}
.sp-bar__cur {
  overflow: hidden;
  max-width: 460px;
  color: var(--c-muted);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sp-wrap {
  padding-top: 16px;
}

/* ---------- 店铺头 ---------- */
.sp-hero {
  display: flex;
  align-items: center;
  gap: 22px;
  padding: 22px 26px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.sp-hero__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 88px;
  height: 88px;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-bg);
}
.sp-hero__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.sp-hero__ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--c-accent-soft), var(--c-blue-soft));
  color: var(--c-accent);
  font-size: 34.5px;
  font-weight: 700;
}
.sp-hero__main {
  flex: 1 1 auto;
  min-width: 0;
}
.sp-hero__name {
  margin: 0 0 10px;
  color: var(--c-ink);
  font-size: 22.5px;
  font-weight: 800;
  line-height: 1.35;
  letter-spacing: -0.01em;
}
.sp-hero__tags {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.sp-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 2px 10px;
  border-radius: var(--r-pill);
  font-size: 12.5px;
  line-height: 18px;
}
.sp-tag--type {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.sp-tag--verify {
  background: var(--c-green-soft);
  color: var(--c-green);
}
.sp-tag--verify svg {
  width: 13px;
  height: 13px;
}
.sp-tag--ys {
  overflow: hidden;
  max-width: 420px;
  background: var(--c-line-2);
  color: var(--c-muted);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.sp-hero__stats {
  display: flex;
  align-items: center;
  gap: 26px;
  flex-wrap: wrap;
}
.sp-stat {
  display: inline-flex;
  align-items: baseline;
  gap: 5px;
}
.sp-stat b {
  color: var(--c-price);
  font-size: 17.5px;
  font-weight: 700;
}
.sp-stat em {
  color: var(--c-label);
  font-size: 12.5px;
  font-style: normal;
}

.sp-hero__side {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}
.sp-srh {
  position: relative;
  display: flex;
  align-items: center;
  width: 320px;
  height: 40px;
  padding: 0 4px 0 38px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.sp-srh:hover {
  border-color: #bcd6f0;
}
.sp-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.sp-srh__ico {
  position: absolute;
  left: 14px;
  display: inline-flex;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.sp-srh__ico svg {
  width: 100%;
  height: 100%;
}
.sp-srh__input {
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
.sp-srh__btn {
  flex: 0 0 auto;
  height: 32px;
  padding: 0 16px;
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
.sp-srh__btn:hover {
  background: var(--c-accent-dark);
}
.sp-follow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 18px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-accent);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.sp-follow svg {
  width: 15px;
  height: 15px;
}
.sp-follow:hover {
  background: var(--c-accent-soft);
}
.sp-follow.is-on {
  border-color: var(--c-line);
  background: var(--c-line-2);
  color: var(--c-muted);
}
.sp-follow.is-on:hover {
  border-color: var(--c-hot);
  background: var(--c-hot-soft);
  color: var(--c-hot);
}

/* ---------- 店铺导航 ---------- */
.sp-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 16px 0;
  padding: 10px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.sp-tab {
  padding: 8px 20px;
  border-radius: var(--r-pill);
  color: var(--c-muted);
  font-size: 14.5px;
  text-decoration: none;
  transition: var(--ease);
}
.sp-tab:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.sp-tab.is-on {
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.sp-tabs__right {
  margin-left: auto;
}
.sp-tabs__contact {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease);
}
.sp-tabs__contact svg {
  width: 15px;
  height: 15px;
}
.sp-tabs__contact:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

/* ---------- 联系方式浮层 ---------- */
.sp-contactpop {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
  margin: -6px 0 16px;
  padding: 14px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.sp-contactpop__row {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  font-size: 13px;
}
.sp-contactpop__row span {
  color: var(--c-label);
}
.sp-contactpop__row b {
  color: var(--c-ink-2);
  font-weight: 600;
}

/* ---------- 左栏 + 内容 ---------- */
.sp-grid {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
.sp-main {
  min-width: 0;
}

/* ---------- 空态 ---------- */
.sp-empty {
  padding: 90px 20px 100px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  text-align: center;
}
.sp-empty__ico {
  display: inline-flex;
  width: 56px;
  height: 56px;
  margin-bottom: 14px;
  color: var(--c-label);
  opacity: 0.45;
}
.sp-empty__ico svg {
  width: 100%;
  height: 100%;
}
.sp-empty__t {
  margin: 0 0 6px;
  color: var(--c-ink-2);
  font-size: 16.5px;
  font-weight: 700;
}
.sp-empty__d {
  margin: 0 0 20px;
  color: var(--c-label);
  font-size: 13.5px;
}
.sp-empty__btn {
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
.sp-empty__btn:hover {
  background: var(--c-accent-dark);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1200px) {
  .sp-hero {
    flex-wrap: wrap;
    gap: 16px;
  }
  .sp-hero__side {
    flex: 1 0 100%;
    align-items: stretch;
    flex-direction: row;
    justify-content: space-between;
  }
  .sp-srh {
    width: auto;
    flex: 1 1 auto;
  }
}
@media (max-width: 1000px) {
  .sp-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .sp-hero {
    padding: 16px;
  }
  .sp-hero__logo {
    width: 64px;
    height: 64px;
  }
  .sp-hero__name {
    font-size: 18.5px;
  }
  .sp-hero__side {
    flex-direction: column;
  }
  .sp-tabs {
    overflow-x: auto;
  }
  .sp-tabs__right {
    display: none;
  }
}
</style>
