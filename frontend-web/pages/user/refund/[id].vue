<template>
  <div v-if="refund" class="panel">
    <h2 class="blk-title">退款详情</h2>
    <div class="status">{{ refund.status_txt || '' }}</div>

    <h3 class="blk">商品</h3>
    <div v-if="refund.order_detail" class="goods">
      <img :src="firstImage(refund.order_detail.slider_image || refund.order_detail.image)" alt="" />
      <div>
        <div>{{ refund.order_detail.name }}</div>
        <div class="muted">× {{ refund.order_detail.num }}</div>
      </div>
    </div>

    <h3 class="blk">退款信息</h3>
    <div class="meta">
      <div><span>退款金额</span><b class="price">¥{{ refund.refund_price }}</b></div>
      <div><span>退款原因</span>{{ refund.reason || '-' }}</div>
      <div><span>申请时间</span>{{ refund.create_time }}</div>
      <div v-if="refund.refund_express"><span>退货物流</span>{{ refund.refund_express_name }} {{ refund.refund_express }}</div>
    </div>

    <div v-if="refund.status === 1" class="actions">
      <button class="btn" @click="cancel">撤销申请</button>
      <button class="btn btn-primary" @click="showExpress = true">填写退货物流</button>
    </div>
    <div v-if="showExpress" class="express-form">
      <input v-model="expressName" type="text" placeholder="物流公司" />
      <input v-model="expressNo" type="text" placeholder="物流单号" />
      <button class="btn btn-primary" @click="submitExpress">提交</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`refund-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/orderRefund/getDetail', { refund_id: id.value })
  } catch {
    return {}
  }
})
const refund = computed(() => data.value)
useHead({ title: '退款详情 - 电子元器件之家' })

const showExpress = ref(false)
const expressName = ref('')
const expressNo = ref('')

async function cancel() {
  if (!confirm('确认撤销退款申请？')) return
  try {
    await apiGet('/api/orderRefund/cancelRefund', { id: id.value })
    location.reload()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function submitExpress() {
  try {
    await apiPost('/api/orderRefund/refundExpress', { id: id.value, refund_express_name: expressName.value, refund_express: expressNo.value })
    location.reload()
  } catch (e: any) {
    alert(e?.message || '提交失败')
  }
}
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 10px; font-size: 16px; }
.status { color: var(--primary); font-size: 16px; font-weight: 700; }
.blk { font-size: 15px; margin: 20px 0 10px; }
.goods { display: flex; gap: 12px; align-items: center; }
.goods img { width: 56px; height: 56px; object-fit: contain; border: 1px solid var(--border); }
.meta div { display: flex; gap: 16px; padding: 6px 0; font-size: 13px; }
.meta span { color: var(--text-3); width: 80px; }
.actions { margin-top: 20px; display: flex; gap: 10px; }
.express-form { margin-top: 14px; display: flex; gap: 10px; max-width: 520px; }
.express-form input { flex: 1; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
</style>
