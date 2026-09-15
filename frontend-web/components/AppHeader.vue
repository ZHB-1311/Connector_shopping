<template>
  <!-- 顶部通栏广告 -->
  <template v-if="variant === 'index' && top && Number(top.status) === 1 && !topClosed">
    <div class="full" :style="{ background: `url(${top.pic_url}) no-repeat` }">
      <div class="container rep">
        <span class="close" @click="topClosed = true"><i class="layui-icon">&#x1006;</i></span>
      </div>
    </div>
    <div class="clear"></div>
  </template>

  <!-- 顶部信息条 -->
  <div class="top-header" :class="{ 'all-top-header': variant === 'user' }">
    <div class="container">
      <div class="row align-items-center">
        <div class="col-lg-5">
          <ul class="header-left-content">
            <li><NuxtLink to="/">您好，欢迎来到电子元件之家！</NuxtLink></li>
            <template v-if="loggedIn">
              <span style="font-size:13px;color:#333">你好, {{ user?.nickname || user?.name }}</span>&nbsp;&nbsp;&nbsp;
              <NuxtLink class="user_center" to="/user">用户中心</NuxtLink>&nbsp;&nbsp;&nbsp;
              <a class="user_out" href="javascript:;" @click="onLogout">退出</a>
            </template>
            <template v-else>
              <NuxtLink to="/login" class="top-login">登陆</NuxtLink>
              |
              <NuxtLink to="/register" class="top-reg">注册</NuxtLink>
            </template>
          </ul>
        </div>
        <div class="col-lg-7">
          <div class="header-right-content">
            <ul>
              <li><NuxtLink to="/user/order">我的订单</NuxtLink></li>
              <li class="lnx" @mouseenter="lnxOpen = true" @mouseleave="lnxOpen = false">
                <span>供应商合作 <i class="layui-icon layui-icon-down"></i></span>
                <div class="topd" :style="{ display: lnxOpen ? 'block' : 'none' }">
                  <NuxtLink to="/user/apply" target="_blank"><b><i class="layui-icon">&#xe6b2;</i></b>商家入驻</NuxtLink>
                  <a href="/merchant/#/login" target="_blank"><b><i class="layui-icon">&#xe613;</i></b>供应商登陆</a>
                </div>
              </li>
              <li>
                <a href="javascript:;" @click="addFavorite"><i class="icontwo icon-shoucang"></i>收藏</a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 搜索 + logo + 购物车（首页/频道页） -->
  <header v-if="variant === 'index'" class="header-area">
    <div class="container">
      <div class="middle-header middle-header-style-two">
        <div class="logo">
          <NuxtLink to="/"><img alt="电子元器件之家" :src="img('logo.png')" /></NuxtLink>
        </div>
        <div class="tops">
          <form class="search-box" @submit.prevent="onSearch">
            <input v-model="kw" class="form-control" id="search-input" placeholder="请输入名称/型号/sku等" type="text" />
            <div class="topsearch">
              <a v-for="h in hotlist" :key="h.id" :href="h.url || `/search?keyword=${encodeURIComponent(h.word)}`" target="_blank">{{ h.word }}</a>
            </div>
            <button class="search-btn" type="submit">搜索</button>
          </form>
        </div>
        <ul class="wish-cart">
          <NuxtLink to="/bom"><div class="bom1550"><i class="icontwo icon-wenjian"></i> 上传 BOM</div></NuxtLink>
          <li class="cartbox">
            <div @click="navigateTo('/cart')">
              <img :src="img('cart.png')" alt="购物车" />
              <span class="cart">
                <span class="wish-icon"><span class="catg1" v-show="cartCount > 0">{{ cartCount }}</span></span>
                <span class="favorite">购物车</span>
              </span>
            </div>
            <div class="cart-preview">
              <template v-if="cartList.length">
                <h3>购物车 ({{ cartCount }}件商品)</h3>
                <div class="cart-items">
                  <table class="cart-items-table">
                    <thead>
                      <tr><th>商品</th><th>SKU</th><th>单价</th><th>数量</th><th>操作</th></tr>
                    </thead>
                    <tbody>
                      <tr v-for="c in cartList" :key="c.id">
                        <td class="item-namebox"><div class="item-name">{{ c.title }}</div></td>
                        <td class="item-sku">{{ c.sku }}</td>
                        <td class="item-price">¥{{ c.price }}</td>
                        <td class="item-quantity">{{ c.goods_num }}</td>
                        <td class="item-remove" @click.stop="removeCart(c)"><i class="layui-icon">&#xe640;</i></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div class="cart-summary">
                  <div class="cart-actions">
                    <NuxtLink class="zs" to="/cart">去结算</NuxtLink>
                    <div class="fj">合计：<span class="zj">{{ cartAmount }}元</span></div>
                  </div>
                </div>
              </template>
              <div v-else class="empty-cart">
                <div class="empty-cart-box">
                  <i class="layui-icon">&#xe657;</i><br />
                  <span>购物车中还没有商品，赶紧选购吧</span>
                </div>
              </div>
            </div>
          </li>
        </ul>
      </div>

      <div class="navbar-area navbar-area-style-two">
        <div class="desktop-nav">
          <nav class="navbar navbar-expand-md navbar-light">
            <div class="collapse navbar-collapse mean-menu" id="navbarSupportedContent">
              <ul class="navbar-nav">
                <li class="nav-item mega-menu top-menu"><NuxtLink class="nav-link" to="/cate/cates">全部产品分类</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/cate/cates">产品目录</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/seckill">促销产品</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/brand">宣传栏</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/replace">替代型号</NuxtLink></li>
                <li class="nav-item mega-menu">
                  <NuxtLink class="nav-link" to="/supply"><span class="layui-badge">Hot</span>供应&求购</NuxtLink>
                </li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/bom">BOM优化配单</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/integral">积分商城</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/store">热销品牌</NuxtLink></li>
                <li class="nav-item mega-menu"><NuxtLink class="nav-link" to="/article">新闻资讯</NuxtLink></li>
                <li
                  class="nav-item mega-menu zhedienav"
                  :class="{ open: moreOpen }"
                  @mouseenter="moreOpen = true"
                  @mouseleave="moreOpen = false"
                >
                  <a class="nav-link menu-op" href="javascript:;" @click.prevent="moreOpen = !moreOpen">
                    更多
                    <i class="layui-icon layui-icon-down"></i>
                  </a>
                  <ul class="un-nav" :class="moreOpen ? 'is_show' : 'is_hide'">
                    <li><NuxtLink class="nav-link" to="/journal">行业期刊</NuxtLink></li>
                    <li><NuxtLink class="nav-link" to="/store">品牌专区</NuxtLink></li>
                    <li><NuxtLink class="nav-link" to="/poster">生成海报</NuxtLink></li>
                  </ul>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ variant?: 'index' | 'user' }>(), { variant: 'index' })

