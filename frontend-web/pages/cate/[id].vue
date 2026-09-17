<template>
  <div class="container box-height goods_cate">
    <!-- ===== 页面标题 ===== -->
    <header class="ct-head">
      <div class="ct-head__main">
        <h1 class="ct-head__title">{{ cateInfo?.name || (isAll ? '全部产品' : '商品分类') }}</h1>
        <span class="ct-head__count">共 <b class="num">{{ total }}</b> 个型号</span>
      </div>
      <div v-if="subCates.length" class="ct-head__subs">
        <NuxtLink
          v-for="vo in subCates"
          :key="vo.id"
          class="ct-sub"
          :class="{ 'is-on': Number(vo.id) === cateId }"
          :title="`${vo.name} (${vo.num})`"
          :to="`/cate/${vo.id}`"
        >
          {{ vo.name }}<span class="num">{{ vo.num }}</span>
        </NuxtLink>
      </div>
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
          @click="setSort(s.name, 'desc')"
        >{{ s.label }}</button>
        <button
          type="button"
          class="ct-pill ct-pill--price"
          :class="{ 'is-on': sortname === 'price' }"
          @click="togglePrice"
        >
          价格
          <svg class="ct-pill__arrow" :class="{ 'is-desc': sortname === 'price' && sorttype === 'desc' }" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div class="ct-toolbar__tools">
        <button
          type="button"
          class="ct-tag"
          :class="{ 'is-on': zhedieOpen }"
          @click="zhedieOpen = !zhedieOpen"
        >有代替品</button>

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
      <!-- ===== 左侧：筛选抽屉 ===== -->
      <aside class="ct-filters">
        <div class="ct-filters__head">
          <span>筛选条件</span>
          <button v-if="hasFilters || filters.minprice || filters.maxprice || filters.bnum" type="button" class="ct-filters__clear" @click="resetFilters">清空</button>
        </div>

        <!-- 价格 / 数量 -->
        <section class="ct-group" :class="{ 'is-open': openGroups.price }">
          <button type="button" class="ct-group__head" @click="toggleGroup('price')">
            <span>价格 / 需求数量</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <div v-show="openGroups.price" class="ct-group__body">
            <div class="ct-range">
              <input v-model="priceForm.minprice" type="text" placeholder="最低价">
              <span class="ct-range__sep">—</span>
              <input v-model="priceForm.maxprice" type="text" placeholder="最高价">
            </div>
            <input v-model="priceForm.bnum" class="ct-range__full" type="text" placeholder="需求数量">
            <div class="ct-range__acts">
              <button type="button" class="ct-btn ct-btn--primary" @click="applyPrice">应用</button>
              <button type="button" class="ct-btn" @click="resetPrice">重置</button>
            </div>
          </div>
        </section>

        <!-- 品牌 -->
        <section v-if="brands.length" class="ct-group" :class="{ 'is-open': openGroups.brand }">
          <button type="button" class="ct-group__head" @click="toggleGroup('brand')">
            <span>品牌</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <div v-show="openGroups.brand" class="ct-group__body">
            <div class="ct-pills">
              <NuxtLink
                v-for="b in brands"
                :key="b.id"
                class="ct-opt"
                :class="{ 'is-on': filters.brand_id === b.id }"
                :to="cateLink({ brand_id: filters.brand_id === b.id ? 0 : b.id, page: 1 })"
              >{{ b.name }}</NuxtLink>
            </div>
          </div>
        </section>

        <!-- 供应商：带搜索的下拉 -->
        <section v-if="sellers.length" class="ct-group" :class="{ 'is-open': openGroups.seller }">
          <button type="button" class="ct-group__head" @click="toggleGroup('seller')">
            <span>供应商</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <div v-show="openGroups.seller" class="ct-group__body">
            <div class="ct-picker">
              <div class="ct-picker__trigger" @click="sellerOpen = !sellerOpen">
                <span :class="{ 'is-ph': !sellerName }">{{ sellerName || '选择供应商' }}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </div>
              <div v-show="sellerOpen" class="ct-picker__panel">
                <div class="ct-picker__search">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
                  <input v-model="sellerKw" type="text" placeholder="搜索供应商">
                </div>
                <ul class="ct-picker__list">
                  <li v-for="s in sellerFiltered" :key="s.id">
                    <label class="ct-picker__item" :class="{ 'is-on': filters.seller_id === s.id }">
                      <input type="checkbox" :checked="filters.seller_id === s.id" @change="toggleSeller(filters.seller_id === s.id ? 0 : s.id)">
                      <span class="ct-picker__name">{{ s.name }}</span>
                    </label>
                  </li>
                  <li v-if="!sellerFiltered.length" class="ct-picker__empty">没有匹配的供应商</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <!-- 产地 -->
        <section v-if="shudiList.length" class="ct-group" :class="{ 'is-open': openGroups.shudi }">
          <button type="button" class="ct-group__head" @click="toggleGroup('shudi')">
            <span>产地</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <div v-show="openGroups.shudi" class="ct-group__body">
            <div class="ct-pills">
              <NuxtLink
                v-for="s in shudiList"
                :key="s.id"
                class="ct-opt"
                :class="{ 'is-on': filters.shudi_id === s.id }"
                :to="cateLink({ shudi_id: filters.shudi_id === s.id ? 0 : s.id, page: 1 })"
              >{{ s.name }}</NuxtLink>
            </div>
          </div>
        </section>

        <!-- 属性筛选 -->
        <section v-for="a in attrs" :key="a.id" class="ct-group" :class="{ 'is-open': openGroups[a.id] }">
          <button type="button" class="ct-group__head" @click="toggleGroup(a.id)">
            <span>{{ a.title }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>
          <div v-show="openGroups[a.id]" class="ct-group__body">
            <div class="ct-pills">
              <a
                v-for="v in a.values"
                :key="v.id"
                href="javascript:;"
                class="ct-opt"
                :class="{ 'is-on': isAttrOn(a.id, v.id) }"
                @click="toggleAttr(a, v)"
              >{{ v.value }}</a>
            </div>
          </div>
        </section>

        <p v-if="!brands.length && !sellers.length && !shudiList.length && !attrs.length" class="ct-filters__empty">该分类暂无可筛选条件</p>
      </aside>

      <!-- ===== 右侧：商品列表 ===== -->
      <main class="ct-main">
        <!-- 已选条件 -->
        <div v-if="hasFilters || filters.minprice || filters.maxprice || filters.bnum" class="ct-chips">
          <span v-if="filters.brand_id" class="ct-chip">品牌：{{ brandName }}<em @click="toggleBrand(filters.brand_id)">×</em></span>
          <span v-if="filters.seller_id" class="ct-chip">供应商：{{ sellerName }}<em @click="toggleSeller(filters.seller_id)">×</em></span>
          <span v-if="filters.shudi_id" class="ct-chip">产地：{{ shudiName }}<em @click="toggleShudi(filters.shudi_id)">×</em></span>
          <span v-if="filters.minprice || filters.maxprice" class="ct-chip">
            价格：{{ filters.minprice || 0 }} - {{ filters.maxprice || '不限' }}
            <em @click="pushQuery({ minprice: 0, maxprice: 0, page: 1 })">×</em>
          </span>
          <span v-if="filters.bnum" class="ct-chip">
            需求数量：{{ filters.bnum }}
            <em @click="pushQuery({ bnum: 0, page: 1 })">×</em>
          </span>
          <span v-for="c in selectedAttrChips" :key="c.itemId" class="ct-chip">
            {{ c.title }}：{{ c.item }}<em @click="removeAttr(c.itemId)">×</em>
          </span>
        </div>

        <!-- 空态 -->
        <div v-if="!list.length" class="ct-empty">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
          <p>没有找到符合条件的商品</p>
        </div>

        <!-- 列表视图：卡片式 -->
        <div v-else-if="viewMode === 'table'" class="ct-list">
          <article v-for="g in list" :key="g.id" class="ct-row">
            <NuxtLink class="ct-row__media" :to="`/goods/${g.id}`">
              <img :src="firstImage(g.slider_image)" :alt="g.name" loading="lazy">
            </NuxtLink>

            <div class="ct-row__info">
              <NuxtLink class="ct-row__title" :to="`/goods/${g.id}`">{{ g.name }}</NuxtLink>
              <p class="ct-row__sku">料号：{{ g.sku || '—' }}</p>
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

        <!-- 网格视图 -->
        <div v-else class="ct-grid">
          <article v-for="g in list" :key="g.id" class="ct-card">
            <NuxtLink class="ct-card__media" :to="`/goods/${g.id}`">
              <span v-if="g.low" class="ct-card__low">{{ g.low }}</span>
              <img :src="firstImage(g.slider_image)" :alt="g.name" loading="lazy">
            </NuxtLink>
            <div class="ct-card__body">
              <NuxtLink class="ct-card__title" :to="`/goods/${g.id}`">{{ g.name }}</NuxtLink>
              <p class="ct-card__sku">{{ g.sku || '—' }}</p>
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

  <!-- 侧边工具栏 -->
  <span v-show="!toolboxOpen" class="zhankai" @click="toolboxOpen = true">展<br>开</span>
  <div v-show="toolboxOpen" class="toolbox-unfold">
    <span class="js-hideIcn toolbox_hideIcn" @click="toolboxOpen = false"><i class="layui-icon">&#x1006;</i></span>
    <div class="toolbox-funs">
      <NuxtLink to="/cart" class="toolbox-funsItm" rel="nofollow">
        <i class="layui-icon c1">&#xe657;</i>
        <p>购物车</p>
      </NuxtLink>
      <NuxtLink to="/user" class="toolbox-funsItm" rel="nofollow">
        <i class="layui-icon c2">&#xe612;</i>
        <p>会员中心</p>
      </NuxtLink>
      <a href="javascript:void(0);" class="js-showZuji toolbox-funsItm" rel="nofollow" @click="box = box === 'supply' ? '' : 'supply'">
        <i class="layui-icon c3">&#xe705;</i>
        <p>供应信息</p>
      </a>
      <a href="javascript:void(0);" class="js-showZuji toolbox-funsItm" rel="nofollow" @click="box = box === 'purchase' ? '' : 'purchase'">
        <i class="layui-icon c4">&#xe62a;</i>
        <p>求购信息</p>
      </a>
      <a href="javascript:void(0);" class="js-showZuji toolbox-funsItm" rel="nofollow" @click="box = box === 'rec' ? '' : 'rec'">
        <i class="layui-icon c5">&#xe857;</i>
        <p>推荐产品</p>
      </a>
      <a href="javascript:void(0);" class="js-showZuji toolbox-funsItm" rel="nofollow" @click="box = box === 'hot' ? '' : 'hot'">
        <i class="layui-icon c5">&#xe756;</i>
        <p>热卖产品</p>
      </a>
    </div>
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
          <div class="c-tlBox_proImg"><img :src="firstImage(r.slider_image)" :alt="r.sku"></div>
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
          <div class="c-tlBox_proImg"><img :src="firstImage(r.slider_image)" :alt="r.sku"></div>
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
const brands = ref<any[]>([])
const sellers = ref<any[]>([])
const shudiList = ref<any[]>([])
const attrs = ref<any[]>([])
const recList = ref<any[]>([])
const hotSale = ref<any[]>([])
const purchaselist = ref<any[]>([])
const supplylist = ref<any[]>([])
const cateId = ref(0)
const oneNum = ref(0)

const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)

