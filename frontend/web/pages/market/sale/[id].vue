<template>
  <div class="sd-page">
    <div class="sd-bar">
      <div class="container sd-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="sd-bar__sep">&gt;</span>
        <NuxtLink to="/market">二手市场</NuxtLink>
        <span class="sd-bar__sep">&gt;</span>
        <NuxtLink to="/market/sale">用户出售</NuxtLink>
        <span class="sd-bar__sep">&gt;</span>
        <span class="sd-bar__cur">{{ detail?.title || '详情' }}</span>
      </div>
    </div>

    <div v-if="loading" class="container sd-state">加载中…</div>
    <div v-else-if="error" class="container sd-state">
      <p>{{ error }}</p>
      <NuxtLink to="/market/sale">返回出售列表</NuxtLink>
    </div>

    <div v-else-if="detail" class="container sd-wrap">
      <div class="sd-head">
        <span class="sd-tag">用户出售</span>
        <h1 class="sd-ttl">{{ detail.title }}</h1>
        <span class="sd-status" :class="`is-${detail.status}`">{{ detail.status_text }}</span>
        <div class="sd-sub">
          <span>发布于 {{ timeText(detail.creat_time) }}</span>
          <span>浏览 {{ detail.views }}</span>
          <span>收藏 {{ detail.collect_count }}</span>
        </div>
        <div class="sd-head__ops">
          <button class="sd-btn sd-btn--fav" :class="{ 'is-on': detail.favorited }" type="button" @click="toggleFav">
            {{ detail.favorited ? '已收藏' : '收藏' }}
          </button>
          <button v-if="loggedIn && !detail.is_owner" class="sd-btn" type="button" @click="blockPublisher">屏蔽发布者</button>
          <template v-if="detail.is_owner">
            <NuxtLink v-if="detail.can_edit" class="sd-btn" :to="`/market/sale/publish?id=${detail.id}`">编辑</NuxtLink>
            <button v-if="detail.can_off" class="sd-btn" type="button" :disabled="acting" @click="doOff">下架</button>
            <button v-if="detail.can_sold" class="sd-btn sd-btn--primary" type="button" :disabled="acting" @click="doSold">标记已售出</button>
            <button v-if="detail.can_relist" class="sd-btn sd-btn--primary" type="button" :disabled="acting" @click="doRelist">重新上架</button>
          </template>
        </div>
      </div>

      <div class="sd-main">
        <section class="sd-gallery">
          <div class="sd-gal__main" @click="preview = detail.image || ''">
            <img v-if="activeImg" :src="activeImg" :alt="detail.title" />
            <div v-else class="sd-gal__ph">暂无图片</div>
          </div>
          <div v-if="detail.pics?.length > 1" class="sd-gal__thumbs">
            <button
              v-for="(p, i) in detail.pics"
              :key="i"
              type="button"
              :class="{ 'is-on': p === activeImg }"
              @click="activeImg = p"
            >
              <img :src="p" alt="" loading="lazy" />
            </button>
          </div>
        </section>

        <section class="sd-info">
          <div class="sd-price">{{ detail.price_text }}</div>
          <table class="sd-table">
            <tbody>
              <tr><th>型号</th><td class="mono">{{ detail.sku || '—' }}</td></tr>
              <tr><th>品牌</th><td>{{ detail.brand || '—' }}</td></tr>
              <tr><th>成色</th><td>{{ detail.type_text }}</td></tr>
              <tr><th>可供数量</th><td>{{ detail.num }}{{ detail.unit }}</td></tr>
              <tr><th>报价方式</th><td>{{ detail.quote_type_text }}<template v-if="detail.quote_type === 1">（{{ detail.price_unit }}）</template></td></tr>
              <tr><th>交易方式</th><td>{{ detail.partial_trade_text }}<template v-if="detail.partial_trade === 1 && detail.min_qty"> · 起订 {{ detail.min_qty }}{{ detail.unit }}</template></td></tr>
              <tr><th>所在地区</th><td>{{ detail.region_text || '—' }}</td></tr>
              <tr><th>分类</th><td>
                <template v-if="detail.cate_path?.length">
                  {{ detail.cate_path.map((c: any) => c.name).join(' / ') }}
                </template>
                <template v-else>{{ detail.cate_name || '—' }}</template>
              </td></tr>
            </tbody>
          </table>

          <div class="sd-contact">
            <h3>联系方式</h3>
            <div v-if="publicContacts.length" class="sd-contact__list">
              <a
                v-for="c in publicContacts"
                :key="c.type"
                class="sd-contact__item"
                :href="c.type === 1 ? `tel:${c.value}` : undefined"
                :target="c.type === 1 ? undefined : '_blank'"
                rel="nofollow"
              >
                <span class="sd-contact__type">{{ c.type_text }}</span>
                <span class="sd-contact__val">{{ c.value }}</span>
              </a>
            </div>
            <p v-else class="sd-contact__none">发布者未公开联系方式</p>
          </div>

          <div v-if="detail.ref_goods" class="sd-ref">
            <span>参考商品：</span>
            <NuxtLink :to="`/goods/${detail.ref_goods.id}`">{{ detail.ref_goods.name }}（{{ detail.ref_goods.sku }}）</NuxtLink>
          </div>

          <p class="sd-note">平台仅提供信息展示，数量与真实性由发布者负责，交易请自行核实。浏览量为累计打开次数，不代表成交。</p>
        </section>
      </div>

      <section class="sd-section">
        <h2>商品描述</h2>
        <p v-if="detail.description" class="sd-desc">{{ detail.description }}</p>
        <p v-else class="sd-empty">暂无描述</p>
      </section>

      <section v-if="detail.content" class="sd-section">
        <h2>详细说明</h2>
        <p class="sd-desc sd-desc--pre">{{ detail.content }}</p>
      </section>

      <section v-if="detail.tech_files?.length" class="sd-section">
        <h2>技术资料</h2>
        <ul class="sd-files">
          <li v-for="(f, i) in detail.tech_files" :key="i">
            <span class="sd-files__type">{{ f.type || 'PDF' }}</span>
            <a :href="f.url" target="_blank" rel="noopener">{{ f.name || '资料下载' }}</a>
            <a class="sd-files__dl" :href="f.url" target="_blank" rel="noopener" download>下载</a>
          </li>
        </ul>
      </section>

      <section class="sd-section">
        <h2>免责声明</h2>
        <p class="sd-desc">
          本信息由用户自行发布，平台不参与交易、不担保真实性、不代收代付。请通过上方公开联系方式与发布者直接沟通，
          自行核验型号、数量、成色与真伪。若发现违规信息，可联系平台管理员处理。
        </p>
      </section>
    </div>

    <Teleport to="body">
      <div v-if="preview" class="sd-preview" @click.self="preview = ''">
        <img :src="preview" alt="" />
        <button type="button" @click="preview = ''">×</button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { apiGet, apiPost } from '~/composables/useApi'

