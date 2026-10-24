<template>
  <article class="pt-card">
    <div class="pt-media-wrap">
      <NuxtLink class="pt-media" :to="to">
        <span v-if="lowCount > 1" class="pt-low" :title="`同型号 ${lowCount} 个`">{{ lowCount }}</span>
        <img v-if="img && !imgFail" :src="img" :alt="plain(goods.name)" loading="lazy" decoding="async" @error="imgFail = true">
        <span v-else class="pt-noimg">暂无图片</span>
        <CardStaffActions v-if="showStaff" :goods="goods" />
      </NuxtLink>
      <button
        class="pt-add"
        type="button"
        :disabled="busy"
        :title="busy ? '加入中…' : '加入购物车'"
        aria-label="加入购物车"
        @click.prevent="onAdd"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="10" cy="20" r="1.6" fill="currentColor" />
          <circle cx="17.5" cy="20" r="1.6" fill="currentColor" />
        </svg>
      </button>
    </div>

    <div class="pt-body">
      <NuxtLink class="pt-name" :to="to" :title="plain(goods.name)">
        <span v-if="highlight" v-html="highlighted(goods.name)" />
        <template v-else>{{ plain(goods.name) || '—' }}</template>
      </NuxtLink>
      <p class="pt-sku" :title="plain(goods.sku)">
        <span v-if="highlight" v-html="highlighted(goods.sku)" />
        <template v-else>{{ plain(goods.sku) || '—' }}</template>
      </p>
      <div class="pt-foot">
        <span class="pt-price">
          <i>¥</i><b class="num">{{ priceText }}</b>
          <em v-if="clearanceText" class="pt-clr">{{ clearanceText }}</em>
        </span>
        <span v-if="pack" class="pt-pack" :title="pack">{{ pack }}</span>
      </div>
    </div>

    <span v-if="tip" class="pt-tip" :class="{ 'is-err': tipErr }">{{ tip }}</span>
  </article>
</template>

<script setup lang="ts">
import { firstImage } from '~/composables/useApi'

const props = withDefaults(
  defineProps<{
    goods: any
    href?: string
    /** 员工(管理员/运维)操作浮层：分类/搜索页用 */
    showStaff?: boolean
    /** 搜索关键词：命中处高亮（先转义再包 <em>，不走原始 HTML） */
    highlight?: string
  }>(),
  { href: '', showStaff: false, highlight: '' }
)

const { addToCart } = useCart()

const imgFail = ref(false)
const img = computed(
  () => String(props.goods?.pic || '') || firstImage(props.goods?.slider_image) || firstImage(props.goods?.logoimg)
)
const lowCount = computed(() => Number(props.goods?.low) || 0)
const to = computed(() => props.href || `/goods/${props.goods?.id}`)

// 旧站口径：价格优先取「最高数量档单价」（pricex），列表接口没给时按梯度最后一档，再退回基础售价
const priceText = computed(() => {
  const g = props.goods || {}
  let n = Number(g.pricex)
  if (!Number.isFinite(n) || n <= 0) {
    const ladder = Array.isArray(g.listprice) ? g.listprice : []
    for (const t of ladder) {
      const v = Number(t?.price || 0)
      if (v > 0) n = v
    }
  }
  if (!Number.isFinite(n) || n <= 0) n = Number(g.price || 0)
  return Number.isFinite(n) && n > 0 ? n.toFixed(2) : '面议'
})
// 旧站口径：最小包装数 + 包装单位，如 3000个/编带
const pack = computed(() => {
  const g = props.goods || {}
  const bzs = Number(g.bzs) || 0
  const bzdw = String(g.bzdw || '').trim()
  if (bzs > 0 && bzdw && bzdw !== '--') return `${bzs}个/${bzdw}`
  if (bzdw && bzdw !== '--') return bzdw
  return bzs > 0 ? `${bzs}个` : ''
})
const clearanceText = computed(() => {
  const t = String(props.goods?.clearance?.discount_text || '').trim()
  return t ? t : ''
})

