<template>
  <div class="content_detail">
    <div class="uc-box">
      <ul class="filter-list">
        <li v-for="(t, i) in tabs" :key="t.value" :class="{ first: i === 0, active: status === t.value }">
          <a href="javascript:void(0);" :data-status="t.value" @click="setStatus(t.value)">{{ t.label }}</a>
        </li>
      </ul>
      <div class="search-form clearfix">
        <input v-model.trim="keywords" type="search" autocomplete="off" placeholder="输入订单号" class="search-text" />
        <button class="search_btn" @click="doSearch">搜索</button>
      </div>
      <div class="user_order_list" id="user_order_list">
        <div v-if="!list.length" style="margin: 200px auto; width: 100px; height: 100px; font-size: 20px; color: #ddd">
          <i class="layui-icon layui-icon-cart-simple" style="font-size: 30px; margin-left: 20px"></i><br />
          暂无订单
        </div>
        <li v-for="o in list" :key="o.id" class="uc-order-item uc-order-item-finish">
          <div v-if="o.status === 0" class="order-remove" @click="cancel(o)">
            <img :src="trashImg" alt="垃圾桶" />
          </div>
          <div class="order-detail">
            <div class="order-summary">
              <div class="order-status">{{ o.status_txt || statusText(o.status) }}</div>
            </div>
            <table class="order-detail-table">
              <thead>
                <tr>
                  <th class="col-main">
                    <p class="caption-info">
                      <font v-if="o.ctype == 1" style="color: #ff0000">[供应产品]</font>
                      下单时间：{{ o.create_time }}
                      <span class="sep">|</span>
                      订单号：<a>{{ o.order_no }}</a>
                      <span class="sep">|</span>
                      {{ o.pay_txt }}
                    </p>
                  </th>
                  <th class="col-sub">
                    <p class="caption-price">
                      实付金额：<span class="num">{{ o.pay_price }}</span>元
                    </p>
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="g in o.detail || []" :key="g.id">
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
                          <p class="price" style="color: #e93323">
                            {{ g.price }}元 × {{ g.cart_num || g.num }}
                            <span v-if="o.refund_detail_id == g.id" style="color: #31bdec">【退款审批中】</span>
                          </p>
                        </div>
                      </li>
                    </ul>
                  </td>
                  <td class="order-actions">
                    <a
                      v-if="o.status === 2"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      @click="goRefund(o, g)"
                      >申请退款</a
                    >
                    <a
                      v-if="o.status === 3"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      @click="appraise(o, g)"
                      >评价</a
                    >
                  </td>
                </tr>
                <tr style="border-top: 1px dashed #e0e0e0">
                  <td class="order-bar" colspan="2">
                    <span style="color: #757575; font-size: 12px; position: relative; top: 15px"
                      >操作提示：右侧操作按钮针对的整个订单的操作</span
                    >
                    <a
                      v-if="o.status === 0"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      style="margin-left: 20px"
                      @click="pay(o)"
                      >去支付</a
                    >
                    <a
                      v-if="o.status === 2"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      style="margin-left: 20px"
                      @click="received(o)"
                      >确认收货</a
                    >
                    <a
                      v-if="o.status === 2"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      style="margin-left: 20px"
                      @click="express(o)"
                      >查看物流</a
                    >
                    <a
                      v-if="o.status === 0"
                      href="javascript:void(0)"
                      class="btn-small btn-line-gray btn-contract order-btn"
                      style="margin-left: 20px"
                      @click="cancel(o)"
                      >取消订单</a
                    >
                    <NuxtLink :to="`/user/order/${o.id}`" class="btn-small btn-line-gray order-btn">订单详情</NuxtLink>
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
const trashImg = '/statics/home/default/image/trash.png'
const status = computed(() => (route.query.status !== undefined ? Number(route.query.status) : -1))
const page = computed(() => Number(route.query.page || 1))
const keywords = ref((route.query.keywords as string) || '')

const tabs = [
  { label: '全部订单', value: -1 },
  { label: '待支付', value: 0 },
  { label: '待发货', value: 1 },
  { label: '待收货', value: 2 },
  { label: '已完成', value: 3 }
]
const list = ref<any[]>([])
const lastPage = ref(1)

function statusText(s: number) {
  return ['待付款', '待发货', '待收货', '已完成'][s] || ''
}
function setStatus(v: number) {
  router.push({ query: { status: v === -1 ? undefined : v, page: undefined } })
}
function doSearch() {
  router.push({ query: { ...route.query, keywords: keywords.value || undefined, page: undefined } })
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

async function load() {
  try {
    const d = await apiGet<any>('/api/userOrder/index', {
      status: status.value,
      page: page.value,
      limit: 10,
      keywords: keywords.value || undefined
    })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}

async function pay(o: any) {
  try {
    const d: any = await apiPost('/api/userOrder/goPay', { order_id: o.id, pay_way: 1 })
    if (typeof d === 'string' && /^https?:\/\//.test(d)) {
      window.location.href = d
      return
    }
    alert('支付参数已生成，请在支付页完成支付')
  } catch (e: any) {
    alert(e?.message || '发起支付失败')
  }
}
async function cancel(o: any) {
  if (!confirm('确认取消该订单？')) return
  try {
    await apiGet('/api/userOrder/cancel', { id: o.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function received(o: any) {
  try {
    await apiGet('/api/userOrder/received', { id: o.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function express(o: any) {
  try {
    const d: any = await apiGet('/api/userOrder/express', { id: o.id })
    const detail = (d?.detail || []).map((x: any) => `${x.time || ''} ${x.context || x.status || ''}`).join('\n')
    alert(`物流公司：${d?.express_name || '-'}\n单号：${d?.delivery_no || '-'}\n\n${detail || '暂无物流信息'}`)
  } catch (e: any) {
    alert(e?.message || '获取物流失败')
  }
}
function goRefund(o: any, g: any) {
  navigateTo(`/user/refund/${o.id}?order_detail_id=${g.id}`)
}
function appraise(o: any, g: any) {
  navigateTo(`/user/appraise?order_id=${o.id}&order_detail_id=${g.id}`)
}

useHead({ title: '我的订单 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>
