<template>
  <div class="ta">
    <!-- ===== 首屏 Banner：轮播图打底，无图时用深蓝渐变兜底 ===== -->
    <section class="ta-hero">
      <div v-if="banners.length" class="ta-hero__bg">
        <div
          v-for="(b, i) in banners"
          :key="b"
          class="ta-hero__slide"
          :class="{ 'is-on': i === cur }"
          :style="{ backgroundImage: `url('${b}')` }"
        />
      </div>
      <div class="ta-hero__mask" />

      <div class="container ta-hero__in">
        <div class="ta-hero__txt">
          <span class="ta-hero__tag">企业官网</span>
          <h2 class="ta-hero__name">{{ name }}</h2>
          <p v-if="ys" class="ta-hero__ys">{{ ys }}</p>
          <p class="ta-hero__sub">{{ summary }}</p>
          <div class="ta-hero__ops">
            <NuxtLink class="ta-btn ta-btn--main" :to="catalogTo">
              进入产品中心
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </NuxtLink>
            <a v-if="webUrl" class="ta-btn" :href="webUrl" target="_blank" rel="noopener noreferrer">访问官方网站</a>
          </div>
        </div>

        <!-- 首屏右侧数据：成立时间/在售型号/关注，给买家一个信任锚点 -->
        <dl class="ta-hero__stats">
          <div v-if="cdate" class="ta-stat">
            <dt>成立时间</dt>
            <dd class="num">{{ String(cdate).slice(0, 4) }}</dd>
          </div>
          <div class="ta-stat">
            <dt>在售型号</dt>
            <dd class="num">{{ goodsCount }}</dd>
          </div>
          <div class="ta-stat">
            <dt>主营类目</dt>
            <dd class="num">{{ cateCount }}</dd>
          </div>
          <div class="ta-stat">
            <dt>关注人数</dt>
            <dd class="num">{{ followNum }}</dd>
          </div>
        </dl>
      </div>

      <!-- 轮播指示点：鼠标悬停/点击切换 -->
      <div v-if="banners.length > 1" class="ta-hero__dots">
        <button
          v-for="(b, i) in banners"
          :key="b"
          type="button"
          :class="{ 'is-on': i === cur }"
          :aria-label="`第 ${i + 1} 张`"
          @click="cur = i"
        />
      </div>
    </section>

    <!-- ===== 公司介绍：左文右图（公司实景），没有实景图时图片区不渲染 ===== -->
    <section id="company" class="ta-sec">
      <div class="container ta-company">
        <div class="ta-company__txt">
          <h2 class="ta-h2">公司介绍</h2>
          <div class="ta-company__body" :class="{ 'is-clamp': !descOpen && longDesc }">
            <p v-for="(p, i) in descParas" :key="i">{{ p }}</p>
            <p v-if="!descParas.length" class="is-empty">该店铺还没有填写公司介绍。</p>
          </div>
          <button v-if="longDesc" class="ta-more" type="button" @click="descOpen = !descOpen">
            {{ descOpen ? '收起' : '展开全文' }}
          </button>
        </div>

        <div v-if="shopPics.length" class="ta-company__pics">
          <img v-for="p in shopPics.slice(0, 3)" :key="p" :src="p" :alt="name" loading="lazy">
        </div>
      </div>
    </section>

    <!-- ===== 热销产品：取店铺销量前 8，点击进商品详情 ===== -->
    <section class="ta-sec ta-sec--alt">
      <div class="container">
        <div class="ta-sechd">
          <h2 class="ta-h2">热销产品</h2>
          <NuxtLink class="ta-sechd__more" :to="catalogTo">查看全部型号 &gt;</NuxtLink>
        </div>
        <div class="ta-goods">
          <NuxtLink v-for="g in hotGoods" :key="g.id" class="ta-goods__item" :to="`/goods/${g.id}`">
            <span class="ta-goods__pic">
              <img v-if="g.img" :src="g.img" :alt="g.name" loading="lazy">
              <span v-else class="ta-goods__ph">{{ (g.name || '?').slice(0, 1) }}</span>
            </span>
            <span class="ta-goods__no">{{ g.sku }}</span>
            <span class="ta-goods__name" :title="g.name">{{ g.name }}</span>
            <span class="ta-goods__price">￥<b class="num">{{ g.price }}</b><em>/{{ g.bzdw || 'PCS' }}</em></span>
          </NuxtLink>
        </div>
        <p v-if="!hotGoods.length" class="ta-empty">该店铺暂无在售商品</p>
      </div>
    </section>

    <!-- ===== 资质荣誉：honor 图片墙 ===== -->
    <section v-if="honor.length" id="honor" class="ta-sec">
      <div class="container">
        <h2 class="ta-h2">资质荣誉</h2>
        <ul class="ta-honor">
          <li v-for="(h, i) in honor" :key="h">
            <img :src="h" :alt="`${name} 资质 ${i + 1}`" loading="lazy">
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== 共用联系区块 ===== -->
    <StoreSiteContact
      tpl="a"
      :name="name"
      :contacts="contacts"
      :contacts1="contacts1"
      :tels="tels"
      :email="email"
      :qq="qq"
      :address="address"
      :cdate="cdate"
      :ys="ys"
      :web-url="webUrl"
      :catalog-to="catalogTo"
    />
  </div>
