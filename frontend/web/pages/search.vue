<template>
  <div class="container box-height goods_cate">
    <div class="goods-cate-menu" style="margin-top:10px;position: relative">
      <NuxtLink to="/">首页</NuxtLink>
      > 搜索关键字> <b class="red">{{ keyword }}</b>
    </div>

    <template v-if="total > 0">
      <div class="goods_cate_detail" style="margin-top: 10px">
        <div v-if="fname?.name" class="shopbox">
          <div class="name">{{ fname.name }}</div>
          <div class="txt">共<p>{{ total }}</p>件商品</div>
        </div>

        <div class="catelist">
          <ul class="oneul act">
            <span class="lm">类目：</span>
            <li v-for="l in topCateList" :key="l.id" :class="{ active: l.is_current || l.is_parent }">
              <NuxtLink :to="{ path: '/search', query: { keyword, cid: l.id } }">
                {{ l.name }}
                <i v-if="l.children && l.children.length" style="display: none" class="layui-icon">&#xe61a;</i>
              </NuxtLink>
            </li>
            <template v-if="moreCates.length">
              <div class="lmpos">
                <span class="all"><NuxtLink :to="{ path: '/search', query: { keyword } }">全部</NuxtLink></span>
                <span class="zk" :class="{ cls: !showMoreCates }" @click="showMoreCates = !showMoreCates">
                  {{ showMoreCates ? '收起' : '展开' }}
                  <i class="layui-icon" :class="showMoreCates ? 'layui-icon-up' : 'layui-icon-down'"></i>
                </span>
              </div>
              <div v-show="showMoreCates" class="xfl">
                <li v-for="l in moreCates" :key="l.id" :class="{ active: l.is_current || l.is_parent }">
                  <NuxtLink :to="{ path: '/search', query: { keyword, cid: l.id } }">
                    {{ l.name }}
                    <i v-if="l.children && l.children.length" style="display: none" class="layui-icon">&#xe61a;</i>
                  </NuxtLink>
                </li>
              </div>
            </template>
          </ul>
        </div>

        <div class="sr-bar">
          <div class="sr-bar__count">共 <b class="num">{{ total }}</b> 条</div>
          <div class="ct-seg" role="group" aria-label="视图切换">
            <button type="button" class="ct-seg__btn" :class="{ 'is-on': viewMode === 'grid' }" aria-label="图片视图" @click="viewMode = 'grid'">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" /></svg>
            </button>
            <button type="button" class="ct-seg__btn" :class="{ 'is-on': viewMode === 'table' }" aria-label="列表视图" @click="viewMode = 'table'">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
            </button>
          </div>
        </div>

        <div v-if="viewMode === 'table'" class="ct-list">
          <article v-for="g in list" :key="g.id" class="ct-row">
            <NuxtLink class="ct-row__media" :to="`/goods/${g.id}`">
              <img :src="firstImage(g.slider_image)" :alt="g.name" loading="lazy">
              <CardStaffActions :goods="g" column />
            </NuxtLink>
            <div class="ct-row__info">
              <NuxtLink class="ct-row__title" :to="`/goods/${g.id}`" v-html="g.name || ''" />
              <p class="ct-row__sku">料号：<span v-html="g.sku || '—'"></span></p>
              <div v-if="(g.arrs || []).length" class="ct-row__attrs">
                <span v-for="(a, i) in (g.arrs || []).slice(0, 4)" :key="i" class="ct-attr">{{ a.value || a.name }}</span>
              </div>
            </div>
            <div class="ct-row__price">
              <div class="ct-price">
                <span class="ct-price__cur">¥</span><b class="num">{{ priceOf(g).toFixed(2) }}</b><span class="ct-price__from">起</span>
                <span v-if="g.clearance" class="ct-clr-badge">
                  <b>{{ rateNum(g.clearance.discount_text) }}</b><i>折</i>
                </span>
              </div>
              <p class="ct-row__moq">起订量 {{ g.moq || 1 }}</p>
            </div>
            <div class="ct-row__stock">
              <span class="ct-stock" :class="stockLevel(g)"><i />{{ stockText(g) }}</span>
              <span class="ct-row__stocknum num">{{ g.stock ?? '--' }}</span>
            </div>
            <div class="ct-row__qty">
              <div class="ct-stepper">
                <button type="button" aria-label="减少" @click="decQty(g)">−</button>
                <input v-model.number="qty[g.id]" type="text">
                <button type="button" aria-label="增加" @click="incQty(g)">+</button>
              </div>
            </div>
            <div class="ct-row__acts">
              <button type="button" class="ct-btn ct-btn--primary" @click="addCart(g)">加入购物车</button>
              <button type="button" class="ct-btn ct-btn--ghost" @click="buyNow(g)">立即采购</button>
            </div>
          </article>
        </div>

        <div v-else class="ct-grid">
          <article v-for="g in list" :key="g.id" class="ct-card">
            <NuxtLink class="ct-card__media" :to="`/goods/${g.id}`">
              <span v-if="Number(g.low) > 1" class="ct-card__low">{{ g.low }}</span>
              <img :src="firstImage(g.slider_image)" :alt="g.name" loading="lazy">
              <CardStaffActions :goods="g" />
            </NuxtLink>
            <div class="ct-card__body">
              <NuxtLink class="ct-card__title" :to="`/goods/${g.id}`" v-html="g.name || ''" />
              <p class="ct-card__sku" v-html="g.sku || '—'"></p>
              <div v-if="(g.arrs || []).length" class="ct-card__attrs">
                <span v-for="(a, i) in (g.arrs || []).slice(0, 3)" :key="i" class="ct-attr">{{ a.value || a.name }}</span>
              </div>
              <div class="ct-card__meta">
                <span class="ct-stock" :class="stockLevel(g)"><i />{{ stockText(g) }}</span>
                <span class="ct-card__sales num">{{ g.sales || 0 }} 件</span>
              </div>
            </div>
            <div class="ct-card__foot">
              <div class="ct-price">
                <span class="ct-price__cur">¥</span><b class="num">{{ priceOf(g).toFixed(2) }}</b><span class="ct-price__from">起</span>
                <span v-if="g.clearance" class="ct-clr-badge">
                  <b>{{ rateNum(g.clearance.discount_text) }}</b><i>折</i>
                </span>
              </div>
              <div class="ct-stepper ct-stepper--sm">
                <button type="button" aria-label="减少" @click="decQty(g)">−</button>
                <input v-model.number="qty[g.id]" type="text">
                <button type="button" aria-label="增加" @click="incQty(g)">+</button>
              </div>
            </div>
            <div class="ct-card__hover">
              <button type="button" class="ct-btn ct-btn--primary" @click="addCart(g)">加入购物车</button>
            </div>
          </article>
        </div>
      </div>

      <Pagination :page="page" :last-page="lastPage" @change="go" />

      <div class="pc-more-goods"></div>
    </template>

    <div v-else class="no-jres">
      <div class="no-box">
        <span>该结果为空，请重新搜索</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('search', 'goods_cate')