const router = useRouter()
const { loggedIn, user, logout } = useAuth()
const { count: cartCount, amount: cartAmount, refresh: refreshCart } = useCart()
const { hotlist, top, load } = useSite()

const kw = ref('')
const topClosed = ref(false)
const lnxOpen = ref(false)
const moreOpen = ref(false)
const cartList = ref<any[]>([])
const img = (n: string) => `/statics/home/default/image/${n}`

function onSearch() {
  router.push({ path: '/search', query: { keyword: kw.value.trim() } })
}
function onLogout() {
  logout('/')
}
function addFavorite() {
  const url = location.href
  const title = document.title
  try {
    ;(window as any).external?.addFavorite(url, title)
    ;(window as any).sidebar?.addPanel?.(title, url, '')
  } catch {
    alert('请使用 Ctrl+D 收藏本站')
  }
}
async function loadCart() {
  if (!loggedIn.value) return
  try {
    const d: any = await apiGet('/api/cart/list', { limit: 10 })
    cartList.value = d?.data || []
  } catch {
    cartList.value = []
  }
}
async function removeCart(c: any) {
  try {
    await apiPost('/api/cart/remove', { id: c.id })
    cartList.value = cartList.value.filter((x) => x.id !== c.id)
    refreshCart()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}

onMounted(async () => {
  await load()
  await refreshCart()
  await loadCart()
})
</script>

<style scoped>
.zhedienav {
  position: relative;
  height: auto !important;
  line-height: normal !important;
  margin-top: 0;
  border: none;
  background: transparent;
}
.zhedienav .menu-op {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  cursor: pointer;
}
.zhedienav .menu-op i {
  font-size: 12px;
  transition: transform 0.2s ease;
}
.zhedienav.open .menu-op i {
  transform: rotate(180deg);
}
.zhedienav .un-nav {
  position: absolute;
  top: 42px;
  right: 0;
  left: auto;
  width: 168px;
  margin: 0;
  padding: 8px 0;
  list-style: none;
  background: #fff;
  border: 1px solid #eef1f4;
  border-radius: 10px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
  z-index: 1000;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.zhedienav .un-nav::before {
  content: '';
  position: absolute;
  top: -6px;
  right: 26px;
  width: 12px;
  height: 12px;
  background: #fff;
  border-left: 1px solid #eef1f4;
  border-top: 1px solid #eef1f4;
  transform: rotate(45deg);
}
.zhedienav .un-nav.is_hide {
  display: none;
}
.zhedienav .un-nav.is_show {
  display: block;
  opacity: 1;
  transform: translateY(0);
}
.zhedienav .un-nav li {
  float: none;
  width: auto;
  height: auto;
  margin: 0;
  text-align: left;
  line-height: normal;
}
.zhedienav .un-nav li a {
  display: block;
  padding: 10px 18px;
  margin: 0 !important;
  font-size: 14px;
  font-weight: 500;
  color: #181c1e !important;
  border-left: 3px solid transparent;
  transition: all 0.15s ease;
}
.zhedienav .un-nav li a:hover {
  color: #0094e8 !important;
  background: #f2f8ff;
  border-left-color: #0094e8;
}
</style>
