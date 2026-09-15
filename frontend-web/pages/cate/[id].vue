<template>
  <div class="container box-height goods_cate">
    <div class="zm-store">
      <!-- 顶部标题（原「连接器」标签已移除） -->
      <div class="one-tab">
        <span class="one-tab-cur">{{ cateInfo?.name || (isAll ? '全部产品' : '商品分类') }}</span>
      </div>

      <!-- 面包屑 -->
      <div class="goods-cate-menu" style="margin-top:10px;position: relative;display: none">
        <NuxtLink to="/">首页</NuxtLink>
        > <span>分类目录</span> >
        <a class="goods-cate-one" href="javascript:;">{{ cateInfo?.name }}
          <i v-if="cateInfo?.id" class="layui-icon layui-icon-down"></i>
        </a>
        <ul class="am-dropdown-content">
          <li v-for="vo in firstCates" :key="vo.id"><NuxtLink :to="`/cate/${vo.id}`">{{ vo.name }}</NuxtLink></li>
        </ul>
      </div>

      <div class="goods_cate_detail" style="margin-top: 10px">
        <div class="cate_info" style="display: none">
          <NuxtLink :to="`/cate/${id}`">{{ cateInfo?.name }}</NuxtLink>
          <font style="font-weight: normal;">({{ oneNum }})</font>
        </div>

        <div v-if="subCates.length" class="sub_cate">
          <div class="sub_cate_content">
            <div v-for="vo in subCates" :key="vo.id" class="goods_cate_item">
              <NuxtLink :title="`${vo.name} (${vo.num})`" :class="{ item_active: Number(vo.id) === cateId }" :to="`/cate/${vo.id}`">
                <span class="color1">{{ vo.name }}</span>({{ vo.num }})
              </NuxtLink>
            </div>
          </div>
        </div>

        <div class="filter">
          <table class="filter_top">
            <tbody>
              <tr>
                <td style="padding: 4px 0;">
                  <p class="filter_res">过滤结果&nbsp;:&nbsp;<span id="count">{{ total }}</span></p>
                </td>
                <td style="width: 100%;">
                  <div class="filterKw clearfix" id="filter_keys">
                    <span v-if="filters.brand_id">
                      品牌：{{ brandName }}
                      <em class="icon-x-bold" @click="toggleBrand(filters.brand_id)">×</em>
                    </span>
                    <span v-if="filters.seller_id">
                      供应商：{{ sellerName }}
                      <em class="icon-x-bold" @click="toggleSeller(filters.seller_id)">×</em>
                    </span>
                    <span v-if="filters.shudi_id">
                      产地：{{ shudiName }}
                      <em class="icon-x-bold" @click="toggleShudi(filters.shudi_id)">×</em>
                    </span>
                    <span v-for="c in selectedAttrChips" :key="c.itemId">
                      {{ c.title }}：{{ c.item }}
                      <em class="icon-x-bold" @click="removeAttr(c.itemId)">×</em>
                    </span>
                  </div>
                  <a v-if="hasFilters" class="filterKw_clear" href="javascript:void(0);" @click="resetFilters">清空所有筛选</a>

                  <div class="toggle-type">
                    <span>展示方式：</span>
                    <a href="javascript:;" class="lo1" :class="{ 'is-active': viewMode === 'grid' }" @click="viewMode = 'grid'">滚动</a>
                    <a href="javascript:;" class="lo2" :class="{ 'is-active': viewMode === 'table' }" @click="viewMode = 'table'">堆叠</a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <div class="filter-result">
            <div class="filterWrap filter-type">
              <div class="filterList" id="filterList">
                <div v-if="brands.length" class="filterItm">
                  <h2>品牌</h2>
                  <div class="filter-opts">
                    <NuxtLink v-for="b in brands" :key="b.id" class="filter-opt" :class="{ on: filters.brand_id === b.id }" :to="cateLink({ brand_id: filters.brand_id === b.id ? 0 : b.id, page: 1 })">{{ b.name }}</NuxtLink>
                  </div>
                </div>
                <div v-if="sellers.length" class="filterItm">
                  <h2>供应商</h2>
                  <div class="filter-opts">
                    <NuxtLink v-for="s in sellers" :key="s.id" class="filter-opt" :class="{ on: filters.seller_id === s.id }" :to="cateLink({ seller_id: filters.seller_id === s.id ? 0 : s.id, page: 1 })">{{ s.name }}</NuxtLink>
                  </div>
                </div>
                <div v-if="shudiList.length" class="filterItm">
                  <h2>产地</h2>
                  <div class="filter-opts">
                    <NuxtLink v-for="s in shudiList" :key="s.id" class="filter-opt" :class="{ on: filters.shudi_id === s.id }" :to="cateLink({ shudi_id: filters.shudi_id === s.id ? 0 : s.id, page: 1 })">{{ s.name }}</NuxtLink>
                  </div>
                </div>
                <div v-for="a in attrs" :key="a.id" class="filterItm">
                  <h2>{{ a.title }}</h2>
                  <div class="filter-opts">
                    <a
                      v-for="v in a.values"
                      :key="v.id"
                      href="javascript:;"
                      class="filter-opt"
                      :class="{ on: isAttrOn(a.id, v.id) }"
                      @click="toggleAttr(a, v)"
                    >{{ v.value }}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="listCon">
      <div class="glbox">
        <div class="order">
          <div class="sort_menu">
            <div class="goods_cate_item" :class="{ item_active: sortname === 'comprehensive' }" @click="setSort('comprehensive', 'desc')">综合排序</div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'price' }" @click="togglePrice">价格 <i class="layui-icon up">&#xe61a;</i></div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'sales' }" @click="setSort('sales', 'desc')">销量 <i class="layui-icon up">&#xe61a;</i></div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'views' }" @click="setSort('views', 'desc')">浏览量 <i class="layui-icon up">&#xe61a;</i></div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'id' }" @click="setSort('id', 'desc')">时间 <i class="layui-icon up">&#xe61a;</i></div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'is_recommend' }" @click="setSort('is_recommend', 'desc')">推荐</div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'is_new' }" @click="setSort('is_new', 'desc')">新品</div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'is_free' }" @click="setSort('is_free', 'desc')">免费赠送</div>
            <div class="goods_cate_item" :class="{ item_active: sortname === 'is_discount' }" @click="setSort('is_discount', 'desc')">促销打折</div>

            <div class="items-search" @mouseenter="showPrice = true" @mouseleave="showPrice = false">
              价格库存筛选
              <div class="chooibox" :style="{ display: showPrice ? 'block' : 'none' }">
                <div class="chooi-list">
                  <span>价格范围:</span>
                  <input v-model="priceForm.minprice" class="minprice" type="text" placeholder="最小值">
                  <span class="fgfh">-</span>
                  <input v-model="priceForm.maxprice" class="maxprice" type="text" placeholder="最大值">
                </div>
                <div class="chooi-list">
                  <span>需求数量:</span>
                  <input v-model="priceForm.bnum" class="bnum" type="text" placeholder="请输入需求数量">
                </div>
                <a class="yingyong" href="javascript:;" @click="applyPrice">应用筛选</a>
                <a class="moren" href="javascript:;" @click="resetPrice">恢复默认</a>
              </div>
            </div>

            <div class="goods_box">
              <input type="checkbox" id="chk" name="chk" :checked="filters.stock === 1" @change="toggleStock">
              <span>仅显示有货</span>
            </div>
            <div class="goods_zhedie" id="zhedie" @click="zhedieOpen = !zhedieOpen">{{ zhedieOpen ? '替代品收起' : '替代品展开' }}</div>
          </div>
        </div>

        <div class="gstyle">
          <div class="resnum">共 <span id="count1">{{ total }}</span> 条</div>
          <div class="rmore">
            <span class="list" :class="{ act: viewMode === 'table' }" @click="viewMode = 'table'"><i class="icontwo icon-liebiaozhanshi"></i>列表</span>
            <span class="gimg" :class="{ act: viewMode === 'grid' }" @click="viewMode = 'grid'"><i class="icontwo icon-tupianzhanshi"></i>图片</span>
          </div>
          <div class="res-search-list">
            <input v-model="resKeyword" placeholder="在结果中再搜索" autocomplete="off" class="res-inp" @keyup.enter="searchInResult">
            <a href="javascript:;" id="res-close" @click="resKeyword = ''"><i class="layui-icon">&#x1006;</i></a>
            <a href="javascript:;" id="res-bnt" @click="searchInResult"><i class="layui-icon">&#xe615;</i></a>
          </div>
        </div>
      </div>
    </div>

    <!-- 堆叠（列表）视图 -->
    <div v-show="viewMode === 'table'" class="hidemore" id="l1">
      <div class="mceng"></div>
      <table class="layui-table cate_table">
        <thead class="thead">
          <tr>
            <th>产品图</th>
            <th>品牌型号</th>
            <th>关键参数</th>
            <th>价格</th>
            <th>库存</th>
            <th>数量</th>
            <th></th>
          </tr>
        </thead>
        <tbody class="tbody" id="cate_tr">
          <tr v-for="g in list" :key="g.id">
            <td><img :src="firstImage(g.slider_image)" :alt="g.name"></td>
            <td class="namesku">
              <NuxtLink :to="`/goods/${g.id}`"><span class="cname">{{ g.name }}</span></NuxtLink>
              <span class="csku">料号：{{ g.sku }}</span>
            </td>
            <td class="attrs"><span class="attr"><i v-for="(a, i) in (g.arrs || [])" :key="i">{{ a.value || a.name }}</i></span></td>
            <td class="pricebox">
              <template v-for="(t, i) in (g.listprice || [])" :key="i">
                <span class="num1 cpr">{{ t.num }}</span><span class="price1 cpr">￥{{ t.price }}</span><br>
              </template>
            </td>
            <td class="stockbox">
              <span class="stock">库存：{{ g.stock ?? '--' }}</span>
              <span class="moq">起订量：{{ g.moq }}</span>
            </td>
            <td class="numbox"><input v-model.number="qty[g.id]" class="numinp" type="text"></td>
            <td class="bntbox">
              <button class="cart cart1" @click="addCart(g)">加入购物车</button>
              <br>
              <button class="goods-btn" @click="buyNow(g)">立即购买</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 滚动（图片）视图 -->
    <div v-show="viewMode === 'grid'" class="cate_list showmore" id="l2">
      <div class="mceng"></div>
      <ul id="gimg">
        <li v-for="g in list" :key="g.id">
          <div class="libox" :data-id="g.id">
            <div class="img">
              <div class="low">{{ g.low }}</div>
              <NuxtLink :to="`/goods/${g.id}`"><img :src="firstImage(g.slider_image)" :alt="g.name"></NuxtLink>
            </div>
            <div class="txtbox">
              <NuxtLink :to="`/goods/${g.id}`">
                <div class="title"><span class="cname">{{ g.name }}</span><span class="csku">{{ g.sku }}</span></div>
              </NuxtLink>
              <div class="ppbox">
                <div class="price-item"><div class="price-units">¥</div><div class="text-main">{{ g.pricex ?? g.price }}</div></div>
                <div class="col-desc_after">{{ g.sales }}件</div>
                <div class="shudi">{{ g.bzs }}个/{{ g.bzdw }}</div>
              </div>
              <div class="imgname">{{ g.sellername }}</div>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <!-- 分页 -->
    <Pagination :page="page" :last-page="lastPage" @change="go" />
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