const route = useRoute()
const router = useRouter()
/* 保存 Nuxt 上下文：load() 在 await 之后调用 navigateTo 时上下文已丢失，需用它恢复 */
const nuxtApp = useNuxtApp()
const keyword = computed(() => String(route.query.keyword || route.query.keywords || '').trim())
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const cateList = ref<any[]>([])
const fname = ref<any>('')
const showMoreCates = ref(false)
const viewMode = ref<'grid' | 'table'>('grid')
const qty = reactive<Record<number, number>>({})

function priceOf(g: any): number {
  const n = Number(g?.pricex ?? g?.price ?? 0)
  return Number.isFinite(n) ? n : 0
}
/* 清仓角标：只取数字部分（7折 → 7） */
function rateNum(text: any): string {
  return String(text || '').replace(/折/g, '').trim()
}
function stockLevel(g: any): string {
  const s = Number(g?.stock)
  if (!Number.isFinite(s) || s <= 0) return 'is-out'
  return s < 100 ? 'is-low' : 'is-in'
}
function stockText(g: any): string {
  const lv = stockLevel(g)
  return lv === 'is-in' ? '现货' : (lv === 'is-low' ? '紧张' : '无货')
}
function incQty(g: any) {
  qty[g.id] = Number(qty[g.id] || 0) + 1
}
function decQty(g: any) {
  const min = Number(g.moq || 1)
  const cur = Number(qty[g.id] || min)
  qty[g.id] = cur <= min ? min : cur - 1
}

const topCateList = computed(() => cateList.value.slice(0, 10))
const moreCates = computed(() => cateList.value.slice(10))

