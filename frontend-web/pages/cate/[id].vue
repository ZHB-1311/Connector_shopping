<template>
  <div class="cate-page">
    <nav class="crumb">
      <NuxtLink to="/">首页</NuxtLink>
      <span>/</span>
      <span>{{ cateInfo?.name || '全部商品' }}</span>
    </nav>

    <div class="layout">
      <!-- 侧栏筛选 -->
      <aside class="filters">
        <div v-if="subCates.length" class="f-block">
          <h4>子分类</h4>
          <div class="chips">
            <NuxtLink v-for="c in subCates" :key="c.id" :to="`/cate/${c.id}`" class="chip">{{ c.name }}</NuxtLink>
          </div>
        </div>
        <div v-if="brands.length" class="f-block">
          <h4>品牌</h4>
          <div class="chips">
            <span v-for="b in brands" :key="b.id" class="chip" :class="{ on: filters.brand_id === b.id }" @click="toggleBrand(b.id)">{{ b.name }}</span>
          </div>
        </div>
        <div v-if="sellers.length" class="f-block">
          <h4>供应商</h4>
          <div class="chips">
            <span v-for="s in sellers" :key="s.id" class="chip" :class="{ on: filters.seller_id === s.id }" @click="toggleSeller(s.id)">{{ s.name }}</span>
          </div>
        </div>
        <div class="f-block">
          <h4>价格区间</h4>
          <div class="price-range">
            <input v-model.number="filters.minprice" type="number" placeholder="最低" />
            <span>-</span>
            <input v-model.number="filters.maxprice" type="number" placeholder="最高" />
            <button class="btn" @click="applyFilters">确定</button>
          </div>
        </div>
        <div class="f-block">
          <h4>库存</h4>
          <div class="chips">
            <span class="chip" :class="{ on: filters.stock === 1 }" @click="toggleStock(1)">仅看现货</span>
          </div>
        </div>
        <button class="btn reset" @click="resetFilters">重置筛选</button>
      </aside>

      <!-- 商品区 -->
      <section class="main">
        <div class="sortbar">
          <span class="sort" :class="{ on: sortname === 'views' }" @click="setSort('views', 'desc')">人气</span>
          <span class="sort" :class="{ on: sortname === 'sales' }" @click="setSort('sales', 'desc')">销量</span>
          <span class="sort" :class="{ on: sortname === 'price' }" :data-dir="sorttype" @click="setSort('price', sorttype === 'asc' ? 'desc' : 'asc')">
            价格{{ sortname === 'price' ? (sorttype === 'asc' ? '↑' : '↓') : '' }}
          </span>
          <span class="sort" :class="{ on: sortname === 'id' }" @click="setSort('id', 'desc')">最新</span>
          <span class="total">共 {{ total }} 件</span>
        </div>

        <div v-if="list.length" class="grid grid-4">
          <GoodsCard v-for="g in list" :key="g.id" :goods="g" />
        </div>
        <div v-else class="empty">暂无商品</div>

        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id || 0))

const cateInfo = ref<any>(null)
const subCates = ref<any[]>([])
const brands = ref<any[]>([])
const sellers = ref<any[]>([])
const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const page = ref(Number(route.query.page || 1))
const sortname = ref((route.query.sortname as string) || 'views')
const sorttype = ref((route.query.sorttype as string) || 'desc')

const filters = reactive({
  brand_id: Number(route.query.brand_id || 0),
  seller_id: Number(route.query.seller_id || 0),
  minprice: Number(route.query.minprice || 0),
  maxprice: Number(route.query.maxprice || 0),
  stock: Number(route.query.stock || 0)
})

async function loadMeta() {
  try {
    const d = await apiGet<any>('/api/webCate/index', { id: id.value, level: 1, limit: 20 })
    cateInfo.value = d.cateInfo || null
    subCates.value = d.second_level_cate_list || []
    brands.value = (d.gblist || []).slice(0, 20)
    sellers.value = (d.gslist || []).slice(0, 20)
    useHead({ title: `${cateInfo.value?.name || '商品分类'} - 电子元器件之家` })
  } catch {
    /* ignore */
  }
}

async function loadGoods() {
  try {
    const d = await apiGet<any>('/api/webCate/goods', {
      id: id.value,
      page: page.value,
      limit: 40,
      sortname: sortname.value,
      sorttype: sorttype.value,
      ...filters
    })
    const p = d.list
    list.value = p?.data || []
    total.value = p?.total || 0
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}

function syncQuery() {
  router.replace({
    query: {
      page: page.value,
      sortname: sortname.value,
      sorttype: sorttype.value,
      brand_id: filters.brand_id || undefined,
      seller_id: filters.seller_id || undefined,
      minprice: filters.minprice || undefined,
      maxprice: filters.maxprice || undefined,
      stock: filters.stock || undefined
    }
  })
}

function setSort(n: string, t: string) {
  sortname.value = n
  sorttype.value = t
  page.value = 1
  syncQuery()
  loadGoods()
}
function toggleBrand(v: number) {
  filters.brand_id = filters.brand_id === v ? 0 : v
  applyFilters()
}
function toggleSeller(v: number) {
  filters.seller_id = filters.seller_id === v ? 0 : v
  applyFilters()
}
function toggleStock(v: number) {
  filters.stock = filters.stock === v ? 0 : v
  applyFilters()
}
function applyFilters() {
  page.value = 1
  syncQuery()
  loadGoods()
}
function resetFilters() {
  filters.brand_id = 0
  filters.seller_id = 0
  filters.minprice = 0
  filters.maxprice = 0
  filters.stock = 0
  applyFilters()
}
function go(p: number) {
  page.value = p
  syncQuery()
  loadGoods()
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

await loadMeta()
await loadGoods()

watch(id, () => {
  page.value = 1
  loadMeta()
  loadGoods()
})
</script>

<style scoped>
.crumb { display: flex; gap: 8px; color: var(--text-2); padding: 12px 0; font-size: 13px; }
.layout { display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: start; }
.filters { background: #fff; border-radius: var(--radius); padding: 14px; }
.f-block { padding: 10px 0; border-bottom: 1px dashed var(--border); }
.f-block h4 { margin: 0 0 8px; font-size: 13px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { padding: 3px 10px; border: 1px solid var(--border); border-radius: 14px; font-size: 12px; cursor: pointer; }
.chip.on { background: var(--primary); color: #fff; border-color: var(--primary); }
.price-range { display: flex; align-items: center; gap: 6px; }
.price-range input { width: 100%; height: 30px; padding: 0 8px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.reset { width: 100%; margin-top: 12px; }
.main { background: #fff; border-radius: var(--radius); padding: 14px; }
.sortbar { display: flex; align-items: center; gap: 18px; padding-bottom: 12px; border-bottom: 1px solid var(--border); margin-bottom: 14px; }
.sort { cursor: pointer; color: var(--text-2); }
.sort.on { color: var(--primary); font-weight: 600; }
.total { margin-left: auto; color: var(--text-3); font-size: 13px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
@media (max-width: 992px) { .layout { grid-template-columns: 1fr; } }
</style>
