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
              @mouseenter="openCate(vo.id)"
              @mouseleave="closeCate"
            >
              <NuxtLink :to="`/cate/${vo.id}`">
                {{ vo.name }}({{ Number(vo.amount || 0).toLocaleString() }})
                <i v-if="vo.children && vo.children.length" class="layui-icon">&#xe602;</i>
              </NuxtLink>
              <div v-if="vo.children && vo.children.length" class="cate-menu">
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
  <section class="hot-rec">
    <div class="container">
      <header class="hot-rec__head">
        <h2 class="hot-rec__title">爆款推荐</h2>
        <div class="hot-rec__tools">
          <div class="hot-rec__tabs">
            <button
              v-for="a in cArray"
              :key="a.cid"
              class="hot-tab"
              :class="{ 'is-active': activeCid === a.cid }"
              type="button"
              @click="activeCid = a.cid"
            >{{ a.name }}</button>
          </div>
          <div class="hot-rec__sort">
            <label for="hot-sort">排序</label>
            <select id="hot-sort" v-model="hotSort">
              <option value="default">默认</option>
              <option value="sales-desc">销量优先</option>
              <option value="price-asc">价格从低到高</option>
              <option value="price-desc">价格从高到低</option>
            </select>
          </div>
        </div>
      </header>

      <div v-if="hotList.length" class="hot-grid">
        <div v-for="l in hotList" :key="l.id" class="hot-card">
          <span v-if="hotBadge(l)" class="hot-card__badge" :class="`is-${hotBadge(l) === '热销' ? 'hot' : 'stock'}`">{{ hotBadge(l) }}</span>

          <NuxtLink class="hot-card__media" :to="`/goods/${l.id}`" :title="l.name">
            <img v-if="l.pic" :src="l.pic" :alt="l.name" loading="lazy" @error="onHotImgError">
            <svg v-else class="hot-card__ph" viewBox="0 0 100 100" aria-hidden="true">
              <rect x="12" y="20" width="76" height="60" rx="8" fill="none" stroke="#cbd5e1" stroke-width="2" />
              <circle cx="36" cy="42" r="7" fill="none" stroke="#cbd5e1" stroke-width="2" />
              <path d="M18 72l20-20 14 14 12-12 20 20" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round" />
            </svg>
          </NuxtLink>

          <div class="hot-card__body">
            <NuxtLink class="hot-card__name" :to="`/goods/${l.id}`" :title="l.name">{{ l.name }}</NuxtLink>
            <p class="hot-card__sku sku">{{ l.sku }}</p>
          </div>

          <div class="hot-card__foot">
            <span class="hot-card__price num">
              <template v-if="Number(l.price) > 0"><i>￥</i>{{ l.price }}</template>
              <template v-else>面议</template>
            </span>
            <NuxtLink class="hot-card__add" :to="`/goods/${l.id}`" :aria-label="`查看 ${l.name}`">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="10" cy="20" r="1.6" fill="currentColor" />
                <circle cx="17.5" cy="20" r="1.6" fill="currentColor" />
              </svg>
            </NuxtLink>
          </div>

          <div class="hot-card__ghost">
            <NuxtLink class="hot-ghost is-primary" :to="`/goods/${l.id}`">查看详情</NuxtLink>
            <NuxtLink class="hot-ghost" :to="`/goods/${l.id}`">查看规格书</NuxtLink>
          </div>
        </div>
      </div>
      <div v-else class="hot-grid">
        <div v-for="n in 5" :key="n" class="hot-card is-skeleton">
          <div class="skeleton hot-card__media"></div>
          <div class="hot-card__body">
            <div class="skeleton" style="height:16px;width:80%"></div>
            <div class="skeleton" style="height:12px;width:50%;margin-top:8px"></div>
          </div>
        </div>
      </div>

      <div class="hot-rec__more">
        <NuxtLink class="hot-more-btn" to="/cate/1">查看更多</NuxtLink>
      </div>
    </div>
  </section>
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

  <!-- 热门品牌 / 合作伙伴：无限流光轨道 -->
  <section
    class="brand-flow"
    id="index6"
    :style="{ '--gx': glow.x + '%', '--gy': glow.y + '%' }"
    @mousemove="onBrandMove"
  >
    <div class="brand-flow__glow" aria-hidden="true">
      <span class="brand-flow__blob is-a" :style="blobA" />
      <span class="brand-flow__blob is-b" :style="blobB" />
    </div>
    <div class="container brand-flow__inner">
      <header class="brand-flow__head">
        <div class="brand-flow__tabs">
          <button
            class="brand-flow__tab"
            :class="{ 'is-active': brandFocus === 1 }"
            type="button"
            @click="brandFocus = 1"
          >热门品牌</button>
          <button
            class="brand-flow__tab"
            :class="{ 'is-active': brandFocus === 2 }"
            type="button"
            @click="brandFocus = 2"
          >合作伙伴</button>
        </div>
        <NuxtLink class="brand-flow__more" to="/brand">
          MORE
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </header>

      <div v-if="hotbrand.length" class="brand-row" :class="{ 'is-dim': brandFocus !== 1 }">
        <div class="brand-track">
          <a
            v-for="(b, i) in marqueeA"
            :key="`ba${i}`"
            class="brand-badge"
            :href="b.url || 'javascript:;'"
            target="_blank"
            rel="noopener"
            :title="b.name"
            :style="{ '--brand': brandColor(b.name) }"
          >
            <img :src="b.pic" :alt="b.name" loading="lazy" @error="onBrandImgError">
          </a>
        </div>
      </div>

      <div v-if="huoban.length" class="brand-row brand-row--reverse" :class="{ 'is-dim': brandFocus !== 2 }">
        <div class="brand-track">
          <a
            v-for="(b, i) in marqueeB"
            :key="`bb${i}`"
            class="brand-badge"
            :href="b.url || 'javascript:;'"
            target="_blank"
            rel="noopener"
            :title="b.name"
            :style="{ '--brand': brandColor(b.name) }"
          >
            <img :src="b.pic" :alt="b.name" loading="lazy" @error="onBrandImgError">
          </a>
        </div>
      </div>
    </div>
  </section>
  <div class="clear"></div>


  <!-- 行业新闻：杂志头版 -->
  <section class="news-mag" id="index7">
    <div class="container">
      <header class="news-mag__head">
        <h2 class="news-mag__title">行业新闻</h2>
        <NuxtLink class="news-mag__more" to="/article">
          MORE
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </header>

      <div v-if="newsHero" class="news-mag__grid">
        <NuxtLink class="news-hero" :to="`/article/${newsHero.id}`">
          <div class="news-hero__media">
            <img :src="newsHero.img || noPic" :alt="newsHero.title" @error="onNewsImgError">
            <span class="news-hero__tag">头条</span>
          </div>
          <div class="news-hero__shade">
            <h3 class="news-hero__title">{{ newsHero.title }}</h3>
            <p class="news-hero__desc">{{ newsHero.desc }}</p>
            <div class="news-hero__meta">
              <span class="news-hero__cate">{{ newsHero.cate_name || '行业新闻' }}</span>
              <time class="news-hero__time">{{ fmtDate(newsHero.create_time) }}</time>
              <span class="news-hero__src">来源：电子元器件之家</span>
            </div>
          </div>
        </NuxtLink>

        <ul class="news-side">
          <li v-for="n in newsSide" :key="n.id" class="news-side__item">
            <NuxtLink class="news-side__link" :to="`/article/${n.id}`">
              <span class="news-side__thumb">
                <img :src="n.img || noPic" :alt="n.title" loading="lazy" @error="onNewsImgError">
              </span>
              <span class="news-side__title" :title="n.title">{{ n.title }}</span>
              <span class="news-side__cate">{{ n.cate_name || '行业新闻' }}</span>
              <time class="news-side__time">{{ fmtDate(n.create_time) }}</time>
            </NuxtLink>
          </li>
        </ul>
      </div>
      <div v-else class="news-mag__empty">暂无新闻</div>
    </div>
  </section>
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
const hotbrand = computed(() => (data.value?.hotbrand || []).filter((b: any) => String(b?.name || '').trim()))
const huoban = computed(() => (data.value?.huoban || []).filter((b: any) => String(b?.name || '').trim()))
const companyNews = computed(() => data.value?.companyNews || [])

