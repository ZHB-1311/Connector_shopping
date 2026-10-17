<template>
  <div v-if="!info" class="pd-empty">
    <p>该求购信息不存在、已关闭或已删除</p>
    <NuxtLink to="/purchase">返回求购列表</NuxtLink>
  </div>

  <div v-else class="pd-page">
    <div class="pd-bar">
      <div class="container pd-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span>&gt;</span>
        <NuxtLink to="/market">二手市场</NuxtLink>
        <span>&gt;</span>
        <NuxtLink to="/purchase">求购需求</NuxtLink>
        <span>&gt;</span>
        <span class="pd-bar__cur">需求详情</span>
      </div>
    </div>

    <div class="container pd-layout">
      <main class="pd-main">
        <header class="pd-head">
          <h1 class="pd-head__ttl">{{ info.title }}</h1>
          <div class="pd-head__meta">
            <span class="pd-badge">{{ info.status_text }}</span>
            <span>{{ fmtDate(info.creat_time) }} 发布</span>
            <span>分类：{{ info.cate_name || '未分类' }}</span>
            <span>浏览量：登录可见</span>
          </div>
        </header>

        <section class="pd-card">
          <h2 class="pd-card__ttl">需求信息</h2>
          <table class="pd-table">
            <tbody>
              <tr>
                <th>商品名称</th>
                <td>{{ info.product_name || '—' }}</td>
              </tr>
              <tr>
                <th>品牌 / 型号</th>
                <td>{{ info.brand || '—' }}<template v-if="info.model"> · {{ info.model }}</template></td>
              </tr>
              <tr>
                <th>成色要求</th>
                <td>{{ conditionText(info.condition_require) }}</td>
              </tr>
              <tr>
                <th>需求数量</th>
                <td>{{ info.qty }} 件</td>
              </tr>
              <tr>
                <th>预算</th>
                <td class="pd-price">{{ budgetText(info) }}</td>
              </tr>
              <tr>
                <th>需求描述</th>
                <td class="pd-desc">{{ info.description || '—' }}</td>
              </tr>
            </tbody>
          </table>

          <div v-if="info.pics && info.pics.length" class="pd-pics">
            <a v-for="(img, i) in info.pics" :key="i" :href="img" target="_blank" rel="noopener" class="pd-pic">
              <img :src="img" :alt="`参考图 ${i + 1}`" loading="lazy" />
            </a>
          </div>
        </section>

        <section class="pd-card">
          <h2 class="pd-card__ttl">联系方式</h2>
          <template v-if="info.contacts && info.contacts.length">
            <p class="pd-owner-tip">仅你自己可见（平台管理员除外）</p>
            <ul class="pd-contacts">
              <li v-for="c in info.contacts" :key="c.type">
                <span>{{ contactLabel(c.type) }}</span>
                <b>{{ c.value }}</b>
              </li>
            </ul>
          </template>
          <p v-else class="pd-note">
            发布者联系方式不公开。登录用户可在本站提交报价，发布者会在「我的求购 → 报价记录」中查看。
          </p>
        </section>

        <p class="pd-disclaimer">
          免责声明：以上信息由采购商自行提供，其真实性由发布者负责。建议交易前确认对方资质，批量采购请签署正规合同。
        </p>
      </main>

      <aside class="pd-aside">
        <div class="pd-side-card">
          <div class="pd-buyer">
            <span class="pd-buyer__avatar">{{ (info.publisher_display_name || '匿').slice(0, 1) }}</span>
            <div>
              <p class="pd-buyer__name">{{ info.publisher_display_name }}</p>
              <p class="pd-buyer__sub">匿名采购</p>
            </div>
          </div>

          <template v-if="info.is_owner">
            <NuxtLink class="pd-btn is-ghost" to="/user/purchase">管理我的求购</NuxtLink>
            <NuxtLink class="pd-btn" :to="`/purchase/publish?id=${info.id}`">编辑需求</NuxtLink>
          </template>
          <template v-else>
            <button v-if="info.can_quote" class="pd-btn" type="button" @click="openQuote">在线报价</button>
            <p v-else class="pd-side-note">该需求当前不可报价</p>
          </template>
        </div>

        <div class="pd-side-card pd-side-card--tip">
          <h3>报价说明</h3>
          <ol>
            <li>报价前需完成营业执照审核</li>
            <li>报价单中的联系方式仅对发布者可见</li>
            <li>成交请线下洽谈，平台不提供担保</li>
          </ol>
        </div>
      </aside>
    </div>

    <!-- 报价弹窗 -->
    <Teleport to="body">
      <div v-if="quoteOpen" class="pd-mask" @click.self="quoteOpen = false">
        <div class="pd-modal">
          <header class="pd-modal__hd">
            <h2>在线报价单</h2>
            <button type="button" @click="quoteOpen = false">×</button>
          </header>
          <div class="pd-modal__bd">
            <div class="pd-form-grid">
              <label>报价单号<input v-model="quoteForm.quotation_no" readonly /></label>
              <label>供应商名称<input v-model="quoteForm.supplier_name" /></label>
              <label>联系人<input v-model="quoteForm.supplier_contact" /></label>
              <label>联系电话<input v-model="quoteForm.supplier_phone" /></label>
              <label>邮箱<input v-model="quoteForm.supplier_email" /></label>
              <label>付款方式<input v-model="quoteForm.payment_terms" /></label>
              <label>
                含税
                <select v-model.number="quoteForm.tax"><option :value="1">含税</option><option :value="0">不含税</option></select>
              </label>
              <label>
                含运费
                <select v-model.number="quoteForm.freight"><option :value="1">含运费</option><option :value="0">不含运费</option></select>
              </label>
              <label>有效期至<input v-model="quoteForm.valid_until" type="date" /></label>
              <label>交货天数<input v-model.number="quoteForm.delivery_days" type="number" min="0" /></label>
            </div>

            <table class="pd-quote-lines">
              <thead>
                <tr>
                  <th>产品名称</th>
                  <th style="width:120px">分类</th>
                  <th style="width:64px">单位</th>
                  <th style="width:80px">数量</th>
                  <th style="width:96px">单价</th>
                  <th style="width:100px">金额</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(l, i) in quoteLines" :key="i">
                  <td><input v-model="l.product_name" /></td>
                  <td><input v-model="l.category_name" /></td>
                  <td><input v-model="l.unit" /></td>
                  <td><input v-model.number="l.quantity" type="number" min="1" /></td>
                  <td><input v-model.number="l.unit_price" type="number" min="0" step="0.01" /></td>
                  <td class="num">{{ (Number(l.quantity || 0) * Number(l.unit_price || 0)).toFixed(2) }}</td>
                </tr>
              </tbody>
            </table>
            <p class="pd-total">合计：<b>¥{{ quoteTotal }}</b></p>
            <label class="pd-remark">补充说明<textarea v-model="quoteForm.remarks" rows="3"></textarea></label>
            <p v-if="quoteMsg" class="pd-quote-msg">{{ quoteMsg }}</p>
          </div>
          <footer class="pd-modal__ft">
            <button type="button" class="pd-btn is-ghost" @click="quoteOpen = false">取消</button>
            <button type="button" class="pd-btn" :disabled="submitting" @click="submitQuote">
              {{ submitting ? '提交中…' : '提交报价' }}
            </button>
          </footer>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { apiGet, apiPost } from '~/composables/useApi'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const id = computed(() => Number(route.params.id))
