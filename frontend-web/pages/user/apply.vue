<template>
  <div class="content_detail uc-stack ap-page">
    <!-- 头部：价值主张 + 流程 -->
    <section class="ap-hero">
      <div class="ap-hero__bg" aria-hidden="true"></div>
      <div class="ap-hero__main">
        <p class="ap-hero__eyebrow">供应商合作 · Supplier Onboarding</p>
        <h1 class="ap-hero__ttl">商家入驻</h1>
        <p class="ap-hero__sub">
          提交一次资料，即可开通供应商账号，把产品直接铺到采购商面前：<br />
          免开店费、按需上传料号、询价与 BOM 配单自动派单到你的店铺。
        </p>
        <ul class="ap-hero__steps">
          <li class="ap-hero__step">
            <b>1</b>
            <span>提交资料</span>
          </li>
          <li class="ap-hero__step">
            <b>2</b>
            <span>平台审核</span>
          </li>
          <li class="ap-hero__step">
            <b>3</b>
            <span>开通后台</span>
          </li>
        </ul>
        <div class="ap-hero__acts">
          <a class="ap-hero__btn ap-hero__btn--ghost" href="/merchant/#/login" target="_blank">
            已有账号？供应商登录
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </a>
        </div>
      </div>

      <aside class="ap-hero__side">
        <span class="ap-hero__status" :class="heroStatus.cls">
          <i class="ap-hero__dot"></i>
          {{ heroStatus.text }}
        </span>
        <dl class="ap-hero__facts">
          <div>
            <dt>入驻费用</dt>
            <dd>免费</dd>
          </div>
          <div>
            <dt>审核时长</dt>
            <dd>1 个工作日</dd>
          </div>
          <div>
            <dt>结算方式</dt>
            <dd>对公 / 线上</dd>
          </div>
        </dl>
      </aside>
    </section>

    <!-- 权益 -->
    <section class="ap-benefits">
      <article v-for="b in benefits" :key="b.title" class="ap-benefit">
        <span class="ap-benefit__ico" v-html="b.icon"></span>
        <h3 class="ap-benefit__ttl">{{ b.title }}</h3>
        <p class="ap-benefit__desc">{{ b.desc }}</p>
      </article>
    </section>

    <!-- 申请结果 -->
    <template v-if="applyLog">
      <section class="uc-card">
        <header class="uc-card__hd">
          <h2>申请信息</h2>
          <span class="uc-badge" :class="statusBadge(applyLog.status)">{{ applyLog.status_text || statusText(applyLog.status) }}</span>
        </header>
        <div class="uc-card__bd">
          <dl class="ap-info">
            <div class="ap-info__row">
              <dt>商户名称</dt>
              <dd class="uc-strong">{{ applyLog.seller_name || '—' }}</dd>
            </div>
            <div class="ap-info__row">
              <dt>联系人</dt>
              <dd>{{ applyLog.contacts || '—' }}</dd>
            </div>
            <div class="ap-info__row">
              <dt>手机号</dt>
              <dd class="uc-num">{{ applyLog.phone || '—' }}</dd>
            </div>
            <div class="ap-info__row">
              <dt>经营类型</dt>
              <dd>{{ applyLog.type?.name || applyLog.supplier_type_name || '—' }}</dd>
            </div>
            <div class="ap-info__row">
              <dt>经营类目</dt>
              <dd>{{ applyLog.cate_name || '—' }}</dd>
            </div>
            <div class="ap-info__row">
              <dt>店铺类型</dt>
              <dd>{{ applyLog.apply_name || '—' }}</dd>
            </div>
            <div v-if="applyLog.apply_type == 2" class="ap-info__row">
              <dt>营业执照</dt>
              <dd>
                <a v-if="applyLog.business_pic" class="ap-pic" :href="applyLog.business_pic" target="_blank">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
                  <img :src="applyLog.business_pic" alt="营业执照" />
                </a>
                <span v-else class="uc-muted">—</span>
              </dd>
            </div>
            <div class="ap-info__row">
              <dt>审核意见</dt>
              <dd :class="{ 'ap-reject': applyLog.status == 3 }">{{ applyLog.remark || '—' }}</dd>
            </div>
            <div class="ap-info__row">
              <dt>申请时间</dt>
              <dd class="uc-num">{{ applyLog.create_time }}</dd>
            </div>
          </dl>

          <div class="ap-result">
            <template v-if="Number(applyLog.status) === 2">
              <p class="ap-result__txt">资料已通过审核，可直接进入供应商中心维护商品与订单。</p>
              <a class="u-btn is-primary" href="/merchant/#/login" target="_blank">前往供应商中心</a>
            </template>
            <template v-else-if="Number(applyLog.status) === 3">
              <p class="ap-result__txt">本次申请未通过，请根据审核意见补充资料后重新提交。</p>
              <button class="u-btn is-primary" type="button" @click="reapply">重新提交申请</button>
            </template>
            <template v-else>
              <p class="ap-result__txt">申请已提交，平台将在 1 个工作日内完成审核，请保持电话畅通。</p>
            </template>
          </div>
        </div>
      </section>
    </template>

    <!-- 申请表单 -->
    <section v-else class="uc-card">
      <header class="uc-card__hd">
        <h2>提交入驻申请</h2>
        <span class="ap-card__hint">带 <i>*</i> 为必填项</span>
      </header>
      <div class="uc-card__bd">
        <div class="ap-form">
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>商户名称</label>
            <div class="uc-field__body">
              <input v-model="form.seller_name" class="uc-input ap-in" type="text" placeholder="请填写营业执照上的公司 / 店铺名称" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>联系人</label>
            <div class="uc-field__body">
              <input v-model="form.contacts" class="uc-input ap-in" type="text" placeholder="请输入联系人姓名" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>联系电话</label>
            <div class="uc-field__body">
              <input v-model="form.phone" class="uc-input ap-in" type="text" placeholder="用于接收审核结果，请填常用手机号" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>经营类目</label>
            <div class="uc-field__body uc-field--sm">
              <select v-model.number="form.cate_id" class="uc-select">
                <option :value="0">请选择经营类目</option>
                <option v-for="c in cates" :key="c.value" :value="c.value">{{ c.text }}</option>
              </select>
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>供应商类型</label>
            <div class="uc-field__body uc-field--sm">
              <select v-model.number="form.supplier_type" class="uc-select">
                <option :value="0">请选择供应商类型</option>
                <option v-for="t in types" :key="t.value" :value="t.value">{{ t.text }}</option>
              </select>
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label">入驻类型</label>
            <div class="uc-field__body">
              <div class="ap-radios">
                <label class="ap-radio" :class="{ 'is-on': Number(form.apply_type) === 1 }">
                  <input v-model.number="form.apply_type" type="radio" :value="1" />
                  <b>个人</b>
                  <em>个体工商户 / 个人供货</em>
                </label>
                <label class="ap-radio" :class="{ 'is-on': Number(form.apply_type) === 2 }">
                  <input v-model.number="form.apply_type" type="radio" :value="2" />
                  <b>企业</b>
                  <em>公司主体，需营业执照</em>
                </label>
              </div>
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label">营业执照</label>
            <div class="uc-field__body">
              <input v-model="form.business_pic" class="uc-input" type="text" placeholder="企业请填写营业执照图片地址" />
              <p class="uc-field__hint">选择「企业」时必填；个人入驻可不填</p>
            </div>
          </div>

          <div class="ap-consent">
            <label>
              <input v-model="agreed" type="checkbox" />
              我已阅读并同意《供应商入驻协议》，承诺所提交资料真实有效。
            </label>
          </div>

          <div class="uc-form__acts ap-acts">
            <button class="u-btn is-primary ap-submit" type="button" :disabled="submitting" @click="submit">
              {{ submitting ? '提交中…' : '提交入驻申请' }}
            </button>
            <a class="ap-loginlink" href="/merchant/#/login" target="_blank">已有供应商账号，直接登录</a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
