<template>
  <div class="order_container">
    <div class="checkout-detail">
      <div class="address-header">
        <span class="header-title">收货地址</span>
      </div>
      <div class="address-list">
        <div
          v-for="a in addresses"
          :key="a.id"
          class="address-item"
          :class="{ active: a.id === address?.id }"
          @click="pickAddress(a)"
        >
          <div class="address-info">
            <div class="name">{{ a.real_name }}<span style="color: rgb(176, 176, 176)"></span></div>
            <div class="tel">{{ a.phone }}</div>
            <div class="address-con">
              <span>{{ a.province }}</span><span>{{ a.city }}</span><span>{{ a.county }}</span>
              <span class="info">{{ a.detail }}</span>
            </div>
          </div>
        </div>
        <div class="address-item" @click="navigateTo('/user/address')">
          <div class="add-desc">
            <span style="font-size: 20px">+</span>
            <span>添加新地址</span>
          </div>
        </div>
      </div>

      <div class="address-header">
        <span class="header-title">商品列表</span>
      </div>
      <div class="detail-section" style="margin-top: 10px" id="order-detail-list">
        <div v-for="(g, i) in items" :key="i" class="goods-list">
          <div class="good-item">
            <div class="item-desc good-img">
              <img :src="firstImage(g.image)" />
            </div>
            <div class="item-desc good-name">
              <span style="color: #424242 !important">{{ g.title }}</span><br />
              <span class="goods-rule">{{ g.sku }}</span>
            </div>
            <div class="item-desc price-box">
              <div class="item-desc good-price">
                <span style="color: #e93323">￥{{ g.price }}</span> x {{ g.num }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <div class="section-options section-shipment">
          <div class="options-desc options-header">
            <div class="title">支付方式</div>
          </div>
          <div class="options-desc">
            <div class="options-list">
              <div
                v-if="payWayMap.wechat_pay == 1"
                class="options-item pay_way"
                :class="{ pay_selected: payWay === 'wechat_pay' }"
                data-way="wechat_pay"
                @click="payWay = 'wechat_pay'"
              >
                <i class="iconfont icon-iconfontweixin"></i> 微信
              </div>
              <div
                v-if="payWayMap.alipay == 1"
                class="options-item pay_way"
                :class="{ pay_selected: payWay === 'alipay' }"
                data-way="alipay"
                @click="payWay = 'alipay'"
              >
                <i class="iconfont icon-alipay"></i> 支付宝
              </div>
              <div
                v-if="payWayMap.balance_pay == 1"
                class="options-item pay_way"
                :class="{ pay_selected: payWay === 'balance' }"
                data-way="balance"
                @click="payWay = 'balance'"
              >
                <i class="layui-icon layui-icon-rmb"></i> 余额支付
              </div>
              <span v-if="!hasPayWay" style="font-size: 14px; color: #ff5722; top: -2px; position: relative">
                暂无可用的支付方式,请联系电话或直接点击右侧在线客服
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="detail-section count-detail">
        <div class="section-bill">
          <div class="bill-item">
            <div class="bill-name">商品件数：</div>
            <div class="bill-money" id="goods-num">{{ goodsNum }}</div>
          </div>
          <div class="bill-item">
            <div class="bill-name">商品总价：</div>
            <div class="bill-money" id="goods-price">{{ trial?.total_amount ?? subtotal }}</div>
          </div>
          <div class="bill-item">
            <div class="bill-name">运费：</div>
            <div class="bill-money" id="goods-postage">{{ trial?.total_postage ?? 0 }}</div>
          </div>
          <div class="bill-item total-price">
            <div class="bill-name">应付总额：</div>
            <div class="bill-money"><em id="goods-real-pay">{{ trial?.total_real_pay ?? subtotal }}</em>元</div>
          </div>
        </div>
      </div>

      <div class="detail-section footer-detail clearfix">
        <div class="footer-address">
          <div class="selecter-address">
            <div class="address-name">{{ address?.real_name }} {{ address?.phone }}</div>
            <div class="address-desc">
              <span>{{ address?.province }} {{ address?.city }} {{ address?.county }} {{ address?.detail }}</span>
            </div>
          </div>
        </div>
        <div class="submit-order" @click="submit">{{ submitting ? '提交中...' : '立即下单' }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('order')
const checkoutState = useState<any>('checkout', () => null)
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const items = computed<any[]>(() => checkoutState.value || [])
const addresses = ref<any[]>([])
const address = ref<any>(null)
const payWay = ref('wechat_pay')
const trial = ref<any>(null)
const submitting = ref(false)
const payWayMap = ref<Record<string, any>>({})

const hasPayWay = computed(() =>
  ['wechat_pay', 'alipay', 'balance_pay'].some((k) => Number(payWayMap.value[k]) === 1)
)
const subtotal = computed(() => items.value.reduce((s, g) => s + Number(g.price) * g.num, 0).toFixed(2))
const goodsNum = computed(() => items.value.reduce((s, g) => s + Number(g.num || 0), 0))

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
  runTrial()
}

async function submit() {
  if (!address.value) return alert('请选择收货地址')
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

useHead({ title: '填写订单信息 - 电子元器件之家' })
if (!loggedIn.value) {
  await navigateTo('/login?redirect=/cart')
} else if (!items.value.length) {
  await navigateTo('/cart')
}
await loadAddress()
try {
  const conf = await apiGet<any>('/api/order/getPayConf')
  if (conf?.config) payWayMap.value = conf.config
} catch {
  payWayMap.value = { wechat_pay: 1, alipay: 1, balance_pay: 1 }
}
await runTrial()
</script>