const viewMode = ref<'grid' | 'table'>('table')
const zhedieOpen = ref(false)
const toolboxOpen = ref(false)
const box = ref('')
const showPrice = ref(false)
const resKeyword = ref('')
const priceForm = reactive({ minprice: '', maxprice: '', bnum: '' })
const qty = reactive<Record<number, number>>({})

const page = computed(() => Number(route.query.page || 1))
const sortname = computed(() => String(route.query.sortname || 'views'))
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
  pushQuery({ brand_id: 0, seller_id: 0, shudi_id: 0, attr: 0, page: 1 })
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
.one-tab a { cursor: pointer; }

/* goods_cate.css 中 .hidemore{display:none} 会盖过 v-show 的显示态，
   导致默认「堆叠」视图下商品列表整块不可见；提升优先级修正（隐藏时仍由 v-show 的内联样式生效）。 */
.hidemore { display: block; }

/* 页面标题（唯一标签）：与旧 .one-tab a.hover 视觉一致 */
.one-tab .one-tab-cur {
  display: inline-block;
  padding-bottom: 10px;
  border-bottom: 5px solid #0095e8;
  color: #0095e8;
  font-size: 18px;
  font-weight: 600;
}

/* 筛选：已选条件陈列区（品牌色胶囊 + 取消） */
.filterKw > span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  float: none;
  margin: 4px 8px 4px 0;
  padding: 4px 12px;
  background: #f2f8ff;
  border: 1px solid #cfe8ff;
  border-radius: 14px;
  color: #055888;
  font-size: 13px;
  line-height: 18px;
}
.filterKw > span .icon-x-bold { font-style: normal; color: #8fb8d8; cursor: pointer; }
.filterKw > span .icon-x-bold:hover { color: #0094e8; }
.filterKw_clear {
  display: inline-block;
  margin: 6px 0;
  padding: 4px 12px;
  border: 1px solid #ffd6d6;
  border-radius: 14px;
  background: #fff6f5;
  color: #e5533d;
  font-size: 13px;
}
.filterKw_clear:hover { background: #ffeceb; }

/* 筛选：统一标签态 + 呼吸感 */
.filterItm { margin: 0 10px 12px 0; }
.filter-opts { display: flex; flex-wrap: wrap; gap: 8px; max-width: none; }
.filter-opt {
  padding: 4px 12px;
  font-size: 13px;
  line-height: 20px;
  border: 1px solid #e5e6eb;
  border-radius: 14px;
  background: #fff;
  color: #646a73;
}
.filter-opt:hover { border-color: #0094e8; color: #0094e8; }
.filter-opt.on { color: #fff; background: #0094e8; border-color: #0094e8; }
.cate_list ul li .img img { object-fit: contain; }
.cate_table .tbody tr td img { max-width: 80px; max-height: 60px; }

/* 侧边工具栏：默认收起，避免 position:fixed 的展开面板遮住左侧筛选标签 */
.zhankai { display: block; }
.zhankai:hover { background: #0079c2; }
.toolbox-unfold { left: 0; border-radius: 0 12px 12px 0; }
.toolbox-funsItm { border-radius: 0 10px 10px 0; }
</style>
