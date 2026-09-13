<template>
  <div v-if="order" class="panel">
    <div class="status-bar">
      <div class="st">{{ order.status_txt || '' }}</div>
      <div class="actions">
        <button v-if="order.status === 0" class="btn" @click="cancel">取消订单</button>
        <button v-if="order.status === 0" class="btn btn-primary" @click="pay">去支付</button>
        <button v-if="order.status === 2" class="btn" @click="showExpress">查看物流</button>
        <button v-if="order.status === 2" class="btn" @click="received">确认收货</button>
        <NuxtLink v-if="order.status === 3" class="btn" :to="`/user/appraise?order_id=${order.id}&order_detail_id=${goodsInfo[0]?.id || 0}`">评价</NuxtLink>
      </div>
    </div>

    <h3 class="blk">收货信息</h3>
    <div class="addr">
      <div>{{ order.real_name }} {{ order.phone }}</div>
      <div class="muted">{{ order.province }} {{ order.city }} {{ order.county }} {{ order.detail }}</div>
    </div>

    <h3 class="blk">商品清单</h3>
    <table class="tbl">
      <thead><tr><th>商品</th><th>单价</th><th>数量</th><th>小计</th></tr></thead>
      <tbody>
        <tr v-for="g in goodsInfo" :key="g.id">
          <td class="gcell">
            <img :src="firstImage(g.slider_image || g.image)" alt="" />
            <span>{{ g.name }}</span>
          </td>
          <td>¥{{ g.price }}</td>
          <td>{{ g.num }}</td>
          <td class="price">¥{{ (g.price * g.num).toFixed(2) }}</td>
        </tr>
      </tbody>
    </table>

    <h3 class="blk">金额</h3>
    <div class="amounts">
      <div><span>商品总额</span><b>¥{{ order.total_price }}</b></div>
      <div><span>运费</span><b>¥{{ order.freight_price || 0 }}</b></div>
      <div><span>实付金额</span><b class="price">¥{{ order.pay_price }}</b></div>
    </div>

    <h3 class="blk">订单信息</h3>
    <div class="meta">
      <div><span>订单编号</span>{{ order.order_no }}</div>
      <div><span>下单时间</span>{{ order.create_time }}</div>
      <div v-if="order.pay_time"><span>支付时间</span>{{ order.pay_time }}</div>
      <div v-if="order.pay_way_txt"><span>支付方式</span>{{ order.pay_way_txt }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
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
useHead(() => ({ title: `订单详情 - 电子元器件之家` }))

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
async function pay() {
  try {
    const d: any = await apiPost('/api/userOrder/goPay', { order_id: id.value, pay_way: 1 })
    alert('支付参数已生成，请在支付页完成支付')
  } catch (e: any) {
    alert(e?.message || '发起支付失败')
  }
}
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.status-bar { display: flex; align-items: center; justify-content: space-between; background: #fff7f8; padding: 16px; border-radius: var(--radius); }
.status-bar .st { font-size: 18px; font-weight: 700; color: var(--primary); }
.status-bar .actions { display: flex; gap: 10px; }
.blk { font-size: 15px; margin: 22px 0 10px; }
.addr { padding: 10px 14px; background: #fafafa; border-radius: var(--radius); }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.gcell { display: flex; align-items: center; gap: 10px; }
.gcell img { width: 46px; height: 46px; object-fit: contain; }
.amounts { max-width: 320px; margin-left: auto; }
.amounts div { display: flex; justify-content: space-between; padding: 6px 0; }
.meta div { display: flex; gap: 16px; padding: 6px 0; font-size: 13px; }
.meta span { color: var(--text-3); width: 80px; }
</style>
