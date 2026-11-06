<template>
  <div class="tb">

    <!-- ===== 01 首屏概览：左侧品牌标题 + 右侧关键数据面板 ===== -->
    <section class="tb-hero">
      <div class="container tb-hero__in">
        <div class="tb-hero__main">
          <p class="tb-kicker"><span class="tb-kicker__dot" />SUPPLIER PROFILE · 供应商档案</p>
          <h1 class="tb-name">{{ name }}</h1>
          <p v-if="ys" class="tb-ys">{{ ys }}</p>
          <div class="tb-hero__ops">
            <NuxtLink class="tb-btn tb-btn--main" :to="catalogTo">查看全部型号</NuxtLink>
            <a v-if="webUrl" class="tb-btn" :href="webUrl" target="_blank" rel="noopener noreferrer">官方网站</a>
          </div>
        </div>

        <dl class="tb-facts">
          <div class="tb-fact">
            <dt>在售型号</dt>
            <dd class="num">{{ goodsCount }}</dd>
            <em>SKU</em>
          </div>
          <div class="tb-fact">
            <dt>主营类目</dt>
            <dd class="num">{{ cateCount }}</dd>
            <em>CATEGORY</em>
          </div>
          <div class="tb-fact">
            <dt>成立时间</dt>
            <dd class="num">{{ cdate || '—' }}</dd>
            <em>SINCE</em>
          </div>
          <div class="tb-fact">
            <dt>综合评分</dt>
            <dd class="num">{{ score }}</dd>
            <em>SCORE</em>
          </div>
        </dl>
      </div>
    </section>

    <!-- ===== 02 能力要点：产能 / 质量 / 交付 ===== -->
    <section class="tb-sec">
      <div class="container">
        <header class="tb-head">
          <div class="tb-head__l">
            <span class="tb-idx">02</span>
            <h2 class="tb-h2">能力要点</h2>
          </div>
          <span class="tb-eyebrow">CAPABILITIES</span>
        </header>
        <div class="tb-points">
          <article class="tb-point">
            <span class="tb-point__no">01</span>
            <h3>生产与产能</h3>
            <p>{{ pointCapacity }}</p>
          </article>
          <article class="tb-point">
            <span class="tb-point__no">02</span>
            <h3>质量与认证</h3>
            <p>{{ pointQuality }}</p>
          </article>
          <article class="tb-point">
            <span class="tb-point__no">03</span>
            <h3>交付与服务</h3>
            <p>{{ pointService }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- ===== 03 主力型号参数表 ===== -->
    <section id="company" class="tb-sec tb-sec--alt">
      <div class="container">
        <header class="tb-head">
          <div class="tb-head__l">
            <span class="tb-idx">03</span>
            <h2 class="tb-h2">主力型号</h2>
          </div>
          <NuxtLink class="tb-head__more" :to="catalogTo">全部型号 &gt;</NuxtLink>
        </header>

        <div class="tb-tablewrap">
          <table class="tb-table">
            <thead>
              <tr>
                <th class="c-no">产品料号</th>
                <th>产品名称</th>
                <th class="c-cate">所属类目</th>
                <th class="c-num">库存</th>
                <th class="c-num">包装</th>
                <th class="c-num">含税单价</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="g in rows" :key="g.id" @click="goGoods(g.id)">
                <td class="c-no"><NuxtLink :to="`/goods/${g.id}`">{{ g.sku }}</NuxtLink></td>
                <td class="c-name" :title="g.name">{{ g.name }}</td>
                <td class="c-cate" :title="g.cate">{{ g.cate }}</td>
                <td class="c-num" :class="{ 'is-out': g.stock <= 0 }">{{ g.stock > 0 ? g.stock : '缺货' }}</td>
                <td class="c-num">{{ g.pack }}</td>
                <td class="c-num c-price">￥{{ g.price }}</td>
              </tr>
            </tbody>
          </table>
          <p v-if="!rows.length" class="tb-empty">该店铺暂无在售型号</p>
        </div>
      </div>
    </section>

    <!-- ===== 04 公司概况 ===== -->
    <section class="tb-sec">
      <div class="container">
        <header class="tb-head">
          <div class="tb-head__l">
            <span class="tb-idx">04</span>
            <h2 class="tb-h2">公司概况</h2>
          </div>
        </header>
        <div class="tb-brief">
          <aside class="tb-brief__aside">
            <p class="tb-brief__meta">SUPPLIER OVERVIEW</p>
            <dl class="tb-brief__facts">
              <div><dt>成立</dt><dd>{{ cdate || '—' }}</dd></div>
              <div><dt>评分</dt><dd>{{ score }}</dd></div>
              <div><dt>在售</dt><dd>{{ goodsCount }}</dd></div>
            </dl>
          </aside>
          <div class="tb-brief__body" :class="{ 'is-clamp': !descOpen && longDesc }">
            <p v-for="(p, i) in descParas" :key="i">{{ p }}</p>
            <p v-if="!descParas.length" class="is-empty">该店铺还没有填写公司介绍。</p>
          </div>
        </div>
        <button v-if="longDesc" class="tb-morebtn" type="button" @click="descOpen = !descOpen">{{ descOpen ? '收起' : '展开全文' }}</button>
      </div>
    </section>

    <!-- ===== 05 资质证书 ===== -->
    <section v-if="honor.length" id="honor" class="tb-sec tb-sec--alt">
      <div class="container">
        <header class="tb-head">
          <div class="tb-head__l">
            <span class="tb-idx">05</span>
            <h2 class="tb-h2">资质证书</h2>
          </div>
          <span class="tb-eyebrow">{{ honor.length }} 项</span>
        </header>
        <ul class="tb-honor">
          <li v-for="(h, i) in honor" :key="h">
            <img :src="h" :alt="`${name} 资质 ${i + 1}`" loading="lazy">
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== 06 合作品牌：配置了用 logo 墙，否则从在售商品品牌名聚合 ===== -->
    <section v-if="partners.length || brands.length" class="tb-sec tb-sec--alt">
      <div class="container">
        <header class="tb-head">
          <div class="tb-head__l">
            <span class="tb-idx">06</span>
            <h2 class="tb-h2">合作品牌</h2>
          </div>
          <span class="tb-eyebrow">PARTNERS</span>
        </header>
        <p class="tb-brand-desc">{{ partners.length ? '授权与代理品牌' : '在售型号覆盖的授权与代理品牌' }}</p>
        <StorePartnerWall v-if="partners.length" :items="partners" />
        <StoreBrandStrip v-else :items="brands" />
      </div>
    </section>

    <StoreSiteContact
      tpl="b"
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
// StoreTplB：B 数据专业 —— 白底细线 + 关键数据条 + 主力型号参数表。
// 面向技术采购：买家最关心「有没有这个型号、有多少、多少钱、多久到」，所以首屏给数据，正文给参数表。
const props = defineProps<{ info: any; cate?: any[]; goods?: any[] }>()
const router = useRouter()
import StorePartnerWall from '~/components/store-tpl/StorePartnerWall.vue'
import StoreBrandStrip from '~/components/store-tpl/StoreBrandStrip.vue'

// descOpen：公司概况是否展开
const descOpen = ref(false)

const name = computed(() => String(props.info?.name || '').trim())
const ys = computed(() => String(props.info?.ys || '').trim())
const cdate = computed(() => String(props.info?.cdate || '').trim())
const contacts = computed(() => String(props.info?.contacts || '').trim())
const contacts1 = computed(() => String(props.info?.contacts1 || '').trim())
const email = computed(() => String(props.info?.email || '').trim())
const qq = computed(() => String(props.info?.qq || '').trim())
const address = computed(() => String(props.info?.address || '').trim())
const tels = computed(() => [props.info?.phone, props.info?.phone1].map((x) => String(x || '').trim()).filter(Boolean).join(' / '))

// webUrl：裸域名补协议，非 http(s) 丢弃
const webUrl = computed(() => {
  const w = String(props.info?.web || '').trim()
  if (!w) return ''
  if (/^https?:\/\//i.test(w)) return w
  return /^[\w-]+(\.[\w-]+)+/.test(w) ? `https://${w}` : ''
})

const catalogTo = computed(() => `/store/${props.info?.id}`)

// score：综合评分，0 或非法值时显示 —
const score = computed(() => {
  const n = Number(props.info?.score || 0)
  return Number.isFinite(n) && n > 0 ? n.toFixed(1) : '—'
})

// goodsCount / cateCount：与 A 模板同口径
const goodsCount = computed(() => Number(props.goods?.total || props.goods?.list?.length || 0))
const cateCount = computed(() => (Array.isArray(props.cate) ? props.cate.length : 0))

// descParas：简介切段
const descParas = computed<string[]>(() => {
  const raw = String(props.info?.desc || '').replace(/<[^>]+>/g, '')
  return raw.split(/\n+/).map((s) => s.trim()).filter(Boolean)
})
const longDesc = computed(() => descParas.value.join('').length > 200)

// points：把简介里能被关键词命中的段落，分别分配给「生产/质量/交付」三张卡。
// 同一段只会被用一次（按 产能→质量→交付 的优先级先到先得），避免三张卡文案重复；
// 没被命中的卡显示默认提示。整体是 computed，descParas 变化时会重新分配，不会累积副作用
const points = computed<{ capacity: string; quality: string; service: string }>(() => {
  // taken：已被占用的段落文本
  const taken: string[] = []
  // pick：按关键词顺序取第一个未占用段落，超过 80 字就截断；取到后登记占用
  const pick = (words: string[]): string => {
    const hit = descParas.value.find((p) => !taken.includes(p) && words.some((w) => p.includes(w)))
    if (!hit) return '查看下方「公司概况」了解详情。'
    taken.push(hit)
    return hit.length > 80 ? `${hit.slice(0, 80)}…` : hit
  }
  return {
    capacity: pick(['产能', '产线', '生产', '设备', '工厂']),
    quality: pick(['认证', '质量', 'ISO', '检测', '质控']),
    service: pick(['交付', '交期', '服务', '发货', '售后'])
  }
})
// 三张卡直接读 points，模板里不用再判空
const pointCapacity = computed(() => points.value.capacity)
const pointQuality = computed(() => points.value.quality)
const pointService = computed(() => points.value.service)

// rows：参数表行，字段映射与后端 goods_list 对齐（cate_name 可能为空）
const rows = computed(() => {
  const list = Array.isArray(props.goods?.list) ? props.goods.list : []
  return list.slice(0, 12).map((g: any) => ({
    id: g.id,
    sku: String(g.sku || '').trim() || '—',
    name: String(g.name || '').trim(),
    cate: String(g.cate_name || '').replace(/^---$/, '').trim() || '—',
    stock: Number(g.stock || 0),
    pack: [String(g.bzs || '').trim(), String(g.bzdw || '').trim()].filter(Boolean).join(' / ') || '—',
    price: Number(g.price || 0).toFixed(2)
  }))
})

// honor：资质图
const honor = computed<string[]>(() => {
  const list = Array.isArray(props.info?.honor) ? props.info.honor : []
  return list.map((x) => String(x || '').trim()).filter(Boolean)
})

// partners：商户在「店铺装修-合作品牌」里配置的品牌列表（site_diy.partners），配置了就用 logo 墙
const partners = computed<{ name?: string; logo?: string }[]>(() => {
  const list = props.info?.site_diy?.partners
  return Array.isArray(list) ? list.filter((p: any) => p && (p.name || p.logo)) : []
})

// brands：从在售商品 brand_name（形如 "品牌/English"）聚合去重，最多 10 个，作为未配置的回退
const brands = computed<string[]>(() => {
  const all = (Array.isArray(props.goods?.list) ? props.goods.list : [])
    .map((g: any) => String(g.brand_name || '').split('/')[0].trim())
    .filter((b) => b && b !== '---')
  return Array.from(new Set(all)).slice(0, 10)
})

// goGoods：点整行进商品详情（料号本身也是链接，避免误触时仍能跳转）
function goGoods(id: number) {
  router.push(`/goods/${id}`)
}
</script>

<style scoped>
.container { max-width: var(--max); margin: 0 auto; padding: 0 24px; }

/* ---------- 通用区块标题：规格表式「序号 + 标题 + 英文眉」 ---------- */
.tb-sec { padding: 60px 0; }
.tb-sec--alt { background: var(--c-card); border-top: 1px solid var(--c-line); border-bottom: 1px solid var(--c-line); }
.tb-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
.tb-head__l { display: flex; align-items: baseline; gap: 14px; }
.tb-idx { font-family: var(--font-mono); font-size: var(--fs-xs); color: var(--c-accent); font-weight: 700; letter-spacing: 1px; }
.tb-h2 { margin: 0; color: var(--c-ink); font-size: var(--fs-lg); font-weight: 800; letter-spacing: -.2px; }
.tb-eyebrow { color: var(--c-label); font-family: var(--font-mono); font-size: 11.5px; letter-spacing: 1.6px; text-transform: uppercase; }
.tb-head__more { color: var(--c-label); font-size: var(--fs-xs); text-decoration: none; transition: var(--ease); }
.tb-head__more:hover { color: var(--c-accent); }
.tb-brand-desc { margin: -18px 0 24px; color: var(--c-muted); font-size: var(--fs-xs); }

/* ---------- 01 首屏 ---------- */
.tb-hero { background: linear-gradient(180deg, #fff 0%, var(--c-bg) 100%); border-bottom: 1px solid var(--c-line); }
.tb-hero__in { display: grid; grid-template-columns: 1.05fr 1fr; gap: 52px; align-items: center; padding: 68px 0 62px; }
.tb-hero__main { min-width: 0; }
.tb-kicker { display: inline-flex; align-items: center; gap: 9px; margin: 0; color: var(--c-accent); font-family: var(--font-mono); font-size: 12.5px; letter-spacing: 1.4px; }
.tb-kicker__dot { width: 7px; height: 7px; border-radius: 50%; background: var(--c-accent); box-shadow: 0 0 0 3px var(--c-accent-soft); }
.tb-name { margin: 16px 0 0; color: var(--c-ink); font-size: var(--fs-2xl); font-weight: 800; letter-spacing: -1px; line-height: 1.05; }
.tb-ys { margin: 12px 0 0; color: var(--c-muted); font-size: var(--fs-sm); }
.tb-hero__ops { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 30px; }
.tb-btn { display: inline-flex; align-items: center; height: 46px; padding: 0 24px; border: 1px solid var(--c-line); border-radius: var(--r-sm); color: var(--c-ink-2); font-size: var(--fs-sm); font-weight: 600; text-decoration: none; transition: var(--ease); }
.tb-btn:hover { border-color: var(--c-accent); color: var(--c-accent); }
.tb-btn--main { border-color: var(--c-accent); background: var(--c-accent); color: #fff; }
.tb-btn--main:hover { background: var(--c-accent-dark); border-color: var(--c-accent-dark); color: #fff; }

/* 关键数据面板：2x2 卡片，发丝分隔 + 柔投影 + hover 浅蓝 */
.tb-facts { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; margin: 0; border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-line); overflow: hidden; box-shadow: var(--sh-soft); }
.tb-fact { padding: 22px 22px 20px; background: var(--c-card); transition: var(--ease); }
.tb-fact:hover { background: var(--c-accent-soft); }
.tb-fact dt { color: var(--c-label); font-size: 12.5px; letter-spacing: .3px; }
.tb-fact dd { margin: 10px 0 0; color: var(--c-ink); font-family: var(--font-mono); font-size: 30px; font-weight: 700; line-height: 1; }
.tb-fact em { display: block; margin-top: 7px; color: var(--c-label); font-family: var(--font-mono); font-size: 11px; font-style: normal; letter-spacing: 1px; }

/* ---------- 02 能力要点 ---------- */
.tb-points { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.tb-point { position: relative; padding: 26px 24px 24px; border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-card); box-shadow: var(--sh-soft); transition: var(--ease); }
.tb-point:hover { border-color: var(--c-accent); box-shadow: var(--sh-soft-hover); transform: translateY(-2px); }
.tb-point::before { content: ''; display: block; width: 28px; height: 3px; border-radius: 2px; background: var(--c-accent); margin-bottom: 18px; }
.tb-point__no { position: absolute; top: 24px; right: 24px; font-family: var(--font-mono); font-size: 12px; color: var(--c-line); font-weight: 700; }
.tb-point h3 { margin: 0 0 8px; color: var(--c-ink); font-size: var(--fs-sm); font-weight: 700; }
.tb-point p { margin: 0; color: var(--c-muted); font-size: var(--fs-xs); line-height: 1.8; }

/* ---------- 03 参数表 ---------- */
.tb-tablewrap { border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-card); overflow: hidden; box-shadow: var(--sh-soft); }
.tb-table { width: 100%; border-collapse: collapse; font-size: var(--fs-xs); }
.tb-table thead th { position: sticky; top: 0; z-index: 1; padding: 14px 16px; background: var(--c-bg); color: var(--c-muted); font-weight: 600; font-size: 12px; text-align: left; white-space: nowrap; border-bottom: 1px solid var(--c-line); }
.tb-table tbody td { padding: 13px 16px; border-bottom: 1px solid var(--c-line-2); color: var(--c-ink-2); }
.tb-table tbody tr { transition: background .15s; cursor: pointer; }
.tb-table tbody tr:hover { background: var(--c-accent-soft); }
.tb-table tbody tr:last-child td { border-bottom: 0; }
.tb-table .c-no { width: 20%; }
.tb-table .c-no a { color: var(--c-accent); font-family: var(--font-mono); text-decoration: none; }
.tb-table .c-name { max-width: 320px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.tb-table .c-cate { width: 16%; color: var(--c-muted); }
.tb-table .c-num { width: 12%; font-family: var(--font-mono); text-align: right; white-space: nowrap; }
.tb-table .is-out { color: var(--c-hot); }
.tb-table .c-price { color: var(--c-price); font-weight: 700; }
.tb-empty { padding: 48px 0; color: var(--c-label); text-align: center; }

/* ---------- 04 公司概况 ---------- */
.tb-brief { display: grid; grid-template-columns: 200px 1fr; gap: 40px; }
.tb-brief__aside { border-left: 3px solid var(--c-accent); padding-left: 18px; }
.tb-brief__meta { margin: 0 0 16px; color: var(--c-label); font-family: var(--font-mono); font-size: 11.5px; letter-spacing: 1.2px; }
.tb-brief__facts { display: grid; gap: 14px; margin: 0; }
.tb-brief__facts div { display: flex; align-items: baseline; justify-content: space-between; padding-bottom: 12px; border-bottom: 1px dashed var(--c-line); }
.tb-brief__facts dt { color: var(--c-muted); font-size: 12.5px; }
.tb-brief__facts dd { margin: 0; color: var(--c-ink); font-family: var(--font-mono); font-size: var(--fs-sm); font-weight: 700; }
.tb-brief__body p { margin: 0 0 12px; color: var(--c-muted); font-size: var(--fs-sm); line-height: 1.95; }
.tb-brief__body.is-clamp { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 6; }
.tb-brief__body .is-empty { color: var(--c-label); }
.tb-morebtn { margin-top: 8px; padding: 0; border: 0; background: none; color: var(--c-accent); font-size: var(--fs-xs); font-weight: 600; cursor: pointer; }

/* ---------- 05 资质 ---------- */
.tb-honor { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; margin: 0; padding: 0; list-style: none; }
.tb-honor li { overflow: hidden; border: 1px solid var(--c-line); border-radius: var(--r-sm); background: var(--c-card); box-shadow: var(--sh-soft); transition: var(--ease); }
.tb-honor li:hover { border-color: var(--c-accent); box-shadow: var(--sh-soft-hover); }
.tb-honor img { display: block; width: 100%; height: 116px; object-fit: contain; }

/* ---------- 响应式 ---------- */
@media (max-width: 1100px) {
  .tb-honor { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .container { padding: 0 14px; }
  .tb-hero__in { grid-template-columns: 1fr; gap: 30px; padding: 44px 0; }
  .tb-name { font-size: var(--fs-xl); }
  .tb-points { grid-template-columns: 1fr; }
  .tb-sec { padding: 38px 0; }
  .tb-brief { grid-template-columns: 1fr; gap: 16px; }
  .tb-brief__aside { border-left: 0; border-top: 3px solid var(--c-accent); padding: 16px 0 0; }
  .tb-honor { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 560px) {
  .tb-honor { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
