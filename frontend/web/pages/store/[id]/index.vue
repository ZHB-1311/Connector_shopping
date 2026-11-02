<template>
  <div class="sd">
    <StoreHeader active="desc" />

    <!-- ===== 类目筛选（对齐 www 站 desc 页：一级类目一行 + 选中类的二级类目一行） ===== -->
    <section class="sd-card sd-cate">
      <div class="sd-cate__row">
        <span class="sd-cate__label">类目：</span>
        <a href="javascript:;" class="sd-cate__item" :class="{ 'is-on': !cidNum }" @click="pushQuery({ cid: 0, page: 1 })">全部</a>
        <a
          v-for="c in cateTree"
          :key="c.id"
          href="javascript:;"
          class="sd-cate__item"
          :class="{ 'is-on': cidNum === Number(c.id) }"
          :title="`${c.name}（${c.count || 0}）`"
          @click="pushQuery({ cid: c.id, page: 1 })"
        >{{ c.name }}<em class="num">({{ c.count || 0 }})</em></a>
        <span v-if="!cateTree.length" class="sd-cate__none">该店铺暂无分类</span>
      </div>

      <div v-if="subCates.length" class="sd-cate__row sd-cate__row--sub">
        <a
          v-for="s in subCates"
          :key="s.id"
          href="javascript:;"
          class="sd-cate__sub"
          :class="{ 'is-on': cidNum === Number(s.id) }"
          :title="`${s.name}（${s.count || 0}）`"
          @click="pushQuery({ cid: s.id, page: 1 })"
        >{{ s.name }}<em class="num">({{ s.count || 0 }})</em></a>
      </div>
    </section>

    <!-- ===== 规格筛选（立创式：每行一个规格项；行内常用值单击即筛，展开后值网格可勾选多选、可搜索） ===== -->
    <section v-if="specRows.length" class="sd-card sd-spec">
      <div v-for="row in specRows" :key="row.title" class="sd-spec__row">
        <div class="sd-spec__head">
          <span class="sd-spec__label">{{ row.title }}：</span>

          <!-- 收起态：行内直出前 N 个值，单击立即按该值筛选 -->
          <template v-if="openSpec !== row.title">
            <a
              v-for="v in row.values.slice(0, SPEC_INLINE)"
              :key="v.value"
              href="javascript:;"
              class="sd-spec__item"
              :class="{ 'is-on': isPicked(v) }"
              :title="v.value"
              @click="toggleSpec(row, v)"
            >{{ v.value }}</a>
            <span v-if="row.values.length > SPEC_INLINE" class="sd-spec__morenum">共 {{ row.values.length }} 项</span>
          </template>

          <!-- 展开态：值多时给「搜索选项」小输入框（外层包一层做聚焦高亮，压掉全局 input 焦点环） -->
          <span v-else-if="row.values.length > SPEC_SEARCH_MIN" class="sd-spec__srchw">
            <input v-model.trim="specKw[row.title]" type="text" placeholder="搜索选项">
          </span>

          <span class="sd-spec__spacer"></span>
          <button type="button" class="sd-spec__btn" @click="toggleOpen(row.title)">
            {{ openSpec === row.title ? '收起' : '展开' }}
            <svg class="sd-spec__btn-ico" :class="{ 'is-open': openSpec === row.title }" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <button type="button" class="sd-spec__btn" @click="toggleOpen(row.title)">多选</button>
        </div>

        <!-- 展开后的值网格：复选框多选（同规格项内任一命中即保留，OR） -->
        <div v-if="openSpec === row.title" class="sd-spec__grid">
          <label v-for="v in filteredRowValues(row)" :key="v.value" class="sd-spec__cell" :class="{ 'is-on': isPicked(v) }">
            <input type="checkbox" :checked="isPicked(v)" @change="toggleSpec(row, v)">
            <span class="sd-spec__cellbox">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>
            <span class="sd-spec__celltxt" :title="v.value">{{ v.value }}</span>
          </label>
          <p v-if="!filteredRowValues(row).length" class="sd-spec__none">没有匹配的选项</p>
        </div>
      </div>

      <!-- 已选规格回显：chips 可单个移除，避免选中值被收起后找不到入口 -->
      <div v-if="pickedChips.length" class="sd-spec__picked">
        <span class="sd-spec__picked-t">已选规格：</span>
        <span v-for="p in pickedChips" :key="p.key" class="sd-spec__chip">
          {{ p.title }}：{{ p.value }}
          <i class="sd-spec__chip-x" title="移除" @click="removeChip(p)">×</i>
        </span>
        <a href="javascript:;" class="sd-spec__clear" @click="clearSpecs">清空</a>
      </div>
    </section>

    <!-- ===== 排序 / 库存 / 视图 / 条数 ===== -->
    <div class="sd-card sd-bar">
      <div class="sd-bar__sorts">
        <button
          v-for="s in SORTS"
          :key="s.key"
          type="button"
          class="sd-pill"
          :class="{ 'is-on': sortKey === s.key }"
          @click="onSort(s.key)"
        >
          {{ s.label }}
          <svg
            v-if="s.key === 'price' || s.key === 'views'"
            class="sd-pill__arrow"
            :class="{ 'is-asc': sortKey === s.key && sortOrder === 'asc' }"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 5v14M7 12l5 7 5-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>

        <label class="sd-stock" :class="{ 'is-on': stockOnly === 1 }">
          <input type="checkbox" :checked="stockOnly === 1" @change="toggleStock">
          <span class="sd-stock__box">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </span>
          <span class="sd-stock__label">仅显示有货</span>
        </label>
      </div>

      <div class="sd-bar__right">
        <span class="sd-bar__total">共 <b class="num">{{ total }}</b> 条</span>
        <!-- 在结果中搜索：回车提交，清空后回车即清除关键词 -->
        <form class="sd-kw" @submit.prevent="applyKeyword">
          <input v-model="kwInput" type="text" placeholder="在结果中搜索">
          <button type="submit" aria-label="搜索">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.8" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
          </button>
        </form>
        <div class="sd-seg" role="group" aria-label="视图切换">
          <button type="button" class="sd-seg__btn" :class="{ 'is-on': view === 'grid' }" aria-label="图片视图" @click="setView('grid')">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" /></svg>
          </button>
          <button type="button" class="sd-seg__btn" :class="{ 'is-on': view === 'table' }" aria-label="列表视图" @click="setView('table')">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </button>
        </div>
      </div>
    </div>

    <!-- ===== 产品列表 ===== -->
    <div ref="listRef" class="sd-list" :class="{ 'is-busy': loading }">
      <p v-if="!list.length && !loading" class="sd-empty">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
        <span>{{ cidNum ? '该分类下暂无产品' : '该店铺暂无在售产品' }}</span>
      </p>

      <template v-else>
        <!-- 图片视图 -->
        <div v-if="view === 'grid'" class="pt-grid">
          <ProductTile v-for="g in list" :key="g.id" :goods="g" show-staff />
        </div>

        <!-- 列表视图 -->
        <div v-else class="st">
          <div class="st__head">
            <span class="st__hc st__hc--info">商品信息</span>
            <span class="st__hc">价格</span>
            <span class="st__hc">库存 / 起订</span>
            <span class="st__hc">购买数量</span>
            <span class="st__hc st__hc--acts">操作</span>
          </div>

          <article v-for="g in list" :key="g.id" class="st-row">
            <div class="st-row__info">
              <NuxtLink class="st-row__media" :to="`/goods/${g.id}`">
                <img v-if="imgOf(g)" :src="imgOf(g)" :alt="g.sku" loading="lazy" decoding="async">
                <span v-else class="st-noimg">暂无图片</span>
              </NuxtLink>
              <div class="st-row__txt">
                <NuxtLink class="st-row__sku" :to="`/goods/${g.id}`" :title="g.sku">{{ g.sku || '—' }}</NuxtLink>
                <p class="st-row__name" :title="g.name">{{ g.name || '—' }}</p>
                <p v-if="packOf(g)" class="st-row__pack">{{ packOf(g) }}</p>
              </div>
            </div>

            <div class="st-row__price">
              <template v-if="(g.listprice || []).length">
                <div v-for="(t, i) in g.listprice" :key="i" class="st-lad" :class="{ 'is-first': i === 0 }">
                  <span class="st-lad__q">{{ t.num }}</span>
                  <b class="st-lad__p num">¥{{ t.price }}</b>
                </div>
              </template>
              <p v-else class="st-none">面议</p>
            </div>

            <div class="st-row__stock">
              <span class="st-stock" :class="stockLevel(g)">{{ stockText(g) }}</span>
              <span class="st-stocknum num">现货 {{ g.stock ?? '--' }}</span>
              <span class="st-moq">起订 {{ g.moq ?? 1 }}</span>
            </div>

            <div class="st-row__qty">
              <div class="st-step">
                <button type="button" aria-label="减少" @click="decQty(g)">−</button>
                <input v-model.number="qty[g.id]" type="text" @blur="normalizeQty(g)">
                <button type="button" aria-label="增加" @click="incQty(g)">+</button>
              </div>
            </div>

            <div class="st-row__acts">
              <button type="button" class="sd-btn sd-btn--primary" @click="addCart(g)">加入购物车</button>
              <button type="button" class="sd-btn sd-btn--ghost" @click="buyNow(g)">立即购买</button>
            </div>
          </article>
        </div>

        <Pagination
          :page="pageNum"
          :last-page="lastPage"
          :size="size"
          :sizes="PAGE_SIZES"
          @change="go"
          @size-change="changeSize"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
