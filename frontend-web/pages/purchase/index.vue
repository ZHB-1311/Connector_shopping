<template>
  <div class="pr-page">
    <!-- 面包屑 -->
    <div class="pr-bar">
      <div class="container pr-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="pr-bar__sep">&gt;</span>
        <span class="pr-bar__cur">求购信息</span>
      </div>
    </div>

    <div class="container pr-wrap">
      <!-- 页头 -->
      <header class="pr-hero">
        <div class="pr-hero__txt">
          <p class="pr-hero__eyebrow">PURCHASE</p>
          <h1 class="pr-hero__ttl">求购信息</h1>
          <p class="pr-hero__sub">海量真实采购需求 · 一键报价 · 快速对接买家</p>
        </div>
        <div class="pr-hero__side">
          <form class="pr-srh" @submit.prevent="goSearch">
            <span class="pr-srh__ico">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
            </span>
            <input v-model.trim="keyword" class="pr-srh__input" type="text" placeholder="搜索求购标题 / 型号" @keyup.enter="goSearch" />
            <button class="pr-srh__btn" type="submit">搜索</button>
          </form>
          <button class="pr-hero__btn" type="button" @click="openPublish">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
            免费发布采购需求
          </button>
        </div>
      </header>

      <!-- 分类 + 视图切换 -->
      <section class="pr-tools">
        <div class="pr-cates">
          <NuxtLink class="pr-chip" :class="{ 'is-on': cid === 0 }" to="/purchase">全部</NuxtLink>
          <NuxtLink
            v-for="c in clist"
            :key="c.id"
            class="pr-chip"
            :class="{ 'is-on': cid === Number(c.id) }"
            :to="`/purchase?cid=${c.id}`"
            :title="c.name"
          >{{ c.name }}</NuxtLink>
        </div>

        <div class="pr-view">
          <button class="pr-view__btn" :class="{ 'is-on': view === 'card' }" type="button" @click="view = 'card'">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" /></svg>
            卡片
          </button>
          <button class="pr-view__btn" :class="{ 'is-on': view === 'list' }" type="button" @click="view = 'list'">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
            列表
          </button>
        </div>
      </section>

      <!-- 列表 -->
      <ul v-if="list.length" class="pr-list" :class="`is-${view}`">
        <li v-for="p in list" :key="p.id" class="pr-item">
          <div class="pr-item__hd">
            <span class="pr-buyer">
              <span class="pr-buyer__tag">匿名采购</span>
              {{ p.name }}**
            </span>
            <span class="pr-item__date num">{{ p.ctime || fmtDate(p.creat_time) }}</span>
          </div>

          <h3 class="pr-item__ttl">
            <NuxtLink :to="`/purchase/${p.id}`" target="_blank" :title="p.title">{{ p.title }}</NuxtLink>
          </h3>

          <div class="pr-item__meta">
            <span class="pr-meta">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
              {{ p.province || '--' }} {{ p.city || '' }}
            </span>
            <span class="pr-meta">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="20" r="1.4" fill="currentColor" /><circle cx="17.5" cy="20" r="1.4" fill="currentColor" /></svg>
              采购总量 <b class="num">{{ p.num }}</b>
            </span>
            <span class="pr-meta pr-meta--price">目标单价：面议</span>
          </div>

          <ul v-if="products(p).length" class="pr-goods">
            <li v-for="(g, i) in products(p)" :key="i" class="pr-goods__row">
              <span class="pr-goods__name" :title="g.productname">{{ g.productname || '—' }}</span>
              <span class="pr-goods__num num">{{ g.buynum }}{{ g.unit || '' }}</span>
            </li>
          </ul>

          <div class="pr-item__ft">
            <span v-if="isOpen(p)" class="pr-count">
              距离报价结束
              <em class="num" v-html="p.date"></em>
            </span>
            <span v-else class="pr-count is-off">报价已结束</span>

            <NuxtLink v-if="isOpen(p)" class="pr-item__go" :to="`/purchase/${p.id}`" target="_blank">
              立即报价
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </NuxtLink>
            <span v-else class="pr-item__go is-off">已结束</span>
          </div>
        </li>
      </ul>

      <p v-else class="pr-empty">暂无相关求购信息</p>

      <nav v-if="lastPage > 1" class="list_pagination">
        <ul class="pagination">
          <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
          <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
          <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
        </ul>
      </nav>
    </div>

    <!-- 发布需求弹窗 -->
    <div id="modal" class="modal-overlay pr-modal" :style="{ display: showPublish ? 'block' : 'none' }">
      <div class="modal-content pr-modal__box">
        <span class="modal-close pr-modal__close" @click="showPublish = false">&times;</span>
        <h3 class="pr-modal__ttl">发布需求信息</h3>
        <form autocomplete="off" @submit.prevent="submitPublish">
          <dl class="llj pr-form__row">
            <label class="lbl">需求标题</label>
            <input v-model.trim="form.title" class="llinp pr-input" type="text" name="title" required>
          </dl>
          <dl class="llj pr-form__row">
            <label class="lbl">需求内容</label>
            <textarea v-model.trim="form.details" class="loi pr-textarea" name="details" required></textarea>
          </dl>
          <dl class="llj pr-form__row">
            <label class="lbl">需求分类</label>
            <select v-model="form.parent_id" class="sle2 pr-select" name="parent_id" required>
              <option value="">请选择...</option>
              <option v-for="c in clist" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </dl>
          <dl class="llj pr-form__row">
            <label class="lbl">手机号<span class="pr-form__req">（保密）</span></label>
            <input v-model.trim="form.mobile" class="llinp pr-input" type="text" name="mobile" maxlength="11" placeholder="对外保密" required>
          </dl>
          <dl class="llj pr-form__row">
            <button type="submit" class="sub1 pr-submit">提交审核</button>
          </dl>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('purchase')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const lastPage = ref(1)