const route = useRoute()
const id = Number(route.params.id || 0)
const { loggedIn } = useAuth()

const detail = ref<any>(null)
const activeImg = ref('')
const loading = ref(true)
const error = ref('')
const acting = ref(false)
const preview = ref('')

const publicContacts = computed(() => (detail.value?.contacts || []).filter((c: any) => Number(c.is_public) === 1))

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d: any = await apiGet('/api/webMarket/saleDetail', { id })
    detail.value = d
    activeImg.value = d.image || (d.pics?.[0] || '')
  } catch (e: any) {
    error.value = e?.message || '信息不存在或已下架'
  } finally {
    loading.value = false
  }
}

function timeText(v: any) {
  if (!v) return '—'
  const ts = /^\d+$/.test(String(v)) ? Number(v) * 1000 : Date.parse(String(v))
  if (!ts || Number.isNaN(ts)) return String(v)
  const d = new Date(ts)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

async function toggleFav() {
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  try {
    const d: any = await apiPost('/api/webMarket/favoriteToggle', { biz_type: 2, biz_id: id })
    detail.value.favorited = d.favorited
    detail.value.collect_count = d.collect_count
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '操作失败')
  }
}

async function blockPublisher() {
  if (!detail.value?.publisher_uid) return
  if (import.meta.client && !confirm('屏蔽后，您将不再看到该用户发布的出售/求购信息。确定？')) return
  try {
    await apiPost('/api/webMarket/blockAdd', { blocked_user_id: detail.value.publisher_uid })
    if (import.meta.client) alert('已屏蔽，该用户的信息将从您的列表中隐藏')
    await navigateTo('/market/sale')
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '操作失败')
  }
}