// 店铺「商家目录」页：复刻 www 站 store/desc 的效果——类目筛选 + 排序 + 图文/列表双视图 + 分页。
// 列表走 /api/webStore/ajaxPro（支持 cid / sortname / sorttype / stock / 分页），
// 类目树走 /api/webStore/desc 的 cate_list（按店铺在售商品统计，带数量）。
definePageMeta({ middleware: 'staff' })

const route = useRoute()
const router = useRouter()
const { id, info } = await useStoreDetail()
const { addToCart } = useCart()

const PAGE_SIZES = [24, 48, 72]
const SORTS = [
  { key: 'comprehensive', label: '综合排序' },
  { key: 'price', label: '价格' },
  { key: 'views', label: '浏览量' },
  { key: 'is_hot', label: '热门' },
  { key: 'is_recommend', label: '推荐' },
  { key: 'is_new', label: '新品' }
]

const cidNum = computed(() => Number(route.query.cid || 0) || 0)
const pageNum = computed(() => Math.max(1, Number(route.query.page || 1) || 1))
const size = computed(() => {
  const n = Number(route.query.size || 0)
  return PAGE_SIZES.includes(n) ? n : PAGE_SIZES[0]
})
const sortKey = computed(() => {
  const s = String(route.query.sort || 'comprehensive')
  return SORTS.some((o) => o.key === s) ? s : 'comprehensive'
})
const sortOrder = computed(() => (route.query.order === 'asc' ? 'asc' : 'desc'))
const stockOnly = computed(() => (Number(route.query.stock) === 1 ? 1 : 0))

