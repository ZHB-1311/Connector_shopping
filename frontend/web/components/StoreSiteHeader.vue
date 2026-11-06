<template>
  <div class="ssh">
    <!-- 细顶条：站点入口（对齐旧站 header_store_nav 的 top-header） -->
    <div class="ssh-top">
      <div class="container ssh-top__in">
        <NuxtLink class="ssh-top__brand" to="/">电子元件之家</NuxtLink>
        <div class="ssh-top__links">
          <template v-if="loggedIn">
            <span class="ssh-top__hi">您好，{{ user?.name || '会员' }}</span>
            <NuxtLink to="/user">个人中心</NuxtLink>
            <a href="javascript:;" @click.prevent="onLogout">退出</a>
          </template>
          <NuxtLink v-else to="/login">登录/注册</NuxtLink>
          <a href="javascript:;" @click.prevent="onFav">收藏本站</a>
        </div>
      </div>
    </div>

    <!-- 品牌头：Logo + 公司名 + 口号 + 店内搜索 -->
    <div class="ssh-brand">
      <div class="container ssh-brand__in">
        <NuxtLink class="ssh-brand__logo" :to="`/store/${id}/about`" :title="name">
          <img v-if="logo" :src="logo" :alt="name">
          <span v-else class="ssh-brand__ph">{{ (name || '?').slice(0, 1) }}</span>
        </NuxtLink>

        <div class="ssh-brand__txt">
          <h1 class="ssh-brand__name">{{ name || '店铺' }}</h1>
          <p v-if="ys" class="ssh-brand__slogan">{{ ys }}</p>
        </div>

        <form class="ssh-srh" @submit.prevent="doSearch">
          <input v-model="kw" type="text" placeholder="搜索产品型号、产品名称...">
          <button type="submit" aria-label="搜索">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="2" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </button>
        </form>
      </div>
    </div>

    <!-- 品牌导航条 -->
    <nav class="ssh-nav">
      <div class="container ssh-nav__in">
        <NuxtLink
          v-for="m in menus"
          :key="m.key"
          class="ssh-nav__item"
          :class="{ 'is-on': current === m.key }"
          :to="m.to"
        >{{ m.label }}</NuxtLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
// 店铺迷你站的头部：细顶条 + 品牌头（Logo/店名/口号/店内搜索）+ 品牌导航。
// 数据来自 useStoreDetail（与页面共用同一个 asyncData key，不会重复请求）。
const route = useRoute()
const { id, info } = await useStoreDetail()
const { loggedIn, user, logout } = useAuth()

const kw = ref('')

const name = computed(() => String(info.value?.name || '').trim())
const logo = computed(() => String(info.value?.shop_logo || '').trim())
const ys = computed(() => String(info.value?.ys || '').trim())

// current：当前高亮哪个导航项（首页=about 或 home，公司介绍=about#company，产品中心=商家目录）
const current = computed(() => {
  const p = route.path
  if (p.endsWith('/home')) return 'home'
  if (p.endsWith('/about')) return route.hash === '#company' ? 'company' : 'home'
  if (p.endsWith('/journal')) return 'journal'
  if (p.endsWith('/news')) return 'news'
  return 'catalog'
})

// menus：品牌导航。「首页」在开启官网化的店铺指向官网模板页（/store/{id}/home），否则沿用 about
const menus = computed(() => {
  // siteOpen：商户在「店铺装修」里打开了官网化
  const siteOpen = Number(info.value?.site_open || 0) === 1
  // homeTo：首页地址，随开关变化
  const homeTo = siteOpen ? `/store/${id.value}/home` : `/store/${id.value}/about`
  // 产品中心始终是产品目录 /store/{id}，筛选链路不变
  return [
    { key: 'home', label: '首页', to: homeTo },
    { key: 'catalog', label: '产品中心', to: `/store/${id.value}` },
    { key: 'company', label: '公司介绍', to: `${homeTo}#company` },
    { key: 'journal', label: '期刊', to: `/store/${id.value}/journal` },
    { key: 'news', label: '新闻资讯', to: `/store/${id.value}/news` }
  ]
})