const pageList = computed(() => {
  const last = lastPage.value || 1
  const cur = page.value
  let start = Math.max(1, cur - 3)
  const end = Math.min(last, start + 6)
  start = Math.max(1, end - 6)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

async function load() {
  if (!keyword.value) {
    list.value = []
    total.value = 0
    lastPage.value = 1
    return
  }
  let d: any
  try {
    d = await apiGet<any>('/api/webCate/search', {
      keywords: keyword.value,
      cid: cid.value,
      limit: 42,
      page: page.value
    })
  } catch {
    list.value = []
    total.value = 0
    lastPage.value = 1
    return
  }
  // 唯一命中：直接跳详情/店铺。必须放在 try 外，且用 runWithContext 恢复上下文，
  // 否则 await 之后 navigateTo 会报 “nuxt instance unavailable”，SSR 返回 500。
  if (d?.goods_id) {
    // 命中 pin.no / pin.rsku 时带 pin 名，详情页自动选中该 PIN 位（= 对应 sku 的价格/料号）
    const pin = String(d.pin || '').trim()
    const q = pin ? `?pin=${encodeURIComponent(pin)}` : ''
    return nuxtApp.runWithContext(() => navigateTo(`/goods/${d.goods_id}${q}`))
  }
  if (d?.seller_id) return nuxtApp.runWithContext(() => navigateTo(`/store/${d.seller_id}`))
  const p = d?.goods_list
  list.value = p?.data || []
  total.value = p?.total || 0
  lastPage.value = p?.last_page || 1
  cateList.value = d?.cate_list || []
  fname.value = d?.fname || ''
  for (const g of list.value) {
    if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1)
  }
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
}

const { loggedIn } = useAuth()
const { refresh } = useCart()

async function addCart(g: any) {
  if (!loggedIn.value) {
    await navigateTo('/login')
    return false
  }
  try {
    await apiPost('/api/cart/add', { goods_id: g.id, num: qty[g.id] ?? Number(g.moq || 1) })
    await refresh()
    toast('已加入购物车')
    return true
  } catch (e: any) {
    toast(e?.message || '加入购物车失败', 'error')
    return false
  }
}
async function buyNow(g: any) {
  if (await addCart(g)) await navigateTo('/cart')
}

useHead(() => ({ title: keyword.value ? `${keyword.value} - 搜索结果` : '搜索' }))
await load()
watch(() => route.fullPath, load)
</script>

<style scoped>
.catelist li a { cursor: pointer; }

/* ===== 修复旧站 search.css 的 float 排版：父级未清浮动导致下方区域被挤压/溢出 ===== */
.catelist {
  float: none;
  overflow: hidden;
}
.catelist ul.oneul {
  float: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.catelist ul.oneul > .lm {
  float: none;
  margin-right: 6px;
}
.catelist ul.oneul > li {
  float: none;
  padding: 3px 14px 3px 0;
}
/* 全部 / 展开：独立成行靠右，避免与类目挤在一起 */
.catelist ul.oneul > .lmpos {
  flex: 1 1 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
}
.catelist ul.oneul > .lmpos span.all,
.catelist ul.oneul > .lmpos span.zk {
  float: none;
}
/* 展开的更多分类：旧站写死 width:1150px 会溢出，改为自适应换行 */
.catelist ul.oneul > .xfl {
  flex: 1 1 100%;
  float: none;
  width: auto;
  box-sizing: border-box;
  margin: 8px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 2px 0;
}

/* ===== 结果头：条数 + 视图切换 ===== */
.sr-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 4px 0 14px;
}
.sr-bar__count {
  color: var(--c-label);
  font-size: 13px;
}
.sr-bar__count b {
  color: var(--c-accent);
  font-size: 15px;
}
.ct-seg {
  display: inline-flex;
  padding: 3px;
  border-radius: var(--r-sm);
  background: var(--c-line-2);
}
.ct-seg__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 26px;
  border: 0;
  border-radius: var(--r-sm);
  background: transparent;
  color: var(--c-label);
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-seg__btn svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
}
.ct-seg__btn.is-on {
  background: #fff;
  color: var(--c-accent);
  box-shadow: 0 1px 4px rgba(15, 23, 42, 0.1);
}

/* ===== 通用按钮 ===== */
.ct-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 34px;
  padding: 0 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: #fff;
  color: var(--c-muted);
  font-size: 13.5px;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-btn:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.ct-btn--primary {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.ct-btn--primary:hover {
  border-color: var(--c-accent-dark);
  background: var(--c-accent-dark);
  color: #fff;
}
.ct-btn--ghost {
  border-color: #cfe8ff;
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.ct-btn--ghost:hover {
  border-color: var(--c-accent);
}

/* ===== 库存点 ===== */
.ct-stock {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12.5px;
}
.ct-stock i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c-line);
}
.ct-stock.is-in {
  color: var(--c-green);
}
.ct-stock.is-in i {
  background: var(--c-green);
}
.ct-stock.is-low {
  color: var(--c-warn);
}
.ct-stock.is-low i {
  background: var(--c-warn);
}
.ct-stock.is-out {
  color: var(--c-label);
}

