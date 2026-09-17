<template>
  <div class="dash">
    <!-- 欢迎条 -->
    <section class="dash-hero">
      <div class="dash-hero__glow" aria-hidden="true"></div>
      <div class="dash-hero__txt">
        <p class="dash-hero__hi">{{ greeting }}，{{ userStore.name || '供应商' }}</p>
        <h1 class="dash-hero__shop">{{ shopName }}</h1>
        <p class="dash-hero__date">{{ todayText }} · 数据统计口径为已支付订单</p>
      </div>
      <div class="dash-hero__acts">
        <a class="dash-hero__btn" href="/" target="_blank" rel="noopener">查看店铺前台</a>
        <button class="dash-hero__btn dash-hero__btn--ghost" type="button" :disabled="loading" @click="load">
          {{ loading ? '刷新中…' : '刷新数据' }}
        </button>
      </div>
    </section>

    <!-- KPI -->
    <section class="dash-kpis">
      <article v-for="k in kpis" :key="k.label" class="kpi" :class="`kpi--${k.tone}`">
        <header class="kpi__hd">
          <span class="kpi__ico" v-html="k.icon"></span>
          <span class="kpi__label">{{ k.label }}</span>
        </header>
        <p class="kpi__val">
          <i v-if="k.money">¥</i><b class="num">{{ k.value }}</b>
        </p>
        <footer class="kpi__ft">
          <span v-if="k.ratio === undefined" class="kpi__hint">{{ k.hint }}</span>
          <template v-else>
            <span class="kpi__ratio" :class="ratioClass(k.ratio)">
              {{ ratioText(k.ratio) }}
            </span>
            <span class="kpi__hint">{{ k.hint }}</span>
          </template>
        </footer>
      </article>
    </section>

    <!-- 图表 + 侧栏 -->
    <section class="dash-grid">
      <div class="m-card dash-chart">
        <header class="dash-chart__hd">
          <h2>近 15 日订单量</h2>
          <div class="dash-chart__legend">
            <span class="dash-chart__dot" />
            每日已支付订单数
          </div>
        </header>

        <div v-if="bars.length" class="dash-chart__body">
          <div class="dash-chart__plot">
            <span v-for="(b, i) in bars" :key="i" class="dash-bar" :title="`${b.day} · ${b.num} 单 · ¥${money(b.amount)}`">
              <span class="dash-bar__fill" :style="{ height: `${b.pct}%` }" />
              <span v-show="b.num > 0" class="dash-bar__val num">{{ b.num }}</span>
            </span>
          </div>
          <div class="dash-chart__axis">
            <span v-for="(b, i) in bars" :key="`a${i}`" class="dash-chart__tick">{{ b.tick }}</span>
          </div>
        </div>
        <el-empty v-else description="暂无订单数据" :image-size="80" />

        <footer class="dash-chart__ft">
          <span>15 日合计 <b class="num">{{ sumNum }}</b> 单</span>
          <span>合计金额 <b class="num">¥{{ money(sumAmount) }}</b></span>
        </footer>
      </div>

      <aside class="dash-side">
        <div class="m-card dash-panel">
          <h2 class="dash-panel__ttl">环比概览</h2>
          <dl class="dash-ratio">
            <div>
              <dt>销售额 · 日环比</dt>
              <dd :class="ratioClass(sell.dayRatio)">{{ ratioText(sell.dayRatio) }}</dd>
            </div>
            <div>
              <dt>销售额 · 周环比</dt>
              <dd :class="ratioClass(sell.weekRatio)">{{ ratioText(sell.weekRatio) }}</dd>
            </div>
            <div>
              <dt>订单量 · 日环比</dt>
              <dd :class="ratioClass(orders.dayRatio)">{{ ratioText(orders.dayRatio) }}</dd>
            </div>
            <div>
              <dt>订单量 · 周环比</dt>
              <dd :class="ratioClass(orders.weekRatio)">{{ ratioText(orders.weekRatio) }}</dd>
            </div>
          </dl>
        </div>

        <div class="m-card dash-panel">
          <h2 class="dash-panel__ttl">快捷入口</h2>
          <ul class="dash-links">
            <li v-for="l in quickLinks" :key="l.label">
              <a :href="l.href" target="_blank" rel="noopener">
                <span class="dash-links__ico" v-html="l.icon"></span>
                <span class="dash-links__txt">
                  <b>{{ l.label }}</b>
                  <em>{{ l.desc }}</em>
                </span>
                <svg class="dash-links__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </a>
            </li>
          </ul>
        </div>
      </aside>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useUserStore } from '@/store/user'
