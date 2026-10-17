<template>
  <div class="container box-height goods_cate">
    <!-- 快速筛选弹窗：由筛选卡片的「更多」打开，打开时定位到该筛选项（对齐立创） -->
    <QuickFilter
      v-model:open="quickOpen"
      :focus-key="quickFocusKey"
      :attrs="attrs"
      :brand-item="brandItem"
      :selected-map="selectedAttrMap"
      :selected-sellers="selectedSellerIds"
      :brand-id="filters.brand_id"
      @apply="onQuickApply"
    />
    <!-- ===== 页面标题 ===== -->
    <header class="ct-head">
      <div class="ct-head__main">
        <h1 class="ct-head__title">{{ cateInfo?.name || (isAll ? '全部产品' : '商品分类') }}</h1>
        <span class="ct-head__count">共 <b class="num">{{ total }}</b> 个型号</span>
      </div>
      <nav v-if="subCates.length" class="ct-head__subs" aria-label="子分类">
        <NuxtLink
          v-for="vo in subVisible"
          :key="vo.id"
          class="ct-sub"
          :class="{ 'is-on': Number(vo.id) === cateId }"
          :title="`${vo.name} (${vo.num})`"
          :to="`/cate/${vo.id}`"
        >
          {{ vo.name }}<span class="num">{{ vo.num }}</span>
        </NuxtLink>
        <button
          v-if="subMoreCount > 0"
          type="button"
          class="ct-sub-more"
          @click="subExpanded = !subExpanded"
        >
          {{ subExpanded ? '收起' : `展开全部 +${subMoreCount}` }}
          <svg :class="{ 'is-up': subExpanded }" viewBox="0 0 1024 1024" width="10" height="10" aria-hidden="true"><path fill="currentColor" d="M512 640 224 352l60-60 228 228 228-228 60 60z"/></svg>
        </button>
      </nav>
    </header>

    <!-- ===== 粘性工具栏 ===== -->
    <div class="ct-toolbar">
      <div class="ct-toolbar__sort">
        <button
          v-for="s in sortOptions"
          :key="s.name"
          type="button"
          class="ct-pill"
          :class="{ 'is-on': sortname === s.name }"
          @click="setSort(s.name)"
        >
          {{ s.label }}
          <svg
            class="ct-pill__arrow"
            :class="{ 'is-asc': sortname === s.name && sorttype === 'asc' }"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 5v14M7 12l5 7 5-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          class="ct-pill ct-pill--price"
          :class="{ 'is-on': sortname === 'price' }"
          @click="togglePrice"
        >
          价格
          <svg
            class="ct-pill__arrow"
            :class="{ 'is-asc': sortname === 'price' && sorttype === 'asc' }"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 5v14M7 12l5 7 5-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div class="ct-toolbar__tools">
        <button
          v-for="t in tagFilters"
          :key="t.name"
          type="button"
          class="ct-tag"
          :class="{ 'is-on': sortname === t.name }"
          @click="toggleTag(t.name)"
        >{{ t.label }}</button>

        <label class="ct-switch" :class="{ 'is-on': filters.stock === 1 }">
          <input type="checkbox" :checked="filters.stock === 1" @change="toggleStock">
          <span class="ct-switch__track"><span class="ct-switch__thumb" /></span>
          <span class="ct-switch__label">仅显示有货</span>
        </label>

        <div class="ct-seg" role="group" aria-label="视图切换">
          <button
            type="button"
            class="ct-seg__btn"
            :class="{ 'is-on': viewMode === 'grid' }"
            aria-label="图片视图"
            @click="viewMode = 'grid'"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" /></svg>
          </button>
          <button
            type="button"
            class="ct-seg__btn"
            :class="{ 'is-on': viewMode === 'table' }"
            aria-label="列表视图"
            @click="viewMode = 'table'"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </button>
        </div>

        <div class="ct-search">
          <svg class="ct-search__ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          <input v-model="resKeyword" type="text" placeholder="搜索" autocomplete="off" @keyup.enter="searchInResult">
          <button v-if="resKeyword" type="button" class="ct-search__clear" aria-label="清空" @click="resKeyword = ''">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
          </button>
        </div>
      </div>
    </div>

    <div class="ct-body">
      <!-- ===== 筛选条件（对齐 test 站：卡片 + 纵向可搜索列表，上下堆叠） ===== -->
      <aside class="ct-filters">
        <div class="ct-filters__head">
          <span>筛选条件</span>
          <button v-if="hasFilters || filters.minprice || filters.maxprice || filters.bnum" type="button" class="ct-filters__clear" @click="resetFilters">清空</button>
        </div>

        <div class="ct-filters__row">
        <!-- 品牌：数据源 = 后台「商品规格」页该分类模板里的品牌规格值（后台填什么这里就展示什么）；
             点击筛的是该规格值绑定的供应商（seller_id），商品按自己的 seller_id 归属 -->
        <section v-if="brandCardVisible" class="ct-group ct-group--opts">
          <div class="ct-group__bar">
            <h2 class="ct-group__title">品牌</h2>
            <button type="button" class="ct-group__more" @click="openQuick('brand')">更多</button>
          </div>
          <div class="ct-group__search">
            <input v-model="groupKw.brand" type="text" placeholder="搜索品牌">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          </div>
          <div class="ct-group__list" @scroll="onCardScroll($event, 'brand')">
            <a
              v-for="v in shownBrandValues"
              :key="v.id"
              href="javascript:;"
              class="ct-opt-row"
              :class="{ 'is-on': isSellerOn(v), 'is-off': isSellerOff(v) }"
              :title="v.rule_value && v.rule_value !== v.value ? `后台规格值：${v.rule_value}` : v.value"
              @click="onBrandClick(v)"
            >
              <span class="ct-opt-row__tick" aria-hidden="true"></span>
              <span class="ct-opt-row__val">{{ v.value }}</span>
            </a>
            <p v-if="!shownBrandValues.length" class="ct-group__empty">没有匹配的品牌</p>
          </div>
        </section>

        <!-- 属性筛选（「品牌归属地」由 applyMeta 提到最前，落在原「产地」卡的位置） -->
        <section v-for="a in visibleAttrs" :key="a.id" class="ct-group ct-group--opts">
          <div class="ct-group__bar">
            <h2 class="ct-group__title">{{ a.title }}</h2>
            <button type="button" class="ct-group__more" @click="openQuick('a' + a.id)">更多</button>
          </div>
          <div class="ct-group__search">
            <input v-model="groupKw['attr' + a.id]" type="text" placeholder="搜索">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          </div>
          <div class="ct-group__list" @scroll="onCardScroll($event, 'attr' + a.id)">
            <a
              v-for="v in shownAttrValues(a)"
              :key="v.id"
              href="javascript:;"
              class="ct-opt-row"
              :class="{ 'is-on': isAttrOn(a.id, v.id), 'is-off': isAttrOff(a, v) }"
              @click="onAttrClick(a, v)"
            >
              <span class="ct-opt-row__tick" aria-hidden="true"></span>
              <span class="ct-opt-row__val">{{ v.value }}</span>
            </a>
          </div>
        </section>

        <p v-if="!brandCardVisible && !visibleAttrs.length" class="ct-filters__empty">该分类暂无可筛选条件</p>
        </div>
      </aside>

      <!-- ===== 右侧：商品列表 ===== -->
      <main ref="listRef" class="ct-main" :class="{ 'is-busy': loading }">
        <!-- 已选条件 -->
        <div v-if="hasFilters || filters.minprice || filters.maxprice || filters.bnum" class="ct-chips">
          <span v-if="filters.brand_id" class="ct-chip">品牌：{{ brandName }}<em @click="toggleBrand(filters.brand_id)">×</em></span>
          <span v-for="v in selectedBrands" :key="'brand' + v.id" class="ct-chip">
            品牌：{{ v.value }}<em @click="removeBrand(v)">×</em>
          </span>
          <span v-if="filters.minprice || filters.maxprice" class="ct-chip">
            价格：{{ filters.minprice || 0 }} - {{ filters.maxprice || '不限' }}
            <em @click="pushQuery({ minprice: 0, maxprice: 0, page: 1 })">×</em>
          </span>
          <span v-if="filters.bnum" class="ct-chip">
            需求数量：{{ filters.bnum }}
            <em @click="pushQuery({ bnum: 0, page: 1 })">×</em>
          </span>
          <span v-for="c in selectedAttrChips" :key="c.itemId + ':' + c.valId" class="ct-chip">
            {{ c.title }}：{{ c.item }}<em @click="removeAttrVal(c.itemId, c.valId)">×</em>
          </span>
        </div>

        <!-- 空态 -->
        <div v-if="!list.length" class="ct-empty">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
          <p>没有找到符合条件的商品</p>
        </div>

        <!-- 列表视图（对齐立创：表头 + 图片 / 信息 / 价格 / 库存 / 数量 / 操作） -->
        <div v-else-if="viewMode === 'table'" class="ct-list">
          <div class="ct-list__head">
            <span class="ct-list__hc ct-list__hc--info">商品信息</span>
            <span class="ct-list__hc">价格</span>
            <span class="ct-list__hc">库存</span>
            <span class="ct-list__hc">购买数量</span>
            <span class="ct-list__hc ct-list__hc--acts">操作</span>
          </div>
          <article v-for="g in list" :key="g.id" class="ct-row">
            <NuxtLink class="ct-row__media" :to="`/goods/${g.id}`">
              <img v-if="g._img" :src="g._img" :alt="g.name" loading="lazy" decoding="async">
              <span v-else class="ct-noimg">暂无图片</span>
              <CardStaffActions :goods="g" column />
            </NuxtLink>

            <div class="ct-row__info">
              <NuxtLink class="ct-row__title" :to="`/goods/${g.id}`">{{ g.name }}</NuxtLink>
              <p class="ct-row__meta">
                <span class="ct-row__sku">料号 <b class="num">{{ g.sku || '—' }}</b></span>
                <span v-if="brandOf(g)" class="ct-row__brand">{{ brandOf(g) }}</span>
                <span v-if="packOf(g)" class="ct-row__pack">{{ packOf(g) }}</span>
              </p>
              <div v-if="(g.arrs || []).length" class="ct-row__attrs">
                <span v-for="(a, i) in (g.arrs || []).slice(0, 4)" :key="i" class="ct-attr">{{ a.value || a.name }}</span>
              </div>
            </div>

            <div class="ct-row__price">
              <div class="ct-price" @mouseenter="priceTip = g.id" @mouseleave="priceTip = 0">
                <span class="ct-price__cur">¥</span><b class="num">{{ priceOf(g).toFixed(2) }}</b><span class="ct-price__from">起</span>
                <div v-if="(g.listprice || []).length && priceTip === g.id" class="ct-tip">
                  <div class="ct-tip__row" v-for="(t, i) in (g.listprice || [])" :key="i">
                    <span class="num">{{ t.num }}+</span><b class="num">¥{{ t.price }}</b>
                  </div>
                </div>
              </div>
              <p class="ct-row__moq">起订 {{ g.moq || 1 }}</p>
              <p v-if="g.clearance" class="ct-row__clr">
                清仓 {{ g.clearance.discount_text }}
                <s v-if="g.pricex_original">¥{{ g.pricex_original }}</s>
              </p>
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

        <!-- 网格视图 -->
        <div v-else class="ct-grid">
          <article v-for="g in list" :key="g.id" class="ct-card">
            <NuxtLink class="ct-card__media" :to="`/goods/${g.id}`">
              <span v-if="Number(g.low) > 1" class="ct-card__low">{{ g.low }}</span>
              <img v-if="g._img" :src="g._img" :alt="g.name" loading="lazy" decoding="async">
              <span v-else class="ct-noimg">暂无图片</span>
              <CardStaffActions :goods="g" />
            </NuxtLink>
            <div class="ct-card__body">
              <NuxtLink class="ct-card__title" :to="`/goods/${g.id}`">{{ g.name }}</NuxtLink>
              <p class="ct-card__sub">
                <span class="ct-card__sku">{{ g.sku || '—' }}</span>
                <span v-if="brandOf(g)" class="ct-row__brand">{{ brandOf(g) }}</span>
              </p>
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

        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </main>
    </div>

    <div class="pc-more-goods"></div>
  </div>

  <div class="c-tlBox_list c-sp" id="c-tlBox_his2" :class="{ 'is-show': box === 'supply' }">
    <h2><i class="icon-arr-dr layui-icon" @click="box = ''">&#xe65a;</i><span>供应产品</span></h2>
    <ul id="c-tlBox_hisLst">
      <li v-for="r in supplylist" :key="r.id">
        <div class="c-tlBox_pro"><div class="c-tlBox_proInfo"><p><NuxtLink :to="`/supply/${r.id}`">{{ r.title }}</NuxtLink></p></div></div>
      </li>
    </ul>
  </div>

  <div class="c-tlBox_list c-sp" id="c-tlBox_his3" :class="{ 'is-show': box === 'purchase' }">
    <h2><i class="icon-arr-dr layui-icon" @click="box = ''">&#xe65a;</i><span>求购产品</span></h2>
    <ul id="c-tlBox_hisLst">
      <li v-for="r in purchaselist" :key="r.id">
        <div class="c-tlBox_pro"><div class="c-tlBox_proInfo"><p><NuxtLink :to="`/purchase/${r.id}`">{{ r.title }}</NuxtLink></p></div></div>
      </li>
    </ul>
  </div>

  <div class="c-tlBox_list" id="c-tlBox_his" :class="{ 'is-show': box === 'rec' }">
    <h2><i class="icon-arr-dr layui-icon" @click="box = ''">&#xe65a;</i><span>推荐产品</span></h2>
    <ul id="c-tlBox_hisLst">
      <li v-for="r in recList" :key="r.id">
        <div class="c-tlBox_pro">
          <div class="c-tlBox_proImg"><img v-if="r._img" :src="r._img" :alt="r.sku" loading="lazy" decoding="async"></div>
          <div class="c-tlBox_proInfo">
            <p><NuxtLink :to="`/goods/${r.goods_id || r.id}`">{{ r.sku }}</NuxtLink></p>
            <p><span class="text-muted">库存：</span><span class="text-danger">{{ r.stock ?? '--' }}</span></p>
          </div>
        </div>
      </li>
    </ul>
  </div>

  <div class="c-tlBox_list" id="c-tlBox_his1" :class="{ 'is-show': box === 'hot' }">
    <h2><i class="icon-arr-dr layui-icon" @click="box = ''">&#xe65a;</i><span>热销产品</span></h2>
    <ul id="c-tlBox_hisLst">
      <li v-for="r in hotSale" :key="r.id">
        <div class="c-tlBox_pro">
          <div class="c-tlBox_proImg"><img v-if="r._img" :src="r._img" :alt="r.sku" loading="lazy" decoding="async"></div>
          <div class="c-tlBox_proInfo">
            <p><NuxtLink :to="`/goods/${r.id}`">{{ r.sku }}</NuxtLink></p>
            <p><span class="text-muted">库存：</span><span class="text-danger">{{ r.stock ?? '--' }}</span></p>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
