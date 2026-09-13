<template>
  <div class="order-page">
    <section class="section">
      <h2 class="section-title">确认订单</h2>

      <div class="addr-box">
        <div v-if="address" class="addr">
          <div class="name">{{ address.real_name }} <span class="muted">{{ address.phone }}</span></div>
          <div class="muted">{{ address.province }} {{ address.city }} {{ address.county }} {{ address.detail }}</div>
          <button class="btn" @click="showAddr = !showAddr">更换地址</button>
        </div>
        <div v-else class="addr empty-addr">
          暂无收货地址
          <NuxtLink to="/user/address" class="btn">去添加</NuxtLink>
        </div>

        <div v-if="showAddr" class="addr-list">
          <div v-for="a in addresses" :key="a.id" class="addr-item" :class="{ on: a.id === address?.id }" @click="pickAddress(a)">
            <div>{{ a.real_name }} {{ a.phone }}</div>
            <div class="muted">{{ a.province }} {{ a.city }} {{ a.county }} {{ a.detail }}</div>
          </div>
        </div>
      </div>

      <h3 class="blk">商品清单</h3>
      <table class="tbl">
        <thead><tr><th>商品</th><th>单价</th><th>数量</th><th>小计</th></tr></thead>
        <tbody>
          <tr v-for="(g, i) in items" :key="i">
            <td class="gcell">
              <img :src="firstImage(g.image)" alt="" />
              <div><div>{{ g.title }}</div><div class="muted">{{ g.sku }}</div></div>
            </td>
            <td>¥{{ g.price }}</td>
            <td>{{ g.num }}</td>
            <td class="price">¥{{ (Number(g.price) * g.num).toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>

      <h3 class="blk">支付方式</h3>
      <div class="pay-ways">
        <label v-for="(v, k) in payWayMap" :key="k" class="pay-way" :class="{ on: payWay === k }">
          <input v-model="payWay" type="radio" :value="k" /> {{ payName(k) }}
        </label>
      </div>

      <h3 class="blk">金额</h3>
      <div class="amounts">
        <div><span>商品总额</span><b>¥{{ trial?.total_amount ?? subtotal }}</b></div>
        <div><span>运费</span><b>¥{{ trial?.total_postage ?? 0 }}</b></div>
        <div><span>优惠</span><b>-¥{{ trial?.total_discount ?? 0 }}</b></div>
        <div class="final"><span>应付金额</span><b class="price">¥{{ trial?.total_real_pay ?? subtotal }}</b></div>
      </div>

      <div class="remark">
        <label>订单备注</label>
        <input v-model="remark" type="text" placeholder="选填" />
      </div>

      <div class="submit-bar">
        <NuxtLink to="/cart" class="btn">返回购物车</NuxtLink>
        <button class="btn btn-primary" :disabled="!address || submitting" @click="submit">
          {{ submitting ? '提交中...' : '提交订单' }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const checkoutState = useState<any>('checkout', () => null)
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const items = computed<any[]>(() => checkoutState.value || [])
const addresses = ref<any[]>([])
const address = ref<any>(null)
const showAddr = ref(false)
const payWay = ref('wechat_pay')
const remark = ref('')
const trial = ref<any>(null)
const submitting = ref(false)

const payWayMap = ref<Record<string, any>>({})
const subtotal = computed(() => items.value.reduce((s, g) => s + Number(g.price) * g.num, 0).toFixed(2))

function payName(k: string) {
  return { wechat_pay: '微信支付', alipay: '支付宝', balance_pay: '余额支付' }[k] || k
}

async function loadAddress() {
  try {
    const d = await apiGet<any>('/api/address/getUserAddress')
    addresses.value = Array.isArray(d) ? d : d?.list || []
    address.value = addresses.value.find((a: any) => a.is_default == 1) || addresses.value[0] || null
  } catch {
    addresses.value = []
  }
}

async function runTrial() {
  if (!items.value.length) return
  try {
    const d = await apiPost<any>('/api/order/trail', {
      goods: items.value.map((g) => ({ goods_id: g.id, rule_id: g.rule_id, num: g.num, pinname: g.pinname || '' })),
      address_id: address.value?.id || 0,
      seller_coupon: [],
      platform_coupon: '',
      useIntegral: false
    })
    trial.value = d
  } catch {
    /* ignore */
  }
}

function pickAddress(a: any) {
  address.value = a
  showAddr.value = false
  runTrial()
}

async function submit() {
  if (!address.value) return
  submitting.value = true
  try {
    const cartIds = items.value.map((g) => g.cart_id).filter(Boolean)
    const res: any = await apiPost('/api/order/createOrder', {
      goods: items.value.map((g) => ({ goods_id: g.id, rule_id: g.rule_id, num: g.num, pinname: g.pinname || '' })),
      address_id: address.value.id,
      pay_way: payWay.value,
      orderType: 1,
      cart_id: cartIds,
      seller_coupon: [],
      platform_coupon: '',
      remark: [],
      useIntegral: false
    })
    checkoutState.value = null
    await refreshCart()
    // 支付返回：字符串 URL 则跳转，否则进入订单列表
    const pay = res
    if (typeof pay === 'string' && /^https?:\/\//.test(pay)) {
      window.location.href = pay
      return
    }
    if (pay?.code_url || pay?.qr_code) {
      alert('订单已创建，请扫码支付')
    } else {
      alert('订单提交成功')
    }
    await navigateTo('/user/order')
  } catch (e: any) {
    alert(e?.message || '下单失败')
  } finally {
    submitting.value = false
  }
}

useHead({ title: '确认订单 - 电子元器件之家' })
if (!loggedIn.value) {
  await navigateTo('/login?redirect=/cart')
} else if (!items.value.length) {
  await navigateTo('/cart')
}
await loadAddress()
// 初始化支付方式
try {
  const conf = await apiGet<any>('/api/order/getPayConf')
  if (conf?.config) payWayMap.value = conf.config
} catch {
  payWayMap.value = { wechat_pay: 1, alipay: 1, balance_pay: 1 }
}
await runTrial()
</script>

<style scoped>
.section { background: #fff; border-radius: var(--radius); padding: 18px; }
.addr-box { border: 1px solid var(--border); border-radius: var(--radius); padding: 14px; }
.addr { display: flex; align-items: center; gap: 16px; }
.addr .btn { margin-left: auto; }
.empty-addr { display: flex; align-items: center; gap: 14px; color: var(--text-3); }
.addr-list { margin-top: 12px; border-top: 1px dashed var(--border); padding-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.addr-item { border: 1px solid var(--border); border-radius: var(--radius); padding: 10px; cursor: pointer; }
.addr-item.on { border-color: var(--primary); background: #fff7f8; }
.blk { font-size: 15px; margin: 22px 0 10px; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.gcell { display: flex; align-items: center; gap: 10px; }
.gcell img { width: 46px; height: 46px; object-fit: contain; }
.pay-ways { display: flex; gap: 14px; }
.pay-way { border: 1px solid var(--border); border-radius: var(--radius); padding: 10px 18px; cursor: pointer; display: flex; align-items: center; gap: 6px; }
.pay-way.on { border-color: var(--primary); color: var(--primary); }
.amounts { max-width: 340px; margin-left: auto; }
.amounts div { display: flex; justify-content: space-between; padding: 6px 0; }
.amounts .final { border-top: 1px solid var(--border); margin-top: 6px; padding-top: 10px; }
.amounts .final b { font-size: 20px; }
.remark { margin-top: 18px; display: flex; align-items: center; gap: 12px; }
.remark input { flex: 1; max-width: 420px; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.submit-bar { margin-top: 22px; display: flex; justify-content: flex-end; gap: 12px; }
</style>
