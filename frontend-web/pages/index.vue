<template>
  <!-- 顶部：分类 + 轮播 + 右侧用户/公告 -->
  <div class="index-ban">
    <div class="container" style="border-radius:0 0 16px 16px">
      <div class="navbar-category">
        <div class="navbar-category-dropdown show">
          <ul class="goods-cate">
            <li
              v-for="vo in cateTree"
              :key="vo.id"
              class="cate-one"
              :class="{ 'cate-active': activeCate === vo.id }"
              @mouseenter="activeCate = vo.id"
              @mouseleave="activeCate = null"
            >
              <NuxtLink :to="`/cate/${vo.id}`">
                {{ vo.name }}({{ Number(vo.amount || 0).toLocaleString() }})
                <i v-if="vo.children && vo.children.length" class="layui-icon">&#xe602;</i>
              </NuxtLink>
              <div v-if="vo.children && vo.children.length" class="cate-menu" style="margin-left:-16px">
                <ul class="header-sub-menu">
                  <span class="sptitle"><NuxtLink :to="`/cate/${vo.id}`">{{ vo.name }}</NuxtLink> <i class="layui-icon">&#xe602;</i></span>
                  <li v-for="v in vo.children" :key="v.id">
                    <NuxtLink class="cate-name" :to="`/cate/${v.id}`">{{ v.name }} <span>|</span></NuxtLink>
                  </li>
                </ul>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div class="min-lb">
        <div class="slider">
          <div class="swiper home-swiper" style="height:100%;width:100%">
            <div class="swiper-wrapper">
              <div v-for="(f, i) in flash" :key="i" class="swiper-slide" :style="{ background: `url(${f.pic_url}) no-repeat`, backgroundSize: '100% 100%' }">
                <a :href="f.target_url || 'javascript:;'" target="_blank" :title="f.name" style="width:100%;height:80%;display:block"></a>
              </div>
            </div>
            <div class="swiper-button-next"></div>
            <div class="swiper-button-prev"></div>
            <div class="swiper-pagination"></div>
          </div>
        </div>
        <div class="topad">
          <template v-for="i in [1, 2, 3]" :key="i">
            <a v-if="adv[i] && Number(adv[i].status) === 1" :href="adv[i].target_url || 'javascript:;'" target="_blank" :title="adv[i].name">
              <img :src="adv[i].pic_url" :alt="adv[i].name" :class="{ mbz10: i === 2 }" />
            </a>
          </template>
        </div>
      </div>

      <div class="right-cont">
        <div class="topad">
          <div class="r-user">
            <div class="r-li">
              <div class="r-img"><img :src="img('lo-login.jpg')" class="img" /></div>
              <template v-if="loggedIn">
                <span class="ttt1">hi~您好, {{ user?.nickname || user?.name }} <br /> 欢迎来到电子元器件之家</span>
                <div class="r-uu">
                  <NuxtLink to="/user" class="log">用户中心</NuxtLink>
                  <a href="javascript:;" class="reg" @click="logout('/')">退出</a>
                </div>
              </template>
              <template v-else>
                <span class="ttt1">hi~您好 <br /> 欢迎来到电子元器件之家</span>
                <div class="r-txt">
                  <NuxtLink to="/login" class="log" target="_blank">登陆</NuxtLink>
                  <NuxtLink to="/register" class="reg" target="_blank">注册</NuxtLink>
                </div>
              </template>
            </div>
          </div>
          <div class="service-list">
            <div class="service-content">
              <ul class="service-c">
                <li><NuxtLink to="/user/order"><img :src="img('icon-index-1.png')" /><span>我的订单</span></NuxtLink></li>
                <li><NuxtLink to="/seckill"><img :src="img('icon-index-2.png')" /><span>超值折扣</span></NuxtLink></li>
                <li><NuxtLink to="/coupon"><img :src="img('icon-index-3.png')" /><span>优惠券</span></NuxtLink></li>
                <li><NuxtLink to="/purchase"><img :src="img('icon-index-4.png')" /><span>意向客户</span></NuxtLink></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="index-news1">
          <div class="index-newst">
            <h3><i class="icontwo icon-gonggao"></i> 公告</h3>
            <NuxtLink class="more" to="/article" target="_blank">MORE&gt;</NuxtLink>
            <div class="new-a">
              <ul class="news-list">
                <li v-for="n in news" :key="n.id">
                  . <NuxtLink :to="`/article/${n.id}`" rel="nofollow" :title="n.title">{{ n.title }}</NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div class="index-supply-box">
          <div class="mk_p_rp11">
            <NuxtLink :to="loggedIn ? '/user/purchase' : '/login'">
              <span class="name22">我是采购商</span>
              <img :src="img('icon-index-5.png')" />
              发布需求
            </NuxtLink>
          </div>
          <div class="mk_p_rp11 mk_p_rp22">
            <NuxtLink target="_blank" :to="loggedIn ? '/user/supply' : '/login'">
              <span class="name22">我是供应商</span>
              <img :src="img('icon-index-6.png')" />
              加入供应商
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="clear"></div>

  <!-- 爆款推荐 -->
  <div class="products-list">
    <div class="container">
      <div class="title">
        <b>爆款推荐</b>
        <div class="tab-p-box">
          <span v-for="a in cArray" :key="a.cid" class="tab-p" :class="{ active: activeCid === a.cid }" @click="activeCid = a.cid">{{ a.name }}</span>
          <NuxtLink class="more" style="float:right;margin:4px 0 0 20px" to="/cate/1">更多&gt;</NuxtLink>
        </div>
      </div>
      <div class="toptitle">
        <span class="topname">名称</span><span class="topsku">料号</span><span class="topprice">价格</span>
      </div>
      <div class="toptitle mrt0">
        <span class="topname">名称</span><span class="topsku">料号</span><span class="topprice">价格</span>
      </div>
      <div class="product-box">
        <ul v-for="a in cArray" :key="a.cid" v-show="activeCid === a.cid" class="hot-ul scroll-list">
          <li v-for="(l, idx) in a.glist" :key="l.id" :class="{ last: (idx + 1) % 2 === 0 }" class="suplist">
            <NuxtLink :to="`/goods/${l.id}`">
              <div class="title1">{{ l.name }}</div>
              <div class="sku">{{ l.sku }}</div>
              <div class="price"><template v-if="Number(l.price) > 0">￥{{ l.price }}</template><span v-else>面议</span></div>
            </NuxtLink>
          </li>
        </ul>
      </div>
      <div class="clear"></div>
      <NuxtLink class="more" to="/cate/1">查看更多</NuxtLink>
    </div>
  </div>
  <div class="clear"></div>

  <!-- 热门采购 / 热门供应 -->
  <div class="index-supply">
    <div class="container">
      <div class="index-pur">
        <div class="title">
          热门采购
          <NuxtLink class="menu-a-1" target="_blank" :to="loggedIn ? '/user/purchase' : '/login'">我要发布</NuxtLink>
        </div>
        <div class="hot-ul-container">
          <ul class="hot-ul scroll-list">
            <li v-for="(p, k) in purlist" :key="p.id" :class="{ last: (k + 1) % 2 === 0 }">
              <h3 class="hot-name"><NuxtLink :to="`/purchase/${p.id}`" class="max-name text-e" :title="p.title">{{ p.title }}</NuxtLink> <i></i></h3>
              <p class="hot-request text-e">
                <span class="f2">数量：{{ p.num }}</span>
                <span class="f1">结束时间：{{ p.ctime }}</span>
              </p>
              <p class="hot-company text-e">
                <NuxtLink :to="`/purchase/${p.id}`" class="max-text c-888">报价</NuxtLink>
              </p>
            </li>
          </ul>
        </div>
        <div class="clear"></div>
        <NuxtLink class="more" to="/purchase">查看更多</NuxtLink>
      </div>
      <div class="index-pur mrt0">
        <div class="title">
          热门供应
          <NuxtLink class="menu-a-1" :to="loggedIn ? '/user/supply' : '/login'">我要发布</NuxtLink>
        </div>
        <div class="hot-ul-container">
          <ul class="hot-ul scroll-list">
            <li v-for="(p, k) in suplist" :key="p.id" :class="{ last: (k + 1) % 2 === 0 }">
              <h3 class="hot-name"><NuxtLink :to="`/supply/${p.id}`" class="max-name text-e" :title="p.title">{{ p.title }}</NuxtLink> <i></i></h3>
              <p class="hot-request text-e">
                <span class="f2">数量：{{ p.num }}</span>
                <span class="f1 supplyprice"><template v-if="Number(p.price) > 0">￥{{ p.price }}</template><template v-else>面议</template></span>
              </p>
              <p class="hot-company text-e">
                <NuxtLink :to="`/supply/${p.id}`" class="max-text c-8889">查看</NuxtLink>
              </p>
            </li>
          </ul>
        </div>
        <div class="clear"></div>
        <NuxtLink class="more" to="/supply">查看更多</NuxtLink>
      </div>
    </div>
  </div>
  <div class="clear"></div>

  <!-- 最新成交 / 品牌商 / 最新入驻会员 -->
  <div class="index-price-list">
    <div class="container">
      <div class="title">
        <div class="index-header one-header"><h2><b>最新成交</b> 真实 | 诚信 | 可靠</h2></div>
        <div class="index-header two-header"><h2><b>品牌商</b> <NuxtLink class="menu-a-1" target="_blank" to="/user/apply">成为商家</NuxtLink></h2></div>
        <div class="index-header three-header"><h2><b>最新入驻会员</b> <NuxtLink class="menu-a-1" target="_blank" to="/register">成为会员</NuxtLink></h2></div>
      </div>
      <div class="toptitle one-header"><span class="toptime">时间</span><span class="topkehu">客户</span><span class="topsku">料号</span><span class="topnum">数量</span><span class="topprice">金额</span></div>
      <div class="toptitle two-header"><span class="topsname">品牌商名称</span></div>
      <div class="toptitle three-header mrt0"><span class="topuname">会员账号</span><span class="topnick">会员昵称</span></div>
      <div class="product-box">
        <div class="list-txt">
          <ul class="i-price-list">
            <li v-for="(b, k) in recent" :key="k">
              <a href="javascript:;">
                <span class="ptime">{{ b.time }}</span>
                <span class="pkehu">{{ b.tel }}</span>
                <span class="psku">{{ b.sku }}</span>
                <span class="pnum">{{ b.num }}/PCS</span>
                <span class="pprice">¥{{ b.price }}</span>
              </a>
            </li>
          </ul>
        </div>
        <div class="list-txt1">
          <ul class="i-seller-list">
            <li v-for="b in storelist" :key="b.id"><a href="javascript:;"><span class="sname">{{ b.name }}</span></a></li>
          </ul>
        </div>
        <div class="list-txt2">
          <ul class="i-brand-list">
            <li v-for="b in brandlist" :key="b.id">
              <a href="javascript:;"><span class="uname">{{ b.name }}</span><span class="nickname">{{ b.nickname }}</span></a>
            </li>
          </ul>
        </div>
      </div>
      <div class="clear"></div>
    </div>
  </div>
  <div class="clear"></div>

  <template v-if="adv[4] && Number(adv[4].status) === 1">
    <a :href="adv[4].target_url || 'javascript:;'" target="_blank" :title="adv[4].name">
      <img style="margin:30px auto 0 auto" :src="adv[4].pic_url" :alt="adv[4].name" />
    </a>
  </template>
  <div class="clear"></div>

  <!-- 热门品牌 / 合作伙伴 -->
  <div class="index-huoban" id="index6">
    <div class="container">
      <div class="huoban">
        <div class="title">
          <h2>
            <b style="margin-left:60px" :class="{ cur: partnerTab === 1 }" @click="partnerTab = 1">热门品牌</b>
            <b :class="{ cur: partnerTab === 2 }" @click="partnerTab = 2">合作伙伴</b>
            <NuxtLink class="more" to="/brand">MORE</NuxtLink>
          </h2>
        </div>
        <div class="list-pic" :class="{ cur: partnerTab === 1 }">
          <ul>
            <li v-for="(bs, k) in hotbrand" :key="bs.id" :style="(k + 1) % 6 === 0 ? 'margin-right:0' : ''">
              <a :href="bs.url || 'javascript:;'" target="_blank"><img :src="bs.pic" /><span>{{ bs.name }}</span></a>
            </li>
          </ul>
        </div>
        <div class="list-pic" :class="{ cur: partnerTab === 2 }">
          <ul>
            <li v-for="(bs, k) in huoban" :key="bs.id" :style="(k + 1) % 8 === 0 ? 'margin-right:0' : ''">
              <a :href="bs.url || 'javascript:;'" target="_blank"><img :src="bs.pic" /><span>{{ bs.name }}</span></a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <div class="clear"></div>

  <!-- 行业新闻 -->
  <div class="index-news" id="index7">
    <div class="container">
      <div class="buyinfo">
        <div class="title">行业新闻 <NuxtLink class="more" to="/article">MORE</NuxtLink></div>
        <div class="buyinfo-list">
          <div class="buyinfo-l">
            <div class="buyinfo-ulbox active">
              <ul class="hot-ul index-1200">
                <li v-for="(n, k) in companyNews" :key="n.id" :class="{ last: (k + 1) % 3 === 0 }">
                  <NuxtLink :to="`/article/${n.id}`" class="max-name text-e">
                    <div class="img"><img :src="n.img || n.pic || img('no-pic.jpg')" /></div>
                    <div class="dk">
                      <span class="title2">{{ n.title }}</span>
                      <div class="desc">{{ n.desc }}</div>
                    </div>
                  </NuxtLink>
                  <span class="progress"></span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="clear"></div>