// doSearch：店内搜索暂时落到全站搜索（只搜本店要后端加 wd 过滤，见文档阶段 2）
function doSearch() {
  const w = kw.value.trim()
  if (!w) return
  navigateTo(`/search?keyword=${encodeURIComponent(w)}`)
}

// onLogout：退出登录并留在本店铺页
async function onLogout() {
  await logout(route.fullPath)
}

// onFav：收藏本站（浏览器不支持收藏时忽略）
function onFav() {
  if (!import.meta.client) return
  try {
    // @ts-ignore 部分浏览器提供 window.external
    window.external?.addFavorite?.(location.href, document.title)
  } catch {}
}
</script>

<style scoped>
.ssh {
  background: var(--c-card);
}

/* ---------- 细顶条 ---------- */
.ssh-top {
  border-bottom: 1px solid var(--c-line-2);
  background: var(--c-bg);
}
.ssh-top__in {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 34px;
  font-size: 12.5px;
}
.ssh-top__brand,
.ssh-top__links a {
  color: var(--c-label);
  text-decoration: none;
}
.ssh-top__brand:hover,
.ssh-top__links a:hover {
  color: var(--c-accent);
}
.ssh-top__links {
  display: flex;
  align-items: center;
  gap: 18px;
}
.ssh-top__hi {
  color: var(--c-muted);
}

/* ---------- 品牌头 ---------- */
.ssh-brand {
  border-bottom: 1px solid var(--c-line-2);
}
.ssh-brand__in {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px 0;
}
.ssh-brand__logo {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 190px;
  height: 72px;
}
.ssh-brand__logo img {
  max-width: 190px;
  max-height: 72px;
  object-fit: contain;
}
.ssh-brand__ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, var(--c-accent-soft), var(--c-blue-soft));
  color: var(--c-accent);
  font-size: 30px;
  font-weight: 700;
}
.ssh-brand__txt {
  flex: 1 1 auto;
  min-width: 0;
}
.ssh-brand__name {
  margin: 0;
  color: var(--c-ink);
  font-size: 26px;
  font-weight: 700;
  line-height: 1.35;
}
.ssh-brand__slogan {
  margin: 6px 0 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.ssh-srh {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  width: 340px;
  height: 42px;
  border: 2px solid var(--c-ink-2);
  border-radius: var(--r-sm);
  overflow: hidden;
}
.ssh-srh input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 12px;
  border: 0;
  outline: 0;
  background: var(--c-card);
  color: var(--c-ink);
  font-family: inherit;
  font-size: 14px;
}
.ssh-srh button {
  flex: 0 0 auto;
  width: 56px;
  height: 100%;
  border: 0;
  background: var(--c-ink-2);
  color: #fff;
  cursor: pointer;
  transition: var(--ease);
}
.ssh-srh button:hover {
  background: var(--c-accent);
}
.ssh-srh svg {
  width: 17px;
  height: 17px;
}

/* ---------- 品牌导航 ---------- */
.ssh-nav {
  background: #3d4a5f;
}
.ssh-nav__in {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 48px;
}
.ssh-nav__item {
  display: inline-flex;
  align-items: center;
  height: 100%;
  padding: 0 26px;
  color: #dbe3ee;
  font-size: 15px;
  text-decoration: none;
  transition: var(--ease);
}
.ssh-nav__item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.ssh-nav__item.is-on {
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}

@media (max-width: 1000px) {
  .ssh-brand__in {
    flex-wrap: wrap;
  }
  .ssh-srh {
    width: 100%;
  }
  .ssh-nav__in {
    overflow-x: auto;
  }
  .ssh-nav__item {
    padding: 0 16px;
    white-space: nowrap;
  }
}
</style>