usePageCss('goods_cate', 'index')
const route = useRoute()
const router = useRouter()
const id = computed(() => {
  const n = Number(route.params.id)
  return Number.isFinite(n) ? n : 0
})
const isAll = computed(() => !id.value)

const cateInfo = ref<any>(null)
const firstCates = ref<any[]>([])
const subCates = ref<any[]>([])
const SUB_PREVIEW = 12
const subExpanded = ref(false)
const subVisible = computed(() => (subExpanded.value ? subCates.value : subCates.value.slice(0, SUB_PREVIEW)))
const subMoreCount = computed(() => Math.max(0, subCates.value.length - SUB_PREVIEW))
const brands = ref<any[]>([])
const sellers = ref<any[]>([])
const attrs = ref<any[]>([])
// 产地维度只保留规格项「品牌归属地」（原 sp_goods.shudi 那套已下线）
const BRAND_ORIGIN_TITLES = ['品牌归属地', '品牌属地']
// 「品牌」筛选项（后台「商品规格」页该分类模板里的品牌规格项；每值带绑定的 seller_id）
const brandItem = ref<any>(null)
// 动态筛选计数（立创式）：itemId -> { valId: count }，由 /api/webCate/goods 返回
const facets = ref<Record<string, Record<string, number>> | null>(null)
const recList = ref<any[]>([])
const hotSale = ref<any[]>([])
const purchaselist = ref<any[]>([])
const supplylist = ref<any[]>([])
const cateId = ref(0)
const oneNum = ref(0)