const viewMode = ref<'grid' | 'table'>('grid')
const zhedieOpen = ref(false)
const toolboxOpen = ref(false)
const box = ref('')
const resKeyword = ref('')
const priceForm = reactive({ minprice: '', maxprice: '', bnum: '' })
const qty = reactive<Record<number, number>>({})
const priceTip = ref(0)
const sellerOpen = ref(false)
const sellerKw = ref('')
const openGroups = reactive<Record<string, boolean>>({ price: true, brand: true })

function toggleGroup(key: string | number) {
  openGroups[key] = !openGroups[key]
}

const page = computed(() => Number(route.query.page || 1))
const sortname = computed(() => String(route.query.sortname || 'comprehensive'))
const sorttype = computed(() => String(route.query.sorttype || 'desc'))
const filters = computed(() => ({
  brand_id: Number(route.query.brand_id || 0),
  seller_id: Number(route.query.seller_id || 0),
  shudi_id: Number(route.query.shudi_id || 0),
  minprice: Number(route.query.minprice || 0),
  maxprice: Number(route.query.maxprice || 0),
  bnum: Number(route.query.bnum || 0),
  stock: Number(route.query.stock || 0)
}))

const hasFilters = computed(() => !!(filters.value.brand_id || filters.value.seller_id || filters.value.shudi_id || Object.keys(selectedAttrMap.value).length))
const brandName = computed(() => brands.value.find((b) => Number(b.id) === filters.value.brand_id)?.name || '')
const sellerName = computed(() => sellers.value.find((s) => Number(s.id) === filters.value.seller_id)?.name || '')
const shudiName = computed(() => shudiList.value.find((s) => Number(s.id) === filters.value.shudi_id)?.name || '')
const sellerFiltered = computed(() => {
  const kw = sellerKw.value.trim().toLowerCase()
  if (!kw) return sellers.value
  return sellers.value.filter((s) => String(s.name || '').toLowerCase().includes(kw))
})