/* ---------- 热门品牌 / 合作伙伴：无限流光轨道 ---------- */
const noPic = '/statics/home/default/image/no-pic.jpg'

const brandFocus = ref(1)
// 双向无缝滚动：列表复制一份，轨道位移 50% 即可无缝衔接
const marqueeA = computed(() => [...hotbrand.value, ...hotbrand.value])
const marqueeB = computed(() => [...huoban.value, ...huoban.value])

// 品牌主色映射表（命中即用品牌色发光，未命中用名称哈希取色）
const BRAND_COLORS: Record<string, string> = {
  '3M': '#ff0000',
  LEMO: '#0057b8',
  AMPHENOL: '#e4002b',
  MOLEX: '#00a3e0',
  TE: '#f97316',
  JAE: '#005bac',
  HIROSE: '#e60012',
  JST: '#003d7c',
  'HUBER+SUHNER': '#e30613',
  PHOENIXCONTACT: '#009999',
  WAGO: '#f4a300',
  WEIDMULLER: '#e2001a',
  BELDEN: '#e4002b',
  ITT: '#0033a0',
  SMK: '#e60012',
  YAMAICHI: '#0068b7',
  GLENAIR: '#1b3a6b',
  CARLISLE: '#c8102e',
  'I-PEX': '#e60012',
  FUJIKURA: '#005bac',
  HOSIDEN: '#00447c',
  LOTES: '#0a5da6',
  LEAR: '#0f2a5c',
  DELPHI: '#005eb8',
  BIZLINK: '#0067b1',
  BEL: '#c8102e',
  COMMSCOPE: '#005eb8',
  '京瓷': '#da0f1e',
  '康普': '#005eb8',
  '中航光电': '#005bac',
  '得润电子': '#005bac',
  '华硕': '#00539b',
  '富士康': '#0066b3',
  '广达电子': '#005bac',
  '同洲': '#1e5aa8',
  '康冠': '#c8102e',
  '航盛': '#0067b1',
  '富士通': '#e60012',
  '海尔': '#0053a0',
  'GOSPELL': '#c8102e',
  '小霸王': '#d0202f',
  'TELTONIKA': '#0054a6',
  '视源股份': '#005bac',
  '光宝科技': '#0067b1',
  '新大陆集团': '#005bac',
  'TCL': '#e60012',
  '海信': '#00843d',
  '美的': '#00a0e9'
}
function brandColor(name: string): string {
  const key = String(name || '').trim().toUpperCase().replace(/\s+/g, '')
  if (BRAND_COLORS[key]) return BRAND_COLORS[key]
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360
  return `hsl(${h} 82% 56%)`
}
function onBrandImgError(e: Event) {
  const el = e.target as HTMLImageElement
  el.style.visibility = 'hidden'
}