const view = ref<'grid' | 'table'>('grid')
const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const loading = ref(false)
const listRef = ref<HTMLElement | null>(null)
const qty = reactive<Record<number, number>>({})

/* 店铺类目树：desc 接口的 cate_list（一级带 children + count） */
const { data: cateData } = await useAsyncData(
  () => `store-desc-cate-${id.value}`,
  () => apiGet<any>('/api/webStore/desc', { id: id.value, limit: 1 }),
  { watch: [id] }
)
const cateTree = computed<any[]>(() => cateData.value?.info?.cate_list || [])

/* 选中的一级类目：直接选中一级，或选中的是它下面的二级 */
const activeTop = computed<any | null>(() => {
  const cur = cidNum.value
  if (!cur) return null
  const hit = cateTree.value.find((c: any) => Number(c.id) === cur)
  if (hit) return hit
  return cateTree.value.find((c: any) => (c.children || []).some((s: any) => Number(s.id) === cur)) || null
})
const subCates = computed<any[]>(() => activeTop.value?.children || [])

/* ===== 规格筛选（立创式） ===== */
const SPEC_INLINE = 12        // 收起时每行直出的值个数
const SPEC_SEARCH_MIN = 8     // 展开网格里值超过这个数才显示「搜索选项」

// 规格面板：该店铺（可再限定商品分类）出现过的规格项/规格值，随店铺与分类变化重取
const { data: specData } = await useAsyncData(
  () => `store-spec-${id.value}-${cidNum.value}`,
  () => apiGet<any>('/api/webStore/specPanel', { id: id.value, cid: cidNum.value || undefined }),
  { watch: [id, cidNum] }
)
const specRows = computed<any[]>(() => specData.value?.list || [])