const list = ref<any[]>([])
const total = ref(0)
const loading = ref(false)
const lastPage = ref(1)
/* 商品展示模块锚点：翻页后滚动到这里而不是回到页首 */
const listRef = ref<HTMLElement | null>(null)

const viewMode = ref<'grid' | 'table'>('grid')
const zhedieOpen = ref(false)
const toolboxOpen = ref(false)
const box = ref('')
const resKeyword = ref('')
const priceForm = reactive({ minprice: '', maxprice: '', bnum: '' })
const qty = reactive<Record<number, number>>({})
const priceTip = ref(0)
/* 各筛选分组的搜索关键词（对齐 test 站卡片内的搜索框） */
const groupKw = reactive<Record<string, string>>({})

/* 卡片「更多」：打开快速筛选弹窗并定位到该筛选项（对齐立创；key 与弹窗分栏键一致） */
const quickOpen = ref(false)
const quickFocusKey = ref('')
function openQuick(key: string) {
  quickFocusKey.value = key
  quickOpen.value = true
}
/* 弹窗「应用筛选」：一次性写入品牌（供应商 id 多选）/属性筛选 */
function onQuickApply(p: { attrMap: Record<string, string[]>; brandIds: number[] }) {
  quickOpen.value = false
  const cur: Record<string, string[]> = {}
  for (const [k, list] of Object.entries(p.attrMap || {})) {
    if (Array.isArray(list) && list.length) cur[k] = [...list]
  }
  pushQuery({
    brand_id: 0,
    seller_id: (p.brandIds || []).filter((x) => Number(x) > 0).join(','),
    attr: buildAttrStr(cur),
    page: 1
  })
}

function filterBy(list: any[], kw: string, key: string) {
  const k = String(kw || '').trim().toLowerCase()
  if (!k) return list || []
  return (list || []).filter((it) => String(it?.[key] ?? '').toLowerCase().includes(k))
}

/* 按 name 字母 A-Z 排序：拉丁字母在前、中文/其他在后，大小写不敏感，数字按数值比较 */
function sortByName(list: any[]) {
  return [...(list || [])].sort((a, b) => {
    const x = String(a?.name ?? '').trim()
    const y = String(b?.name ?? '').trim()
    if (!x) return 1
    if (!y) return -1
    return x.localeCompare(y, 'en', { sensitivity: 'base', numeric: true })
  })
}