const view = ref<'card' | 'list'>('card')
const keyword = ref('')
const showPublish = ref(false)
const form = reactive({ title: '', details: '', parent_id: '', mobile: '' })

const pageList = computed<number[]>(() => {
  const last = lastPage.value || 1
  const cur = page.value
  let start = Math.max(1, cur - 3)
  const end = Math.min(last, start + 6)
  start = Math.max(1, end - 6)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

function fmtDate(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const d = new Date(n * 1000)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

function isOpen(p: any) {
  return !!p.date && Number(p.status) === 1
}

/* product 字段是 JSON 字符串，解析出采购明细（型号 / 数量 / 单位） */
function products(p: any): any[] {
  const raw = p?.product
  if (!raw) return []
  try {
    const a = typeof raw === 'string' ? JSON.parse(raw) : raw
    return Array.isArray(a) ? a.filter(Boolean) : []
  } catch {
    return []
  }
}

async function load() {
  try {
    const d = await apiGet<any>('/api/webPurchase/index', { cid: cid.value, page: page.value, limit: 20 })
    const p = d.list
    list.value = p?.data || p || []
    lastPage.value = p?.last_page || 1
    clist.value = d.clist || []
  } catch {
    list.value = []
  }
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

function goSearch() {
  router.push({ path: '/search', query: keyword.value ? { keyword: keyword.value } : {} })
}

function openPublish() {
  showPublish.value = true
}

async function submitPublish() {
  try {
    const r: any = await apiPost('/api/webPurchase/fasesave', {
      title: form.title,
      details: form.details,
      parent_id: form.parent_id,
      category_id: form.parent_id,
      mobile: form.mobile
    })
    if (import.meta.client) alert(r?.msg || '提交成功，等待审核')
    showPublish.value = false
    form.title = ''
    form.details = ''
    form.parent_id = ''
    form.mobile = ''
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '提交失败')
  }
}

useHead({ title: '求购信息 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.pr-page {
  padding-bottom: 40px;
  background: var(--c-bg);
}

/* ---------- 面包屑 ---------- */
.pr-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.pr-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.pr-bar__in a:hover {
  color: var(--c-accent);
}
.pr-bar__sep {
  color: var(--c-line);
}
.pr-bar__cur {
  color: var(--c-muted);
}

.pr-wrap {
  padding-top: 16px;
}

/* ---------- 页头 ---------- */
.pr-hero {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 22px 26px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pr-hero__txt {
  flex: 1 1 auto;
  min-width: 0;
}
.pr-hero__eyebrow {
  margin: 0 0 4px;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.16em;
}
.pr-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.pr-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.pr-hero__side {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.pr-srh {
  position: relative;
  display: flex;
  align-items: center;
  width: 330px;
  height: 42px;
  padding: 0 4px 0 40px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.pr-srh:hover {
  border-color: #bcd6f0;
}
.pr-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.pr-srh__ico {
  position: absolute;
  left: 15px;
  display: inline-flex;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.pr-srh__ico svg {
  width: 100%;
  height: 100%;
}
.pr-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 13.5px;
}
.pr-srh__btn {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.pr-srh__btn:hover {
  background: var(--c-accent-dark);
}
.pr-hero__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  padding: 0 22px;
  border: 0;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, var(--c-accent), var(--c-accent-dark));
  color: #fff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(10, 111, 214, 0.24);
  transition: var(--ease);
}
.pr-hero__btn svg {
  width: 15px;
  height: 15px;
}
.pr-hero__btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 10px 26px rgba(10, 111, 214, 0.32);
}

/* ---------- 分类 + 视图 ---------- */
.pr-tools {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding: 14px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pr-cates {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 1 1 auto;
  min-width: 0;
}
.pr-chip {
  padding: 6px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
  transition: var(--ease);
}
.pr-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.pr-chip.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.pr-view {
  display: inline-flex;
  gap: 4px;
  flex: 0 0 auto;
  padding: 3px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.pr-view__btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 14px;
  border: 0;
  border-radius: var(--r-xs);
  background: transparent;
  color: var(--c-label);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition: var(--ease);
}
.pr-view__btn svg {
  width: 15px;
  height: 15px;
}
.pr-view__btn:hover {
  color: var(--c-accent);
}
.pr-view__btn.is-on {
  background: var(--c-card);
  color: var(--c-accent);
  font-weight: 600;
  box-shadow: var(--sh-soft);
}

/* ---------- 列表 ---------- */
.pr-list {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-list.is-card {
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
}
.pr-list.is-list {
  grid-template-columns: minmax(0, 1fr);
}
.pr-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
  transition: var(--ease);
}
.pr-item:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
  transform: translateY(-2px);
}
.pr-list.is-list .pr-item:hover {
  transform: none;
}
.pr-item__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.pr-buyer {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 12.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pr-buyer__tag {
  flex: 0 0 auto;
  padding: 1px 8px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-label);
  font-size: 11px;
}
.pr-item__date {
  flex: 0 0 auto;
  color: var(--c-label);
  font-size: 12px;
}
.pr-item__ttl {
  margin: 0;
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.5;
}
.pr-item__ttl a {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-ink);
  text-decoration: none;
  transition: color 0.18s ease;
}
.pr-item__ttl a:hover {
  color: var(--c-accent);
}
.pr-item__meta {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.pr-meta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-meta svg {
  width: 14px;
  height: 14px;
}
.pr-meta b {
  color: var(--c-ink-2);
  font-weight: 600;
}
.pr-meta--price {
  color: var(--c-price);
}

.pr-goods {
  margin: 0;
  padding: 10px 14px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  list-style: none;
}
.pr-goods__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 3px 0;
  font-size: 12.5px;
}
.pr-goods__row + .pr-goods__row {
  border-top: 1px dashed var(--c-line);
}
.pr-goods__name {
  overflow: hidden;
  color: var(--c-ink-2);
  font-family: var(--font-mono);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pr-goods__num {
  flex: 0 0 auto;
  color: var(--c-muted);
}

.pr-item__ft {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px dashed var(--c-line-2);
}
.pr-count {
  color: var(--c-label);
  font-size: 12.5px;
}
.pr-count em {
  color: var(--c-hot);
  font-style: normal;
  font-weight: 600;
}
.pr-count.is-off {
  color: var(--c-label);
}
.pr-item__go {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  margin-left: auto;
  padding: 0 20px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  line-height: 34px;
  text-decoration: none;
  transition: var(--ease);
}
.pr-item__go svg {
  width: 15px;
  height: 15px;
}
.pr-item__go:hover {
  background: var(--c-accent-dark);
}
.pr-item__go.is-off {
  background: var(--c-line-2);
  color: var(--c-label);
  cursor: not-allowed;
}

.pr-empty {
  margin: 0;
  padding: 80px 0;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}

/* ---------- 发布弹窗 ---------- */
.pr-modal {
  background: rgba(11, 31, 51, 0.55);
}
.pr-modal__box {
  position: relative;
  top: 0;
  width: 520px;
  max-width: calc(100vw - 32px);
  margin: 6vh auto;
  padding: 26px 28px 28px;
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: 0 24px 64px rgba(11, 31, 51, 0.28);
}
.pr-modal__close {
  position: absolute;
  top: 14px;
  right: 18px;
  color: var(--c-label);
  font-size: 22px;
  line-height: 1;
  cursor: pointer;
  transition: var(--ease);
}
.pr-modal__close:hover {
  color: var(--c-hot);
}
.pr-modal__ttl {
  margin: 0 0 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: 17px;
  font-weight: 700;
  text-align: center;
}
.pr-form__row {
  margin-bottom: 16px;
}
.pr-form__row .lbl {
  display: block;
  margin-bottom: 7px;
  color: var(--c-muted);
  font-size: 12.5px;
  font-weight: 500;
}
.pr-form__req {
  color: var(--c-hot);
}
.pr-input,
.pr-select,
.pr-textarea {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-ink);
  font-family: inherit;
  font-size: 13.5px;
  outline: none;
  transition: var(--ease);
}
.pr-textarea {
  height: auto;
  min-height: 110px;
  padding: 10px 14px;
  line-height: 1.7;
  resize: vertical;
}
.pr-input:focus,
.pr-select:focus,
.pr-textarea:focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.pr-submit {
  width: 100%;
  height: 42px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.pr-submit:hover {
  background: var(--c-accent-dark);
}

@media (max-width: 900px) {
  .pr-hero__side {
    width: 100%;
  }
  .pr-srh {
    width: auto;
    flex: 1 1 240px;
  }
  .pr-list.is-card {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .pr-hero {
    padding: 16px;
  }
  .pr-hero__ttl {
    font-size: 20px;
  }
  .pr-hero__btn {
    width: 100%;
    justify-content: center;
  }
  .pr-item {
    padding: 16px;
  }
}
</style>