const openSpec = ref('')                              // 当前展开（多选）的规格项标题，同时只开一个
const specKw = reactive<Record<string, string>>({})   // 各展开行「搜索选项」的关键词

// pickedVals：URL 上选中的规格值 id（attrs=1,2,3），服务端按规格项标题自动分组
const pickedVals = computed<string[]>(() =>
  String(route.query.attrs || '').split(',').map((s) => s.trim()).filter(Boolean)
)
const pickedSet = computed(() => new Set(pickedVals.value))
// vidIndex：val id → 所属规格项/值文本，用于已选 chips 回显
const vidIndex = computed<Record<string, { title: string; value: string }>>(() => {
  const idx: Record<string, { title: string; value: string }> = {}
  for (const row of specRows.value) {
    for (const v of row.values) {
      for (const vid of v.vids || []) idx[String(vid)] = { title: row.title, value: v.value }
    }
  }
  return idx
})
// isPicked：该值（含全部等价 vids）任一命中选中集即为选中态
function isPicked(v: any) {
  return (v.vids || []).some((vid: any) => pickedSet.value.has(String(vid)))
}
// pickedChips：已选规格去重到「规格项:值」粒度的回显条目
const pickedChips = computed<{ key: string; title: string; value: string; vids: string[] }[]>(() => {
  const seen = new Set<string>()
  const out: { key: string; title: string; value: string; vids: string[] }[] = []
  for (const vid of pickedVals.value) {
    const meta = vidIndex.value[vid]
    if (!meta) continue
    const key = `${meta.title}\u0000${meta.value}`
    if (seen.has(key)) continue
    seen.add(key)
    const row = specRows.value.find((r) => r.title === meta.title)
    const v = row?.values.find((x) => x.value === meta.value)
    out.push({
      key: `${meta.title}:${meta.value}`,
      title: meta.title,
      value: meta.value,
      vids: ((v?.vids || []) as any[]).map(String)
    })
  }
  return out
})

// toggleSpec：选中/取消一个规格值——选中把该值全部等价 vids 写入 attrs，取消整组移出；都回到第 1 页
function toggleSpec(_row: any, v: any) {
  const vids = (v.vids || []).map(String)
  const cur = new Set(pickedVals.value)
  const on = vids.some((vid) => cur.has(vid))
  if (on) {
    for (const vid of vids) cur.delete(vid)
  } else {
    for (const vid of vids) cur.add(vid)
  }
  pushQuery({ attrs: cur.size ? [...cur].join(',') : undefined, page: 1 })
}
// removeChip：点已选 chip 的 ×，整组移除该规格值
function removeChip(p: { vids: string[] }) {
  const cur = pickedVals.value.filter((vid) => !p.vids.includes(vid))
  pushQuery({ attrs: cur.length ? cur.join(',') : undefined, page: 1 })
}
// clearSpecs：一键清空全部规格条件
function clearSpecs() {
  pushQuery({ attrs: undefined, page: 1 })
}
// toggleOpen：展开/收起某规格项的值网格（同时只开一行；收起时清掉该行搜索词）
function toggleOpen(title: string) {
  openSpec.value = openSpec.value === title ? '' : title
  if (openSpec.value !== title) delete specKw[title]
}
// filteredRowValues：展开网格里按「搜索选项」过滤后的值列表
function filteredRowValues(row: any) {
  const kw = String(specKw[row.title] || '').toLowerCase()
  if (!kw) return row.values
  return row.values.filter((v: any) => String(v.value).toLowerCase().includes(kw))
}

// sortParams：把 URL 上的排序键翻译成 ajaxPro 的 sortname/sorttype（与旧站 desc 页口径一致）
function sortParams(): { sortname: string; sorttype: string } {
  const k = sortKey.value
  if (k === 'price' || k === 'views') return { sortname: k, sorttype: sortOrder.value }
  if (k === 'is_hot' || k === 'is_recommend' || k === 'is_new') return { sortname: k, sorttype: '' }
  return { sortname: 'id', sorttype: 'desc' }
}

