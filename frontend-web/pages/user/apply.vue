<template>
  <div class="content_detail uc-stack">
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">商家入驻</h1>
        <p class="uc-head__sub">{{ applyLog ? '查看入驻申请的审核结果' : '提交资料后可开通供应商账号' }}</p>
      </div>
      <div class="uc-head__acts">
        <span v-if="applyLog" class="uc-badge" :class="statusBadge(applyLog.status)">{{ applyLog.status_text || statusText(applyLog.status) }}</span>
        <a v-if="applyLog && applyLog.status == 2" class="u-btn" href="/merchant/#/login" target="_blank">前往商户后台</a>
      </div>
    </section>

    <!-- 申请结果 -->
    <template v-if="applyLog">
      <section class="uc-card">
        <header class="uc-card__hd"><h2>申请信息</h2></header>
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
              <dt>审核状态</dt>
              <dd>
                <span class="uc-badge" :class="statusBadge(applyLog.status)">{{ applyLog.status_text || statusText(applyLog.status) }}</span>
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
        </div>
      </section>
    </template>

    <!-- 申请表单 -->
    <section v-else class="uc-card">
      <header class="uc-card__hd"><h2>提交入驻申请</h2></header>
      <div class="uc-card__bd">
        <div class="uc-form">
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>商户名称</label>
            <div class="uc-field__body">
              <input v-model="form.seller_name" class="uc-input ap-in" type="text" placeholder="请输入商户名称" />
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
              <input v-model="form.phone" class="uc-input ap-in" type="text" placeholder="请输入联系电话" />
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
              <div class="uc-radios">
                <label><input v-model.number="form.apply_type" type="radio" :value="1" />个人</label>
                <label><input v-model.number="form.apply_type" type="radio" :value="2" />企业</label>
              </div>
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label">营业执照</label>
            <div class="uc-field__body">
              <input v-model="form.business_pic" class="uc-input" type="text" placeholder="企业请填写营业执照图片地址" />
              <p class="uc-field__hint">个人入驻可不填</p>
            </div>
          </div>
          <div class="uc-form__acts">
            <button class="u-btn is-primary" type="button" @click="submit">提交申请</button>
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
const form = reactive({
  seller_name: '',
  contacts: '',
  phone: '',
  cate_id: 0,
  supplier_type: 0,
  apply_type: 2,
  business_pic: ''
})

function statusText(s: number) {
  return { 1: '待审核', 2: '审核通过', 3: '审核未通过' }[s] || '待审核'
}
function statusBadge(s: number) {
  if (Number(s) === 2) return 'uc-badge--ok'
  if (Number(s) === 3) return 'uc-badge--hot'
  return 'uc-badge--wait'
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
  try {
    await apiPost('/api/user/apply', { ...form })
    alert('申请已提交，请等待审核')
    await load()
  } catch (e: any) {
    alert(e?.message || '提交失败')
  }
}
useHead({ title: '商家入驻 - 电子元器件之家' })
await load()
</script>

<style scoped>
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
.ap-in {
  max-width: 360px;
}
</style>