// 规格值不再截断成固定 8 个：卡片里**首屏渲染 CARD_CHUNK 个，滚到底部自动追加**，
// 可以一直往下拉（478 线对板针座有 5678 个规格值、单项最多 1000 个，全量渲染会把页面撑到 1.3MB+）
const CARD_CHUNK = 30
const cardLimit = reactive<Record<string, number>>({})
function cardShown(key: string, list: any[]) {
  return list.slice(0, cardLimit[key] ?? CARD_CHUNK)
}
function onCardScroll(e: Event, key: string) {
  const el = e.target as HTMLElement
  if (!el) return
  if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
    cardLimit[key] = (cardLimit[key] ?? CARD_CHUNK) + CARD_CHUNK
  }
}
// 搜索词变了就回到首屏数量
watch(groupKw, () => {
  Object.keys(cardLimit).forEach((k) => delete cardLimit[k])
}, { deep: true })

// 立创式动态筛选：facets 存在时用「满足其余全部条件」的商品数覆盖后端给的静态计数。
function displayValues(a: any) {
  const list = filterBy(a.values, groupKw['attr' + a.id], 'value')
  const fac = facets.value && facets.value[String(a.id)]
  if (!fac) return list
  return list.map((v: any) => ({ ...v, count: Number(fac[String(v.id)] ?? 0) }))
}
// 某选项在当前条件下不可选（无商品；已选中的保留可点，便于取消）
function isAttrOff(a: any, v: any) {
  if (isAttrOn(a.id, v.id)) return false
  return v.count != null && Number(v.count) <= 0
}
function onAttrClick(a: any, v: any) {
  if (isAttrOff(a, v)) return
  toggleAttr(a, v)
}
// 卡片里**不展示无商品的选项**（灰色无值的一律清掉，省得刷一屏恒灰的值）；
// 已选中的例外——留着才点得掉。要看到全部值（含无货的）走卡片右上「更多」→ 快速筛选弹窗，
// 弹窗里有「隐藏不可选」开关可切换。
function cardAttrValues(a: any) {
  return displayValues(a).filter((v: any) => isAttrOn(a.id, v.id) || Number(v?.count ?? 0) > 0)
}
// 某规格项在卡片里一个可用值都没有 → 整项隐藏（不再出现"整栏全灰"的卡片）
const visibleAttrs = computed(() => attrs.value.filter((a: any) => cardAttrValues(a).length > 0))
function shownAttrValues(a: any) {
  return cardShown('attr' + a.id, cardAttrValues(a))
}

/* ---- 品牌：URL 用 seller_id（逗号串，多选）；列表来自本分类有商品的供应商（同名供应商合并成一条） ---- */
const selectedSellerIds = computed<string[]>(() =>
  String(route.query.seller_id || '').split(',').map((s) => s.trim()).filter(Boolean)
)
// 一个品牌条目可能对应多个供应商（同名合并），筛选时整组一起勾/取消
function brandIds(v: any): string[] {
  const raw = Array.isArray(v?.seller_ids) && v.seller_ids.length ? v.seller_ids : [v?.seller_id]
  return raw.map((x: any) => String(x)).filter((x: string) => x && x !== '0')
}
// 卡片里首屏 30 个、滚到底自动追加（后端已按商品数从多到少排）；
// 与规格值同一口径：无商品的品牌清掉（已选中的留着，便于取消），整卡都没货的就不再显示
const brandCardValues = computed(() =>
  filterBy(brandItem.value?.values || [], groupKw.brand, 'value')
    .filter((v: any) => isSellerOn(v) || Number(v?.count || 0) > 0)
)
const shownBrandValues = computed(() => cardShown('brand', brandCardValues.value))
// 搜索品牌时不隐藏整卡（否则搜不到就没了搜索框）
const brandCardVisible = computed(() =>
  !!brandItem.value && (brandCardValues.value.length > 0 || !!String(groupKw.brand || '').trim())
)
function isSellerOn(v: any) {
  return brandIds(v).some((id) => selectedSellerIds.value.includes(id))
}
// 该分类下没有商品 → 标灰不可点（已选中的保留可点，便于取消）
function isSellerOff(v: any) {
  if (isSellerOn(v)) return false
  return Number(v?.count || 0) <= 0
}
function onBrandClick(v: any) {
  const ids = brandIds(v)
  if (!ids.length || isSellerOff(v)) return
  const has = ids.some((id) => selectedSellerIds.value.includes(id))
  const cur = has
    ? selectedSellerIds.value.filter((x) => !ids.includes(x))
    : [...selectedSellerIds.value, ...ids.filter((id) => !selectedSellerIds.value.includes(id))]
  pushQuery({ seller_id: cur.join(','), page: 1 })
}
// 移除整组（同名供应商一起移除）
function removeBrand(v: any) {
  const ids = brandIds(v)
  pushQuery({ seller_id: selectedSellerIds.value.filter((x) => !ids.includes(x)).join(','), page: 1 })
}
// chips：每个已选品牌一条（不是每个供应商一条）
const selectedBrands = computed(() => (brandItem.value?.values || []).filter((v: any) => isSellerOn(v)))

const page = computed(() => Number(route.query.page || 1))
const sortname = computed(() => String(route.query.sortname || 'comprehensive'))
const sorttype = computed(() => String(route.query.sorttype || 'desc'))
const filters = computed(() => ({
  brand_id: Number(route.query.brand_id || 0),
  seller_id: String(route.query.seller_id || ''),
  minprice: Number(route.query.minprice || 0),
  maxprice: Number(route.query.maxprice || 0),
  bnum: Number(route.query.bnum || 0),
  stock: Number(route.query.stock || 0)
}))

const hasFilters = computed(() => !!(filters.value.brand_id || selectedSellerIds.value.length || Object.keys(selectedAttrMap.value).length))
const brandName = computed(() => brands.value.find((b) => Number(b.id) === filters.value.brand_id)?.name || '')

/* 排序（可升/降序，带箭头） */
const sortOptions = [
  { name: 'comprehensive', label: '综合' },
  { name: 'sales', label: '销量' },
  { name: 'views', label: '浏览量' },
  { name: 'id', label: '时间' }
]
/* 筛选标签（点击=按该标记筛选，再次点击取消） */
const tagFilters = [
  { name: 'is_recommend', label: '推荐' },
  { name: 'is_new', label: '新品' },
  { name: 'is_free', label: '免费赠送' },
  { name: 'is_discount', label: '促销打折' }
]