// loadList：按当前 URL 条件（分类/排序/库存/页码/每页条数）拉一页产品
async function loadList() {
  loading.value = true
  try {
    const d = await apiGet<any>('/api/webStore/ajaxPro', {
      id: id.value,
      cid: cidNum.value || undefined,
      page: pageNum.value,
      limit: size.value,
      stock: stockOnly.value || undefined,
      attrs: pickedVals.value.join(',') || undefined,
      keyword: String(route.query.keyword || '').trim() || undefined,
      ...sortParams()
    })
    const p = d?.list
    list.value = p?.data || []
    // 列表视图的数量输入框默认填「起订量」，避免显示空气泡
    for (const g of list.value) {
      if (!qty[g.id]) qty[g.id] = moqOf(g)
    }
    total.value = Number(p?.total || 0)
    lastPage.value = Math.max(1, Number(p?.last_page || 1))
  } catch {
    list.value = []
    total.value = 0
    lastPage.value = 1
  } finally {
    loading.value = false
  }
}

// pushQuery：改 URL 查询串（分类/排序/页码/每页），由下方 watch 统一触发重新请求
function pushQuery(patch: Record<string, any>) {
  const q: Record<string, any> = { ...route.query, ...patch }
  for (const k of Object.keys(q)) {
    const v = q[k]
    if (v === undefined || v === null || v === '' || v === 0 || v === '0' || v === false) delete q[k]
  }
  router.push({ query: q })
}

// onSort：点排序项；价格/浏览量可再点一次切换升降序，热门/推荐/新品为筛选式排序
function onSort(key: string) {
  if (key === 'price' || key === 'views') {
    const nextAsc = sortKey.value === key ? sortOrder.value !== 'asc' : key === 'price'
    pushQuery({ sort: key, order: nextAsc ? 'asc' : undefined, page: 1 })
    return
  }
  pushQuery({ sort: key === 'comprehensive' ? undefined : key, order: undefined, page: 1 })
}

// toggleStock：勾「仅显示有货」只保留 stock>0 的产品
function toggleStock() {
  pushQuery({ stock: stockOnly.value ? undefined : 1, page: 1 })
}

/* 「在结果中搜索」：回车提交关键词；清空后回车即清除 */
const kwInput = ref(String(route.query.keyword || ''))
// applyKeyword：提交底部工具条的「在结果中搜索」
function applyKeyword() {
  pushQuery({ keyword: kwInput.value.trim() || undefined, page: 1 })
}
// 外部变化（清空关键词/前进后退）时同步输入框
watch(() => route.query.keyword, (v) => { kwInput.value = String(v || '') })

function setView(v: 'grid' | 'table') {
  view.value = v
}

// go：翻页后滚回列表顶部（列表很长时避免停在页面底部）
function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  pushQuery({ page: p })
  if (import.meta.client && listRef.value) {
    const top = listRef.value.getBoundingClientRect().top + window.scrollY - 80
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
  }
}
function changeSize(n: number) {
  pushQuery({ size: n === PAGE_SIZES[0] ? undefined : n, page: 1 })
}

/* ===== 列表视图：图片 / 包装 / 库存 / 数量 / 加购 ===== */
function imgOf(g: any) {
  return String(g?.slider_image || '') || firstImage(g?.logoimg) || firstImage(g?.pic)
}
function packOf(g: any) {
  const bzs = Number(g?.bzs) || 0
  const bzdw = String(g?.bzdw || '').trim()
  if (bzs > 0 && bzdw && bzdw !== '--') return `${bzs}PCS/${bzdw}`
  return bzdw && bzdw !== '--' ? bzdw : ''
}
function stockLevel(g: any) {
  const s = Number(g?.stock)
  if (!Number.isFinite(s) || s <= 0) return 'is-out'
  return s < 100 ? 'is-low' : 'is-in'
}
function stockText(g: any) {
  const lv = stockLevel(g)
  return lv === 'is-in' ? '现货' : lv === 'is-low' ? '紧张' : '无货'
}
function moqOf(g: any) {
  const n = Number(g?.moq)
  return Number.isFinite(n) && n > 0 ? n : 1
}
function incQty(g: any) {
  qty[g.id] = Number(qty[g.id] || moqOf(g)) + 1
}
function decQty(g: any) {
  const min = moqOf(g)
  const cur = Number(qty[g.id] || min)
  qty[g.id] = cur <= min ? min : cur - 1
}
// normalizeQty：手输数量失焦时校正，低于起订量或非法值回到起订量
function normalizeQty(g: any) {
  const n = Number(qty[g.id])
  qty[g.id] = Number.isFinite(n) && n >= moqOf(g) ? Math.floor(n) : moqOf(g)
}