const sortOptions = [
  { name: 'comprehensive', label: '综合' },
  { name: 'sales', label: '销量' },
  { name: 'views', label: '浏览量' },
  { name: 'id', label: '时间' },
  { name: 'is_recommend', label: '推荐' },
  { name: 'is_new', label: '新品' },
  { name: 'is_free', label: '免费赠送' },
  { name: 'is_discount', label: '促销打折' }
]

// 属性筛选：URL 里以 attr=itemId:valId,itemId:valId 形式保存
const selectedAttrMap = computed<Record<string, string>>(() => {
  const raw = String(route.query.attr || '')
  const out: Record<string, string> = {}
  if (!raw) return out
  for (const seg of raw.split(',')) {
    const [k, v] = seg.split(':')
    if (k && v) out[k] = v
  }
  return out
})
const selectedAttrChips = computed(() =>
  Object.entries(selectedAttrMap.value).map(([itemId, valId]) => {
    const a = attrs.value.find((x) => String(x.id) === itemId)
    const v = a?.values?.find((vv: any) => String(vv.id) === valId)
    return { itemId, valId, title: a?.title || '属性', item: v?.value || '' }
  })
)
function isAttrOn(itemId: any, valId: any) {
  return selectedAttrMap.value[String(itemId)] === String(valId)
}
function toggleAttr(a: any, v: any) {
  const cur = { ...selectedAttrMap.value }
  if (cur[String(a.id)] === String(v.id)) delete cur[String(a.id)]
  else cur[String(a.id)] = String(v.id)
  pushQuery({ attr: buildAttrStr(cur), page: 1 })
}
function removeAttr(itemId: string) {
  const cur = { ...selectedAttrMap.value }
  delete cur[itemId]
  pushQuery({ attr: buildAttrStr(cur), page: 1 })
}
function buildAttrStr(map: Record<string, string>) {
  return Object.entries(map).map(([k, v]) => `${k}:${v}`).join(',')
}