const info = ref<any>(null)

async function load() {
  try {
    info.value = await apiGet('/api/webPurchase/info', { id: id.value })
  } catch {
    info.value = null
  }
}

const quoteOpen = ref(false)
const submitting = ref(false)
const quoteMsg = ref('')
const quoteForm = reactive<any>({
  quotation_no: '',
  supplier_name: '',
  supplier_contact: '',
  supplier_phone: '',
  supplier_email: '',
  tax: 1,
  freight: 1,
  payment_terms: '',
  valid_until: '',
  delivery_days: 7,
  remarks: ''
})
const quoteLines = ref<any[]>([])
const quoteTotal = computed(() =>
  quoteLines.value.reduce((s, l) => s + Number(l.quantity || 0) * Number(l.unit_price || 0), 0).toFixed(2)
)

async function openQuote() {
  quoteMsg.value = ''
  if (!quoteLines.value.length) {
    quoteLines.value = [{
      product_name: info.value?.product_name || '',
      category_name: info.value?.cate_name || '',
      unit: '个',
      quantity: Number(info.value?.qty) || 1,
      unit_price: 0
    }]
  }
  if (!quoteForm.quotation_no) {
    try {
      const d: any = await apiGet('/api/webPurchase/buyquotation', { id: id.value })
      quoteForm.quotation_no = d?.quotationNo || ''
    } catch (e: any) {
      quoteMsg.value = e?.message || ''
    }
  }
  quoteOpen.value = true
}