// addCart：加购（数量取 stepper 的当前值，缺省用起订量）
async function addCart(g: any) {
  const n = Number(qty[g.id] || moqOf(g))
  const r = await addToCart(g, n)
  if (!r.ok) {
    if (r.msg) toast(r.msg, 'error')
    return false
  }
  toast('已加入购物车')
  return true
}
async function buyNow(g: any) {
  if (await addCart(g)) await navigateTo('/cart')
}

await loadList()
watch([() => route.query, id], loadList)

useHead({ title: `${info.value?.name || '店铺'} - 商家目录 - 电子元器件之家` })
</script>

<style scoped>
.sd {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 30px;
}
.sd-card {
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}

/* ---------- 类目筛选 ---------- */
.sd-cate {
  padding: 6px 18px 10px;
}
.sd-cate__row {
  display: flex;
  align-items: center;
  gap: 4px 14px;
  flex-wrap: wrap;
  padding: 8px 0;
  font-size: 14px;
}
.sd-cate__row + .sd-cate__row {
  border-top: 1px dashed var(--c-line-2);
}
.sd-cate__label {
  flex: 0 0 auto;
  color: var(--c-label);
}
.sd-cate__item {
  display: inline-flex;
  align-items: baseline;
  gap: 3px;
  color: var(--c-ink-2);
  text-decoration: none;
  transition: var(--ease);
}
.sd-cate__item em,
.sd-cate__sub em {
  color: var(--c-label);
  font-size: 12.5px;
  font-style: normal;
}
.sd-cate__item:hover,
.sd-cate__item.is-on {
  color: var(--c-accent);
}
.sd-cate__item.is-on {
  font-weight: 700;
}
.sd-cate__sub {
  display: inline-flex;
  align-items: baseline;
  gap: 3px;
  padding: 3px 12px;
  border: 1px solid transparent;
  border-radius: var(--r-pill);
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 13.5px;
  text-decoration: none;
  transition: var(--ease);
}
.sd-cate__sub:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.sd-cate__sub.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}
.sd-cate__none {
  color: var(--c-label);
}

/* ---------- 规格筛选（立创式） ---------- */
.sd-spec {
  padding: 2px 18px 8px;
}
.sd-spec__row + .sd-spec__row {
  border-top: 1px dashed var(--c-line-2);
}
.sd-spec__head {
  display: flex;
  align-items: center;
  gap: 4px 12px;
  flex-wrap: wrap;
  min-height: 40px;
  padding: 6px 0;
  font-size: 13.5px;
}
.sd-spec__label {
  flex: 0 0 auto;
  color: var(--c-label);
}
.sd-spec__item {
  display: inline-flex;
  max-width: 180px;
  overflow: hidden;
  color: var(--c-ink-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: var(--ease);
}
.sd-spec__item:hover {
  color: var(--c-accent);
}
.sd-spec__item.is-on {
  color: var(--c-accent);
  font-weight: 700;
}
.sd-spec__morenum {
  color: var(--c-label);
  font-size: 12.5px;
}
.sd-spec__spacer {
  flex: 1 1 0;
  min-width: 12px;
}
.sd-spec__btn {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 24px;
  padding: 0 10px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition: var(--ease);
}
.sd-spec__btn:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.sd-spec__btn-ico {
  width: 11px;
  height: 11px;
  transition: transform 0.2s ease;
}
.sd-spec__btn-ico.is-open {
  transform: rotate(180deg);
}
/* 展开网格：多列复选；缩进对齐行内值 */
.sd-spec__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 6px 12px;
  padding: 4px 0 12px 76px;
}
.sd-spec__cell {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  color: var(--c-ink-2);
  font-size: 13px;
  cursor: pointer;
  user-select: none;
}
.sd-spec__cell input {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
}
.sd-spec__cellbox {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  background: #fff;
  color: transparent;
  transition: var(--ease);
}
.sd-spec__cellbox svg {
  width: 10px;
  height: 10px;
}
.sd-spec__cell:hover .sd-spec__cellbox {
  border-color: var(--c-accent);
}
.sd-spec__cell.is-on {
  color: var(--c-accent);
}
.sd-spec__cell.is-on .sd-spec__cellbox {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.sd-spec__celltxt {
  overflow: hidden;
  min-width: 0;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.sd-spec__none {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--c-label);
  font-size: 13px;
}
/* 「搜索选项」小输入框：外层容器做聚焦高亮，输入框自身压掉全局焦点环（见 AGENTS 胶囊焦点态约定） */
.sd-spec__srchw {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: #fff;
  transition: border-color 0.2s var(--ease), box-shadow 0.2s var(--ease);
}
.sd-spec__srchw:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px var(--c-accent-soft);
}
.sd-spec__srchw input {
  width: 130px;
  border: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 12.5px;
  outline: none;
}
.sd-spec__srchw input:focus,
.sd-spec__srchw input:focus-visible {
  outline: none;
  box-shadow: none;
}
.sd-spec__srchw input::placeholder {
  color: var(--c-label);
}
/* 已选规格 chips */
.sd-spec__picked {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  padding: 6px 0 10px;
  border-top: 1px dashed var(--c-line-2);
  font-size: 13px;
}
.sd-spec__picked-t {
  color: var(--c-label);
}
.sd-spec__chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 280px;
  padding: 2px 8px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-pill);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 12.5px;
}
.sd-spec__chip-x {
  color: var(--c-accent);
  font-size: 14px;
  font-style: normal;
  cursor: pointer;
}
.sd-spec__chip-x:hover {
  color: var(--c-accent-dark);
}
.sd-spec__clear {
  color: var(--c-muted);
  text-decoration: none;
}
.sd-spec__clear:hover {
  color: var(--c-accent);
}