</template>

<script setup lang="ts">
// StoreTplA：A 经典官网 —— 深蓝 Banner + 公司介绍 + 热销产品 + 资质墙 + 联系我们。
// 信息重心是「这家公司是谁、靠不靠谱」，商品只是佐证，所以只放销量前 8。
const props = defineProps<{ info: any; cate?: any[]; goods?: any[] }>()

// cur：Banner 当前下标，由定时器推进
const cur = ref(0)
// descOpen：公司介绍是否展开（默认截断到 3 行）
const descOpen = ref(false)

const name = computed(() => String(props.info?.name || '').trim())
const ys = computed(() => String(props.info?.ys || '').trim())
const cdate = computed(() => String(props.info?.cdate || '').trim())
const contacts = computed(() => String(props.info?.contacts || '').trim())
const contacts1 = computed(() => String(props.info?.contacts1 || '').trim())
const email = computed(() => String(props.info?.email || '').trim())
const qq = computed(() => String(props.info?.qq || '').trim())
const address = computed(() => String(props.info?.address || '').trim())
const followNum = computed(() => Number(props.info?.follow_num || 0))

// tels：主电话与备用电话合并成一行展示
const tels = computed(() => [props.info?.phone, props.info?.phone1].map((x) => String(x || '').trim()).filter(Boolean).join(' / '))

