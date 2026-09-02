<script setup>
// 确认订单页（购物车结算 / 立即购买）
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IconMapPin,
  IconPlus,
  IconChevronRight,
  IconWallet,
  IconBrandWechat,
  IconBrandAlipay,
  IconShieldCheck,
} from '@tabler/icons-vue'
import { cartApi, addressApi, orderApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const submitting = ref(false)

// 商品（结算明细）
const goods = ref([])
const cartId = ref('')
const title = ref('确认订单')

// 地址
const addresses = ref([])
const selectedAddrId = ref(null)
const showAddrForm = ref(false)
const addrForm = ref({ name: '', tel: '', province: '', city: '', district: '', address: '', is_default: true })
const addrSaving = ref(false)

// 支付
const payConf = ref({ config: {}, balance: 0 })
const payWay = ref('balance')
const payMethods = computed(() => {
  const c = payConf.value.config || {}
  const list = []
  if (String(c.wechat_pay) === '1') list.push({ key: 'wechat_pay', label: '微信支付', icon: IconBrandWechat })
  if (String(c.alipay) === '1') list.push({ key: 'alipay', label: '支付宝', icon: IconBrandAlipay })
  if (String(c.balance_pay) === '1') list.push({ key: 'balance', label: '余额支付', icon: IconWallet })
  if (!list.find((m) => m.key === payWay.value) && list.length) payWay.value = list[0].key
  return list
})

// 试算结果
const trial = ref(null)
const trialError = ref('')

const totalAmount = computed(() => Number(trial.value?.total_amount || 0))
const totalPostage = computed(() => Number(trial.value?.total_postage || 0))
const couponDiscount = computed(() => Number(trial.value?.coupon_discount || 0))
const totalRealPay = computed(() => Number(trial.value?.total_real_pay || 0))

const selectedAddr = computed(() => addresses.value.find((a) => Number(a.id) === Number(selectedAddrId.value)))

const payLabel = computed(() => {
  const m = payMethods.value.find((x) => x.key === payWay.value)
  return m ? m.label : '余额支付'
})

function buildGoodsFromCart(items) {
  return items.map((i) => ({
    goods_id: i.goods_id,
    rule_id: Number(i.rule_id || 0),
    num: Number(i.goods_num),
    pinname: '',
    wprice: 0,
  }))
}

// 商品清单统一从试算结果渲染（含名称/图片/价格）
const trialGoods = computed(() => {
  const list = []
  const orders = trial.value?.order_list || []
  orders.forEach((o) => {
    ;(o.goodsList || []).forEach((g) => list.push(g))
  })
  return list
})

function buildTrailParam() {
  return {
    goods: goods.value,
    cart_id: cartId.value,
    address_id: selectedAddrId.value,
    orderType: 1,
    pay_way: payWay.value,
    platform_coupon: '',
    remark: [],
    seller_coupon: [{ seller_id: 0, coupon: '' }],
    useIntegral: false,
  }
}

async function load() {
  loading.value = true
  try {
    // 1) 商品来源：购物车 or 立即购买
    const cartIds = String(route.query.cart_ids || '')
    if (cartIds) {
      const ids = cartIds.split(',').map(Number)
      const d = await cartApi.list(100)
      const items = (d.data || []).filter((i) => ids.includes(Number(i.id)))
      if (!items.length) throw new Error('购物车商品不存在，请重新选择')
      goods.value = buildGoodsFromCart(items)
      cartId.value = ids.join(',')
      title.value = `确认订单（${items.length} 件商品）`
    } else if (route.query.goods_id) {
      goods.value = [
        {
          goods_id: Number(route.query.goods_id),
          rule_id: Number(route.query.rule_id || 0),
          num: Math.max(1, Number(route.query.num || 1)),
          pinname: '',
          wprice: 0,
        },
      ]
      cartId.value = ''
      title.value = '确认订单（立即购买）'
    } else {
      throw new Error('缺少结算参数')
    }

    // 2) 地址
    const addrData = await addressApi.list()
    addresses.value = addrData || []
    const def = addresses.value.find((a) => String(a.is_default) === '1') || addresses.value[0]
    selectedAddrId.value = def ? Number(def.id) : null

    // 3) 支付配置
    const pc = await orderApi.payConf()
    payConf.value = { config: pc.config || {}, balance: Number(pc.balance || 0) }

    // 4) 首次试算
    await doTrail()
  } catch (e) {
    trialError.value = e.message || '加载失败'
  }
  loading.value = false
}

async function doTrail() {
  trialError.value = ''
  if (!selectedAddrId.value) {
    trial.value = null
    return
  }
  try {
    const d = await orderApi.trail(buildTrailParam())
    trial.value = d
  } catch (e) {
    trialError.value = e.message || '试算失败'
    trial.value = null
  }
}

function pickAddr(id) {
  selectedAddrId.value = Number(id)
  doTrail()
}

async function saveAddr() {
  const f = addrForm.value
  if (!f.name || !f.tel) { alert('请填写收货人和手机号'); return }
  if (!/^1\d{10}$/.test(f.tel)) { alert('手机号格式不正确'); return }
  if (!f.province || !f.city || !f.district || !f.address) { alert('请填写完整的中文省市区和详细地址'); return }
  addrSaving.value = true
  try {
    const addr = await addressApi.add({ ...f })
    addresses.value = addresses.value.concat([addr])
    selectedAddrId.value = Number(addr.id)
    showAddrForm.value = false
    doTrail()
  } catch (e) {
    alert(e.message || '保存地址失败')
  }
  addrSaving.value = false
}

async function submit() {
  if (!selectedAddrId.value) { alert('请先选择收货地址'); return }
  if (!trial.value) { alert('请先完成金额试算'); return }
  if (payWay.value === 'balance' && totalRealPay.value > Number(payConf.value.balance || 0)) {
    alert(`余额不足：需支付 ¥${totalRealPay.value.toFixed(2)}，当前余额 ¥${Number(payConf.value.balance || 0).toFixed(2)}`)
    return
  }
  submitting.value = true
  try {
    const res = await orderApi.create(buildTrailParam())
    const orderNo = res.msg || ''
    router.push({
      path: '/order-result',
      query: { no: orderNo, amount: totalRealPay.value.toFixed(2), pay_way: payLabel.value },
    })
  } catch (e) {
    alert(e.message || '下单失败')
  }
  submitting.value = false
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader :title="title" desc="核对商品与收货信息后提交订单" :crumbs="[{ label: '首页', to: '/' }, { label: '确认订单' }]" />

    <div class="container-px py-10">
      <div v-if="loading" class="flex justify-center py-24">
        <div class="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600"></div>
      </div>

      <div v-else-if="trialError && !goods.length" class="mx-auto max-w-md rounded-3xl bg-white py-16 text-center shadow-card ring-1 ring-line">
        <p class="text-ink-soft">{{ trialError }}</p>
        <RouterLink to="/goods" class="mt-6 inline-block rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-500">去逛逛</RouterLink>
      </div>

      <div v-else class="grid gap-6 lg:grid-cols-[1fr_380px]">
        <!-- 左列 -->
        <div class="space-y-6">
          <!-- 收货地址 -->
          <section class="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="flex items-center gap-2 font-display text-base font-bold text-ink">
                <IconMapPin :size="18" class="text-brand-600" /> 收货地址
              </h2>
              <button class="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500" @click="showAddrForm = true">
                <IconPlus :size="15" /> 新增地址
              </button>
            </div>

            <div v-if="!addresses.length" class="rounded-xl bg-surface-2 px-4 py-8 text-center text-sm text-ink-faint">
              还没有收货地址，请点击右上角新增
            </div>

            <div v-else class="grid gap-3 sm:grid-cols-2">
              <button
                v-for="a in addresses"
                :key="a.id"
                class="relative rounded-xl border p-4 text-left transition-all"
                :class="Number(a.id) === Number(selectedAddrId) ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20' : 'border-line hover:border-brand-300'"
                @click="pickAddr(a.id)"
              >
                <div class="flex items-center gap-2">
                  <span class="text-sm font-semibold text-ink">{{ a.name }}</span>
                  <span class="font-mono text-xs text-ink-soft">{{ a.tel }}</span>
                  <span v-if="String(a.is_default) === '1'" class="rounded bg-brand-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">默认</span>
                </div>
                <p class="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                  {{ a.province }}{{ a.city }}{{ a.district }} {{ a.address }}
                </p>
              </button>
            </div>
          </section>

          <!-- 商品清单 -->
          <section class="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <h2 class="mb-4 font-display text-base font-bold text-ink">商品清单</h2>
            <div v-if="!trialGoods.length" class="py-6 text-center text-sm text-ink-faint">正在加载商品信息…</div>
            <div v-else class="divide-y divide-line">
              <div v-for="(g, gi) in trialGoods" :key="gi" class="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <RouterLink :to="`/goods/${g.goods_id}`" class="block h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line">
                  <img v-if="g.pic" :src="imgUrl(g.pic)" :alt="g.name" class="h-full w-full object-cover" />
                  <span v-else class="flex h-full items-center justify-center text-lg font-bold text-brand-200">{{ String(g.name || '?').charAt(0) }}</span>
                </RouterLink>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-ink">{{ g.name || `商品 #${g.goods_id}` }}</p>
                  <p v-if="g.rule" class="mt-0.5 text-xs text-ink-faint">{{ g.rule }}</p>
                  <p class="mt-0.5 text-xs text-ink-faint">数量 × {{ g.num }}</p>
                </div>
                <div class="text-sm font-bold text-ink">¥{{ (Number(g.price || 0) * Number(g.num)).toFixed(2) }}</div>
              </div>
            </div>
          </section>

          <!-- 备注 -->
          <section class="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <h2 class="mb-3 font-display text-base font-bold text-ink">订单备注</h2>
            <textarea
              class="w-full resize-none rounded-xl border border-line bg-surface-1 px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-brand-400"
              rows="2"
              placeholder="选填，可备注对商品的特殊要求"
            ></textarea>
          </section>
        </div>

        <!-- 右列：结算栏 -->
        <aside class="h-fit space-y-4 lg:sticky lg:top-24">
          <div class="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <h2 class="mb-4 font-display text-base font-bold text-ink">支付方式</h2>
            <div class="space-y-2.5">
              <button
                v-for="m in payMethods"
                :key="m.key"
                class="flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all"
                :class="payWay === m.key ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/20' : 'border-line hover:border-brand-300'"
                @click="payWay = m.key; doTrail()"
              >
                <component :is="m.icon" :size="20" class="text-brand-600" />
                <span class="flex-1 text-sm font-semibold text-ink">{{ m.label }}</span>
                <span v-if="m.key === 'balance'" class="text-xs text-ink-faint">余额 ¥{{ Number(payConf.balance || 0).toFixed(2) }}</span>
                <span class="h-4 w-4 rounded-full border-2 transition-colors" :class="payWay === m.key ? 'border-brand-600 bg-brand-600' : 'border-line'" />
              </button>
            </div>
          </div>

          <div class="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <h2 class="mb-4 font-display text-base font-bold text-ink">金额明细</h2>
            <div class="space-y-2.5 text-sm">
              <div class="flex justify-between text-ink-soft">
                <span>商品总额</span>
                <span class="text-ink">¥{{ totalAmount.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between text-ink-soft">
                <span>运费</span>
                <span class="text-ink">{{ totalPostage ? '¥' + totalPostage.toFixed(2) : '免运费' }}</span>
              </div>
              <div v-if="couponDiscount > 0" class="flex justify-between text-ink-soft">
                <span>优惠</span>
                <span class="text-danger">-¥{{ couponDiscount.toFixed(2) }}</span>
              </div>
              <div class="my-2 border-t border-dashed border-line" />
              <div class="flex items-end justify-between">
                <span class="text-sm text-ink-soft">应付金额</span>
                <span class="font-display text-2xl font-bold text-brand-600">¥{{ totalRealPay.toFixed(2) }}</span>
              </div>
            </div>
            <button
              class="mt-5 w-full rounded-xl bg-brand-600 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              :disabled="submitting || !trial"
              @click="submit"
            >
              {{ submitting ? '提交中…' : `提交订单 · ¥${totalRealPay.toFixed(2)}` }}
            </button>
            <p v-if="trialError" class="mt-3 text-center text-xs text-danger">{{ trialError }}</p>
          </div>

          <p class="flex items-center justify-center gap-1.5 text-xs text-ink-faint">
            <IconShieldCheck :size="14" /> 提交即表示同意平台交易规则
          </p>
        </aside>
      </div>
    </div>

    <!-- 新增地址弹窗 -->
    <div v-if="showAddrForm" class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm" @click.self="showAddrForm = false">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="mb-5 font-display text-lg font-bold text-ink">新增收货地址</h3>
        <div class="grid grid-cols-2 gap-4">
          <input v-model="addrForm.name" placeholder="收货人姓名 *" class="col-span-1 rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <input v-model="addrForm.tel" placeholder="手机号 *" class="col-span-1 rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <input v-model="addrForm.province" placeholder="省份（中文，如 广东省）*" class="rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <input v-model="addrForm.city" placeholder="城市（中文，如 深圳市）*" class="rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <input v-model="addrForm.district" placeholder="区县（中文，如 南山区）*" class="rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400" />
          <div class="col-span-1 flex items-center gap-2">
            <input id="addr-default" v-model="addrForm.is_default" type="checkbox" class="h-4 w-4 accent-brand-600" />
            <label for="addr-default" class="text-sm text-ink-soft">设为默认地址</label>
          </div>
          <textarea v-model="addrForm.address" placeholder="详细地址（街道、门牌号）*" rows="2" class="col-span-2 resize-none rounded-xl border border-line bg-surface-1 px-4 py-2.5 text-sm outline-none focus:border-brand-400"></textarea>
        </div>
        <div class="mt-5 flex justify-end gap-3">
          <button class="rounded-xl border border-line px-6 py-2.5 text-sm font-medium text-ink-soft hover:bg-surface-2" @click="showAddrForm = false">取消</button>
          <button class="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-500" :disabled="addrSaving" @click="saveAddr">
            {{ addrSaving ? '保存中…' : '保存地址' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