/* ---------- 排序工具条 ---------- */
.sd-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding: 10px 16px;
}
.sd-bar__sorts {
  display: flex;
  align-items: center;
  gap: 6px 8px;
  flex-wrap: wrap;
}
.sd-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13.5px;
  cursor: pointer;
  transition: var(--ease);
}
.sd-pill:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.sd-pill.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}
.sd-pill__arrow {
  width: 12px;
  height: 12px;
  transition: transform 0.2s ease;
}
.sd-pill__arrow.is-asc {
  transform: rotate(180deg);
}
.sd-stock {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 6px;
  color: var(--c-muted);
  font-size: 13.5px;
  cursor: pointer;
  user-select: none;
}
.sd-stock input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.sd-stock__box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  background: #fff;
  color: transparent;
  transition: var(--ease);
}
.sd-stock__box svg {
  width: 11px;
  height: 11px;
}
.sd-stock.is-on .sd-stock__box {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.sd-stock.is-on .sd-stock__label {
  color: var(--c-accent);
}

.sd-bar__right {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}
.sd-bar__total {
  color: var(--c-label);
  font-size: 13.5px;
}
.sd-bar__total b {
  color: var(--c-price);
  font-size: 15px;
}
/* 在结果中搜索：胶囊输入框，聚焦高亮做在容器上（压掉全局 input 焦点环） */
.sd-kw {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 4px 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: #fff;
  transition: border-color 0.2s var(--ease), box-shadow 0.2s var(--ease);
}
.sd-kw:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px var(--c-accent-soft);
}
.sd-kw input {
  width: 140px;
  border: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 13px;
  outline: none;
}
.sd-kw input:focus,
.sd-kw input:focus-visible {
  outline: none;
  box-shadow: none;
}
.sd-kw input::placeholder {
  color: var(--c-label);
}
.sd-kw button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--c-muted);
  cursor: pointer;
  transition: var(--ease);
}
.sd-kw button:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.sd-kw button svg {
  width: 15px;
  height: 15px;
}
.sd-seg {
  display: inline-flex;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
}
.sd-seg__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 28px;
  border: 0;
  background: var(--c-card);
  color: var(--c-label);
  cursor: pointer;
  transition: var(--ease);
}
.sd-seg__btn + .sd-seg__btn {
  border-left: 1px solid var(--c-line);
}
.sd-seg__btn svg {
  width: 15px;
  height: 15px;
  fill: currentColor;
}
.sd-seg__btn.is-on {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}

/* ---------- 列表容器 ---------- */
.sd-list {
  min-height: 200px;
  transition: opacity 0.2s ease;
}
.sd-list.is-busy {
  opacity: 0.55;
}
/* 参考站 1200 宽容器是 5 列，这里把卡片最小宽度收到 220px（全站其它列表仍是 260px） */
.sd-list .pt-grid {
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
}
.sd-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0;
  padding: 70px 0;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  color: var(--c-label);
  font-size: 14px;
}
.sd-empty svg {
  width: 18px;
  height: 18px;
}