usePageCss('user', 'join')
const cates = ref<any[]>([])
const types = ref<any[]>([])
const applyLog = ref<any>(null)
const agreed = ref(true)
const submitting = ref(false)
const form = reactive({
  seller_name: '',
  contacts: '',
  phone: '',
  cate_id: 0,
  supplier_type: 0,
  apply_type: 2,
  business_pic: ''
})

const benefits = [
  {
    title: '精准采购流量',
    desc: '产品直接进入分类目录与搜索，采购商询价直达店铺。',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
  },
  {
    title: '免开店费',
    desc: '入驻与开店不收取费用，按成交结算，无前置成本。',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.6 9l6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8 9.4 9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  },
  {
    title: 'BOM 自动配单',
    desc: '采购商上传 BOM 后，匹配到的料号会自动派单到你的店铺。',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4h9l4 4v11.5h-13z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 4v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  {
    title: '独立供应商后台',
    desc: '商品、库存、订单、财务一站式管理，支持多角色子账号。',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 9h17M8 13.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  }
]

const heroStatus = computed(() => {
  const s = Number(applyLog.value?.status)
  if (s === 2) return { text: '已通过审核', cls: 'is-ok' }
  if (s === 3) return { text: '审核未通过', cls: 'is-bad' }
  if (applyLog.value) return { text: '审核中', cls: 'is-wait' }
  return { text: '未提交申请', cls: 'is-idle' }
})

function statusText(s: number) {
  return { 1: '待审核', 2: '审核通过', 3: '审核未通过' }[s] || '待审核'
}
function statusBadge(s: number) {
  if (Number(s) === 2) return 'uc-badge--ok'
  if (Number(s) === 3) return 'uc-badge--hot'
  return 'uc-badge--wait'
}

function reapply() {
  applyLog.value = null
}

async function load() {
  try {
    const d = await apiGet<any>('/api/user/sellerData')
    cates.value = d.cate || []
    types.value = d.type || []
  } catch {
    /* ignore */
  }
  try {
    applyLog.value = await apiGet<any>('/api/user/applyLog')
  } catch {
    applyLog.value = null
  }
}
async function submit() {
  if (!form.seller_name) return alert('请填写商户名称')
  if (!form.contacts) return alert('请填写联系人')
  if (!form.phone) return alert('请填写联系电话')
  if (!form.cate_id) return alert('请选择经营类目')
  if (!form.supplier_type) return alert('请选择供应商类型')
  if (Number(form.apply_type) === 2 && !form.business_pic) return alert('企业入驻请填写营业执照图片地址')
  if (!agreed.value) return alert('请先阅读并同意《供应商入驻协议》')
  submitting.value = true
  try {
    await apiPost('/api/user/apply', { ...form })
    alert('申请已提交，请等待审核')
    await load()
  } catch (e: any) {
    alert(e?.message || '提交失败')
  } finally {
    submitting.value = false
  }
}
useHead({ title: '商家入驻 - 电子元器件之家' })
await load()
</script>

<style scoped>
/* ==================== 头部 ==================== */
.ap-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 24px;
  padding: 30px 32px;
  overflow: hidden;
  border-radius: var(--r-lg);
  background: linear-gradient(135deg, #0b3b73 0%, #1467c4 52%, #1d8fe0 100%);
  color: #fff;
  box-shadow: 0 18px 44px rgba(11, 59, 115, 0.28);
}
.ap-hero__bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(58% 120% at 92% 0%, rgba(255, 255, 255, 0.18), transparent 62%),
    radial-gradient(46% 100% at 4% 100%, rgba(56, 189, 248, 0.28), transparent 70%);
  pointer-events: none;
}
.ap-hero__main,
.ap-hero__side {
  position: relative;
  z-index: 1;
}
.ap-hero__eyebrow {
  margin: 0 0 8px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.ap-hero__ttl {
  margin: 0;
  color: #fff;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.ap-hero__sub {
  margin: 12px 0 0;
  max-width: 640px;
  color: rgba(255, 255, 255, 0.86);
  font-size: 13.5px;
  line-height: 1.85;
}
.ap-hero__steps {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}
.ap-hero__step {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px 7px 8px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: var(--r-pill);
  background: rgba(255, 255, 255, 0.1);
  font-size: 13px;
}
.ap-hero__step b {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  color: #1467c4;
  font-size: 11.5px;
}
.ap-hero__acts {
  margin-top: 22px;
}
.ap-hero__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 20px;
  border-radius: var(--r-pill);
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease);
}
.ap-hero__btn svg {
  width: 15px;
  height: 15px;
}
.ap-hero__btn--ghost {
  border: 1px solid rgba(255, 255, 255, 0.42);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.ap-hero__btn--ghost:hover {
  border-color: #fff;
  background: #fff;
  color: #1467c4;
}

/* 右侧状态卡 */
.ap-hero__side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--r-md);
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(6px);
}
.ap-hero__status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  align-self: flex-start;
  padding: 5px 12px;
  border-radius: var(--r-pill);
  background: rgba(255, 255, 255, 0.9);
  color: #1467c4;
  font-size: 12.5px;
  font-weight: 600;
}
.ap-hero__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}
.ap-hero__status.is-ok {
  color: #15803d;
}
.ap-hero__status.is-bad {
  color: #dc2626;
}
.ap-hero__status.is-wait {
  color: #b45309;
}
.ap-hero__status.is-idle {
  color: var(--c-muted);
}
.ap-hero__facts {
  display: grid;
  gap: 10px;
  margin: 0;
}
.ap-hero__facts > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 9px;
  border-bottom: 1px dashed rgba(255, 255, 255, 0.22);
}
.ap-hero__facts > div:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}
.ap-hero__facts dt {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}
.ap-hero__facts dd {
  margin: 0;
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
}