// 属性筛选：URL 里以 attr=itemId:v1|v2,itemId2:v3 形式保存（同参数多值=OR）
const selectedAttrMap = computed<Record<string, string[]>>(() => {
  const raw = String(route.query.attr || '')
  const out: Record<string, string[]> = {}
  if (!raw) return out
  for (const seg of raw.split(',')) {
    const [k, vs] = seg.split(':')
    if (!k || !vs) continue
    const list = vs.split('|').filter(Boolean)
    if (list.length) out[k] = list
  }
  return out
})
const selectedAttrChips = computed(() => {
  const out: Array<{ itemId: string; valId: string; title: string; item: string }> = []
  for (const [itemId, valIds] of Object.entries(selectedAttrMap.value)) {
    const a = attrs.value.find((x) => String(x.id) === itemId)
    for (const valId of valIds) {
      const v = a?.values?.find((vv: any) => String(vv.id) === valId)
      out.push({ itemId, valId, title: a?.title || '属性', item: v?.value || '' })
    }
  }
  return out
})
function isAttrOn(itemId: any, valId: any) {
  return (selectedAttrMap.value[String(itemId)] || []).includes(String(valId))
}
function toggleAttr(a: any, v: any) {
  const cur: Record<string, string[]> = {}
  for (const [k, list] of Object.entries(selectedAttrMap.value)) cur[k] = [...list]
  const key = String(a.id)
  const vid = String(v.id)
  const list = cur[key] ? [...cur[key]] : []
  const idx = list.indexOf(vid)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(vid)
  if (list.length) cur[key] = list
  else delete cur[key]
  pushQuery({ attr: buildAttrStr(cur), page: 1 })
}
function removeAttrVal(itemId: string, valId: string) {
  const cur: Record<string, string[]> = {}
  for (const [k, list] of Object.entries(selectedAttrMap.value)) cur[k] = [...list]
  const list = (cur[itemId] || []).filter((x) => x !== valId)
  if (list.length) cur[itemId] = list
  else delete cur[itemId]
  pushQuery({ attr: buildAttrStr(cur), page: 1 })
}
function buildAttrStr(map: Record<string, string[]>) {
  return Object.entries(map)
    .filter(([, list]) => list.length)
    .map(([k, list]) => `${k}:${list.join('|')}`)
    .join(',')
}

function priceOf(g: any): number {
  const n = Number(g?.pricex ?? g?.price ?? 0)
  return Number.isFinite(n) ? n : 0
}
/* 清仓角标：只取数字部分（7折 → 7） */
function rateNum(text: any): string {
  return String(text || '').replace(/折/g, '').trim()
}
/* 品牌 / 包装：列表接口字段可能缺失，做了兜底 */
function brandOf(g: any): string {
  return String(g?.sellername || g?.brand_name || g?.bname || '').trim()
}
function packOf(g: any): string {
  const bzs = g?.bzs ? `${g.bzs}PCS/` : ''
  const bzdw = String(g?.bzdw || '').trim()
  return bzdw ? bzdw : ''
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
  const cur = Number(qty[g.id] || 0)
  qty[g.id] = cur + 1
}
function decQty(g: any) {
  const min = Number(g.moq || 1)
  const cur = Number(qty[g.id] || min)
  qty[g.id] = cur <= min ? min : cur - 1
}

function applyMeta(d: any) {
  cateInfo.value = d.cateInfo || null
  firstCates.value = d.first_cate_list || []
  subCates.value = d.second_level_cate_list || []
  subExpanded.value = false
  // 品牌/供应商不再截断（对齐立创：候选值全部可筛）；列表本身可滚动，仅保留一个安全上限防极端卡顿
  // 品牌按字母 A-Z 展示（拉丁字母在前、中文等在后；大小写不敏感，含数字按数值比）
  brands.value = sortByName(d.gblist || []).slice(0, 500)
  sellers.value = (d.gslist || []).slice(0, 500)
  // 品牌项由后端单独标出（is_brand）：它筛的是 seller_id（供应商），不是规格值 id
  const arrList = Array.isArray(d.arrlist) ? d.arrlist : []
  brandItem.value = arrList.find((a: any) => a.is_brand || a.title === '品牌') || null
  const specs = arrList.filter((a: any) => !(a.is_brand || a.title === '品牌'))
  const originIdx = specs.findIndex((a: any) => BRAND_ORIGIN_TITLES.includes(String(a?.title || '')))
  if (originIdx > 0) specs.unshift(...specs.splice(originIdx, 1))
  attrs.value = specs
  cateId.value = Number(d.cate_id || 0)
  oneNum.value = Number(d.oneNum || 0)
  recList.value = (d.rec || []).map((r: any) => ({ ...r, _img: firstImage(r.slider_image) }))
  hotSale.value = (d.hotSale || []).map((r: any) => ({ ...r, _img: firstImage(r.slider_image) }))
  purchaselist.value = d.purchaselist || []
  supplylist.value = d.supplylist || []
  useHead({ title: `${cateInfo.value?.name || (isAll.value ? '全部产品' : '商品分类')} - 电子元器件之家` })
}

async function loadMeta() {
  const key = 'M:' + id.value
  const hit = cacheGet(key)
  if (hit) {
    applyMeta(hit)
    return
  }
  try {
    const d = await apiGet<any>('/api/webCate/index', { id: id.value, level: 1, limit: 20 })
    cacheSet(key, d)
    applyMeta(d)
  } catch {
    /* ignore */
  }
}

function buildGoodsParams() {
  const params: Record<string, any> = {
    id: id.value,
    page: page.value,
    limit: 42,
    sortname: sortname.value,
    sorttype: sorttype.value,
    isxian: Number(route.query.isxian || 0),
    ...filters.value
  }
  const utObj: Record<string, any> = {}
  for (const [itemId, valIds] of Object.entries(selectedAttrMap.value)) {
    const a = attrs.value.find((x) => String(x.id) === itemId)
    if (!a) continue
    const names: string[] = []
    const ids: string[] = []
    for (const valId of valIds) {
      const v = a?.values?.find((vv: any) => String(vv.id) === valId)
      if (!v) continue
      names.push(v.value)
      // 面板项的 id 可能与商品落库的 val_id 分属「本模板 / 父模板」两份同项，
      // 后端已归好等价 id 集合（v.ids），一起提交才能命中商品。
      const eq = Array.isArray(v.ids) && v.ids.length ? v.ids : [String(v.id)]
      for (const one of eq) ids.push(String(one))
    }
    if (ids.length) utObj[itemId] = { title: [a.title], name: names, id: ids }
  }
  if (Object.keys(utObj).length) params.ut = JSON.stringify(utObj)
  return params
}