function priceOf(g: any): number {
  const n = Number(g?.pricex ?? g?.price ?? 0)
  return Number.isFinite(n) ? n : 0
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

async function loadMeta() {
  try {
    const d = await apiGet<any>('/api/webCate/index', { id: id.value, level: 1, limit: 20 })
    cateInfo.value = d.cateInfo || null
    firstCates.value = d.first_cate_list || []
    subCates.value = d.second_level_cate_list || []
    brands.value = (d.gblist || []).slice(0, 20)
    sellers.value = (d.gslist || []).slice(0, 20)
    shudiList.value = d.shudi || []
    attrs.value = Array.isArray(d.arrlist) ? d.arrlist : []
    cateId.value = Number(d.cate_id || 0)
    oneNum.value = Number(d.oneNum || 0)
    recList.value = d.rec || []
    hotSale.value = d.hotSale || []
    purchaselist.value = d.purchaselist || []
    supplylist.value = d.supplylist || []
    useHead({ title: `${cateInfo.value?.name || (isAll.value ? '全部产品' : '商品分类')} - 电子元器件之家` })
  } catch {
    /* ignore */
  }
}

async function loadGoods() {
  try {
    const params: Record<string, any> = {
      id: id.value,
      page: page.value,
      limit: 40,
      sortname: sortname.value,
      sorttype: sorttype.value,
      isxian: Number(route.query.isxian || 0),
      ...filters.value
    }
    const utObj: Record<string, any> = {}
    for (const [itemId, valId] of Object.entries(selectedAttrMap.value)) {
      const a = attrs.value.find((x) => String(x.id) === itemId)
      const v = a?.values?.find((vv: any) => String(vv.id) === valId)
      if (!a || !v) continue
      utObj[itemId] = { title: [a.title], name: [v.value], id: [String(v.id)] }
    }
    if (Object.keys(utObj).length) params.ut = JSON.stringify(utObj)
    const d = await apiGet<any>('/api/webCate/goods', params)
    const p = d.list
    list.value = p?.data || []
    total.value = p?.total || 0
    lastPage.value = p?.last_page || 1
    for (const g of list.value) {
      if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1)
    }
  } catch {
    list.value = []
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

function setSort(name: string, type: string) {
  pushQuery({ sortname: name, sorttype: type, page: 1 })
}
function togglePrice() {
  const next = sortname.value === 'price' && sorttype.value === 'asc' ? 'desc' : 'asc'
  pushQuery({ sortname: 'price', sorttype: next, page: 1 })
}
function toggleBrand(v: number) {
  pushQuery({ brand_id: filters.value.brand_id === v ? 0 : v, page: 1 })
}
function toggleSeller(v: number) {
  sellerOpen.value = false
  pushQuery({ seller_id: filters.value.seller_id === v ? 0 : v, page: 1 })
}
function toggleShudi(v: number) {
  pushQuery({ shudi_id: filters.value.shudi_id === v ? 0 : v, page: 1 })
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
  pushQuery({ brand_id: 0, seller_id: 0, shudi_id: 0, attr: 0, minprice: 0, maxprice: 0, bnum: 0, page: 1 })
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  pushQuery({ page: p })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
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
    if (import.meta.client) alert('已加入购物车')
    return true
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '加入购物车失败')
    return false
  }
}
async function buyNow(g: any) {
  if (await addCart(g)) await navigateTo('/cart')
}