async function act(url: string, body: any = {}) {
  acting.value = true
  try {
    await apiPost(url, { id, ...body })
    await load()
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '操作失败')
  } finally {
    acting.value = false
  }
}
function doOff() {
  if (import.meta.client && !confirm('确定下架这条出售信息？')) return
  act('/api/webMarket/saleOff')
}
function doSold() {
  if (import.meta.client && !confirm('确定标记为已售出？已售出后不可直接恢复在售。')) return
  act('/api/webMarket/saleSold')
}
function doRelist() {
  act('/api/webMarket/saleRelist')
}

await load()
useHead(() => ({
  title: `${detail.value?.title || '出售详情'} - 用户出售 | 电子元器件之家`,
  meta: [{ name: 'description', content: String(detail.value?.description || '').slice(0, 120) }],
}))
</script>

<style scoped>
.sd-page { padding-bottom: 44px; background: var(--c-bg); }
.sd-bar { background: var(--c-card); border-bottom: 1px solid var(--c-line); }
.sd-bar__in { display: flex; gap: 8px; align-items: center; padding: 10px 0; font-size: var(--fs-xs); color: var(--c-muted); }
.sd-bar__cur { color: var(--c-ink); max-width: 420px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sd-state { padding: 70px 0; text-align: center; color: var(--c-muted); }
.sd-wrap { padding-top: 18px; }
.sd-head { background: var(--c-card); border: 1px solid var(--c-line); border-radius: var(--r-md) var(--r-md) 0 0; padding: 18px 22px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.sd-tag { background: var(--c-accent); color: #fff; border-radius: var(--r-xs); padding: 2px 8px; font-size: 12px; }
.sd-ttl { margin: 0; font-size: var(--fs-lg); color: var(--c-ink); }
.sd-status { font-size: 12px; padding: 2px 10px; border-radius: var(--r-pill); background: var(--c-green-soft); color: var(--c-green); }
.sd-status.is-3 { background: var(--c-line-2); color: var(--c-muted); }
.sd-status.is-4, .sd-status.is-5 { background: var(--c-hot-soft); color: var(--c-hot); }
.sd-sub { width: 100%; display: flex; gap: 16px; font-size: 12px; color: var(--c-label); }
.sd-head__ops { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }
.sd-btn { border: 1px solid var(--c-line); background: #fff; color: var(--c-ink-2); border-radius: var(--r-sm); padding: 7px 14px; font-size: var(--fs-xs); cursor: pointer; text-decoration: none; }
.sd-btn:hover { border-color: var(--c-accent); color: var(--c-accent-dark); }
.sd-btn--primary { background: var(--c-accent); border-color: var(--c-accent); color: #fff; }
.sd-btn--fav.is-on { background: var(--c-warn-soft); border-color: var(--c-warn); color: var(--c-warn); }
.sd-main { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 0; background: var(--c-card); border: 1px solid var(--c-line); border-top: 0; }
.sd-gallery { padding: 20px 22px; border-right: 1px solid var(--c-line); }
.sd-gal__main { aspect-ratio: 4 / 3; background: #fff; border: 1px solid var(--c-line-2); border-radius: var(--r-sm); display: grid; place-items: center; overflow: hidden; cursor: zoom-in; }
.sd-gal__main img { max-width: 100%; max-height: 100%; object-fit: contain; }
.sd-gal__ph { color: var(--c-label); font-size: var(--fs-sm); }
.sd-gal__thumbs { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.sd-gal__thumbs button { width: 64px; height: 64px; border: 1px solid var(--c-line); border-radius: var(--r-xs); background: #fff; padding: 2px; cursor: pointer; }
.sd-gal__thumbs button.is-on { border-color: var(--c-accent); }
.sd-gal__thumbs img { width: 100%; height: 100%; object-fit: contain; }
.sd-info { padding: 20px 22px; }
.sd-price { font-size: var(--fs-xl); font-weight: 700; color: var(--c-price); margin-bottom: 12px; }
.sd-table { width: 100%; border-collapse: collapse; font-size: var(--fs-xs); }
.sd-table th { width: 96px; text-align: left; color: var(--c-label); font-weight: 400; padding: 8px 0; vertical-align: top; }
.sd-table td { color: var(--c-ink-2); padding: 8px 0; }
.mono { font-family: var(--font-mono); }
.sd-contact { margin-top: 16px; border-top: 1px dashed var(--c-line); padding-top: 14px; }
.sd-contact h3 { margin: 0 0 10px; font-size: var(--fs-sm); }
.sd-contact__list { display: flex; flex-direction: column; gap: 8px; }
.sd-contact__item { display: flex; gap: 10px; align-items: center; padding: 10px 12px; background: var(--c-accent-soft); border-radius: var(--r-sm); text-decoration: none; color: var(--c-ink); }
.sd-contact__type { font-size: 12px; color: var(--c-accent-dark); background: #fff; border-radius: var(--r-xs); padding: 2px 8px; }
.sd-contact__val { font-family: var(--font-mono); font-size: var(--fs-md); font-weight: 600; }
.sd-contact__none { color: var(--c-label); font-size: var(--fs-xs); }
.sd-ref { margin-top: 14px; font-size: var(--fs-xs); color: var(--c-muted); }
.sd-ref a { color: var(--c-accent-dark); }
.sd-note { margin: 16px 0 0; font-size: 12px; line-height: 1.7; color: var(--c-label); background: var(--c-warn-soft); border-radius: var(--r-sm); padding: 10px 12px; }
.sd-section { background: var(--c-card); border: 1px solid var(--c-line); border-top: 0; padding: 18px 22px; }
.sd-section:last-child { border-radius: 0 0 var(--r-md) var(--r-md); }
.sd-section h2 { margin: 0 0 10px; font-size: var(--fs-sm); color: var(--c-ink); }
.sd-desc { margin: 0; font-size: var(--fs-xs); line-height: 1.9; color: var(--c-ink-2); white-space: pre-wrap; }
.sd-desc--pre { white-space: pre-wrap; }
.sd-empty { color: var(--c-label); font-size: var(--fs-xs); }
.sd-files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.sd-files li { display: flex; align-items: center; gap: 10px; font-size: var(--fs-xs); }
.sd-files__type { background: var(--c-hot-soft); color: var(--c-hot); border-radius: var(--r-xs); padding: 2px 8px; }
.sd-files a { color: var(--c-accent-dark); }
.sd-files__dl { margin-left: auto; }
.sd-preview { position: fixed; inset: 0; z-index: 999; background: rgba(5, 15, 25, .86); display: grid; place-items: center; padding: 30px; }
.sd-preview img { max-width: 92vw; max-height: 90vh; background: #fff; }
.sd-preview button { position: absolute; right: 24px; top: 16px; background: none; border: 0; color: #fff; font-size: 34px; cursor: pointer; }
@media (max-width: 900px) {
  .sd-main { grid-template-columns: 1fr; }
  .sd-gallery { border-right: 0; border-bottom: 1px solid var(--c-line); }
}
</style>