async function submitQuote() {
  quoteMsg.value = ''
  if (!quoteForm.supplier_name || !quoteForm.supplier_contact || !quoteForm.supplier_phone) {
    quoteMsg.value = '请填写供应商名称、联系人和联系电话'
    return
  }
  submitting.value = true
  try {
    await apiPost('/api/webPurchase/quotationSave', {
      ...quoteForm,
      qid: id.value,
      save: '',
      status: 1,
      products: quoteLines.value
    })
    quoteOpen.value = false
    if (import.meta.client) alert('报价单提交成功')
  } catch (e: any) {
    quoteMsg.value = e?.message || '提交失败'
  } finally {
    submitting.value = false
  }
}

function conditionText(c: any) {
  return { 1: '全新', 2: '二手', 3: '不限' }[Number(c)] || '不限'
}
function contactLabel(type: any) {
  return { 1: '电话', 2: '微信', 3: 'QQ' }[Number(type)] || '联系'
}
function budgetText(p: any) {
  const min = p?.budget_min
  const max = p?.budget_max
  if (min == null && max == null) return '面议'
  if (min != null && max != null) return `¥${min} – ¥${max}`
  if (min != null) return `≥ ¥${min}`
  return `≤ ¥${max}`
}
function fmtDate(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const d = new Date(n * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

useHead({
  title: `${info.value?.title || '求购详情'} - 二手市场 | 电子元器件之家`,
  meta: [{ name: 'robots', content: 'noindex,follow' }]
})
await load()
</script>

<style scoped>
.pd-page {
  padding-bottom: 44px;
  background: var(--c-bg);
}
.pd-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.pd-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.pd-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.pd-bar__in a:hover {
  color: var(--c-accent);
}
.pd-bar__cur {
  color: var(--c-muted);
}
.pd-layout {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding-top: 16px;
}
.pd-main {
  flex: 1 1 auto;
  min-width: 0;
}
.pd-head {
  margin-bottom: 14px;
  padding: 20px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pd-head__ttl {
  margin: 0 0 10px;
  color: var(--c-ink);
  font-size: 21px;
  font-weight: 800;
  line-height: 1.45;
}
.pd-head__meta {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  color: var(--c-label);
  font-size: 12.5px;
}
.pd-badge {
  padding: 2px 10px;
  border-radius: var(--r-pill);
  background: rgba(46, 204, 113, 0.12);
  color: #1e9e5a;
  font-weight: 600;
}
.pd-card {
  margin-bottom: 14px;
  padding: 18px 24px 22px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pd-card__ttl {
  margin: 0 0 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: 15px;
  font-weight: 700;
}
.pd-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}
.pd-table th,
.pd-table td {
  padding: 9px 12px;
  border-bottom: 1px dashed var(--c-line-2);
  text-align: left;
  vertical-align: top;
}
.pd-table th {
  width: 120px;
  color: var(--c-label);
  font-weight: 500;
}
.pd-table td {
  color: var(--c-ink-2);
}
.pd-desc {
  line-height: 1.8;
  white-space: pre-wrap;
}
.pd-price {
  color: var(--c-price) !important;
  font-weight: 700;
}
.pd-pics {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
}
.pd-pic {
  width: 108px;
  height: 108px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  overflow: hidden;
}
.pd-pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pd-note {
  margin: 0;
  padding: 14px 16px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 13px;
  line-height: 1.8;
}
.pd-owner-tip {
  margin: 0 0 10px;
  color: var(--c-hot);
  font-size: 12px;
}
.pd-contacts {
  margin: 0;
  padding: 0;
  list-style: none;
}
.pd-contacts li {
  display: flex;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px dashed var(--c-line-2);
  font-size: 13.5px;
}
.pd-contacts span {
  width: 60px;
  color: var(--c-label);
}
.pd-contacts b {
  color: var(--c-ink);
  font-family: var(--font-mono);
}
.pd-disclaimer {
  margin: 0;
  padding: 14px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  color: var(--c-label);
  font-size: 12px;
  line-height: 1.8;
}
.pd-aside {
  position: sticky;
  top: 12px;
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.pd-side-card {
  padding: 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pd-buyer {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.pd-buyer__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--c-accent);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}
.pd-buyer__name {
  margin: 0 0 2px;
  color: var(--c-ink);
  font-size: 14.5px;
  font-weight: 700;
}
.pd-buyer__sub {
  margin: 0;
  color: var(--c-label);
  font-size: 12px;
}
.pd-btn {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 40px;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}
.pd-btn:hover {
  background: var(--c-accent-dark);
}
.pd-btn.is-ghost {
  border: 1px solid var(--c-line);
  background: transparent;
  color: var(--c-muted);
}
.pd-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.pd-side-note {
  margin: 0;
  color: var(--c-label);
  font-size: 12.5px;
  text-align: center;
}
.pd-side-card--tip h3 {
  margin: 0 0 10px;
  color: var(--c-ink);
  font-size: 14px;
}
.pd-side-card--tip ol {
  margin: 0;
  padding-left: 18px;
  color: var(--c-muted);
  font-size: 12.5px;
  line-height: 1.9;
}
.pd-empty {
  max-width: 720px;
  margin: 60px auto;
  padding: 60px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  color: var(--c-muted);
  text-align: center;
}
.pd-empty a {
  display: inline-block;
  margin-top: 14px;
  padding: 8px 22px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  text-decoration: none;
}
.pd-mask {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 40px 16px;
  background: rgba(11, 31, 51, 0.5);
  overflow-y: auto;
}
.pd-modal {
  width: 920px;
  max-width: 100%;
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: 0 24px 64px rgba(11, 31, 51, 0.3);
}
.pd-modal__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--c-line-2);
}
.pd-modal__hd h2 {
  margin: 0;
  color: var(--c-ink);
  font-size: 17px;
}
.pd-modal__hd button {
  border: 0;
  background: transparent;
  color: var(--c-label);
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}
.pd-modal__bd {
  padding: 16px 20px;
}
.pd-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
}
.pd-form-grid label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--c-muted);
  font-size: 12.5px;
}
.pd-form-grid label input,
.pd-form-grid label select {
  flex: 1 1 auto;
  min-width: 0;
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  font-family: inherit;
  font-size: 13px;
  outline: none;
}
.pd-quote-lines {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}
.pd-quote-lines th,
.pd-quote-lines td {
  padding: 5px;
  border: 1px solid var(--c-line-2);
  text-align: left;
}
.pd-quote-lines th {
  background: var(--c-bg);
  color: var(--c-label);
  font-weight: 500;
}
.pd-quote-lines input {
  width: 100%;
  border: 0;
  outline: none;
  font-family: inherit;
  font-size: 12.5px;
}
.pd-total {
  margin: 12px 0;
  color: var(--c-muted);
  font-size: 13px;
  text-align: right;
}
.pd-total b {
  color: var(--c-price);
  font-size: 17px;
}
.pd-remark {
  display: flex;
  gap: 10px;
  margin-top: 8px;
  color: var(--c-muted);
  font-size: 12.5px;
}
.pd-remark textarea {
  flex: 1 1 auto;
  padding: 8px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  font-family: inherit;
  font-size: 13px;
  resize: vertical;
}
.pd-quote-msg {
  margin: 10px 0 0;
  color: var(--c-hot);
  font-size: 12.5px;
}
.pd-modal__ft {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 0 20px 18px;
}
.pd-modal__ft .pd-btn {
  width: auto;
  min-width: 120px;
  margin-top: 0;
}
@media (max-width: 980px) {
  .pd-layout {
    flex-direction: column;
  }
  .pd-aside {
    position: static;
    width: 100%;
    flex-basis: auto;
  }
}
@media (max-width: 640px) {
  .pd-form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