await loadMeta()
await loadGoods()

watch(
  () => route.fullPath,
  async () => {
    await loadMeta()
    await loadGoods()
  }
)
</script>

<style scoped>
/* ===== 页面标题 ===== */
.ct-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 6px 2px 16px;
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
.ct-head__subs {
  display: flex;
  flex-wrap: wrap;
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
  transition: transform 0.2s ease;
}
.ct-pill__arrow.is-desc {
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

/* ===== 主体两栏 ===== */
.ct-body {
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

/* ===== 左侧筛选抽屉 ===== */
.ct-filters {
  position: sticky;
  top: 74px;
  padding: 16px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.ct-filters__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  color: var(--c-ink);
  font-size: 14px;
  font-weight: 700;
}
.ct-filters__clear {
  border: 0;
  background: transparent;
  color: var(--c-accent);
  font-size: 12.5px;
  cursor: pointer;
}
.ct-filters__empty {
  margin: 12px 0 0;
  color: var(--c-label);
  font-size: 12.5px;
}
.ct-group {
  border-bottom: 1px solid var(--c-line);
}
.ct-group:last-child {
  border-bottom: 0;
}
.ct-group__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 13px 2px;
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
  padding: 0 2px 14px;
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
  border-radius: var(--r-sm);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-row:hover {
  background: var(--c-bg);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.07);
}
.ct-row__media {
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
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  overflow: hidden;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-card:hover {
  transform: translateY(-3px);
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

/* ===== 侧边工具栏 ===== */
.zhankai { display: block; }
.zhankai:hover { background: var(--c-accent-dark); }
.toolbox-unfold { left: 0; border-radius: 0 var(--r-sm) var(--r-sm) 0; }
.toolbox-funsItm { border-radius: 0 var(--r-sm) var(--r-sm) 0; }

@media (max-width: 1200px) {
  .ct-body {
    grid-template-columns: minmax(0, 1fr);
  }
  .ct-filters {
    position: static;
  }
  .ct-row {
    grid-template-columns: 80px minmax(0, 1fr) 120px;
    row-gap: 10px;
  }
  .ct-row__media {
    width: 80px;
    height: 80px;
  }
}
</style>
