<template>
  <div class="panel">
    <h2 class="blk-title">我的余额</h2>
    <div class="balance-bar">
      <div><span class="muted">账户余额</span><b class="price">¥{{ total.balance }}</b></div>
      <div><span class="muted">累计充值</span><b>¥{{ total.rechargeAmount }}</b></div>
      <div><span class="muted">累计消费</span><b>¥{{ total.spendAmount }}</b></div>
      <button class="btn btn-primary" @click="showRecharge = true">充值</button>
    </div>

    <div v-if="showRecharge" class="recharge-form">
      <input v-model.number="amount" type="number" placeholder="充值金额" />
      <select v-model.number="payWay">
        <option :value="1">微信支付</option>
        <option :value="2">支付宝</option>
      </select>
      <button class="btn btn-primary" @click="recharge">确认充值</button>
    </div>

    <table class="tbl">
      <thead><tr><th>时间</th><th>类型</th><th>金额</th><th>说明</th></tr></thead>
      <tbody>
        <tr v-for="r in list" :key="r.id">
          <td>{{ r.create_time }}</td>
          <td>{{ r.type_txt || r.type }}</td>
          <td :class="Number(r.amount) >= 0 ? 'plus' : 'minus'">¥{{ r.amount }}</td>
          <td>{{ r.remark || '-' }}</td>
        </tr>
      </tbody>
    </table>
    <div v-if="!list.length" class="empty">暂无余额记录</div>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)
const total = reactive({ balance: 0, rechargeAmount: 0, spendAmount: 0 })
const showRecharge = ref(false)
const amount = ref(100)
const payWay = ref(1)

async function load() {
  try {
    const t = await apiGet<any>('/api/balanceLog/getTotalInfo')
    Object.assign(total, t || {})
    const d = await apiGet<any>('/api/balanceLog/index', { page: page.value, limit: 20 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
async function recharge() {
  if (amount.value <= 0) return
  try {
    await apiPost('/api/balance/recharge', { amount: amount.value, pay_way: payWay.value })
    alert('充值订单已创建，请完成支付')
    showRecharge.value = false
  } catch (e: any) {
    alert(e?.message || '充值失败')
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '我的余额 - 电子元器件之家' })
await load()
watch(page, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 12px; font-size: 16px; }
.balance-bar { background: #fff7f8; border-radius: var(--radius); padding: 16px; display: flex; align-items: center; gap: 40px; margin-bottom: 16px; }
.balance-bar b { font-size: 22px; margin-left: 8px; }
.balance-bar .btn { margin-left: auto; }
.recharge-form { display: flex; gap: 10px; margin-bottom: 16px; max-width: 520px; }
.recharge-form input, .recharge-form select { height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.recharge-form input { flex: 1; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.plus { color: #1a9c5b; }
.minus { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
</style>
