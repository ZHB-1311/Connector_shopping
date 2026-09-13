<template>
  <header class="site-header">
    <div class="topbar">
      <div class="container topbar-in">
        <span class="welcome">欢迎来到电子元器件之家</span>
        <div class="top-links">
          <template v-if="loggedIn">
            <NuxtLink to="/user">您好，{{ user?.nickname || user?.name || '会员' }}</NuxtLink>
            <a href="javascript:;" @click="onLogout">退出</a>
          </template>
          <template v-else>
            <NuxtLink to="/login">登录</NuxtLink>
            <NuxtLink to="/register">注册</NuxtLink>
          </template>
          <NuxtLink to="/user/order">我的订单</NuxtLink>
          <NuxtLink to="/user/collect">我的收藏</NuxtLink>
          <NuxtLink to="/cart">购物车<b v-if="cartCount" class="badge">{{ cartCount }}</b></NuxtLink>
        </div>
      </div>
    </div>

    <div class="container head-row">
      <NuxtLink to="/" class="logo">电子元器件之家</NuxtLink>
      <form class="search" @submit.prevent="onSearch">
        <input v-model="kw" type="text" placeholder="搜索型号 / 料号 / 商品名" />
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <NuxtLink to="/user/apply" class="join">商家入驻</NuxtLink>
    </div>

    <nav class="main-nav">
      <div class="container nav-in">
        <div class="all-cate">
          <span class="all-cate-title">全部商品分类</span>
          <div class="cate-panel">
            <ul>
              <li v-for="c in topCates" :key="c.id">
                <NuxtLink :to="`/cate/${c.id}`" class="cate-name">{{ c.name }}</NuxtLink>
                <span class="cate-sub">
                  <NuxtLink
                    v-for="s in childrenOf(c.id).slice(0, 8)"
                    :key="s.id"
                    :to="`/cate/${s.id}`"
                  >{{ s.name }}</NuxtLink>
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div class="nav-links">
          <NuxtLink to="/">首页</NuxtLink>
          <NuxtLink to="/cate/2">商品分类</NuxtLink>
          <NuxtLink to="/brand">品牌</NuxtLink>
          <NuxtLink to="/journal">行业期刊</NuxtLink>
          <NuxtLink to="/purchase">求购</NuxtLink>
          <NuxtLink to="/supply">供货</NuxtLink>
          <NuxtLink to="/store">店铺</NuxtLink>
          <NuxtLink to="/integral">积分商城</NuxtLink>
          <NuxtLink to="/coupon">优惠券</NuxtLink>
          <NuxtLink to="/bom">BOM配单</NuxtLink>
          <NuxtLink to="/replace">替代料</NuxtLink>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup lang="ts">
const router = useRouter()
const { loggedIn, user, fetchUser, logout } = useAuth()
const { count: cartCount, refresh: refreshCart } = useCart()
const { topCates, childrenOf, load } = useSite()
const kw = ref('')

function onSearch() {
  router.push({ path: '/search', query: { keyword: kw.value.trim() } })
}
function onLogout() {
  logout('/')
}

onMounted(async () => {
  await Promise.all([load(), fetchUser(), refreshCart()])
})
</script>

<style scoped>
.site-header { background: #fff; position: sticky; top: 0; z-index: 20; box-shadow: 0 1px 4px rgba(0, 0, 0, .06); }
.topbar { background: #f7f7f8; border-bottom: 1px solid var(--border); font-size: 12px; color: var(--text-2); }
.topbar-in { display: flex; justify-content: space-between; align-items: center; height: 34px; }
.top-links { display: flex; gap: 16px; align-items: center; }
.badge { display: inline-block; min-width: 16px; height: 16px; line-height: 16px; padding: 0 4px; margin-left: 3px; background: var(--primary); color: #fff; border-radius: 8px; text-align: center; font-size: 11px; }
.head-row { display: flex; align-items: center; gap: 24px; height: 80px; }
.logo { font-size: 24px; font-weight: 800; color: var(--primary); white-space: nowrap; }
.search { flex: 1; display: flex; max-width: 620px; }
.search input { flex: 1; height: 40px; padding: 0 14px; border: 2px solid var(--primary); border-right: none; border-radius: var(--radius) 0 0 var(--radius); outline: none; }
.search .btn { border-radius: 0 var(--radius) var(--radius) 0; height: 40px; }
.join { color: var(--primary); border: 1px solid var(--primary); padding: 7px 14px; border-radius: var(--radius); font-size: 13px; white-space: nowrap; }
.main-nav { border-top: 2px solid var(--primary); }
.nav-in { display: flex; align-items: stretch; }
.all-cate { position: relative; width: 200px; background: var(--primary); color: #fff; }
.all-cate-title { display: block; height: 42px; line-height: 42px; text-align: center; font-weight: 700; }
.cate-panel { display: none; position: absolute; left: 0; top: 42px; width: 760px; background: #fff; border: 1px solid var(--border); border-top: none; box-shadow: 0 8px 24px rgba(0, 0, 0, .12); padding: 8px 0; z-index: 30; }
.all-cate:hover .cate-panel { display: block; }
.cate-panel li { display: flex; gap: 12px; padding: 6px 16px; line-height: 26px; }
.cate-panel li:hover { background: #fafafa; }
.cate-name { width: 130px; font-weight: 600; text-align: right; white-space: nowrap; }
.cate-sub { flex: 1; display: flex; flex-wrap: wrap; gap: 4px 14px; color: var(--text-2); font-size: 13px; }
.nav-links { display: flex; align-items: center; gap: 26px; padding-left: 26px; font-size: 15px; }
</style>
