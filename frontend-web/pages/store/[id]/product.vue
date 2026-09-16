<template>
  <div class="container">
    <!-- 左栏（旧 public/store_left.html） -->
    <div class="dual-column-section left-index">
      <div class="index-about">
        <div class="catename">诚信档案</div>
        <div class="index-cont">
          <div class="ab-name">{{ info?.name }}</div>
          <div class="ab-li"><span>店铺类型：</span>{{ Number(info?.type_id) === 2 ? '企业用户' : '个人用户' }}</div>
          <div class="ab-li">
            <span>认证模式：</span>
            <div class="mode">
              <i class="fas fa-address-card"></i>
              {{ Number(info?.type_id) === 2 ? '已核验企业营业执照' : '已实名认证' }}
            </div>
          </div>
          <div class="ab-li"><span>地址：</span>{{ info?.address }}</div>
          <div class="ab-li"><span>简介：</span>{{ info?.desc }}</div>
        </div>
      </div>

      <div class="left-cate">
        <div class="catename">产品分类</div>
        <div v-for="vo in clist" :key="vo.cate_id" class="category-card">
          <NuxtLink class="category-link" :to="`/store/${id}/product?cate_id=${vo.cate_id}`">{{ vo.name }} （{{ vo.num }}）</NuxtLink>
        </div>
      </div>

      <div class="column66">
        <div class="left-column">
          <h2 class="title888">我们的优势</h2>
          <ul class="feature-list">
            <li>
              <div class="feature-icon"><i class="fas fa-award"></i></div>
              <div><h3>品质保证</h3><p>所有产品均通过ISO9001质量体系认证，严格把控生产流程</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-cogs"></i></div>
              <div><h3>专业制造</h3><p>20年行业经验，拥有先进生产设备和专业技术团队</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-shipping-fast"></i></div>
              <div><h3>快速交付</h3><p>常规产品72小时发货，紧急订单24小时加急处理</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-headset"></i></div>
              <div><h3>专业服务</h3><p>7×24小时客服在线，一对一技术支持和售后服务</p></div>
            </li>
          </ul>
        </div>
      </div>

      <div class="column66">
        <div class="left-column">
          <h2 class="title888">联系我们</h2>
          <div class="contact-info">
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-map-marker-alt"></i></div>
              <div><h3>公司地址</h3><p>{{ info?.address }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-phone-alt"></i></div>
              <div><h3>联系电话</h3><p>{{ info?.phone || info?.tel }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-envelope"></i></div>
              <div><h3>电子邮箱</h3><p>{{ info?.email }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-clock"></i></div>
              <div><h3>工作时间</h3><p>周一至周五: 9:00 - 18:00</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右栏（旧 product.html） -->
    <div class="right-index">
      <section class="featured-section66">
        <div class="section-title66">
          <h2>产品列表<span>(共<font style="color: #ff0000">{{ total }}</font>个产品)</span></h2>
        </div>

        <div class="filter-bar">
          <NuxtLink :to="`/store/${id}/product`">全部({{ total }})</NuxtLink>
          <NuxtLink v-for="vo in clist" :key="vo.cate_id" :to="`/store/${id}/product?cate_id=${vo.cate_id}`">
            {{ vo.name }}({{ vo.num }})
          </NuxtLink>
        </div>

        <div class="cate-search">
          <input v-model="keyword" type="text" class="txt txt-xl" maxlength="100" placeholder="请输入产品名称" @keyup.enter="doSearch" />
          <button class="btn-m" :data-id="id" @click="doSearch">搜索</button>
        </div>

        <div id="showtype" class="all-prod-hd clear">
          <strong>所有产品</strong>
          <div class="view-wrap">
            <label class="view">
              <a rel="nofollow" href="javascript:;" :class="{ current: listView }" @click="listView = true"><i class="fas fa-list"></i>列表</a>
              <a rel="nofollow" href="javascript:;" :class="{ current: !listView }" @click="listView = false"><i class="fas fa-th-large"></i>图文</a>
            </label>
          </div>
        </div>

        <div class="products-grid" :class="{ 'is-list': listView }">
          <div v-for="vo in list" :key="vo.id" class="product-card">
            <div class="product-image">
              <NuxtLink target="_blank" :to="`/goods/${vo.id}`">
                <img :alt="vo.name" :src="firstImage(vo.slider_image) || no1" />
              </NuxtLink>
            </div>
            <div class="product-info">
              <span class="product-category">
                <NuxtLink :to="`/goods/${vo.id}`">{{ vo.cate_name }}</NuxtLink>
              </span>
              <h3 class="product-title22">
                <NuxtLink target="_blank" :to="`/goods/${vo.id}`">{{ vo.name }}</NuxtLink>
              </h3>
              <p class="product-description">{{ vo.sku }}</p>
              <div class="product-footer"></div>
            </div>
          </div>
        </div>

        <div v-if="!list.length" class="no-res">暂无产品</div>

        <div class="pagination">
          <ul class="pagination">
            <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
            <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
            <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
          </ul>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('store')
import { firstImage } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))
const cid = computed(() => Number(route.query.cate_id || 0))

const no1 = '/statics/home/default/image/no1.jpg'
const keyword = ref(String(route.query.wd || ''))
const listView = ref(true)

const list = ref<any[]>([])
const clist = ref<any[]>([])
const info = ref<any>(null)
const total = ref(0)
const lastPage = ref(1)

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
  keyword.value = String(route.query.wd || '')
  try {
    const d = await apiGet<any>('/api/webStore/product', {
      id: id.value,
      page: page.value,
      limit: 30,
      cid: cid.value,
      wd: keyword.value || undefined
    })
    info.value = d.info
    clist.value = d.clist || []
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    total.value = p?.total ?? list.value.length
  } catch {
    list.value = []
  }
}

