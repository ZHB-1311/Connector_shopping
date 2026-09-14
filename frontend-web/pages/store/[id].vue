<template>
  <!-- 店铺主头部（旧 public/header_store_nav.html） -->
  <header class="main-header">
    <div class="container header-container">
      <div class="logo">
        <NuxtLink :to="`/store/${id}`" :title="info?.name">
          <img v-if="info?.shop_logo" :src="info.shop_logo" :alt="info?.name" />
          <div v-else class="logo-placeholder">{{ (info?.name || '店').slice(0, 1) }}</div>
        </NuxtLink>
        <div class="logo-text">
          <h1>{{ info?.name }}</h1>
          <span>{{ info?.ys }}</span>
        </div>
      </div>

      <div class="search-cart">
        <div class="search-box">
          <input v-model="kw" type="text" placeholder="搜索产品型号、产品名称..." @keyup.enter="search" />
          <button :data-id="id" @click="search"><i class="fas fa-search"></i></button>
        </div>
      </div>

      <button class="store-follow" @click="onFollow">{{ isFollow ? '已关注' : '+ 关注' }}</button>
    </div>
  </header>

  <!-- 主导航 -->
  <nav class="main-nav">
    <div class="container nav-container">
      <NuxtLink class="shop-nav-first" :class="{ active: isHome }" :to="`/store/${id}`" rel="nofollow">首页</NuxtLink>
      <NuxtLink class="shop-nav-first" :class="{ active: isProduct }" :to="`/store/${id}/product`" rel="nofollow">产品中心</NuxtLink>
      <NuxtLink class="shop-nav-first" :class="{ active: isJournal }" :to="`/store/${id}/journal`" rel="nofollow">期刊</NuxtLink>
      <NuxtLink class="shop-nav-first" :class="{ active: isNews }" :to="`/store/${id}/news`" rel="nofollow">新闻资讯</NuxtLink>
      <NuxtLink class="shop-nav-first" style="display: none" :to="`/store/${id}/photos`" rel="nofollow">相册</NuxtLink>
    </div>
  </nav>

  <NuxtPage />
</template>

<script setup lang="ts">
usePageCss('store')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { loggedIn } = useAuth()

const kw = ref('')
const info = ref<any>(null)
const isFollow = ref(false)

const isHome = computed(() => route.path === `/store/${id.value}`)
const isProduct = computed(() => route.path.includes('/product'))
const isJournal = computed(() => route.path.includes('/journal'))
const isNews = computed(() => route.path.includes('/news'))

async function load() {
  try {
    const d = await apiGet<any>('/api/webStore/detail', { id: id.value })
    info.value = d.info
    isFollow.value = !!d.isFollow
    useHead({ title: `${info.value?.name || '店铺'} - 电子元器件之家` })
  } catch {
    /* ignore */
  }
}

function search() {
  const wd = kw.value.trim()
  if (!wd) return
  navigateTo(`/store/${id.value}/product?wd=${encodeURIComponent(wd)}`)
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
watch(id, load)
</script>

<style scoped>
.main-header { background: #fff; padding: 18px 0; }
.main-header .header-container { display: flex; align-items: center; gap: 24px; }
.main-header .logo { display: flex; align-items: center; gap: 14px; }
.main-header .logo img { height: 77px; object-fit: contain; }
.main-header .logo .logo-placeholder {
  width: 77px;
  height: 77px;
  border-radius: 8px;
  background: linear-gradient(135deg, #0094e8, #60b8ff);
  color: #fff;
  font-size: 34px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.main-header .logo-text h1 { margin: 0; font-size: 22px; }
.main-header .logo-text span { color: #888; font-size: 13px; }
.main-header .search-cart { margin-left: auto; }
.main-header .search-box { display: flex; }
.main-header .search-box input { width: 320px; height: 40px; padding: 0 12px; border: 2px solid #0094e8; border-right: 0; border-radius: 4px 0 0 4px; outline: none; }
.main-header .search-box button { width: 60px; height: 40px; border: 0; background: #0094e8; color: #fff; border-radius: 0 4px 4px 0; cursor: pointer; }
.store-follow { height: 40px; padding: 0 22px; border: 1px solid #0094e8; background: #fff; color: #0094e8; border-radius: 4px; cursor: pointer; }
.main-nav { background: #0094e8; height: auto; }
.main-nav .nav-container { display: flex; align-items: center; height: 46px; }
.main-nav .shop-nav-first { padding: 0 24px; line-height: 46px; color: #fff; font-size: 15px; }
.main-nav .shop-nav-first.active,
.main-nav .shop-nav-first:hover { background: #007bc2; }
</style>
