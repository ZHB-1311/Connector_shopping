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

        <div class="listCon">
          <div class="glbox">
            <div class="res-search">搜索结果</div>
            <div class="order"></div>

            <div class="gstyle">
              <div class="resnum">共 {{ total }} 条</div>
              <div class="rmore">
                <span class="list" style="display: none" :class="{ act: viewMode === 'table' }" @click="viewMode = 'table'"><i class="layui-icon">&#xe63c;</i></span>
                <span class="gimg" :class="{ act: viewMode === 'grid' }" @click="viewMode = 'grid'"><i class="layui-icon">&#xe60d;</i></span>
              </div>
            </div>
          </div>
        </div>

        <div v-show="viewMode === 'table'" class="hidemore" id="l1">
          <table class="layui-table cate_table">
            <thead class="thead">
              <tr>
                <th>图片</th>
                <th>品牌型号</th>
                <th>关键参数</th>
                <th>价格</th>
                <th>库存</th>
                <th>数量</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody class="tbody" id="cate_tr">
              <tr v-for="g in list" :key="g.id">
                <td><img :src="firstImage(g.slider_image)" :alt="g.sku"></td>
                <td class="namesku">
                  <NuxtLink :to="`/goods/${g.id}`"><span class="cname" v-html="g.name || ''"></span></NuxtLink>
                  <span class="csku" v-html="`料号：${g.sku || ''}`"></span>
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

        <div v-show="viewMode === 'grid'" class="cate_list showmore" id="l2">
          <ul id="gimg">
            <li v-for="g in list" :key="g.id">
              <div class="libox" :data-id="g.id">
                <div class="img">
                  <div class="low">{{ g.low }}</div>
                  <NuxtLink :to="`/goods/${g.id}`"><img :src="firstImage(g.slider_image)" :alt="g.sku"></NuxtLink>
                </div>
                <div class="txtbox">
                  <NuxtLink :to="`/goods/${g.id}`">
                    <div class="title"><span class="cname" v-html="g.name || ''"></span><span class="csku" v-html="g.sku || ''"></span></div>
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
      </div>

      <div class="list_pagination" id="list_pageWrp">
        <div class="pagination" id="list_pagination">
          <ul class="pagination">
            <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
            <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
            <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
          </ul>
        </div>
        <div id="numData"></div>
      </div>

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
  try {
    const d = await apiGet<any>('/api/webCate/search', {
      keywords: keyword.value,
      cid: cid.value,
      limit: 40,
      page: page.value
    })
    if (d?.goods_id) {
      await navigateTo(`/goods/${d.goods_id}`)
      return
    }
    if (d?.seller_id) {
      await navigateTo(`/store/${d.seller_id}`)
      return
    }
    const p = d?.goods_list
    list.value = p?.data || []
    total.value = p?.total || 0
    lastPage.value = p?.last_page || 1
    cateList.value = d?.cate_list || []
    fname.value = d?.fname || ''
    for (const g of list.value) {
      if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1)
    }
  } catch {
    list.value = []
    total.value = 0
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

useHead(() => ({ title: keyword.value ? `${keyword.value} - 搜索结果` : '搜索' }))
await load()
watch(() => route.fullPath, load)
</script>

<style scoped>
.catelist li a { cursor: pointer; }
.cate_list ul li .img img { object-fit: contain; }
.cate_table .tbody tr td img { max-width: 80px; max-height: 60px; }
</style>
