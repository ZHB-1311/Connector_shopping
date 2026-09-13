<template>
  <div class="content_detail">
    <div class="uc-box">
      <ul class="filter-list">
        <li v-for="(t, i) in tabs" :key="t.value" :class="{ first: i === 0, active: status === t.value }">
          <a href="javascript:void(0);" :data-status="t.value" @click="setStatus(t.value)">{{ t.label }}</a>
        </li>
      </ul>
      <div class="user_order_list" id="refund_order_list">
        <div v-if="!list.length" style="margin: 200px auto; width: 100px; height: 100px; font-size: 20px; color: #ddd">
          <i class="layui-icon layui-icon-cart-simple" style="font-size: 30px; margin-left: 20px"></i><br />
          暂无订单
        </div>
        <li v-for="r in list" :key="r.id" class="uc-order-item uc-order-item-finish">
          <div class="order-detail">
            <div class="order-summary">
              <div class="order-status">{{ r.status_txt || '' }}</div>
            </div>
            <table class="order-detail-table">
              <thead>
                <tr>
                  <th class="col-main">
                    <p class="caption-info">
                      申请时间：{{ r.create_time }}
                      <span class="sep">|</span>
                      订单号：<a>{{ r.order_no }}</a>
                    </p>
                  </th>
                  <th class="col-sub">
                    <p class="caption-price">
                      退款金额：<span class="num">{{ r.refund_price }}</span>元
                    </p>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="g in r.goodsList || []" :key="g.id">
                  <td class="order-items">
                    <ul class="goods-list">
                      <li>
                        <div class="figure figure-thumb">
                          <NuxtLink :to="`/goods/${g.goods_id || g.id}`" target="_blank">
                            <img :src="firstImage(g.logo || g.slider_image || g.image)" width="80" height="80" :alt="g.goods_name || g.name" />
                          </NuxtLink>
                        </div>
                        <div class="order_text">
                          <p class="name" style="margin: 0">
                            <NuxtLink :to="`/goods/${g.goods_id || g.id}`" target="_blank" class="order_info">
                              {{ g.goods_name || g.name }} {{ g.rule && g.rule != 0 ? g.rule : '' }}
                            </NuxtLink>
                          </p>
                          <p class="price">{{ g.price }}元 × {{ g.cart_num || g.num }}</p>
                        </div>
                      </li>
                    </ul>
                  </td>
                </tr>
                <tr style="border-top: 1px dashed #e0e0e0">
                  <td class="order-bar" colspan="2">
                    <NuxtLink :to="`/user/refund/${r.id}`" style="margin-left: 20px" class="btn-small btn-line-gray order-btn">
                      退款进度
                    </NuxtLink>
                    <a
                      v-if="r.status === 1"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      style="margin-left: 20px"
                      @click="cancelRefund(r)"
                      >取消退款</a
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </li>
      </div>
      <div id="pages" style="float: right">
        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const router = useRouter()
const status = computed(() => (route.query.status !== undefined ? Number(route.query.status) : 0))
const page = computed(() => Number(route.query.page || 1))
const tabs = [
  { label: '全部订单', value: 0 },
  { label: '申请中', value: 1 },
  { label: '已退款', value: 2 }
]
const list = ref<any[]>([])
const lastPage = ref(1)

function setStatus(v: number) {
  router.push({ query: { status: v, page: undefined } })
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

async function load() {
  try {
    const d = await apiGet<any>('/api/orderRefund/index', {
      page: page.value,
      limit: 10,
      status: status.value || undefined
    })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
async function cancelRefund(r: any) {
  if (!confirm('确认取消退款申请？')) return
  try {
    await apiGet('/api/orderRefund/cancelRefund', { id: r.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}

useHead({ title: '退款/售后 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>
