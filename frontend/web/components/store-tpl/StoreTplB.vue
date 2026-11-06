<template>
  <div class="tb">
    <!-- ===== 首屏：左标题 + 右关键数据条（白底细线，数据优先） ===== -->
    <section class="tb-hero">
      <div class="container tb-hero__in">
        <div class="tb-hero__txt">
          <p class="tb-hero__kicker">SUPPLIER / 供应商档案</p>
          <h2 class="tb-hero__name">{{ name }}</h2>
          <p v-if="ys" class="tb-hero__ys">{{ ys }}</p>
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
            <em>CATALOG</em>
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

    <!-- ===== 资质与产能要点：把简介里的关键信息提炼成三块 ===== -->
    <section class="tb-sec">
      <div class="container">
        <div class="tb-points">
          <div class="tb-point">
            <h3>生产与产能</h3>
            <p>{{ pointCapacity }}</p>
          </div>
          <div class="tb-point">
            <h3>质量与认证</h3>
            <p>{{ pointQuality }}</p>
          </div>
          <div class="tb-point">
            <h3>交付与服务</h3>
            <p>{{ pointService }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 主力型号参数表：料号/名称/类目/库存/包装/价格 ===== -->
    <section id="company" class="tb-sec tb-sec--alt">
      <div class="container">
        <div class="tb-sechd">
          <h2 class="tb-h2">主力型号</h2>
          <NuxtLink class="tb-more" :to="catalogTo">全部型号 &gt;</NuxtLink>
        </div>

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

    <!-- ===== 公司概况（纯文本，长文折叠） ===== -->
    <section class="tb-sec">
      <div class="container tb-brief">
        <h2 class="tb-h2">公司概况</h2>
        <div class="tb-brief__body" :class="{ 'is-clamp': !descOpen && longDesc }">
          <p v-for="(p, i) in descParas" :key="i">{{ p }}</p>
          <p v-if="!descParas.length" class="is-empty">该店铺还没有填写公司介绍。</p>
        </div>
        <button v-if="longDesc" class="tb-morebtn" type="button" @click="descOpen = !descOpen">{{ descOpen ? '收起' : '展开全文' }}</button>
      </div>
    </section>

    <!-- ===== 资质证书：横向小卡 ===== -->
    <section v-if="honor.length" id="honor" class="tb-sec tb-sec--alt">
      <div class="container">
        <h2 class="tb-h2">资质证书</h2>
        <ul class="tb-honor">
          <li v-for="(h, i) in honor" :key="h">
            <img :src="h" :alt="`${name} 资质 ${i + 1}`" loading="lazy">
            <span>资质 {{ i + 1 }}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- ===== 合作品牌：配置了用 logo 墙，否则从在售商品品牌名聚合 ===== -->
    <section v-if="partners.length || brands.length" class="tb-sec tb-sec--alt">
      <div class="container">
        <div class="tb-sechd">
          <h2 class="tb-h2">合作品牌</h2>
          <span class="tb-eyebrow">PARTNERS</span>
        </div>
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

/* ---------- 首屏 ---------- */
.tb-hero { border-bottom: 1px solid var(--c-line); background: var(--c-card); }
.tb-hero__in { display: grid; grid-template-columns: 1.2fr 1fr; gap: 40px; align-items: center; padding-top: 40px; padding-bottom: 36px; }
.tb-hero__kicker { margin: 0; color: var(--c-label); font-family: var(--font-mono); font-size: 12.5px; letter-spacing: 1.6px; }
.tb-hero__name { margin: 10px 0 0; color: var(--c-ink); font-size: var(--fs-xl); font-weight: 800; letter-spacing: -.6px; }
.tb-hero__ys { margin: 10px 0 0; color: var(--c-muted); font-size: var(--fs-sm); }
.tb-hero__ops { display: flex; gap: 10px; margin-top: 22px; }
.tb-btn { display: inline-flex; align-items: center; height: 40px; padding: 0 20px; border: 1px solid var(--c-line); border-radius: var(--r-xs); color: var(--c-ink-2); font-size: var(--fs-sm); text-decoration: none; transition: var(--ease); }
.tb-btn:hover { border-color: var(--c-accent); color: var(--c-accent); }
.tb-btn--main { border-color: var(--c-accent); background: var(--c-accent); color: #fff; font-weight: 600; }
.tb-btn--main:hover { background: var(--c-accent-dark); color: #fff; }

/* 数据条：四格等分，等宽数字 */
.tb-facts { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; margin: 0; border: 1px solid var(--c-line); border-radius: var(--r-xs); background: var(--c-line); overflow: hidden; }
.tb-fact { padding: 16px 18px; background: var(--c-card); }
.tb-fact dt { color: var(--c-label); font-size: 12.5px; }
.tb-fact dd { margin: 6px 0 0; color: var(--c-ink); font-family: var(--font-mono); font-size: var(--fs-lg); font-weight: 700; }
.tb-fact em { color: var(--c-line); font-family: var(--font-mono); font-size: 11.5px; font-style: normal; letter-spacing: 1px; }

/* ---------- 通用段落 ---------- */
.tb-sec { padding: 40px 0; }
.tb-sec--alt { background: var(--c-card); border-top: 1px solid var(--c-line); border-bottom: 1px solid var(--c-line); }
.tb-h2 { margin: 0 0 20px; color: var(--c-ink); font-size: var(--fs-lg); font-weight: 700; }
.tb-sechd { display: flex; align-items: baseline; justify-content: space-between; }
.tb-more { color: var(--c-label); font-size: var(--fs-xs); text-decoration: none; }
.tb-more:hover { color: var(--c-accent); }
.tb-eyebrow { color: var(--c-label); font-family: var(--font-mono); font-size: 11.5px; letter-spacing: 1.4px; }
.tb-brand-desc { margin: -12px 0 18px; color: var(--c-muted); font-size: var(--fs-xs); }

/* 三个要点 */
.tb-points { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1px; border: 1px solid var(--c-line); border-radius: var(--r-xs); background: var(--c-line); overflow: hidden; }
.tb-point { padding: 20px; background: var(--c-card); }
.tb-point h3 { margin: 0 0 8px; color: var(--c-ink); font-size: var(--fs-sm); font-weight: 700; }
.tb-point p { margin: 0; color: var(--c-muted); font-size: var(--fs-xs); line-height: 1.75; }

/* 参数表 */
.tb-tablewrap { overflow-x: auto; border: 1px solid var(--c-line); border-radius: var(--r-xs); background: var(--c-card); }
.tb-table { width: 100%; border-collapse: collapse; font-size: var(--fs-xs); }
.tb-table th { padding: 11px 14px; border-bottom: 1px solid var(--c-line); background: var(--c-line-2); color: var(--c-muted); font-weight: 600; text-align: left; white-space: nowrap; }
.tb-table td { padding: 11px 14px; border-bottom: 1px solid var(--c-line-2); color: var(--c-ink-2); }
.tb-table tbody tr { cursor: pointer; transition: background .15s; }
.tb-table tbody tr:hover { background: var(--c-accent-soft); }
.tb-table tbody tr:last-child td { border-bottom: 0; }
.tb-table .c-no { width: 22%; }
.tb-table .c-no a { color: var(--c-accent); font-family: var(--font-mono); text-decoration: none; }
.tb-table .c-name { overflow: hidden; max-width: 320px; white-space: nowrap; text-overflow: ellipsis; }
.tb-table .c-cate { width: 18%; color: var(--c-muted); }
.tb-table .c-num { width: 12%; font-family: var(--font-mono); text-align: right; white-space: nowrap; }
.tb-table .is-out { color: var(--c-hot); }
.tb-table .c-price { color: var(--c-price); font-weight: 700; }
.tb-empty { padding: 40px 0; color: var(--c-label); text-align: center; }

/* 公司概况 */
.tb-brief { max-width: 980px; }
.tb-brief__body p { margin: 0 0 12px; color: var(--c-muted); font-size: var(--fs-sm); line-height: 1.95; }
.tb-brief__body.is-clamp { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 6; }
.tb-brief__body .is-empty { color: var(--c-label); }
.tb-morebtn { margin-top: 4px; padding: 0; border: 0; background: none; color: var(--c-accent); font-size: var(--fs-xs); cursor: pointer; }

/* 资质 */
.tb-honor { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
.tb-honor li { overflow: hidden; border: 1px solid var(--c-line); border-radius: var(--r-xs); background: var(--c-card); }
.tb-honor img { display: block; width: 100%; height: 104px; object-fit: contain; }
.tb-honor span { display: block; padding: 6px 8px; border-top: 1px solid var(--c-line-2); color: var(--c-label); font-size: 12px; text-align: center; }

@media (max-width: 1100px) {
  .tb-honor { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .container { padding: 0 14px; }
  .tb-hero__in { grid-template-columns: 1fr; gap: 20px; padding-top: 26px; padding-bottom: 24px; }
  .tb-hero__name { font-size: var(--fs-lg); }
  .tb-facts { grid-template-columns: repeat(2, 1fr); }
  .tb-points { grid-template-columns: 1fr; }
  .tb-sec { padding: 26px 0; }
  .tb-honor { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
</style>