/* 搜索结果里的 name/sku 自带 <span> 高亮标记：取纯文本用于 title/alt */
function plain(s: any) {
  return String(s ?? '').replace(/<[^>]*>/g, '')
}
function esc(s: any) {
  return String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
  )
}
function highlighted(s: any) {
  // 搜索结果里 name/sku 自带 <span class="fbg-s"> 高亮标记：先剥标签再转义，避免把 HTML 当文字显示
  const text = esc(plain(s))
  const kw = String(props.highlight || '').trim()
  if (!kw) return text
  const k = esc(kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (!k) return text
  try {
    return text.replace(new RegExp(k, 'gi'), (m) => `<em>${m}</em>`)
  } catch {
    return text
  }
}

const busy = ref(false)
const tip = ref('')
const tipErr = ref(false)
let tipTimer: ReturnType<typeof setTimeout> | null = null

async function onAdd() {
  if (busy.value) return
  busy.value = true
  const r = await addToCart(props.goods, Number(props.goods?.moq || 1))
  busy.value = false
  if (!r.ok && !r.msg) return // 已跳登录页
  tipErr.value = !r.ok
  tip.value = r.ok ? '已加入购物车' : (r.msg || '加入购物车失败')
  if (tipTimer) clearTimeout(tipTimer)
  tipTimer = setTimeout(() => { tip.value = '' }, 1800)
}

onBeforeUnmount(() => { if (tipTimer) clearTimeout(tipTimer) })
</script>

<style scoped>
/* 旧站紧凑卡片：图片占卡片绝大部分，名称/料号各一行，价格与包装同一行 */
.pt-card {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  content-visibility: auto;
  contain-intrinsic-size: 330px;
}
.pt-card:hover {
  transform: translateY(-2px);
  border-color: var(--c-accent);
  box-shadow: var(--sh-hover);
}
.pt-media-wrap {
  position: relative;
}
.pt-media {
  position: relative;
  display: block;
  aspect-ratio: 1 / 1;
  padding: 0;
  background: #fff;
}
.pt-media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s ease;
}
.pt-card:hover .pt-media img {
  transform: scale(1.04);
}
.pt-low {
  position: absolute;
  top: 6px;
  left: 6px;
  z-index: 2;
  min-width: 20px;
  padding: 1px 6px;
  border-radius: var(--r-pill);
  background: rgba(11, 31, 51, 0.62);
  color: #fff;
  font-size: 11px;
  line-height: 16px;
  text-align: center;
}
.pt-noimg {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--c-label);
  font-size: 12px;
}
.pt-body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 3px 8px 6px;
}
.pt-name {
  display: block;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 18px;
  text-decoration: none;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pt-name:hover {
  color: var(--c-accent);
}
.pt-name :deep(em) {
  color: var(--c-hot);
  font-style: normal;
}
.pt-sku {
  overflow: hidden;
  margin: 0;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11.5px;
  line-height: 16px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pt-sku :deep(em) {
  color: var(--c-hot);
  font-style: normal;
}
.pt-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 6px;
  margin-top: 0;
}
.pt-price {
  display: inline-flex;
  align-items: baseline;
  min-width: 0;
  color: var(--c-price);
  font-weight: 700;
  line-height: 20px;
  white-space: nowrap;
}
.pt-price i {
  font-size: 12px;
  font-style: normal;
}
.pt-price b {
  font-size: 18px;
  letter-spacing: -0.2px;
}
.pt-price .pt-clr {
  margin-left: 4px;
  padding: 0 4px;
  border-radius: var(--r-xs);
  background: var(--c-hot-soft);
  color: var(--c-hot);
  font-size: 11px;
  font-style: normal;
  font-weight: 600;
  line-height: 16px;
}
.pt-pack {
  flex: 0 1 auto;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 11.5px;
  line-height: 20px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
/* 购物车：不占布局、直接叠在图片右下角（悬停出现；触屏常显） */
.pt-add {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid var(--c-line);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: var(--c-accent);
  cursor: pointer;
  opacity: 0;
  transform: translateY(4px);
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.16);
  transition: opacity 0.18s ease, transform 0.18s ease, background 0.18s ease, color 0.18s ease;
}
.pt-media-wrap:hover .pt-add,
.pt-add:focus-visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}
.pt-add:hover {
  background: var(--c-accent);
  color: #fff;
  border-color: var(--c-accent);
}
.pt-add:disabled {
  opacity: 0.65;
  cursor: default;
}
.pt-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 5;
  padding: 6px 12px;
  border-radius: var(--r-xs);
  background: rgba(11, 31, 51, 0.86);
  color: #fff;
  font-size: 12px;
  white-space: nowrap;
  transform: translate(-50%, -50%);
}
.pt-tip.is-err {
  background: rgba(217, 45, 32, 0.92);
}
@media (hover: none) {
  .pt-add {
    opacity: 1;
    transform: none;
    pointer-events: auto;
  }
}
</style>