/* ===== 步进器 ===== */
.ct-stepper {
  display: inline-flex;
  align-items: center;
  height: 34px;
  border-radius: var(--r-sm);
  background: var(--c-line-2);
  overflow: hidden;
}
.ct-stepper button {
  width: 30px;
  height: 100%;
  border: 0;
  background: transparent;
  color: var(--c-muted);
  font-size: 15px;
  cursor: pointer;
  transition: background 0.15s ease;
}
.ct-stepper button:hover {
  background: var(--c-line-2);
  color: var(--c-accent);
}
.ct-stepper input {
  width: 44px;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-family: var(--font-mono);
  font-size: 13.5px;
  text-align: center;
}
.ct-stepper--sm {
  height: 30px;
}
.ct-stepper--sm button {
  width: 26px;
}
.ct-stepper--sm input {
  width: 36px;
}

/* ===== 价格 ===== */
.ct-price {
  display: inline-flex;
  align-items: baseline;
  color: var(--c-price);
}
.ct-price__cur {
  font-size: 12px;
}
.ct-price b {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
}
.ct-price__from {
  margin-left: 2px;
  color: var(--c-label);
  font-size: 11px;
}

/* ===== 列表视图 ===== */
.ct-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ct-row {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 120px 96px 130px 168px;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-row:hover {
  background: var(--c-bg);
  border-color: var(--c-accent);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.07);
}
.ct-row__media {
  position: relative;
  display: block;
  width: 96px;
  height: 96px;
  border-radius: var(--r-sm);
  overflow: hidden;
  background: var(--c-bg);
}
.ct-row__media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.28s ease;
}
.ct-row:hover .ct-row__media img {
  transform: scale(1.05);
}
.ct-row__title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  text-decoration: none;
}
.ct-row__title:hover {
  color: var(--c-accent);
}
.ct-row__sku {
  margin: 5px 0 0;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.01em;
}
.ct-row__attrs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.ct-attr {
  padding: 2px 8px;
  border-radius: var(--r-xs);
  background: var(--c-line-2);
  color: var(--c-label);
  font-size: 11.5px;
  line-height: 16px;
}
.ct-row__moq {
  margin: 6px 0 0;
  color: var(--c-label);
  font-size: 12px;
}
.ct-row__stock {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ct-row__stocknum {
  color: var(--c-label);
  font-size: 12.5px;
}
.ct-row__acts {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ct-row__acts .ct-btn {
  width: 100%;
  opacity: 0.92;
}
.ct-row:hover .ct-row__acts .ct-btn {
  opacity: 1;
}

/* ===== 网格视图 ===== */
.ct-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(228px, 1fr));
  gap: 16px;
}
.ct-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  overflow: hidden;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-card:hover {
  transform: translateY(-3px);
  border-color: var(--c-accent);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.12);
}
.ct-card__media {
  position: relative;
  display: block;
  height: 190px;
  padding: 14px;
  background: var(--c-bg);
}
.ct-card__media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}
.ct-card:hover .ct-card__media img {
  transform: scale(1.05);
}
.ct-card__low {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
  padding: 2px 8px;
  border-radius: var(--r-xs);
  background: rgba(11, 31, 51, 0.72);
  color: #fff;
  font-size: 11px;
}
.ct-card__body {
  flex: 1 1 auto;
  padding: 12px 14px 6px;
}
.ct-card__title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
  color: var(--c-ink-2);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.42;
  text-decoration: none;
}
.ct-card__title:hover {
  color: var(--c-accent);
}
.ct-card__sku {
  margin: 6px 0 0;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 12px;
}
.ct-card__attrs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.ct-card__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.ct-card__sales {
  color: var(--c-label);
  font-size: 12px;
}
.ct-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px 14px;
}
.ct-card__hover {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 14px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0), #fff 40%);
  opacity: 0;
  transform: translateY(8px);
  pointer-events: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-card:hover .ct-card__hover {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
.ct-card__hover .ct-btn {
  width: 100%;
}

@media (max-width: 1200px) {
  .ct-row {
    grid-template-columns: 80px minmax(0, 1fr) 120px;
    row-gap: 10px;
  }
  .ct-row__media {
    width: 80px;
    height: 80px;
  }
}
.ct-clr-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 57px;
  margin-left: 6px;
  background: url('/img/clearance-badge.png') center / 100% 100% no-repeat;
  color: #fff;
  line-height: 1;
  vertical-align: -11px;
}
.ct-clr-badge b {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.03em;
  text-shadow: 0 1px 2px rgba(150, 28, 8, 0.4);
}
.ct-clr-badge i {
  margin: 8px 0 0 1px;
  font-size: 10px;
  font-style: normal;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(150, 28, 8, 0.4);
}
</style>
