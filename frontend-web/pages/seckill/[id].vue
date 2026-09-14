<template>
  <div class="seckill-detail-page">
    <div class="breadcrumb-bar">
      <div class="container breadcrumb-bar-div">
        <span class="breadcrumb-home">首页</span>
        <span class="breadcrumb-separator">>></span>
        <NuxtLink to="/seckill" class="breadcrumb-current">限时秒杀</NuxtLink>
        <template v-if="activity?.name">
          <span class="breadcrumb-separator">>></span>
          <span class="breadcrumb-current">{{ activity.name }}</span>
        </template>
      </div>
    </div>

    <div v-if="!activity" class="seckill-ended">
      <i class="layui-icon">&#xe65c;</i>
      <p>该秒杀活动已结束或不存在</p>
      <NuxtLink to="/seckill" class="seckill-ended-btn">返回秒杀首页</NuxtLink>
    </div>

    <div v-else class="container main-content-wrapper">
      <div class="row content-row">
        <div class="col-md-12 main-content">
          <div class="row product-display-area" style="min-height: 530px">
            <div class="col-md-5 product-images-section">
              <div class="main-image-carousel">
                <img v-if="goodsRuleMap.length" :src="mainImg" class="main-product-image" width="380px" height="380px" />
              </div>
              <div class="thumbnail-images-wrapper">
                <div class="swiper thumbnail-swiper" style="height: 100%; width: 100%">
                  <div class="swiper-wrapper">
                    <div
                      v-for="(vo, i) in goodsRuleMap"
                      :key="i"
                      class="swiper-slide thumbnail-slide"
                      @mouseenter="mainImg = vo.image"
                    >
                      <img :src="vo.image" class="thumbnail-image" />
                    </div>
                  </div>
                  <div class="swiper-button-next thumbnail-next"></div>
                  <div class="swiper-button-prev thumbnail-prev"></div>
                </div>
              </div>
            </div>

            <div class="col-md-7 product-info-section">
              <div class="product-title">{{ activity?.name }}</div>
              <div class="row price-section" style="width: 98%">
                <div class="col-md-8 price-wrapper">
                  <span class="original-price-label">原价：</span>
                  <del class="original-price" id="del-price">￥{{ first?.goods_price }}</del>
                  <div class="current-price">
                    ￥ <span class="price-amount" id="price">{{ first?.seckill_price }}</span>
                  </div>
                </div>
                <div class="col-md-4 stock-info">
                  <span class="stock-label">库存：</span>
                  <span class="stock-count" id="stock-count">{{ first?.stock }}</span>件
                </div>
              </div>

              <div class="purchase-quantity-section">
                <div class="quantity-control-item">
                  <ul class="quantity-control-wrapper">
                    <li><span class="quantity-label">数量</span></li>
                    <li>
                      <ul class="quantity-input-group">
                        <li><span id="num-jian" class="quantity-decrease" @click="dec">-</span></li>
                        <li><input v-model.number="num" type="number" class="quantity-input" id="input-num" min="1" /></li>
                        <li><span id="num-jia" class="quantity-increase" @click="inc">+</span></li>
                      </ul>
                    </li>
                    <li><span class="stock-display">（库存:<span id="stock">{{ first?.stock }}</span>）</span></li>
                  </ul>
                </div>
              </div>

              <div class="action-buttons-section" style="margin-top: 50px; position: relative">
                <button class="primary-action-btn btn-buy-now" style="margin-left: 10px" id="buyNow" @click="buy">立即抢购</button>
                <button class="secondary-action-btn btn-sold-out" style="margin-left: 10px; display: none" id="cannot">已售罄</button>
              </div>
            </div>
          </div>

          <div class="product-detail-section" style="margin-bottom: 80px">
            <div class="detail-tab-header">
              <div class="tab-active-item">产品详情</div>
            </div>

            <div class="detail-content tab-content" id="tab-0">
              <template v-if="ext == 'pdf'">
                <div class="pdf-viewer-container" id="pdfshows">
                  <a :href="pdf" target="_blank" class="product-image-link">查看商品详情 PDF</a>
                </div>
              </template>
              <template v-else>
                <a v-if="pdf" :href="pdf" target="_blank" class="product-image-link">
                  <img :src="pdf" class="detail-image" />
                </a>
              </template>

              <div class="product-description" v-html="content"></div>
            </div>
          </div>
        </div>

        <div class="col-md-2 sidebar-section" style="border: 1px solid #efefef; display: none">
          <div class="sidebar-title"><span>热销推荐</span></div>
          <div class="recommendation-list">
            <div v-for="vo in hotSale" :key="vo.id" class="recommendation-item">
              <div class="recommendation-image">
                <img :src="vo.img" class="hot-product-image" />
              </div>
              <div class="recommendation-content">
                <div class="product-name">
                  <NuxtLink :to="`/goods/${vo.id}`" class="hot-product-link">{{ vo.name }}</NuxtLink>
                </div>
                <div class="recommendation-footer">
                  <div class="hot-price">
                    ￥<span class="price-value">{{ Number(vo.price) > 1000 ? money(vo.price) : vo.price }}</span>
                  </div>
                  <div class="sales-count">销量 {{ vo.sales }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="hidden-form-container">
      <form method="post" action="/index/seckill/goodsInfo" class="hidden-order-form">
        <input type="hidden" name="order_data" id="order_data" />
        <button type="submit" id="buy_goods" class="hidden-submit-btn"></button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('seckill-detail')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const { data } = await useAsyncData(`seckill-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webSeckill/goods', { seckill_id: id.value })
  } catch {
    return {}
  }
})

const activity = computed(() => data.value?.activity)
const content = computed(() => data.value?.content || '')
const goodsRuleMap = computed<any[]>(() => data.value?.goodsRuleMap || [])
const hotSale = computed<any[]>(() => data.value?.hotSale || [])
const pdf = computed(() => data.value?.pdf || '')
const ext = computed(() => data.value?.ext || '')
const first = computed(() => goodsRuleMap.value[0] || {})

const mainImg = ref('')
watch(
  goodsRuleMap,
  (v) => {
    if (v.length && !mainImg.value) mainImg.value = v[0].image
  },
  { immediate: true }
)

const num = ref(1)
const buyLimit = computed(() => Number(activity.value?.once_buy_num || 1))

function inc() {
  const next = Number(num.value || 1) + 1
  if (next > buyLimit.value) {
    alert(`每人最多购买${buyLimit.value}件`)
    return
  }
  num.value = next
}
function dec() {
  num.value = Math.max(1, Number(num.value || 1) - 1)
}

async function buy() {
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  if (!activity.value?.goods_id) return

  const quantity = Number(num.value) || 1
  const stock = Number(first.value?.stock || 0)

  if (quantity <= 0) {
    alert('请选择正确的数量！')
    return
  }
  if (quantity > stock) {
    alert('您要购买的数量大于该商品的库存数量，请重新选择！')
    return
  }
  if (quantity > buyLimit.value) {
    alert(`每人最多购买${buyLimit.value}件`)
    return
  }

  try {
    await apiPost('/api/cart/add', { goods_id: activity.value.goods_id, num: quantity, name: activity.value.name })
    await refreshCart()
    await navigateTo('/cart')
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}

useHead(() => ({ title: `${activity.value?.name || '秒杀'} - 电子元器件之家` }))
</script>

<style scoped>
.seckill-ended {
  max-width: 1200px;
  margin: 0 auto;
  padding: 110px 20px 130px;
  text-align: center;
  color: #9aa4ad;
}
.seckill-ended i {
  font-size: 56px;
  color: #d3dae0;
}
.seckill-ended p {
  margin: 14px 0 22px;
  font-size: 16px;
}
.seckill-ended-btn {
  display: inline-block;
  padding: 9px 26px;
  background: #0094e8;
  color: #fff;
  border-radius: 4px;
}
.seckill-ended-btn:hover {
  background: #007bc2;
  color: #fff;
}
.breadcrumb-current a {
  color: inherit;
}
</style>