const glow = reactive({ x: 50, y: 50 })
function onBrandMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  glow.x = Math.round(((e.clientX - r.left) / r.width) * 100)
  glow.y = Math.round(((e.clientY - r.top) / r.height) * 100)
}
const blobA = computed(() => ({
  transform: `translate3d(${(glow.x - 50) * 0.7}px, ${(glow.y - 50) * 0.5}px, 0)`
}))
const blobB = computed(() => ({
  transform: `translate3d(${(50 - glow.x) * 0.6}px, ${(50 - glow.y) * 0.55}px, 0)`
}))

/* ---------- 行业新闻：杂志头版 ---------- */
const newsHero = computed<any>(() => companyNews.value[0] || null)
const newsSide = computed<any[]>(() => companyNews.value.slice(1, 6))
function fmtDate(v: any): string {
  const s = String(v || '')
  return s.length >= 10 ? s.slice(5, 10) : s
}
function onNewsImgError(e: Event) {
  const el = e.target as HTMLImageElement
  if (el.dataset.fallback) {
    el.style.visibility = 'hidden'
    return
  }
  el.dataset.fallback = '1'
  el.src = noPic
}

const cArray = computed(() => {
  const arr = data.value?.c_array
  if (!arr) return []
  return Object.values(arr).filter((b: any) => b?.glist?.length)
})
const activeCid = ref<number>(0)

const activeCate = ref<number | null>(null)
let cateCloseTimer: ReturnType<typeof setTimeout> | null = null
function openCate(id: number) {
  if (cateCloseTimer) { clearTimeout(cateCloseTimer); cateCloseTimer = null }
  activeCate.value = id
}
function closeCate() {
  if (cateCloseTimer) clearTimeout(cateCloseTimer)
  cateCloseTimer = setTimeout(() => { activeCate.value = null }, 150)
}

watch(cArray, (v) => {
  if (v.length && !activeCid.value) activeCid.value = v[0].cid
}, { immediate: true })

/* ---------- 爆款推荐：分类 / 排序 / 卡片 ---------- */
type HotSort = 'default' | 'sales-desc' | 'price-asc' | 'price-desc'
const hotSort = ref<HotSort>('default')

