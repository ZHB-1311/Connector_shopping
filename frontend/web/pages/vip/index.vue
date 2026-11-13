<template>
  <div class="vip-page">
    <div class="container vip-wrap">
      <!-- ==================== 面包屑 ==================== -->
      <div class="vip-bar">
        <div class="vip-bar__in">
          <NuxtLink to="/">首页</NuxtLink>
          <span class="vip-bar__sep">&gt;</span>
          <span class="vip-bar__cur">超级会员</span>
        </div>
      </div>

      <!-- ==================== 我的会员状态 ==================== -->
      <section class="vip-hero" :class="{ 'is-on': vipActive }">
        <div class="vip-hero__glow" aria-hidden="true"></div>
        <div class="vip-hero__body">
          <div class="vip-hero__badge">
            <span class="vip-hero__crown">{{ vipActive ? 'VIP' : 'SVIP' }}</span>
          </div>
          <div class="vip-hero__main">
            <h1 class="vip-hero__title">
              {{ vipActive ? '您已是超级会员' : '开通超级会员，享专属权益' }}
            </h1>
            <p v-if="vipActive" class="vip-hero__sub">有效期至 {{ endTime }} · 续费享连续权益</p>
            <p v-else class="vip-hero__sub">全场商品会员价、包邮、积分加速，一次开通长期享</p>

            <ul class="vip-hero__eq">
              <li v-for="(b, i) in benefits" :key="i">{{ b }}</li>
              <li v-if="!benefits.length" class="is-muted">暂无可展示权益</li>
            </ul>
          </div>
        </div>

        <dl class="vip-hero__nums">
          <div class="vip-num">
            <dt>累计为你省</dt>
            <dd class="num">¥{{ money(totalSave) }}</dd>
          </div>
          <div class="vip-num">
            <dt>账户余额</dt>
            <dd class="num">¥{{ money(balance) }}</dd>
          </div>
        </dl>
      </section>

      <!-- ==================== 会员卡列表 ==================== -->
      <section v-if="!vipActive" class="vip-sec">
        <header class="vip-sec__hd">
          <h2 class="u-section-title">选择会员卡</h2>
          <span class="vip-sec__hint">开通后即刻享受会员价与包邮</span>
        </header>

        <div v-if="loading" class="vip-loading">会员卡加载中…</div>
        <p v-else-if="errMsg" class="vip-err">{{ errMsg }}</p>
        <p v-else-if="!cards.length" class="vip-empty">暂无可开通的会员卡</p>

        <div v-else class="vip-grid">
          <article v-for="c in cards" :key="c.id" class="vip-card">
            <span class="vip-card__ico">
              <img v-if="c.icon" :src="c.icon" :alt="c.title" />
            </span>
            <h3 class="vip-card__name">{{ c.title }}</h3>
            <div class="vip-card__price">
              <span class="vip-card__cur"><i>¥</i><b class="num">{{ money(c.price) }}</b></span>
            </div>
            <button type="button" class="vip-card__btn" :disabled="submitting" @click="openBuy(c)">
              立即开通
            </button>
          </article>
        </div>
      </section>

      <p v-else class="vip-tip">您当前会员仍在有效期内，到期前可在本页续费。</p>
    </div>

    <!-- ==================== 开通弹窗 ==================== -->
    <Teleport to="body">
      <div v-if="buying" class="vip-modal" @click.self="closeBuy">
        <div class="vip-modal__box">
          <header class="vip-modal__hd">
            <h3 class="vip-modal__ttl">{{ success ? '开通成功' : '开通超级会员' }}</h3>
            <button type="button" class="vip-modal__x" @click="closeBuy">×</button>
          </header>

          <!-- 成功态 -->
          <div v-if="success" class="vip-done">
            <p class="vip-done__ok">会员已开通，权益即刻生效</p>
            <p class="vip-done__sub">有效期至 {{ successEndTime }}</p>
            <button type="button" class="vip-btn" @click="closeBuy">好的</button>
          </div>

          <!-- 表单态 -->
          <div v-else class="vip-form">
            <div class="vip-sum">
              <span class="vip-sum__ico"><img v-if="buying.icon" :src="buying.icon" :alt="buying.title" /></span>
              <span class="vip-sum__body">
                <span class="vip-sum__name">{{ buying.title }}</span>
                <span class="vip-sum__meta num">¥{{ money(buying.price) }}</span>
              </span>
              <span class="vip-sum__total num">¥{{ money(buying.price) }}</span>
            </div>

            <div class="vip-block">
              <div class="vip-block__hd"><span class="vip-block__ttl">支付方式</span></div>
              <div v-if="payOptions.length" class="vip-pay">
                <button
                  v-for="p in payOptions"
                  :key="p.key"
                  type="button"
                  class="vip-pay__item"
                  :class="{ 'is-on': payWay === p.key }"
                  @click="payWay = p.key"
                >
                  {{ p.label }}
                </button>
              </div>
              <p v-else class="vip-block__none">站点暂未开启在线支付，请联系客服开通</p>
            </div>

            <p v-if="payWay === 'balance' && Number(balance) < Number(buying.price)" class="vip-err">
              余额不足，请充值或选择其他支付方式
            </p>
            <p v-if="errMsg" class="vip-err">{{ errMsg }}</p>

            <div class="vip-form__foot">
              <span class="vip-form__pay">应付 <b class="num">¥{{ money(buying.price) }}</b></span>
              <button
                type="button"
                class="vip-btn"
                :disabled="submitting || (payWay === 'balance' && Number(balance) < Number(buying.price))"
                @click="submitBuy"
              >
                {{ submitting ? '提交中…' : '确认开通' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { money } from '~/composables/useApi'

const { loggedIn } = useAuth()
const route = useRoute()

// ==================== 数据 ====================
const loading = ref(true)
const errMsg = ref('')
const info = ref<any>(null)

// 支付配置
const payWays = ref<any>({})

// 购买弹窗状态
const buying = ref<any>(null)
const payWay = ref('wechat_pay')
const submitting = ref(false)
const success = ref(false)
const successEndTime = ref('')

// ==================== 派生值 ====================
const cards = computed<any[]>(() => info.value?.cardList || [])
const vipActive = computed(() => {
  const v = info.value?.vipInfo
  return !!v && typeof v === 'object' && Object.keys(v).length > 0
})
const endTime = computed(() => info.value?.vipInfo?.end_time || '')
const totalSave = computed(() => Number(info.value?.totalSave || 0))
const balance = computed(() => Number(info.value?.userInfo?.balance || 0))

const equity = computed(() => info.value?.equityInfo || {})
const benefits = computed<string[]>(() => {
  const e = equity.value
  const arr: string[] = []
  if (Number(e.free_postage) === 1) arr.push('全场包邮')
  if (e.discount) arr.push(`${Math.round(Number(e.discount) * 10)}折优惠`)
  if (e.integral) arr.push(`积分 ${e.integral} 倍`)
  return arr
})

const payOptions = computed(() => {
  const list = [
    { key: 'wechat_pay', label: '微信支付', open: Number(payWays.value.wechat_pay) === 1 },
    { key: 'alipay', label: '支付宝', open: Number(payWays.value.alipay) === 1 },
    { key: 'balance', label: '余额支付', open: Number(payWays.value.balance_pay) === 1 }
  ]
  return list.filter((p) => p.open)
})

// ==================== 加载 ====================
async function load() {
  loading.value = true
  errMsg.value = ''
  try {
    const d: any = await apiGet<any>('/addons/vip/api.index/index')
    info.value = d
  } catch (e: any) {
    errMsg.value = e?.message || '会员信息加载失败'
  } finally {
    loading.value = false
  }
}

async function loadPayConf() {
  try {
    const d: any = await apiGet<any>('/api/order/getPayConf')
    payWays.value = d?.config || {}
  } catch {
    payWays.value = {}
  }
}

onMounted(async () => {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent('/vip')}`)
    return
  }
  await Promise.all([load(), loadPayConf()])
})

// ==================== 开通流程 ====================
function openBuy(card: any) {
  if (!loggedIn.value) {
    navigateTo(`/login?redirect=${encodeURIComponent('/vip')}`)
    return
  }
  buying.value = card
  success.value = false
  errMsg.value = ''
  submitting.value = false
  if (payOptions.value.length) payWay.value = payOptions.value[0].key
}

function closeBuy() {
  if (submitting.value) return
  buying.value = null
  success.value = false
}

async function submitBuy() {
  if (!buying.value) return
  submitting.value = true
  errMsg.value = ''
  try {
    const d: any = await apiPost('/addons/vip/api.index/createOrder', {
      card_id: buying.value.id,
      pay_way: payWay.value
    })

    // 三方支付：后端返回收银台地址（http(s) 字符串），整页跳转
    if (typeof d === 'string' && /^https?:\/\//.test(d)) {
      window.location.href = d
      return
    }
    // 余额 / 0 元支付：后端已直接发卡，本地视为成功
    if (Array.isArray(d) || !d || (typeof d === 'object' && Object.keys(d).length === 0)) {
      success.value = true
      successEndTime.value = ''
      await load() // 刷新我的会员状态
      if (vipActive.value) successEndTime.value = endTime.value
      return
    }
    // 微信等扫码支付
    if (d?.qr_code || d?.code_url) {
      alert('会员订单已创建，请用微信扫码完成支付')
    } else {
      alert('会员订单已创建，请完成支付')
    }
    closeBuy()
  } catch (e: any) {
    errMsg.value = e?.message || '开通失败，请稍后重试'
  } finally {
    submitting.value = false
  }
}

useHead(() => ({ title: '超级会员 - 电子元器件之家' }))
</script>

<style scoped>
/* ==================== 容器 ==================== */
.vip-page {
  padding-bottom: 48px;
  background: var(--c-bg);
}
.vip-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.vip-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: var(--fs-xs);
}
.vip-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.vip-bar__in a:hover {
  color: var(--c-accent);
}
.vip-bar__sep {
  color: var(--c-line);
}
.vip-bar__cur {
  color: var(--c-muted);
}
.vip-wrap {
  margin-top: 18px;
}

/* ==================== 我的会员状态 ==================== */
.vip-hero {
  position: relative;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  padding: 26px 28px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, #3a3f4b 0%, #2b2f3a 100%);
  color: #fff;
  overflow: hidden;
  box-shadow: var(--sh-soft);
}
.vip-hero.is-on {
  background: linear-gradient(135deg, #e23b2e 0%, #f0563f 100%);
}
.vip-hero__glow {
  position: absolute;
  right: -60px;
  top: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
}
.vip-hero__body {
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  flex: 1 1 auto;
  min-width: 0;
}
.vip-hero__badge {
  flex: 0 0 auto;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.35);
}
.vip-hero__crown {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 1px;
}
.vip-hero__title {
  margin: 0;
  font-size: var(--fs-lg);
  font-weight: 700;
}
.vip-hero__sub {
  margin: 6px 0 10px;
  color: rgba(255, 255, 255, 0.82);
  font-size: var(--fs-sm);
}
.vip-hero__eq {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.vip-hero__eq li {
  padding: 3px 10px;
  border-radius: var(--r-xs);
  background: rgba(255, 255, 255, 0.16);
  font-size: 12px;
}
.vip-hero__eq li.is-muted {
  background: transparent;
  color: rgba(255, 255, 255, 0.6);
}
.vip-hero__nums {
  position: relative;
  display: flex;
  gap: 28px;
  margin: 0;
}
.vip-num dt {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}
.vip-num dd {
  margin: 4px 0 0;
  font-size: var(--fs-lg);
  font-weight: 700;
}

/* ==================== 会员卡列表 ==================== */
.vip-sec {
  margin-top: 18px;
  padding: 20px 24px 24px;
  background: var(--c-card);
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
}
.vip-sec__hd {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}
.vip-sec__hint {
  color: var(--c-label);
  font-size: var(--fs-xs);
}
.vip-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.vip-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px 18px 22px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: linear-gradient(180deg, #fffaf7 0%, #fff 100%);
  transition: var(--ease);
}
.vip-card:hover {
  border-color: var(--c-hot);
  box-shadow: 0 10px 24px rgba(217, 45, 32, 0.12);
  transform: translateY(-2px);
}
.vip-card__ico {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #f6f8fb;
  overflow: hidden;
}
.vip-card__ico img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.vip-card__name {
  margin: 12px 0 6px;
  color: var(--c-ink);
  font-size: var(--fs-md);
  font-weight: 700;
}
.vip-card__price {
  margin-bottom: 16px;
  color: var(--c-hot);
  font-weight: 800;
}
.vip-card__cur i {
  font-style: normal;
  font-size: var(--fs-md);
}
.vip-card__cur b {
  font-size: 30px;
  line-height: 1;
}
.vip-card__btn {
  width: 100%;
  height: 42px;
  border: 0;
  border-radius: var(--r-sm);
  background: linear-gradient(135deg, #ff7a45, var(--c-hot));
  color: #fff;
  font-size: var(--fs-sm);
  font-weight: 700;
  cursor: pointer;
  transition: var(--ease);
}
.vip-card__btn:hover {
  filter: brightness(1.05);
}
.vip-card__btn:disabled {
  background: var(--c-line);
  color: var(--c-label);
  cursor: not-allowed;
}

.vip-loading,
.vip-empty,
.vip-tip {
  padding: 26px 0;
  color: var(--c-label);
  font-size: var(--fs-sm);
  text-align: center;
}
.vip-err {
  margin: 0 0 14px;
  padding: 8px 12px;
  border-radius: var(--r-xs);
  background: var(--c-hot-soft);
  color: var(--c-hot);
  font-size: var(--fs-xs);
}

/* ==================== 开通弹窗 ==================== */
.vip-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(11, 31, 51, 0.45);
}
.vip-modal__box {
  width: min(560px, 100%);
  max-height: 86vh;
  display: flex;
  flex-direction: column;
  background: var(--c-card);
  border-radius: var(--r-lg);
  box-shadow: 0 24px 60px rgba(11, 31, 51, 0.28);
  overflow: hidden;
}
.vip-modal__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--c-line);
}
.vip-modal__ttl {
  margin: 0;
  color: var(--c-ink);
  font-size: var(--fs-md);
  font-weight: 700;
}
.vip-modal__x {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: var(--r-xs);
  background: transparent;
  color: var(--c-label);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.vip-modal__x:hover {
  background: var(--c-line-2);
}
.vip-form {
  padding: 18px 20px 20px;
}
.vip-sum {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--r-sm);
  background: #f7f9fc;
}
.vip-sum__ico {
  flex: 0 0 auto;
  width: 48px;
  height: 48px;
  border-radius: var(--r-xs);
  background: #fff;
  overflow: hidden;
}
.vip-sum__ico img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.vip-sum__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1 1 auto;
  min-width: 0;
}
.vip-sum__name {
  color: var(--c-ink);
  font-size: var(--fs-xs);
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vip-sum__meta {
  color: var(--c-label);
  font-size: 12px;
}
.vip-sum__total {
  color: var(--c-hot);
  font-size: var(--fs-md);
  font-weight: 700;
}
.vip-block {
  margin-top: 16px;
}
.vip-block__hd {
  margin-bottom: 8px;
}
.vip-block__ttl {
  color: var(--c-ink);
  font-size: var(--fs-xs);
  font-weight: 600;
}
.vip-block__none {
  margin: 0;
  padding: 10px 12px;
  border-radius: var(--r-xs);
  background: var(--c-warn-soft);
  color: var(--c-warn);
  font-size: 12px;
}
.vip-pay {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.vip-pay__item {
  padding: 8px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-ink-2);
  font-size: var(--fs-xs);
  cursor: pointer;
  transition: var(--ease);
}
.vip-pay__item.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}
.vip-form__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px solid var(--c-line);
}
.vip-form__pay {
  color: var(--c-muted);
  font-size: var(--fs-xs);
}
.vip-form__pay b {
  color: var(--c-hot);
  font-size: var(--fs-lg);
}
.vip-btn {
  height: 44px;
  padding: 0 30px;
  border: 0;
  border-radius: var(--r-sm);
  background: linear-gradient(135deg, #ff7a45, var(--c-hot));
  color: #fff;
  font-size: var(--fs-sm);
  font-weight: 700;
  cursor: pointer;
  transition: var(--ease);
}
.vip-btn:hover {
  filter: brightness(1.05);
}
.vip-btn:disabled {
  background: var(--c-line);
  color: var(--c-label);
  cursor: not-allowed;
}
.vip-done {
  padding: 34px 24px 28px;
  text-align: center;
}
.vip-done__ok {
  margin: 0 0 8px;
  color: var(--c-green);
  font-size: var(--fs-md);
  font-weight: 700;
}
.vip-done__sub {
  margin: 0 0 20px;
  color: var(--c-muted);
  font-size: var(--fs-xs);
}

/* ==================== 响应式 ==================== */
@media (max-width: 1100px) {
  .vip-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .vip-hero {
    padding: 20px;
  }
  .vip-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .vip-sec {
    padding: 16px;
  }
}
@media (max-width: 480px) {
  .vip-modal {
    padding: 0;
    align-items: flex-end;
  }
  .vip-modal__box {
    max-height: 92vh;
    border-radius: var(--r-lg) var(--r-lg) 0 0;
  }
}
</style>