/* ==================== 权益 ==================== */
.ap-benefits {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.ap-benefit {
  padding: 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  transition: var(--ease);
}
.ap-benefit:hover {
  border-color: var(--c-accent-soft);
  box-shadow: var(--sh-soft);
  transform: translateY(-2px);
}
.ap-benefit__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: var(--r-sm);
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.ap-benefit__ico :deep(svg) {
  width: 20px;
  height: 20px;
  display: block;
}
.ap-benefit__ttl {
  margin: 12px 0 6px;
  color: var(--c-ink);
  font-size: 14.5px;
  font-weight: 700;
}
.ap-benefit__desc {
  margin: 0;
  color: var(--c-muted);
  font-size: 12.5px;
  line-height: 1.75;
}

/* ==================== 表单 ==================== */
.ap-card__hint {
  color: var(--c-label);
  font-size: 12px;
}
.ap-card__hint i {
  color: var(--c-hot);
  font-style: normal;
}
.ap-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 28px;
}
.ap-form .uc-field {
  align-items: flex-start;
}
.ap-in {
  max-width: 100%;
}
.ap-radios {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.ap-radio {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 168px;
  padding: 10px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  cursor: pointer;
  transition: var(--ease);
}
.ap-radio input {
  display: none;
}
.ap-radio b {
  color: var(--c-ink-2);
  font-size: 13.5px;
  font-weight: 600;
}
.ap-radio em {
  color: var(--c-label);
  font-size: 11.5px;
  font-style: normal;
}
.ap-radio:hover {
  border-color: var(--c-accent-soft);
}
.ap-radio.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
}
.ap-radio.is-on b {
  color: var(--c-accent);
}
.ap-consent {
  grid-column: 1 / -1;
  margin: 10px 0 2px;
  color: var(--c-muted);
  font-size: 12.5px;
}
.ap-consent label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}
.ap-consent input {
  width: 14px;
  height: 14px;
  accent-color: var(--c-accent);
}
.ap-acts {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}
.ap-submit {
  min-width: 168px;
}
.ap-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.ap-loginlink {
  color: var(--c-accent);
  font-size: 13px;
  text-decoration: none;
}
.ap-loginlink:hover {
  text-decoration: underline;
}

/* ==================== 申请结果 ==================== */
.ap-info {
  margin: 0;
}
.ap-info__row {
  display: flex;
  gap: 16px;
  padding: 10px 0;
}
.ap-info__row + .ap-info__row {
  border-top: 1px dashed var(--c-line);
}
.ap-info dt {
  flex: 0 0 auto;
  width: 100px;
  color: var(--c-label);
  font-size: 13px;
}
.ap-info dd {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: var(--c-ink-2);
  font-size: 13.5px;
  word-break: break-all;
}
.ap-reject {
  color: var(--c-hot);
}
.ap-pic {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-line);
}
.ap-pic svg {
  width: 26px;
  height: 26px;
}
.ap-pic img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ap-result {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 18px;
  padding: 16px 18px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.ap-result__txt {
  margin: 0;
  color: var(--c-muted);
  font-size: 13px;
  line-height: 1.7;
}

/* ==================== 响应式 ==================== */
@media (max-width: 1200px) {
  .ap-benefits {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .ap-hero {
    grid-template-columns: minmax(0, 1fr);
    padding: 24px;
  }
  .ap-form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