const activeHotGroup = computed<any>(() =>
  cArray.value.find((a: any) => a.cid === activeCid.value) || cArray.value[0]
)

const hotList = computed<any[]>(() => {
  const list = [...(activeHotGroup.value?.glist || [])]
  const priceOf = (v: any) => {
    const n = Number(v)
    return Number.isFinite(n) && n > 0 ? n : null
  }
  switch (hotSort.value) {
    case 'sales-desc':
      return list.sort((a, b) => Number(b.sales || 0) - Number(a.sales || 0))
    case 'price-asc':
      return list.sort((a, b) => (priceOf(a.price) ?? Infinity) - (priceOf(b.price) ?? Infinity))
    case 'price-desc':
      return list.sort((a, b) => {
        const av = priceOf(a.price)
        const bv = priceOf(b.price)
        if (av === null) return 1
        if (bv === null) return -1
        return bv - av
      })
    default:
      return list
  }
})

function hotBadge(l: any): string {
  const sales = Number(l.sales || 0)
  if (sales >= 5000) return '热销'
  if (sales > 0) return '现货'
  return ''
}
function onHotImgError(e: Event) {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
}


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

<style scoped>
/* ================= 爆款推荐（item 7 / 8 设计语言） ================= */
.hot-rec {
  background: var(--c-bg, #f8fafc);
  padding: 36px 0 40px;
  margin-top: 28px;
}

.hot-rec__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.hot-rec__title {
  position: relative;
  margin: 0;
  padding-left: 14px;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--c-ink, #0f172a);
}
.hot-rec__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 22px;
  border-radius: 4px;
  background: var(--c-accent, #0094e8);
}
.hot-rec__tools {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.hot-rec__tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.hot-tab {
  border: 0;
  cursor: pointer;
  padding: 8px 18px;
  border-radius: 999px;
  background: #fff;
  color: var(--c-muted, #64748b);
  font-size: 14px;
  font-family: inherit;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-tab:hover {
  color: var(--c-accent, #0094e8);
  transform: translateY(-1px);
}
.hot-tab.is-active {
  background: var(--c-accent, #0094e8);
  color: #fff;
  box-shadow: 0 8px 20px rgba(0, 148, 232, 0.28);
}
.hot-rec__sort {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--c-muted, #64748b);
}
.hot-rec__sort select {
  height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: #fff;
  color: var(--c-ink, #0f172a);
  font-size: 14px;
  font-family: inherit;
  cursor: pointer;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-rec__sort select:focus {
  outline: 2px solid var(--c-accent, #0094e8);
  outline-offset: 1px;
}

.hot-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 20px;
}
@media (max-width: 1500px) {
  .hot-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 1100px) {
  .hot-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .hot-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 480px) {
  .hot-grid { grid-template-columns: 1fr; }
}

.hot-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: var(--r-md, 16px);
  background: var(--c-card, #fff);
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
  overflow: hidden;
}
.hot-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--sh-hover, 0 18px 40px rgba(15, 23, 42, 0.12));
}

.hot-card__badge {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  backdrop-filter: blur(4px);
}
.hot-card__badge.is-hot {
  background: linear-gradient(135deg, rgba(245, 34, 45, 0.92), rgba(255, 122, 69, 0.8));
}
.hot-card__badge.is-stock {
  background: linear-gradient(135deg, rgba(24, 144, 255, 0.92), rgba(0, 148, 232, 0.78));
}

.hot-card__media {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  margin-bottom: 14px;
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
}
.hot-card__media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-card:hover .hot-card__media img {
  transform: scale(1.05);
}
.hot-card__ph {
  width: 62%;
  height: 62%;
}

.hot-card__body {
  flex: 1 1 auto;
  min-height: 0;
}
.hot-card__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 44px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--c-ink, #0f172a);
  text-decoration: none;
}
.hot-card__name:hover {
  color: var(--c-accent, #0094e8);
}
.hot-card__sku {
  margin: 8px 0 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  letter-spacing: 0.01em;
  color: var(--c-muted, #64748b);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hot-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--c-line, #eef2f7);
}
.hot-card__price {
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
  color: var(--c-price, #e65100);
}
.hot-card__price i {
  margin-right: 1px;
  font-size: 14px;
  font-style: normal;
}
.hot-card__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--c-price-soft, #fff4ec);
  color: var(--c-price, #e65100);
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-card__add:hover {
  background: var(--c-price, #e65100);
  color: #fff;
}

.hot-card__ghost {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 8px;
  padding: 12px;
  background: linear-gradient(to top, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.86));
  backdrop-filter: blur(6px);
  transform: translateY(110%);
  opacity: 0;
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-card:hover .hot-card__ghost {
  transform: translateY(0);
  opacity: 1;
}
.hot-ghost {
  flex: 1 1 0;
  padding: 8px 10px;
  border: 1px solid var(--c-accent, #0094e8);
  border-radius: 10px;
  background: transparent;
  color: var(--c-accent, #0094e8);
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-ghost:hover {
  background: var(--c-accent-soft, #e6f7ff);
}
.hot-ghost.is-primary {
  background: var(--c-accent, #0094e8);
  border-color: var(--c-accent, #0094e8);
  color: #fff;
}
.hot-ghost.is-primary:hover {
  background: #0082cc;
}

.hot-rec__more {
  display: flex;
  justify-content: center;
  margin-top: 28px;
}
.hot-more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 160px;
  height: 44px;
  padding: 0 28px;
  border-radius: 999px;
  background: #fff;
  color: var(--c-accent, #0094e8);
  font-weight: 600;
  text-decoration: none;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-more-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--sh-hover, 0 18px 40px rgba(15, 23, 42, 0.12));
  color: #0082cc;
}

.hot-card.is-skeleton {
  pointer-events: none;
}

/* ================= 热门品牌 / 合作伙伴：无限流光轨道 ================= */
.brand-flow {
  position: relative;
  margin-top: 28px;
  padding: 44px 0 48px;
  overflow: hidden;
  background: #0f172a;
  isolation: isolate;
}
/* 微弱网格线 */
.brand-flow::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.07) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(120% 100% at 50% 0%, #000 30%, transparent 100%);
  -webkit-mask-image: radial-gradient(120% 100% at 50% 0%, #000 30%, transparent 100%);
  pointer-events: none;
}
/* 背景光晕（跟随鼠标偏移） */
.brand-flow__glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.brand-flow__blob {
  position: absolute;
  width: 560px;
  height: 560px;
  border-radius: 50%;
  filter: blur(96px);
  opacity: 0.5;
  transition: transform 0.6s cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: transform;
}
.brand-flow__blob.is-a {
  top: -180px;
  left: 4%;
  background: radial-gradient(circle, rgba(0, 148, 232, 0.85), transparent 68%);
}
.brand-flow__blob.is-b {
  right: 2%;
  bottom: -240px;
  background: radial-gradient(circle, rgba(124, 58, 237, 0.7), transparent 68%);
}
.brand-flow__inner {
  position: relative;
  z-index: 1;
}

.brand-flow__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 30px;
}
.brand-flow__tabs {
  display: flex;
  align-items: baseline;
  gap: 28px;
}
.brand-flow__tab {
  padding: 0 0 6px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  color: rgba(226, 232, 240, 0.5);
  font-family: inherit;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}
.brand-flow__tab:hover {
  color: rgba(226, 232, 240, 0.85);
}
.brand-flow__tab.is-active {
  color: #fff;
  border-bottom-color: #0094e8;
}
.brand-flow__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-bottom: 8px;
  color: rgba(203, 213, 225, 0.8);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-decoration: none;
  transition: color 0.2s ease, gap 0.2s ease;
}
.brand-flow__more:hover {
  gap: 10px;
  color: #fff;
}

.brand-row {
  position: relative;
  overflow: hidden;
  padding: 6px 0;
  mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  transition: opacity 0.3s ease, filter 0.3s ease;
}
.brand-row + .brand-row {
  margin-top: 18px;
}
.brand-row.is-dim {
  opacity: 0.5;
}
.brand-row.is-dim:hover {
  opacity: 1;
}
.brand-track {
  display: flex;
  width: max-content;
  animation: brand-flow-left 48s linear infinite;
}
.brand-row--reverse .brand-track {
  animation-name: brand-flow-right;
  animation-duration: 56s;
}
/* 悬停暂停整条轨道 */
.brand-row:hover .brand-track {
  animation-play-state: paused;
}
@keyframes brand-flow-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes brand-flow-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .brand-track { animation: none; }
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  height: 68px;
  min-width: 132px;
  margin-right: 16px;
  padding: 0 26px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 22px rgba(2, 6, 23, 0.35);
  text-decoration: none;
  transition: transform 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease, filter 0.25s ease;
  will-change: transform;
}
.brand-badge img {
  display: block;
  max-width: 120px;
  height: 36px;
  object-fit: contain;
}
/* 徽章只呈现 Logo（字标本身即品牌名），品牌名通过 title/alt 提供 */
.brand-badge:hover {
  transform: scale(1.09);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--brand, #0094e8) 78%, transparent),
    0 16px 40px color-mix(in srgb, var(--brand, #0094e8) 62%, transparent);
}
/* 聚焦效应：悬停某徽章时，同轨道其它徽章变暗模糊 */
.brand-row:has(.brand-badge:hover) .brand-badge:not(:hover) {
  opacity: 0.3;
  filter: blur(2px);
}

/* ================= 行业新闻：杂志头版 ================= */
.news-mag {
  margin-top: 28px;
  padding: 40px 0 48px;
  background: #f8fafc;
}
.news-mag__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}
.news-mag__title {
  position: relative;
  margin: 0;
  padding-left: 14px;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--c-ink, #0f172a);
}
.news-mag__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 22px;
  border-radius: 4px;
  background: var(--c-accent, #0094e8);
}
.news-mag__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-muted, #64748b);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.news-mag__more:hover {
  gap: 10px;
  color: var(--c-accent, #0094e8);
}
.news-mag__grid {
  display: grid;
  grid-template-columns: minmax(0, 40%) minmax(0, 1fr);
  gap: 24px;
}
@media (max-width: 900px) {
  .news-mag__grid { grid-template-columns: 1fr; }
}
.news-mag__empty {
  padding: 60px 0;
  text-align: center;
  color: #9aa4ad;
}

/* 头条：16:9 大图 + 底部深色渐变遮罩 */
.news-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: var(--r-md, 16px);
  background: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  text-decoration: none;
}
.news-hero__media {
  position: relative;
  flex: 1 1 auto;
  min-height: 260px;
  aspect-ratio: 4 / 3;
  background: #e2e8f0;
  overflow: hidden;
}
.news-hero__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}
.news-hero:hover .news-hero__media img {
  transform: scale(1.04);
}
.news-hero__tag {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 2;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f5222d, #ff7a45);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  box-shadow: 0 6px 16px rgba(245, 34, 45, 0.4);
}
.news-hero__shade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 120px 24px 22px;
  background: linear-gradient(
    to top,
    rgba(2, 6, 23, 0.98) 0%,
    rgba(2, 6, 23, 0.96) 55%,
    rgba(2, 6, 23, 0.82) 78%,
    rgba(2, 6, 23, 0.34) 94%,
    transparent 100%
  );
  color: #fff;
}
.news-hero__title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: #fff;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.65);
}
.news-hero:hover .news-hero__title {
  color: #9fd8ff;
}
.news-hero__desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 10px 0 0;
  color: rgba(226, 232, 240, 0.86);
  font-size: 13.5px;
  line-height: 1.65;
}
.news-hero__meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 14px;
  color: rgba(203, 213, 225, 0.9);
  font-size: 12.5px;
}
.news-hero__cate {
  padding: 2px 10px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  font-weight: 600;
}

/* 右侧列表 */
.news-side {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 6px 20px;
  list-style: none;
  border-radius: var(--r-md, 16px);
  background: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
}
.news-side__item + .news-side__item {
  border-top: 1px solid #f2f3f5;
}
.news-side__link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 0;
  text-decoration: none;
}
.news-side__thumb {
  flex: 0 0 auto;
  width: 60px;
  height: 60px;
  border-radius: 10px;
  background: #f1f5f9;
  overflow: hidden;
}
.news-side__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}
.news-side__link:hover .news-side__thumb img {
  transform: scale(1.12);
}
.news-side__title {
  flex: 1 1 auto;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  color: var(--c-ink, #0f172a);
  font-size: 15px;
  font-weight: 600;
  transition: var(--ease, all 0.2s ease-in-out);
}
.news-side__link:hover .news-side__title {
  color: var(--c-accent, #0094e8);
}
.news-side__cate {
  flex: 0 0 auto;
  padding: 2px 10px;
  border-radius: 999px;
  background: #eef7ff;
  color: #0094e8;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.news-side__time {
  flex: 0 0 auto;
  width: 44px;
  text-align: right;
  color: #86909c;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
</style>

