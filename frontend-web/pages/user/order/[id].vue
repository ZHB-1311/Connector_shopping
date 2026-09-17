<template>
  <div v-if="order" class="content_detail uc-stack">
    <!-- 页头 -->
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">订单详情</h1>
        <p class="uc-head__sub">
          订单号 <b class="uc-num">{{ order.order_no }}</b>
        </p>
      </div>
      <div class="uc-head__acts">
        <span class="uc-badge" :class="badgeOf(order.status)">{{ order.status_txt || statusText(order.status) }}</span>
        <NuxtLink class="u-btn" to="/user/order">返回订单列表</NuxtLink>
      </div>
    </section>

    <!-- 进度 -->
    <section class="uc-card">
      <header class="uc-card__hd"><h2>订单进度</h2></header>
      <div class="uc-card__bd">
        <ol class="od-steps">
          <li v-for="s in steps" :key="s.label" class="od-step" :class="{ 'is-done': s.time }">
            <span class="od-step__dot" aria-hidden="true"></span>
            <div class="od-step__body">
              <span class="od-step__label">{{ s.label }}</span>
              <time class="od-step__time">{{ s.time || '—' }}</time>
            </div>
          </li>
        </ol>
        <p class="od-express">
          <span class="uc-muted">物流公司</span>
          <b>{{ order.delivery_name || '—' }}</b>
          <span class="uc-muted">运单号</span>
          <b class="uc-num">{{ order.delivery_no || '—' }}</b>
        </p>
      </div>
    </section>

    <!-- 商品 -->
    <section class="uc-card">
      <header class="uc-card__hd">
        <h2>商品清单</h2>
        <span class="uc-cnt">{{ goodsInfo.length }} 件</span>
      </header>
      <div class="uc-card__bd">
        <div v-for="g in goodsInfo" :key="g.id" class="uc-goods">
          <NuxtLink class="uc-thumb" :to="`/goods/${g.goods_id || g.id}`" target="_blank">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            <img :src="goodsImg(g)" :alt="goodsName(g)" />
          </NuxtLink>
          <div class="uc-goods__main">
            <NuxtLink class="uc-goods__name" :to="`/goods/${g.goods_id || g.id}`" target="_blank" :title="goodsName(g)">
              {{ goodsName(g) }}
            </NuxtLink>
            <div class="uc-goods__meta">
              <span v-if="g.rule" class="sku">{{ String(g.rule).replace('※', ' ') }}</span>
              <span v-if="g.apply_refund_num" class="uc-badge uc-badge--info">{{ g.apply_refund_num }} 件退款中</span>
            </div>
          </div>
          <div class="uc-goods__price">
            <div class="uc-money"><i>¥</i>{{ g.price }}</div>
            <div class="uc-muted uc-num">× {{ g.cart_num || g.num }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 收货信息 / 支付方式 -->
    <section class="od-cols">
      <div class="uc-card">
        <header class="uc-card__hd"><h3>收货信息</h3></header>
        <div class="uc-card__bd">
          <dl class="od-info">
            <div class="od-info__row">
              <dt>收货人</dt>
              <dd>{{ order.real_name || order.address?.user_name || '—' }}</dd>
            </div>
            <div class="od-info__row">
              <dt>联系电话</dt>
              <dd class="uc-num">{{ order.phone || order.address?.phone || '—' }}</dd>
            </div>
            <div class="od-info__row">
              <dt>收货地址</dt>
              <dd>
                {{ order.province || order.address?.province }}{{ order.city || order.address?.city }}{{ order.county || order.address?.county }}{{ order.detail || order.address?.detail }}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="uc-card">
        <header class="uc-card__hd"><h3>支付方式</h3></header>
        <div class="uc-card__bd">
          <dl class="od-info">
            <div class="od-info__row">
              <dt>支付方式</dt>
              <dd>{{ order.pay_txt || order.pay_way_txt || '—' }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <!-- 退款记录 -->
    <section v-if="refundList.length" class="uc-card">
      <header class="uc-card__hd">
        <h3>退款记录</h3>
        <span class="uc-cnt">{{ refundList.length }} 条</span>
      </header>
      <div class="uc-card__bd uc-card__bd--flush">
        <table class="uc-table">
          <thead>
            <tr>
              <th>申请时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in refundList" :key="r.id">
              <td class="uc-num">{{ r.create_time }}</td>
              <td>
                <span class="uc-badge" :class="refundBadge(r.status)">{{ refundStatusText(r.status) }}</span>
              </td>
              <td><NuxtLink class="u-btn" :to="`/user/refund/${r.id}`">查看退款详情</NuxtLink></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 金额 + 操作 -->
    <section class="uc-card">
      <div class="uc-card__bd od-total">
        <div class="od-total__list">
          <div class="od-total__row">
            <span class="uc-muted">商品总价</span>
            <span class="uc-num">¥{{ order.order_price ?? order.total_price }}</span>
          </div>
          <div class="od-total__row">
            <span class="uc-muted">运费</span>
            <span class="uc-num">¥{{ order.pay_postage ?? order.freight_price ?? 0 }}</span>
          </div>
        </div>
        <div class="od-total__pay">
          <span class="uc-muted">实付金额</span>
          <span class="uc-money od-total__num"><i>¥</i>{{ order.pay_price }}</span>
        </div>
      </div>
      <footer class="uc-card__ft">
        <button v-if="order.status === 0" class="u-btn" type="button" @click="cancel">取消订单</button>
        <button v-if="order.status === 0" class="u-btn is-primary" type="button" @click="pay">去支付</button>
        <button v-if="order.status === 2" class="u-btn" type="button" @click="express">查看物流</button>
        <button v-if="order.status === 2" class="u-btn is-primary" type="button" @click="received">确认收货</button>
        <NuxtLink
          v-if="order.status === 3"
          class="u-btn is-primary"
          :to="`/user/appraise?order_id=${order.id}&order_detail_id=${goodsInfo[0]?.id || 0}`"
          >评价</NuxtLink
        >
      </footer>
    </section>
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

const steps = computed(() => [
  { label: '提交订单', time: order.value?.create_time },
  { label: '完成付款', time: order.value?.pay_time },
  { label: '商家发货', time: order.value?.delivery_time },
  { label: '交易成功', time: order.value?.received_time },
  { label: '完成评价', time: order.value?.user_comments_time }
])

function statusText(s: number) {
  return ['待付款', '待发货', '待收货', '已完成'][s] || ''
}
function badgeOf(s: number) {
  if (s === 0) return 'uc-badge--wait'
  if (s === 3) return 'uc-badge--ok'
  return 'uc-badge--info'
}
function refundStatusText(s: number) {
  return { 1: '待审批', 2: '通过', 3: '拒绝', 4: '取消' }[s] || '未知'
}
function refundBadge(s: number) {
  if (s === 2) return 'uc-badge--ok'
  if (s === 3) return 'uc-badge--hot'
  if (s === 1) return 'uc-badge--wait'
  return 'uc-badge--muted'
}
function goodsImg(g: any): string {
  return firstImage(g.logo || g.slider_image || g.image)
}
function goodsName(g: any): string {
  return String(g.goods_name || g.name || '')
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

<style scoped>
/* 进度条 */
.od-steps {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  margin: 0;
  padding: 0;
  list-style: none;
}
.od-step {
  position: relative;
  padding-right: 10px;
}
.od-step::before {
  content: '';
  position: absolute;
  left: 9px;
  right: 0;
  top: 8px;
  height: 2px;
  background: var(--c-line);
}
.od-step:last-child::before {
  display: none;
}
.od-step.is-done::before {
  background: var(--c-accent);
}
.od-step__dot {
  position: relative;
  z-index: 1;
  display: block;
  width: 18px;
  height: 18px;
  border: 2px solid var(--c-line);
  border-radius: 50%;
  background: var(--c-card);
}
.od-step.is-done .od-step__dot {
  border-color: var(--c-accent);
  background: var(--c-accent);
  box-shadow: 0 0 0 3px var(--c-accent-soft);
}
.od-step__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 10px;
}
.od-step__label {
  color: var(--c-ink-2);
  font-size: 13px;
  font-weight: 600;
}
.od-step.is-done .od-step__label {
  color: var(--c-accent);
}
.od-step__time {
  color: var(--c-label);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}
.od-express {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin: 22px 0 0;
  padding-top: 16px;
  border-top: 1px dashed var(--c-line);
  font-size: 13px;
}
.od-express b {
  margin-right: 10px;
  color: var(--c-ink-2);
  font-weight: 600;
}

/* 收货信息 / 支付方式 */
.od-cols {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 16px;
}
.od-info {
  margin: 0;
}
.od-info__row {
  display: flex;
  gap: 14px;
  padding: 7px 0;
}
.od-info__row + .od-info__row {
  border-top: 1px dashed var(--c-line);
}
.od-info dt {
  flex: 0 0 auto;
  width: 66px;
  color: var(--c-label);
  font-size: 12.5px;
}
.od-info dd {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: var(--c-ink-2);
  font-size: 13.5px;
  word-break: break-all;
}

/* 金额 */
.od-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}
.od-total__list {
  flex: 1 1 auto;
  min-width: 0;
}
.od-total__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 5px 0;
  font-size: 13.5px;
}
.od-total__pay {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex: 0 0 auto;
  padding-left: 24px;
  border-left: 1px dashed var(--c-line);
  font-size: 13px;
}
.od-total__num {
  font-size: 26px;
}

@media (max-width: 1100px) {
  .od-cols {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