</template>

<script setup lang="ts">
usePageCss('index')
useHead({ title: '电子元器件之家 - 连接器现货供应平台' })

const { loggedIn, user, logout } = useAuth()
const { load } = useSite()

const { data } = await useAsyncData('home', async () => {
  try {
    return await apiGet<any>('/api/home/index')
  } catch {
    return {}
  }
})

const img = (n: string) => `/statics/home/default/image/${n}`

const cateTree = computed(() =>
  (data.value?.cate || []).filter((c: any) => String(c?.name || '').trim())
)
const flash = computed(() => data.value?.flash || [])
const adv = computed(() => data.value?.adv || [])
const news = computed(() => data.value?.news || [])
const purlist = computed(() => data.value?.purlist || [])
const suplist = computed(() => data.value?.suplist || [])
const storelist = computed(() => (data.value?.storelist || []).filter((b: any) => String(b?.name || '').trim()))
const brandlist = computed(() => (data.value?.brandlist || []).filter((b: any) => String(b?.name || '').trim()))
const recent = computed(() => data.value?.array || [])
const hotbrand = computed(() => data.value?.hotbrand || [])
const huoban = computed(() => data.value?.huoban || [])
const companyNews = computed(() => data.value?.companyNews || [])

const cArray = computed(() => {
  const arr = data.value?.c_array
  if (!arr) return []
  return Object.values(arr).filter((b: any) => b?.glist?.length)
})
const activeCid = ref<number>(0)
const partnerTab = ref(1)
const activeCate = ref<number | null>(null)

watch(cArray, (v) => {
  if (v.length && !activeCid.value) activeCid.value = v[0].cid
}, { immediate: true })

onMounted(async () => {
  load()
  try {
    await loadScript('/statics/home/default/swiper/swiper-bundle.min.js')
    const S = (window as any).Swiper
    if (S && flash.value.length) {
      new S('.home-swiper', {
        loop: flash.value.length > 1,
        autoplay: { delay: 4000 },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        pagination: { el: '.swiper-pagination', clickable: true }
      })
    }
  } catch {
    /* ignore */
  }
})
</script>
