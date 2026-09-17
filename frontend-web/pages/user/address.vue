<template>
  <div class="content_detail uc-stack">
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">收货地址</h1>
        <p class="uc-head__sub">默认地址会在下单时自动选中</p>
      </div>
      <div class="uc-head__acts">
        <span class="uc-cnt">{{ list.length }} 个</span>
        <button class="u-btn is-primary" type="button" @click="openForm()">新增地址</button>
      </div>
    </section>

    <!-- 地址列表 -->
    <section class="uc-card">
      <div class="uc-card__bd">
        <div v-if="!list.length" class="uc-empty">
          <span class="uc-empty__ico">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><circle cx="12" cy="10.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
          </span>
          <p>还没有收货地址</p>
          <button class="u-btn" type="button" @click="openForm()">添加第一个地址</button>
        </div>

        <div v-else class="ad-grid">
          <article v-for="a in list" :key="a.id" class="ad" :class="{ 'is-default': a.is_default == 1 }">
            <header class="ad__hd">
              <span class="ad__name">{{ a.real_name }}</span>
              <span class="ad__tel uc-num">{{ a.phone }}</span>
              <span v-if="a.is_default == 1" class="uc-badge uc-badge--info">默认</span>
            </header>
            <p class="ad__con">
              <span>{{ a.province }}</span><span>{{ a.city }}</span><span>{{ a.county }}</span>
              <span class="ad__detail">{{ a.detail }}</span>
            </p>
            <footer class="ad__ft">
              <button v-if="a.is_default != 1" class="ad__link" type="button" @click="setDefault(a)">设为默认</button>
              <span v-else class="ad__link is-off">已是默认</span>
              <span class="ad__acts">
                <button class="ad__link" type="button" @click="openForm(a)">编辑</button>
                <button class="ad__link is-del" type="button" @click="del(a)">删除</button>
              </span>
            </footer>
          </article>
        </div>
      </div>
    </section>

    <!-- 表单 -->
    <section v-if="form.show" class="uc-card">
      <header class="uc-card__hd">
        <h2>{{ form.id ? '编辑地址' : '新增地址' }}</h2>
        <button class="u-btn" type="button" @click="form.show = false">关闭</button>
      </header>
      <div class="uc-card__bd">
        <div class="uc-form">
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>收货人</label>
            <div class="uc-field__body">
              <input v-model="form.real_name" class="uc-input ad-in" type="text" placeholder="请输入收货人姓名" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>手机号</label>
            <div class="uc-field__body">
              <input v-model="form.phone" class="uc-input ad-in" type="text" placeholder="请输入手机号" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>所在地区</label>
            <div class="uc-field__body">
              <div class="ad-region">
                <input v-model="form.province" class="uc-input" type="text" placeholder="省 / 直辖市" />
                <input v-model="form.city" class="uc-input" type="text" placeholder="市" />
                <input v-model="form.county" class="uc-input" type="text" placeholder="区 / 县" />
              </div>
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>详细地址</label>
            <div class="uc-field__body">
              <input v-model="form.detail" class="uc-input" type="text" placeholder="街道、门牌号等" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label">默认设置</label>
            <div class="uc-field__body">
              <label class="uc-check">
                <input v-model="form.is_default" type="checkbox" :true-value="1" :false-value="0" />
                设为默认收货地址
              </label>
            </div>
          </div>
          <div class="uc-form__acts">
            <button class="u-btn is-primary" type="button" @click="save">保存地址</button>
            <button class="u-btn" type="button" @click="form.show = false">取消</button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const list = ref<any[]>([])
const form = reactive<any>({
  show: false,
  id: 0,
  real_name: '',
  phone: '',
  province: '',
  city: '',
  county: '',
  detail: '',
  is_default: 0
})

async function load() {
  try {
    const d = await apiGet<any>('/api/address/getUserAddress')
    list.value = Array.isArray(d) ? d : d?.list || []
  } catch {
    list.value = []
  }
}
function openForm(a?: any) {
  Object.assign(
    form,
    a ? { ...a, show: true } : { show: true, id: 0, real_name: '', phone: '', province: '', city: '', county: '', detail: '', is_default: 0 }
  )
}
async function save() {
  if (!form.real_name) return alert('请填写收货人')
  if (!form.phone) return alert('请填写手机号')
  if (!form.detail) return alert('请填写详细地址')
  try {
    const url = form.id ? '/api/address/edit' : '/api/address/add'
    await apiPost(url, { ...form })
    form.show = false
    await load()
  } catch (e: any) {
    alert(e?.message || '保存失败')
  }
}
async function del(a: any) {
  if (!confirm('确认删除该地址？')) return
  try {
    await apiGet('/api/address/del', { id: a.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
async function setDefault(a: any) {
  try {
    await apiGet('/api/address/setDefault', { id: a.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
useHead({ title: '收货地址 - 电子元器件之家' })
await load()
</script>

<style scoped>
.ad-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.ad {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  transition: border-color 0.22s ease, box-shadow 0.22s ease;
}
.ad:hover {
  border-color: #d3e2f2;
  box-shadow: var(--sh-soft);
}
.ad.is-default {
  border-color: #bcd6f0;
  background: linear-gradient(180deg, var(--c-accent-soft), var(--c-card) 42%);
}
.ad__hd {
  display: flex;
  align-items: center;
  gap: 9px;
}
.ad__name {
  color: var(--c-ink);
  font-size: 14.5px;
  font-weight: 700;
}
.ad__tel {
  color: var(--c-muted);
  font-size: 12.5px;
}
.ad__con {
  flex: 1 1 auto;
  margin: 0;
  color: var(--c-muted);
  font-size: 13px;
  line-height: 1.7;
  word-break: break-word;
}
.ad__con span {
  margin-right: 2px;
}
.ad__detail {
  display: block;
}
.ad__ft {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 11px;
  border-top: 1px dashed var(--c-line);
}
.ad__acts {
  display: flex;
  align-items: center;
  gap: 14px;
}
.ad__link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--c-accent);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition: color 0.2s ease;
}
.ad__link:hover {
  color: var(--c-accent-dark);
  text-decoration: underline;
}
.ad__link.is-del:hover {
  color: var(--c-hot);
}
.ad__link.is-off {
  color: var(--c-label);
  cursor: default;
}
.ad__link.is-off:hover {
  color: var(--c-label);
  text-decoration: none;
}

/* 表单 */
.ad-in {
  max-width: 260px;
}
.ad-region {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  max-width: 560px;
}

@media (max-width: 1100px) {
  .ad-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
