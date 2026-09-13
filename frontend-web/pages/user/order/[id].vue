<template>
  <div v-if="order" class="content_detail" style="padding: 20px">
    <div class="sub_box">
      <h2 class="subtitle">订单号：{{ order.order_no }}</h2>
      <div class="actions">
        <div class="status-btn-box">
          <NuxtLink to="/user/order" class="btn-small btn-line-gray" style="margin-left: 10px; margin-top: 0">返回</NuxtLink>
        </div>
      </div>
    </div>

    <div class="express">
      <div class="order_title">
        <span>{{ order.status_txt || statusText(order.status) }}</span>
      </div>
      <div class="order-progress">
        <ol class="progress-list clearfix">
          <li class="step step-done step-first">
            <div class="order_progress"><span class="text">下单</span></div>
            <div class="info">{{ order.create_time }}</div>
          </li>
          <li class="step" :class="{ 'step-done': !!order.pay_time }">
            <div class="order_progress"><span class="text">付款</span></div>
            <div class="info">{{ order.pay_time }}</div>
          </li>
          <li class="step" :class="{ 'step-done': !!order.delivery_time }">
            <div class="order_progress"><span class="text">发货</span></div>
            <div class="info">{{ order.delivery_time }}</div>
          </li>
          <li class="step" :class="{ 'step-done': !!order.received_time }">
            <div class="order_progress"><span class="text">交易成功</span></div>
            <div class="info">{{ order.received_time }}</div>
          </li>
          <li class="step step_last" :class="{ 'step-done': !!order.user_comments_time }">
            <div class="order_progress"><span class="text">评价</span></div>
            <div class="info">{{ order.user_comments_time }}</div>
          </li>
        </ol>
      </div>
      <div class="order-delivery">
        <p class="delivery-num">
          物流公司：{{ order.delivery_name || '-' }} 运单号：{{ order.delivery_no || '-' }}
        </p>
      </div>
    </div>

    <div class="order-goods">
      <table class="goods-table">
        <tbody>
          <tr v-for="g in goodsInfo" :key="g.id" class="goods-box" style="height: 110px">
            <td class="col col-thumb">
              <div class="figure figure-thumb">
                <NuxtLink target="_blank" :to="`/goods/${g.goods_id || g.id}`">
                  <img :src="firstImage(g.logo || g.slider_image || g.image)" width="80" height="80" :alt="g.goods_name || g.name" />
                </NuxtLink>
              </div>
            </td>
            <td colspan="3" class="col col-info">
              <table class="col-info-box">
                <tbody>
                  <tr class="goods-box-info">
                    <td class="col col-name">
                      <div class="name">
                        <NuxtLink target="_blank" :to="`/goods/${g.goods_id || g.id}`" style="color: #757575">
                          {{ g.goods_name || g.name }}
                        </NuxtLink>
                        <div v-if="g.rule" style="color: #757575; margin-top: 10px">{{ String(g.rule).replace('※', ' ') }}</div>
                      </div>
                    </td>
                    <td class="col col-price">
                      <p class="price" style="margin-left: 50px; color: #e93323">
                        {{ g.price }}元 × {{ g.cart_num || g.num }}<br />
                        <span style="font-size: 13px">{{ g.apply_refund_num ? `${g.apply_refund_num} 件退款中` : '' }}</span>
                      </p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="order-detail-info">
      <h3>收货信息</h3>
      <table class="info-table">
        <tbody>
          <tr>
            <th>姓&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;名：</th>
            <td>{{ order.real_name || order.address?.user_name }}</td>
          </tr>
          <tr>
            <th>联系电话：</th>
            <td>{{ order.phone || order.address?.phone }}</td>
          </tr>
          <tr>
            <th>收货地址：</th>
            <td>
              {{ order.province || order.address?.province }}{{ order.city || order.address?.city
              }}{{ order.county || order.address?.county }}{{ order.detail || order.address?.detail }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="refundList.length" class="order-detail-info" style="border-bottom: 1px solid #e0e0e0; min-height: 80px">
      <h3>退款记录</h3>
      <table class="info-table">
        <tbody>
          <tr v-for="r in refundList" :key="r.id">
            <th>{{ r.create_time }}：</th>
            <td>状态：{{ refundStatusText(r.status) }}</td>
            <td>
              <NuxtLink target="_blank" :to="`/user/refund/${r.id}`" class="btn-small btn-line-gray order-btn">查看退款详情</NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="order-detail-info" style="border-bottom: 1px solid #e0e0e0; min-height: 80px">
      <h3>支付方式</h3>
      <table class="info-table">
        <tbody>
          <tr>
            <th>支付方式：</th>
            <td>{{ order.pay_txt || order.pay_way_txt }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="order-detail-total">
      <table class="total-table">
        <tbody>
          <tr>
            <th>商品总价：</th>
            <td><span class="num">{{ order.order_price ?? order.total_price }}</span>元</td>
          </tr>
          <tr>
            <th>运费：</th>
            <td><span class="num">{{ order.pay_postage ?? order.freight_price ?? 0 }}</span>元</td>
          </tr>
          <tr>
            <th class="total">实付金额：</th>
            <td class="total"><span class="num">{{ order.pay_price }}</span>元</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="order-detail-info" style="border-top: 1px solid #e0e0e0; padding-top: 14px; margin-top: 14px">
      <div class="status-btn-box" style="display: flex; gap: 10px">
        <a v-if="order.status === 0" href="javascript:void(0)" class="btn-small btn-line-gray" @click="cancel">取消订单</a>
        <a v-if="order.status === 0" href="javascript:void(0)" class="btn-small btn-line-gray" @click="pay">去支付</a>
        <a v-if="order.status === 2" href="javascript:void(0)" class="btn-small btn-line-gray" @click="express">查看物流</a>
        <a v-if="order.status === 2" href="javascript:void(0)" class="btn-small btn-line-gray" @click="received">确认收货</a>
        <NuxtLink
          v-if="order.status === 3"
          class="btn-small btn-line-gray"
          :to="`/user/appraise?order_id=${order.id}&order_detail_id=${goodsInfo[0]?.id || 0}`"
          >评价</NuxtLink
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { refresh: refreshCart } = useCart()

const { data } = await useAsyncData(`order-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/userOrder/detail', { id: id.value })
  } catch {
    return {}
  }
})
const order = computed(() => data.value?.order)
const goodsInfo = computed<any[]>(() => data.value?.goodsInfo || [])
const refundList = computed<any[]>(() => data.value?.rlist || data.value?.refundList || [])
useHead(() => ({ title: `订单详情 - 电子元器件之家` }))

function statusText(s: number) {
  return ['待付款', '待发货', '待收货', '已完成'][s] || ''
}
function refundStatusText(s: number) {
  return { 1: '待审批', 2: '通过', 3: '拒绝', 4: '取消' }[s] || '未知'
}

async function cancel() {
  if (!confirm('确认取消该订单？')) return
  try {
    await apiGet('/api/userOrder/cancel', { id: id.value })
    location.reload()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function received() {
  try {
    await apiGet('/api/userOrder/received', { id: id.value })
    location.reload()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function showExpress() {
  try {
    const d: any = await apiGet('/api/userOrder/express', { id: id.value })
    const detail = (d?.detail || []).map((x: any) => `${x.time || ''} ${x.context || x.status || ''}`).join('\n')
    alert(`物流公司：${d?.express_name || '-'}\n单号：${d?.delivery_no || '-'}\n\n${detail || '暂无物流信息'}`)
  } catch (e: any) {
    alert(e?.message || '获取物流失败')
  }
}
const express = showExpress
async function pay() {
  try {
    const d: any = await apiPost('/api/userOrder/goPay', { order_id: id.value, pay_way: 1 })
    if (typeof d === 'string' && /^https?:\/\//.test(d)) {
      window.location.href = d
      return
    }
    alert('支付参数已生成，请在支付页完成支付')
  } catch (e: any) {
    alert(e?.message || '发起支付失败')
  }
}
</script>
