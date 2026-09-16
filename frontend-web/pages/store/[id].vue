<template>
  <!-- 店铺子导航（全局 header 之下） -->
  <nav class="main-nav">
    <div class="container nav-container">
      <div class="shop-tabs">
        <NuxtLink class="shop-nav-first" :class="{ active: isHome }" :to="`/store/${id}`" rel="nofollow">首页</NuxtLink>
        <NuxtLink class="shop-nav-first" :class="{ active: isProduct }" :to="`/store/${id}/product`" rel="nofollow">产品中心</NuxtLink>
        <NuxtLink class="shop-nav-first" :class="{ active: isJournal }" :to="`/store/${id}/journal`" rel="nofollow">期刊</NuxtLink>
        <NuxtLink class="shop-nav-first" :class="{ active: isNews }" :to="`/store/${id}/news`" rel="nofollow">新闻资讯</NuxtLink>
      </div>
      <div class="shop-actions">
        <div class="search-box">
          <input v-model="kw" type="text" placeholder="搜索产品型号、产品名称..." @keyup.enter="search" />
          <button :data-id="id" @click="search"><i class="fas fa-search"></i></button>
        </div>
        <button class="store-follow" @click="onFollow">{{ isFollow ? '已关注' : '+ 关注' }}</button>
      </div>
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
.main-nav { background: var(--c-accent); height: auto; }
.main-nav .nav-container { display: flex; align-items: center; height: 46px; gap: 16px; }
.main-nav .shop-tabs { display: flex; align-items: center; }
.main-nav .shop-nav-first { padding: 0 24px; line-height: 46px; color: #fff; font-size: 15px; }
.main-nav .shop-nav-first.active,
.main-nav .shop-nav-first:hover { background: var(--c-accent-dark); }
.main-nav .shop-actions { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.main-nav .search-box { display: flex; }
.main-nav .search-box input {
  width: 260px;
  height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--r-xs) 0 0 var(--r-xs);
  outline: none;
}
.main-nav .search-box button {
  width: 44px;
  height: 32px;
  border: 0;
  background: #fff;
  color: var(--c-accent);
  border-radius: 0 var(--r-xs) var(--r-xs) 0;
  cursor: pointer;
}
.main-nav .store-follow {
  height: 32px;
  padding: 0 16px;
  border: 1px solid #fff;
  background: transparent;
  color: #fff;
  border-radius: var(--r-xs);
  cursor: pointer;
}
.main-nav .store-follow:hover { background: #fff; color: var(--c-accent); }
</style>