import { getHomeStat } from '@/api/admin'

const userStore = useUserStore()

const loading = ref(false)
const sell = ref({})
const orders = ref({})
const chart = ref({ timeLine: [], numData: [], amountData: [] })

const shopName = computed(() => userStore.userInfo?.seller_name || '我的店铺')
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 12) return '早上好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})
const todayText = computed(() => {
  const d = new Date()
  const w = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} 星期${w}`
})

function money(v) {
  return Number(v || 0).toFixed(2)
}
function ratioText(r) {
  const n = Number(r)
  if (r === '--' || r === null || r === undefined || Number.isNaN(n)) return '—'
  return `${n > 0 ? '+' : ''}${n}%`
}
function ratioClass(r) {
  const n = Number(r)
  if (r === '--' || r === null || r === undefined || Number.isNaN(n) || n === 0) return 'is-flat'
  return n > 0 ? 'is-up' : 'is-down'
}

const kpis = computed(() => [
  {
    label: '今日销售额',
    value: money(sell.value.yesterdayData),
    money: true,
    ratio: sell.value.dayRatio,
    hint: '较昨日',
    tone: 'brand',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 5.6 4.5h12.8L20 9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9.5h16v9.2a1.3 1.3 0 0 1-1.3 1.3H5.3A1.3 1.3 0 0 1 4 18.7z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 20v-5.6h5V20" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  },
  {
    label: '今日订单量',
    value: Number(orders.value.yesterdayData || 0),
    ratio: orders.value.dayRatio,
    hint: '较昨日',
    tone: 'blue',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  {
    label: '本月销售额',
    value: money(sell.value.monthData),
    money: true,
    ratio: sell.value.weekRatio,
    hint: '销售额周环比',
    tone: 'violet',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5.5M4 19h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M7.5 15.5l3.4-4 3 2.6 4.6-6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    label: '本月订单量',
    value: Number(orders.value.monthData || 0),
    ratio: orders.value.weekRatio,
    hint: '订单量周环比',
    tone: 'amber',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a5.6 5.6 0 0 0-5.6 5.6v3.3L5 16.5h14l-1.4-4.1V9.1A5.6 5.6 0 0 0 12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.8 19.2a2.4 2.4 0 0 0 4.4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  }
])

const bars = computed(() => {
  const tl = chart.value.timeLine || []
  const nums = chart.value.numData || []
  const amts = chart.value.amountData || []
  const max = Math.max(1, ...nums.map((n) => Number(n || 0)))
  return tl.map((day, i) => ({
    day,
    tick: String(day).slice(5),
    num: Number(nums[i] || 0),
    amount: Number(amts[i] || 0),
    pct: Math.round((Number(nums[i] || 0) / max) * 100)
  }))
})
const sumNum = computed(() => bars.value.reduce((s, b) => s + b.num, 0))
const sumAmount = computed(() => bars.value.reduce((s, b) => s + b.amount, 0))

const quickLinks = [
  {
    label: '商品管理',
    desc: '维护料号、价格与库存',
    href: '/merchant/#/goods/index',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  },
  {
    label: '订单管理',
    desc: '发货、退款与售后处理',
    href: '/merchant/#/order/index',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  {
    label: '财务管理',
    desc: '结算流水与提现申请',
    href: '/merchant/#/finance/index',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.5" cy="14.2" r="1.1" fill="currentColor"/></svg>'
  },
  {
    label: '公司相册',
    desc: '上传资质与产品实拍',
    href: '/merchant/#/comImages/index',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="10.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m4.5 17 4.6-4.2 3.4 3 3-2.6 4 3.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  }
]

async function load() {
  loading.value = true
  try {
    const d = await getHomeStat()
    sell.value = d?.sellData || {}
    orders.value = d?.orderData || {}
    chart.value = d?.orderChartsData || { timeLine: [], numData: [], amountData: [] }
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.dash {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ================= 欢迎条 ================= */
.dash-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  flex-wrap: wrap;
  padding: 24px 26px;
  overflow: hidden;
  border-radius: var(--m-r-md);
  background: linear-gradient(120deg, #06302c 0%, #0b6a60 52%, #0e9384 100%);
  color: #fff;
  box-shadow: 0 14px 34px rgba(11, 106, 96, 0.26);
}
.dash-hero__glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(56% 120% at 92% 0%, rgba(94, 234, 212, 0.28), transparent 64%);
  pointer-events: none;
}
.dash-hero__txt,
.dash-hero__acts {
  position: relative;
  z-index: 1;
}
.dash-hero__hi {
  margin: 0 0 6px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 13px;
}
.dash-hero__shop {
  margin: 0;
  color: #fff;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.dash-hero__date {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.62);
  font-size: 12px;
}
.dash-hero__acts {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.dash-hero__btn {
  display: inline-flex;
  align-items: center;
  height: 38px;
  padding: 0 18px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: #fff;
  color: var(--m-brand-dark);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: var(--m-ease);
}
.dash-hero__btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18);
}
.dash-hero__btn--ghost {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.4);
  color: #fff;
}
.dash-hero__btn--ghost:hover {
  background: rgba(255, 255, 255, 0.22);
}
.dash-hero__btn:disabled {
  opacity: 0.7;
  cursor: default;
  transform: none;
}

/* ================= KPI ================= */
.dash-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.kpi {
  padding: 18px;
  border: 1px solid var(--m-line);
  border-radius: var(--m-r-md);
  background: var(--m-card);
  box-shadow: var(--m-sh-soft);
  transition: var(--m-ease);
}
.kpi:hover {
  box-shadow: var(--m-sh-card);
  transform: translateY(-2px);
}
.kpi__hd {
  display: flex;
  align-items: center;
  gap: 9px;
}
.kpi__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: var(--m-r-sm);
  background: var(--m-brand-soft);
  color: var(--m-brand);
}
.kpi__ico :deep(svg) {
  width: 18px;
  height: 18px;
  display: block;
}
.kpi--blue .kpi__ico {
  background: #e8f1fe;
  color: #2563eb;
}
.kpi--violet .kpi__ico {
  background: #f0ebfd;
  color: #7c3aed;
}
.kpi--amber .kpi__ico {
  background: #fdf3e3;
  color: #d97706;
}
.kpi__label {
  color: var(--m-muted);
  font-size: 12.5px;
}
.kpi__val {
  margin: 14px 0 10px;
  color: var(--m-ink);
  font-size: 27px;
  font-weight: 700;
  line-height: 1.15;
}
.kpi__val i {
  margin-right: 2px;
  font-size: 15px;
  font-style: normal;
  font-weight: 600;
}
.kpi__ft {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
}
.kpi__ratio {
  padding: 2px 8px;
  border-radius: 999px;
  font-weight: 600;
}
.kpi__ratio.is-up {
  background: #e7f6ec;
  color: var(--m-ok);
}
.kpi__ratio.is-down {
  background: #fdeaea;
  color: var(--m-hot);
}
.kpi__ratio.is-flat {
  background: var(--m-line-2);
  color: var(--m-label);
}
.kpi__hint {
  color: var(--m-label);
}

/* ================= 图表 + 侧栏 ================= */
.dash-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 16px;
  align-items: start;
}
.dash-chart {
  padding: 18px 20px 16px;
}
.dash-chart__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.dash-chart__hd h2 {
  margin: 0;
  color: var(--m-ink);
  font-size: 15px;
  font-weight: 700;
}
.dash-chart__legend {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--m-label);
  font-size: 11.5px;
}
.dash-chart__dot {
  width: 9px;
  height: 9px;
  border-radius: 3px;
  background: linear-gradient(180deg, #2bb3a3, var(--m-brand));
}
.dash-chart__body {
  margin-top: 18px;
}
.dash-chart__plot {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 190px;
  padding-bottom: 6px;
  border-bottom: 1px dashed var(--m-line);
}
.dash-bar {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  flex: 1 1 0;
  height: 100%;
  min-width: 0;
}
.dash-bar__fill {
  width: 100%;
  max-width: 34px;
  min-height: 3px;
  border-radius: 4px 4px 2px 2px;
  background: linear-gradient(180deg, #2bb3a3, var(--m-brand));
  transition: height 0.4s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.dash-bar:hover .dash-bar__fill {
  background: linear-gradient(180deg, #4fd1c0, var(--m-brand-dark));
}
.dash-bar__val {
  position: absolute;
  bottom: 100%;
  margin-bottom: 3px;
  color: var(--m-muted);
  font-size: 10.5px;
}
.dash-chart__axis {
  display: flex;
  gap: 4px;
  margin-top: 7px;
}
.dash-chart__tick {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  color: var(--m-label);
  font-size: 10px;
  text-align: center;
  white-space: nowrap;
}
.dash-chart__ft {
  display: flex;
  align-items: center;
  gap: 22px;
  margin-top: 14px;
  color: var(--m-muted);
  font-size: 12.5px;
}
.dash-chart__ft b {
  color: var(--m-ink);
  font-size: 14px;
}

.dash-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dash-panel {
  padding: 16px 18px 18px;
}
.dash-panel__ttl {
  margin: 0 0 14px;
  color: var(--m-ink);
  font-size: 14px;
  font-weight: 700;
}
.dash-ratio {
  display: grid;
  gap: 11px;
  margin: 0;
}
.dash-ratio > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.dash-ratio dt {
  color: var(--m-muted);
  font-size: 12.5px;
}
.dash-ratio dd {
  margin: 0;
  font-size: 13.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.dash-ratio dd.is-up {
  color: var(--m-ok);
}
.dash-ratio dd.is-down {
  color: var(--m-hot);
}
.dash-ratio dd.is-flat {
  color: var(--m-label);
}

.dash-links {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dash-links li + li {
  margin-top: 2px;
}
.dash-links a {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 8px;
  border-radius: var(--m-r-sm);
  text-decoration: none;
  transition: var(--m-ease);
}
.dash-links a:hover {
  background: var(--m-brand-soft);
}
.dash-links__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  border-radius: var(--m-r-sm);
  background: var(--m-line-2);
  color: var(--m-muted);
}
.dash-links__ico :deep(svg) {
  width: 17px;
  height: 17px;
  display: block;
}
.dash-links a:hover .dash-links__ico {
  background: #fff;
  color: var(--m-brand);
}
.dash-links__txt {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1 1 auto;
  min-width: 0;
}
.dash-links__txt b {
  color: var(--m-ink-2);
  font-size: 13px;
  font-weight: 600;
}
.dash-links__txt em {
  color: var(--m-label);
  font-size: 11px;
  font-style: normal;
}
.dash-links__arrow {
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  color: var(--m-line);
}
.dash-links a:hover .dash-links__arrow {
  color: var(--m-brand);
}

/* ================= 响应式 ================= */
@media (max-width: 1400px) {
  .dash-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dash-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