function doSearch() {
  router.push({ query: { ...route.query, wd: keyword.value || undefined, page: 1 } })
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

await load()
watch(() => route.query, load)
</script>

<style scoped>
.dual-column-section { float: left; width: 240px; margin-right: 20px; }
.right-index { overflow: hidden; }
.index-about,
.left-cate { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.catename { font-size: 16px; font-weight: 600; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 10px; }
.ab-name { font-size: 15px; font-weight: 600; margin-bottom: 8px; }
.ab-li { font-size: 13px; color: #555; line-height: 1.9; }
.ab-li > span { color: #999; }
.category-card { padding: 6px 0; font-size: 13px; }
.category-link { color: #555; }
.category-link:hover { color: var(--c-accent); }
.left-column { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.title888 { font-size: 15px; margin: 0 0 10px; }
.feature-list { list-style: none; margin: 0; padding: 0; }
.feature-list li { display: flex; gap: 10px; margin-bottom: 12px; }
.feature-list h3 { margin: 0; font-size: 14px; }
.feature-list p { margin: 2px 0 0; font-size: 12px; color: #888; }
.feature-icon { color: var(--c-accent); }
.contact-item { display: flex; gap: 10px; margin-bottom: 12px; }
.contact-item h3 { margin: 0; font-size: 14px; }
.contact-item p { margin: 2px 0 0; font-size: 12px; color: #888; }
.contact-icon { color: var(--c-accent); }
.featured-section66 { background: #fff; border-radius: var(--r-sm); padding: 18px; }
.section-title66 { border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 14px; }
.section-title66 h2 { margin: 0; font-size: 18px; }
.section-title66 span { font-size: 13px; color: #999; margin-left: 8px; }
.filter-bar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.filter-bar a { padding: 4px 12px; border: 1px solid var(--c-line); border-radius: var(--r-xs); font-size: 13px; color: #555; }
.filter-bar a:hover { color: var(--c-accent); border-color: var(--c-accent); }
.cate-search { display: flex; margin-bottom: 14px; }
.cate-search .txt { flex: 1; height: 38px; padding: 0 12px; border: 1px solid var(--c-line); border-right: 0; border-radius: var(--r-xs) 0 0 var(--r-xs); outline: none; }
.cate-search .btn-m { width: 80px; border: 0; background: var(--c-accent); color: #fff; border-radius: 0 var(--r-xs) var(--r-xs) 0; cursor: pointer; }
.all-prod-hd { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 14px; }
.view-wrap .view a { margin-left: 12px; color: #888; font-size: 13px; }
.view-wrap .view a.current { color: var(--c-accent); }
.products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
.products-grid.is-list { grid-template-columns: 1fr; }
.product-card { border: 1px solid var(--c-line); border-radius: var(--r-xs); overflow: hidden; background: #fff; }
.products-grid.is-list .product-card { display: flex; }
.products-grid.is-list .product-image { width: 160px; flex: none; }
.product-image { padding-top: 75%; position: relative; background: var(--c-bg); }
.products-grid.is-list .product-image { padding-top: 0; height: 120px; }
.product-image img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.product-info { padding: 12px; }
.product-category { font-size: 12px; color: #999; }
.product-title22 { font-size: 14px; margin: 6px 0; line-height: 1.4; }
.product-title22 a { color: #333; }
.product-title22 a:hover { color: var(--c-accent); }
.product-description { font-size: 12px; color: #888; margin: 0; }
.no-res { text-align: center; color: #999; padding: 40px 0; }
@media (max-width: 992px) {
  .dual-column-section { float: none; width: 100%; margin-right: 0; }
}
</style>