// webUrl：裸域名补协议，非 http(s) 不用（防注入）
const webUrl = computed(() => {
  const w = String(props.info?.web || '').trim()
  if (!w) return ''
  if (/^https?:\/\//i.test(w)) return w
  return /^[\w-]+(\.[\w-]+)+/.test(w) ? `https://${w}` : ''
})

const catalogTo = computed(() => `/store/${props.info?.id}`)

// banners：首页轮播（spics），空则回退到公司图，都没有就用渐变底
const banners = computed<string[]>(() => {
  const list = Array.isArray(props.info?.spics) ? props.info.spics : []
  const pics = Array.isArray(props.info?.shop_pic) ? props.info.shop_pic : []
  const all = [...list, ...pics].map((x) => String(x || '').trim()).filter(Boolean)
  return Array.from(new Set(all))
})

// shopPics：公司实景区，取 shop_pic（不重复用轮播）
const shopPics = computed<string[]>(() => {
  const pics = Array.isArray(props.info?.shop_pic) ? props.info.shop_pic : []
  return pics.map((x) => String(x || '').trim()).filter(Boolean)
})

// honor：荣誉资质图
const honor = computed<string[]>(() => {
  const list = Array.isArray(props.info?.honor) ? props.info.honor : []
  return list.map((x) => String(x || '').trim()).filter(Boolean)
})

// descParas：简介按空行/换行切段，去掉 HTML 标签
const descParas = computed<string[]>(() => {
  const raw = String(props.info?.desc || '').replace(/<[^>]+>/g, '')
  return raw.split(/\n+/).map((s) => s.trim()).filter(Boolean)
})
// longDesc：段落总字数超过 160 才显示「展开全文」，避免短简介也出现按钮
const longDesc = computed(() => descParas.value.join('').length > 160)

// summary：首屏一句话概述，取简介首段前 80 字
const summary = computed(() => {
  const s = descParas.value[0] || ''
  return s.length > 80 ? `${s.slice(0, 80)}…` : s
})

// goodsCount：店铺在售商品数（list 接口返回的 total；没有时退化为当前页条数）
const goodsCount = computed(() => Number(props.goods?.total || props.goods?.list?.length || 0))
// cateCount：店铺主营类目数（cate 接口返回的店铺自定义分类或商品分类）
const cateCount = computed(() => (Array.isArray(props.cate) ? props.cate.length : 0))

// hotGoods：热销前 8，字段名与后端 goods_list 对齐
const hotGoods = computed(() => {
  const list = Array.isArray(props.goods?.list) ? props.goods.list : []
  return list.slice(0, 8).map((g: any) => ({
    id: g.id,
    sku: String(g.sku || '').trim() || '—',
    name: String(g.name || '').trim(),
    price: Number(g.price || 0).toFixed(2),
    bzdw: String(g.bzdw || '').trim(),
    img: firstImg(g)
  }))
})

// firstImg：从滑块图取第一张；兼容字符串 JSON 与数组两种存法
function firstImg(g: any): string {
  let arr = g?.slider_image ?? g?.logoimg ?? ''
  if (typeof arr === 'string') {
    try { arr = JSON.parse(arr) } catch { arr = arr ? [arr] : [] }
  }
  if (!Array.isArray(arr)) arr = arr ? [arr] : []
  const one = arr.map((x) => String(x || '').trim()).filter(Boolean)[0] || ''
  return one
}

// 轮播自动播放：客户端挂载后按 5 秒切换；只有一张图时不启动
let timer: any = null
onMounted(() => {
  if (!import.meta.client) return
  if (banners.value.length < 2) return
  timer = setInterval(() => {
    cur.value = (cur.value + 1) % banners.value.length
  }, 5000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.container { max-width: var(--max); margin: 0 auto; padding: 0 24px; }

/* ---------- 首屏 ---------- */
.ta-hero { position: relative; overflow: hidden; min-height: 380px; background: linear-gradient(135deg, var(--c-dark) 0%, #123a63 55%, var(--c-accent-dark) 100%); }
.ta-hero__bg { position: absolute; inset: 0; }
.ta-hero__slide { position: absolute; inset: 0; background-position: center; background-size: cover; opacity: 0; transition: opacity .9s ease; }
.ta-hero__slide.is-on { opacity: 1; }
.ta-hero__mask { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(11, 31, 51, .95) 0%, rgba(11, 31, 51, .82) 38%, rgba(11, 31, 51, .45) 68%, rgba(11, 31, 51, .18) 100%); }
.ta-hero__in { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 40px; min-height: 380px; padding-top: 34px; padding-bottom: 34px; }
.ta-hero__txt { max-width: 620px; }
.ta-hero__tag { display: inline-block; padding: 3px 10px; border: 1px solid rgba(255, 255, 255, .3); border-radius: var(--r-pill); color: var(--c-dark-ink); font-size: 12.5px; letter-spacing: 1px; }
.ta-hero__name { margin: 14px 0 0; color: #fff; font-size: var(--fs-xl); font-weight: 800; line-height: 1.25; }
.ta-hero__ys { margin: 10px 0 0; color: var(--c-accent-light); font-size: var(--fs-md); font-weight: 600; }
.ta-hero__sub { margin: 12px 0 0; color: var(--c-dark-ink); font-size: var(--fs-sm); line-height: 1.8; }
.ta-hero__ops { display: flex; gap: 12px; margin-top: 26px; }
.ta-btn { display: inline-flex; align-items: center; gap: 6px; height: 44px; padding: 0 24px; border: 1px solid rgba(255, 255, 255, .35); border-radius: var(--r-sm); color: #fff; font-size: var(--fs-sm); text-decoration: none; transition: var(--ease); }
.ta-btn:hover { border-color: #fff; background: rgba(255, 255, 255, .12); }
.ta-btn svg { width: 16px; height: 16px; }
.ta-btn--main { border-color: var(--c-accent); background: var(--c-accent); font-weight: 700; }
.ta-btn--main:hover { border-color: var(--c-accent-light); background: var(--c-accent-light); }

/* 首屏统计 */
.ta-hero__stats { display: grid; flex: 0 0 auto; grid-template-columns: repeat(2, 1fr); gap: 2px; margin: 0; padding: 18px; border: 1px solid rgba(255, 255, 255, .16); border-radius: var(--r-md); background: rgba(255, 255, 255, .07); backdrop-filter: blur(4px); }
.ta-stat { padding: 10px 16px; text-align: center; }
.ta-stat dt { color: var(--c-dark-muted); font-size: 12.5px; }
.ta-stat dd { margin: 4px 0 0; color: #fff; font-family: var(--font-mono); font-size: var(--fs-lg); font-weight: 700; }

.ta-hero__dots { position: absolute; bottom: 18px; left: 50%; display: flex; gap: 8px; transform: translateX(-50%); }
.ta-hero__dots button { width: 8px; height: 8px; padding: 0; border: 0; border-radius: 50%; background: rgba(255, 255, 255, .4); cursor: pointer; transition: var(--ease); }
.ta-hero__dots button.is-on { width: 22px; border-radius: var(--r-pill); background: #fff; }

/* ---------- 通用段落 ---------- */
.ta-sec { padding: 46px 0; }
.ta-sec--alt { background: var(--c-bg); }
.ta-h2 { position: relative; margin: 0 0 22px; padding-left: 14px; color: var(--c-ink); font-size: var(--fs-lg); font-weight: 800; }
.ta-h2::before { position: absolute; top: 4px; bottom: 4px; left: 0; width: 4px; border-radius: 2px; background: var(--c-accent); content: ''; }

/* 公司介绍 */
.ta-company { display: grid; grid-template-columns: 1.5fr 1fr; gap: 36px; align-items: start; }
.ta-company__body p { margin: 0 0 12px; color: var(--c-muted); font-size: var(--fs-sm); line-height: 1.95; }
.ta-company__body.is-clamp { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 5; }
.ta-company__body .is-empty { color: var(--c-label); }
.ta-more { margin-top: 4px; padding: 0; border: 0; background: none; color: var(--c-accent); font-size: var(--fs-xs); cursor: pointer; }
.ta-company__pics { display: grid; gap: 8px; }
.ta-company__pics img { width: 100%; max-height: 240px; border-radius: var(--r-md); object-fit: cover; }

/* 热销产品 */
.ta-sechd { display: flex; align-items: baseline; justify-content: space-between; }
.ta-sechd__more { color: var(--c-label); font-size: var(--fs-xs); text-decoration: none; }
.ta-sechd__more:hover { color: var(--c-accent); }
.ta-goods { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.ta-goods__item { display: flex; flex-direction: column; padding: 14px; border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-card); text-decoration: none; transition: var(--ease); }
.ta-goods__item:hover { border-color: var(--c-accent); box-shadow: var(--sh-soft-hover); transform: translateY(-2px); }
.ta-goods__pic { display: flex; align-items: center; justify-content: center; height: 132px; margin-bottom: 10px; overflow: hidden; border-radius: var(--r-sm); background: var(--c-line-2); }
.ta-goods__pic img { max-width: 100%; max-height: 100%; object-fit: contain; }
.ta-goods__ph { color: var(--c-label); font-size: 28px; font-weight: 800; }
.ta-goods__no { color: var(--c-accent); font-family: var(--font-mono); font-size: 12.5px; }
.ta-goods__name { display: -webkit-box; overflow: hidden; height: 2.9em; margin: 4px 0 8px; color: var(--c-ink-2); font-size: var(--fs-xs); line-height: 1.45; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.ta-goods__price { margin-top: auto; color: var(--c-price); font-size: var(--fs-xs); }
.ta-goods__price b { font-size: var(--fs-md); }
.ta-goods__price em { color: var(--c-label); font-style: normal; }
.ta-empty { padding: 40px 0; color: var(--c-label); font-size: var(--fs-sm); text-align: center; }

/* 资质墙 */
.ta-honor { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
.ta-honor li { display: flex; align-items: center; justify-content: center; overflow: hidden; height: 120px; border: 1px solid var(--c-line); border-radius: var(--r-sm); background: var(--c-card); }
.ta-honor img { max-width: 100%; max-height: 100%; object-fit: contain; }

@media (max-width: 1100px) {
  .ta-goods { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ta-honor { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .container { padding: 0 14px; }
  .ta-hero { min-height: 240px; }
  .ta-hero__in { flex-direction: column; align-items: flex-start; min-height: 0; gap: 20px; padding-top: 26px; padding-bottom: 40px; }
  .ta-hero__name { font-size: var(--fs-lg); }
  .ta-hero__stats { width: 100%; grid-template-columns: repeat(4, 1fr); padding: 8px; }
  .ta-stat { padding: 8px 4px; }
  .ta-stat dd { font-size: var(--fs-md); }
  .ta-company { grid-template-columns: 1fr; }
  .ta-sec { padding: 28px 0; }
  .ta-goods { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ta-honor { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