/* ---------- 列表视图 ---------- */
.st {
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.st__head,
.st-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 210px 150px 130px 150px;
  gap: 14px;
  align-items: center;
}
.st__head {
  padding: 10px 16px;
  border-bottom: 1px solid var(--c-line);
  background: var(--c-bg);
  color: var(--c-label);
  font-size: 13px;
}
.st__hc--acts {
  text-align: right;
}
.st-row {
  padding: 12px 16px;
  border-bottom: 1px solid var(--c-line-2);
  transition: background 0.18s ease;
}
.st-row:last-child {
  border-bottom: 0;
}
.st-row:hover {
  background: #fafcff;
}
.st-row__info {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.st-row__media {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 64px;
  height: 64px;
  overflow: hidden;
  border: 1px solid var(--c-line-2);
  border-radius: var(--r-sm);
  background: #fff;
}
.st-row__media img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.st-noimg {
  color: var(--c-label);
  font-size: 11.5px;
}
.st-row__txt {
  min-width: 0;
}
.st-row__sku {
  display: block;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-decoration: none;
}
.st-row__sku:hover {
  color: var(--c-accent);
}
.st-row__name {
  overflow: hidden;
  margin: 3px 0 0;
  color: var(--c-muted);
  font-size: 13px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.st-row__pack {
  margin: 3px 0 0;
  color: var(--c-label);
  font-size: 12.5px;
}
.st-row__price {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.st-lad {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 12.5px;
}
.st-lad__q {
  color: var(--c-label);
}
.st-lad__p {
  color: var(--c-muted);
  font-size: 13.5px;
}
.st-lad.is-first .st-lad__p {
  color: var(--c-price);
  font-weight: 700;
}
.st-none {
  margin: 0;
  color: var(--c-label);
  font-size: 13.5px;
}
.st-row__stock {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.st-stock {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 1px 8px;
  border-radius: var(--r-pill);
  font-size: 12.5px;
}
.st-stock.is-in {
  background: var(--c-green-soft);
  color: var(--c-green);
}
.st-stock.is-low {
  background: var(--c-warn-soft);
  color: var(--c-warn);
}
.st-stock.is-out {
  background: var(--c-line-2);
  color: var(--c-label);
}
.st-stocknum {
  color: var(--c-ink-2);
  font-size: 13px;
}
.st-moq {
  color: var(--c-label);
  font-size: 12.5px;
}
.st-step {
  display: inline-flex;
  overflow: hidden;
  height: 30px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
}
.st-step button {
  width: 26px;
  border: 0;
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 15px;
  cursor: pointer;
  transition: var(--ease);
}
.st-step button:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.st-step input {
  width: 56px;
  border: 0;
  border-left: 1px solid var(--c-line);
  border-right: 1px solid var(--c-line);
  background: #fff;
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 13.5px;
  text-align: center;
  outline: 0;
}
.st-row__acts {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.sd-btn {
  height: 30px;
  border-radius: var(--r-sm);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease);
}
.sd-btn--primary {
  border: 1px solid var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.sd-btn--primary:hover {
  border-color: var(--c-accent-dark);
  background: var(--c-accent-dark);
}
.sd-btn--ghost {
  border: 1px solid var(--c-line);
  background: #fff;
  color: var(--c-muted);
}
.sd-btn--ghost:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1000px) {
  .st__head,
  .st-row {
    grid-template-columns: minmax(0, 1fr) 160px 130px;
  }
  .st__hc:nth-child(4),
  .st__hc:nth-child(5),
  .st-row__qty,
  .st-row__acts {
    display: none;
  }
}
@media (max-width: 760px) {
  .sd-cate,
  .sd-bar {
    padding-left: 12px;
    padding-right: 12px;
  }
  .sd-spec {
    padding-left: 12px;
    padding-right: 12px;
  }
  .sd-spec__grid {
    padding-left: 0;
  }
  .sd-kw input {
    width: 96px;
  }
  .sd-list .pt-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  .sd-bar__right {
    width: 100%;
    justify-content: space-between;
  }
  .st__head,
  .st-row {
    grid-template-columns: minmax(0, 1fr) 110px;
  }
  .st__hc:nth-child(3),
  .st-row__stock {
    display: none;
  }
}
</style>