function applyGoods(d: any) {
  const p = d?.list
  list.value = p?.data || []
  total.value = p?.total || 0
  lastPage.value = p?.last_page || 1
  facets.value = d?.facets?.attrs || null
  for (const g of list.value) {
    g._img = firstImage(g.slider_image)
    if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1)
  }
}

// 按 URL 缓存响应（模块级，跨页面卸载复用）：浏览器前进/后退命中缓存即可秒回，不再闪加载
async function loadGoods() {
  const key = 'G:' + route.fullPath
  const hit = cacheGet(key)
  if (hit) {
    applyGoods(hit)
    return
  }
  loading.value = true
  try {
    const d = await apiGet<any>('/api/webCate/goods', buildGoodsParams())
    cacheSet(key, d)
    applyGoods(d)
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function cateLink(patch: Record<string, any> = {}) {
  const q: Record<string, any> = { ...route.query, ...patch }
  Object.keys(q).forEach((k) => {
    if (q[k] === 0 || q[k] === '' || q[k] == null) delete q[k]
  })
  return { path: route.path, query: q }
}

function pushQuery(patch: Record<string, any>) {
  router.push(cateLink(patch))
}

/* 点击排序：未选中→默认降序；已选中→切换升/降序 */
function setSort(name: string) {
  if (name === 'price') {
    togglePrice()
    return
  }
  const nextType = sortname.value === name && sorttype.value === 'desc' ? 'asc' : 'desc'
  pushQuery({ sortname: name, sorttype: nextType, page: 1 })
}
function togglePrice() {
  const next = sortname.value === 'price' && sorttype.value === 'asc' ? 'desc' : 'asc'
  pushQuery({ sortname: 'price', sorttype: next, page: 1 })
}
/* 标记筛选（推荐/新品/免费/促销）：再次点击取消，回到综合 */
function toggleTag(name: string) {
  pushQuery({ sortname: sortname.value === name ? 'comprehensive' : name, page: 1 })
}
function toggleBrand(v: number) {
  pushQuery({ brand_id: filters.value.brand_id === v ? 0 : v, page: 1 })
}
function toggleStock(e: Event) {
  pushQuery({ stock: (e.target as HTMLInputElement).checked ? 1 : 0, page: 1 })
}
function applyPrice() {
  pushQuery({
    minprice: Number(priceForm.minprice || 0),
    maxprice: Number(priceForm.maxprice || 0),
    bnum: Number(priceForm.bnum || 0),
    page: 1
  })
}
function resetPrice() {
  priceForm.minprice = ''
  priceForm.maxprice = ''
  priceForm.bnum = ''
  pushQuery({ minprice: 0, maxprice: 0, bnum: 0, page: 1 })
}
function resetFilters() {
  priceForm.minprice = ''
  priceForm.maxprice = ''
  priceForm.bnum = ''
  pushQuery({ brand_id: 0, seller_id: 0, attr: 0, minprice: 0, maxprice: 0, bnum: 0, page: 1 })
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  pushQuery({ page: p })
  if (import.meta.client && listRef.value) {
    const top = listRef.value.getBoundingClientRect().top + window.pageYOffset - 76
    window.scrollTo({ top, behavior: 'smooth' })
  }
}
function searchInResult() {
  const kw = resKeyword.value.trim()
  if (kw) router.push({ path: '/search', query: { keyword: kw } })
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

// 面板与商品列表相互独立，可并发请求（带筛选时 ut 依赖面板的 attrs，需先取面板）
if (Object.keys(selectedAttrMap.value).length) {
  await loadMeta()
  await loadGoods()
} else {
  await Promise.all([loadMeta(), loadGoods()])
}

// 只在分类 id 变化时重拉面板（品牌/产地规格/规格项），筛选/翻页只重拉列表，
// 避免每次点筛选都重建整个筛选面板（数百节点）造成卡顿。
let __lastCateId = id.value
watch(
  () => route.fullPath,
  async () => {
    if (id.value !== __lastCateId) {
      __lastCateId = id.value
      await loadMeta()
    }
    await loadGoods()
  }
)
</script>

<style scoped>
/* ===== 页面标题 ===== */
.ct-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 6px 2px 14px;
}
.ct-head__main {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.ct-head__title {
  margin: 0;
  color: var(--c-ink);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.ct-head__count {
  color: var(--c-label);
  font-size: 13px;
}
.ct-head__count b {
  color: var(--c-accent);
  font-size: 15px;
}
/* 子分类：默认只显示前 N 个，多行换行，其余按需展开 */
.ct-head__subs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ct-sub {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-sub .num {
  color: var(--c-label);
  font-size: 11px;
}
.ct-sub:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.ct-sub.is-on {
  background: var(--c-accent);
  color: #fff;
}
.ct-sub.is-on .num {
  color: rgba(255, 255, 255, 0.82);
}
.ct-sub-more {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 12px;
  border: 1px dashed var(--c-accent);
  border-radius: var(--r-pill);
  background: transparent;
  color: var(--c-accent);
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-sub-more:hover {
  background: var(--c-accent-soft);
}
.ct-sub-more svg {
  transition: transform 0.2s ease;
}
.ct-sub-more svg.is-up {
  transform: rotate(180deg);
}

/* ===== 粘性工具栏 ===== */
.ct-toolbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 10px 16px;
  border-radius: var(--r-md);
  background: rgba(255, 255, 255, 0.94);
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
  backdrop-filter: saturate(1.6) blur(10px);
}
.ct-toolbar__sort {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.ct-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 13.5px;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-pill:hover {
  background: var(--c-line-2);
  color: var(--c-ink-2);
}
.ct-pill.is-on {
  background: var(--c-accent);
  color: #fff;
}
.ct-pill__arrow {
  width: 12px;
  height: 12px;
  opacity: 0.45;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.ct-pill.is-on .ct-pill__arrow {
  opacity: 1;
}
.ct-pill__arrow.is-asc {
  transform: rotate(180deg);
}
.ct-toolbar__tools {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.ct-tag {
  height: 30px;
  padding: 0 14px;
  border: 1px solid #ffe0c2;
  border-radius: var(--r-pill);
  background: var(--c-warn-soft);
  color: #d46b08;
  font-size: 13px;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-tag.is-on {
  background: var(--c-warn);
  border-color: var(--c-warn);
  color: #fff;
}
.ct-switch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  user-select: none;
}
.ct-switch input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
.ct-switch__track {
  position: relative;
  width: 36px;
  height: 20px;
  border-radius: var(--r-pill);
  background: var(--c-line);
  transition: background 0.2s ease;
}
.ct-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease;
}
.ct-switch.is-on .ct-switch__track {
  background: var(--c-accent);
}
.ct-switch.is-on .ct-switch__thumb {
  transform: translateX(16px);
}
.ct-switch__label {
  color: var(--c-muted);
  font-size: 13px;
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
.ct-search {
  position: relative;
  display: flex;
  align-items: center;
  width: 230px;
  height: 36px;
  padding: 0 10px 0 13px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: #fff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.ct-search:hover {
  border-color: #bcd6f0;
}
.ct-search:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.ct-search__ico {
  flex: 0 0 auto;
  width: 15px;
  height: 15px;
  color: var(--c-label);
  transition: color 0.2s ease;
}
.ct-search:focus-within .ct-search__ico {
  color: var(--c-accent);
}
.ct-search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 8px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 13px;
}
.ct-search input::placeholder {
  color: #a7b4c4;
}
.ct-search__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 50%;
  background: var(--c-line-2);
  color: var(--c-muted);
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-search__clear:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.ct-search__clear svg {
  width: 12px;
  height: 12px;
}

/* ===== 主体：筛选在上、列表在下（上下布局，对齐 test 站） ===== */
.ct-body {
  display: block;
}

/* ===== 顶部筛选区 ===== */
.ct-filters {
  position: relative;
  display: block;
  margin-bottom: 16px;
  padding: 14px 16px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.ct-filters__head {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin-bottom: 10px;
  color: var(--c-ink);
  font-size: 14px;
  font-weight: 700;
}
.ct-filters__head > span { margin-right: auto; }
/* 筛选卡片：宽度自适应（200~300px），整行横向滚动 */
.ct-filters__row {
  display: flex;
  flex-wrap: nowrap;
  align-items: stretch;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 4px;
}
.ct-filters__row::-webkit-scrollbar {
  height: 5px;
}
.ct-filters__row::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: var(--c-line);
}
.ct-filters__clear {
  border: 0;
  background: transparent;
  color: var(--c-accent);
  font-size: 12.5px;
  cursor: pointer;
}
.ct-filters__empty {
  flex: 0 0 100%;
  width: 100%;
  margin: 0;
  color: var(--c-label);
  font-size: 12.5px;
}
.ct-group {
  display: flex;
  flex-direction: column;
  flex: 1 1 200px;
  min-width: 200px;
  max-width: 300px;
  padding: 10px 12px;
  border: 1px solid #dfd9d9;
  border-radius: 10px;
  background: #fcfcfc;
}
.ct-group__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}
.ct-group__head svg {
  width: 13px;
  height: 13px;
  color: var(--c-label);
  transition: transform 0.24s ease;
}
.ct-group.is-open .ct-group__head svg {
  transform: rotate(180deg);
}
.ct-group__body {
  padding: 10px 0 0;
}
.ct-group__title {
  margin: 0 0 8px;
  color: var(--c-ink);
  font-size: 13.5px;
  font-weight: 700;
}
.ct-group__search {
  position: relative;
  margin-bottom: 8px;
}
.ct-group__search input {
  width: 100%;
  height: 32px;
  padding: 0 30px 0 10px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: #fff;
  color: var(--c-ink-2);
  font-size: 13px;
  outline: 0;
}
.ct-group__search input:focus {
  border-color: var(--c-accent);
}
.ct-group__search svg {
  position: absolute;
  right: 9px;
  top: 50%;
  width: 14px;
  height: 14px;
  transform: translateY(-50%);
  color: var(--c-label);
  pointer-events: none;
}
.ct-group__list {
  flex: 1 1 auto;
  max-height: 190px;
  overflow-y: auto;
}
.ct-group__list::-webkit-scrollbar {
  width: 4px;
}
.ct-group__list::-webkit-scrollbar-thumb {
  border-radius: 2px;
  background: var(--c-line);
}
/* 规格值：一行多列，宽度自适应（去掉计数后一屏可看更多数据） */
.ct-group--opts .ct-group__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
  gap: 2px 4px;
  align-content: start;
  max-height: 210px;
}
.ct-group--opts .ct-opt-row {
  padding: 5px 8px;
}
/* 品牌：名称可能较长，两列自适应 */
.ct-group:not(.ct-group--opts) .ct-group__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 2px 4px;
  align-content: start;
}
.ct-opt-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.ct-opt-row:hover {
  background: var(--c-bg);
  color: var(--c-accent);
}
/* 当前条件下无商品的选项：保留展示但标灰、不可点（对齐参考站的 "-"） */
.ct-opt-row.is-off {
  opacity: 0.4;
  cursor: not-allowed;
}
.ct-opt-row.is-off:hover {
  background: none;
  color: inherit;
}
.ct-opt-row.is-on {
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}
.ct-opt-row input[type='checkbox'] {
  width: 14px;
  height: 14px;
}
.ct-opt-row__tick {
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  border: 1px solid var(--c-line, #dcdfe6);
  border-radius: 3px;
  position: relative;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.ct-opt-row.is-on .ct-opt-row__tick {
  background: var(--c-accent);
  border-color: var(--c-accent);
}
.ct-opt-row.is-on .ct-opt-row__tick::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 3px;
  height: 7px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.ct-opt-row__val {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ct-opt-row__num {
  flex: 0 0 auto;
  color: var(--c-label, #9aa0aa);
  font-size: 12px;
  font-style: normal;
}
.ct-opt-row.is-on .ct-opt-row__num {
  color: var(--c-accent);
}
/* 规格值折叠：展开/收起按钮 */
/* 卡片头：标题 + 「更多」（打开快速筛选弹窗并定位到该筛选项，对齐立创） */
.ct-group__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.ct-group__bar .ct-group__title {
  margin: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ct-group__more {
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--c-accent);
  font-size: 12.5px;
  line-height: 1;
  cursor: pointer;
}
.ct-group__more:hover {
  text-decoration: underline;
}
.ct-opt-row__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ct-group__empty {
  margin: 6px 0 0;
  color: var(--c-label);
  font-size: 12.5px;
  text-align: center;
}
.ct-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ct-opt {
  padding: 4px 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: #fff;
  color: #646a73;
  font-size: 13px;
  line-height: 20px;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-opt:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.ct-opt.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.ct-range {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.ct-range input,
.ct-range__full {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-ink-2);
  font-size: 13px;
  outline: 0;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-range input:focus,
.ct-range__full:focus {
  border-color: var(--c-accent);
  background: #fff;
}
.ct-range__sep {
  color: var(--c-line);
}
.ct-range__full {
  margin-bottom: 8px;
}
.ct-range__acts {
  display: flex;
  gap: 8px;
}
.ct-range__acts .ct-btn {
  flex: 1 1 0;
  height: 32px;
}

/* 供应商下拉 */
.ct-picker {
  position: relative;
}
.ct-picker__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-ink-2);
  font-size: 13px;
  cursor: pointer;
}
.ct-picker__trigger .is-ph {
  color: var(--c-label);
}
.ct-picker__trigger svg {
  width: 13px;
  height: 13px;
  color: var(--c-label);
}
.ct-picker__panel {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 40;
  padding: 10px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: #fff;
  box-shadow: 0 14px 36px rgba(15, 23, 42, 0.14);
}
.ct-picker__search {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  margin-bottom: 8px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.ct-picker__search svg {
  width: 13px;
  height: 13px;
  color: var(--c-label);
}
.ct-picker__search input {
  flex: 1 1 auto;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 13px;
}
.ct-picker__list {
  max-height: 220px;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-y: auto;
}
.ct-picker__item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 13px;
  cursor: pointer;
}
.ct-picker__item:hover {
  background: var(--c-bg);
}
.ct-picker__item.is-on {
  color: var(--c-accent);
  font-weight: 600;
}
.ct-picker__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ct-picker__empty {
  padding: 14px 0;
  color: var(--c-label);
  font-size: 12.5px;
  text-align: center;
}

/* ===== 右侧商品区 ===== */
.ct-main {
  min-width: 0;
}
.ct-main.is-busy .ct-grid,
.ct-main.is-busy .ct-list {
  opacity: 0.45;
  transition: opacity 0.15s ease;
}
/* 无图占位（避免 src="" 触发对当前页面的无效请求） */
.ct-noimg {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--c-label, #9aa0aa);
  font-size: 12px;
  background: var(--c-bg, #f7f8fa);
}
.ct-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}
.ct-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border: 1px solid #cfe8ff;
  border-radius: var(--r-pill);
  background: var(--c-accent-soft);
  color: #055888;
  font-size: 13px;
  line-height: 18px;
}
.ct-chip em {
  font-style: normal;
  color: var(--c-label);
  cursor: pointer;
}
.ct-chip em:hover {
  color: var(--c-accent);
}

/* 通用按钮 */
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

/* 库存点 */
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

/* 步进器 */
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

/* 价格 */
.ct-price {
  position: relative;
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
.ct-tip {
  position: absolute;
  left: 0;
  bottom: calc(100% + 8px);
  z-index: 30;
  min-width: 132px;
  padding: 8px 12px;
  border-radius: var(--r-sm);
  background: rgba(17, 24, 39, 0.94);
  color: #fff;
  font-size: 12px;
  white-space: nowrap;
}
.ct-tip::after {
  content: '';
  position: absolute;
  left: 16px;
  top: 100%;
  border: 5px solid transparent;
  border-top-color: rgba(17, 24, 39, 0.94);
}
.ct-tip__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  line-height: 20px;
}

/* ===== 列表视图（对齐立创 list.szlcsc.com） ===== */
.ct-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ct-list__head {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr) 132px 104px 132px 158px;
  align-items: center;
  gap: 16px;
  padding: 0 16px 8px;
  color: var(--c-label);
  font-size: 13px;
  font-weight: 600;
}
.ct-list__hc--info {
  grid-column: 1 / 3;
}
.ct-list__hc--acts {
  text-align: center;
}
.ct-row {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr) 132px 104px 132px 158px;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  transition: background 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
  content-visibility: auto;
  contain-intrinsic-size: 128px;
}
.ct-row:hover {
  background: var(--c-bg);
  border-color: var(--c-accent);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.07);
}
.ct-row__media {
  position: relative;
  display: block;
  width: 100px;
  height: 100px;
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
.ct-row__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  margin: 7px 0 0;
}
.ct-row__sku {
  color: var(--c-label);
  font-size: 12.5px;
}
.ct-row__sku b {
  color: var(--c-ink-2);
  font-family: var(--font-mono);
  font-weight: 600;
}
.ct-row__brand {
  padding: 1px 8px;
  border-radius: var(--r-xs);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 12px;
  white-space: nowrap;
}
.ct-row__pack {
  color: var(--c-label);
  font-size: 12.5px;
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
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
  content-visibility: auto;
  contain-intrinsic-size: 340px;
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
.ct-card__sub {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 6px 0 0;
}
.ct-card__sku {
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

/* 空态 */
.ct-empty {
  padding: 80px 0;
  color: var(--c-label);
  text-align: center;
}
.ct-empty svg {
  width: 42px;
  height: 42px;
  margin-bottom: 12px;
  color: var(--c-line);
}
.ct-empty p {
  margin: 0;
  font-size: 14px;
}

@media (max-width: 1280px) {
  .ct-list__head {
    display: none;
  }
  .ct-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px 14px;
  }
  .ct-row__media {
    flex: 0 0 auto;
    width: 88px;
    height: 88px;
  }
  .ct-row__info {
    flex: 1 1 240px;
  }
  .ct-row__qty {
    display: none;
  }
  .ct-row__acts {
    flex: 0 0 auto;
    flex-direction: row;
  }
}
@media (max-width: 1200px) {
  .ct-filters {
    position: static;
  }
}

/* 自营清仓标识（列表卡片） */
.ct-row__clr {
  margin: 3px 0 0;
  color: var(--c-hot);
  font-size: 11.5px;
  font-weight: 600;
}
.ct-row__clr s {
  margin-left: 4px;
  color: var(--c-label);
  font-weight: 400;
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
