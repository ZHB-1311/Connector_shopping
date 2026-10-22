<template>
  <div class="sh">
    <!-- 公司介绍 -->
    <section class="sh-card">
      <header class="sh-card__hd">
        <h2 class="u-section-title">公司介绍</h2>
      </header>
      <div v-if="info?.desc" class="sh-desc" v-html="info.desc" />
      <p v-else class="sh-empty">该店铺还没有填写公司介绍</p>
    </section>

    <!-- 主营 / 优势 -->
    <section v-if="info?.ys" class="sh-card">
      <header class="sh-card__hd">
        <h2 class="u-section-title">主营范围</h2>
      </header>
      <p class="sh-ys">{{ info.ys }}</p>
    </section>

    <!-- 热销产品 -->
    <section class="sh-card">
      <header class="sh-card__hd">
        <h2 class="u-section-title">热销产品</h2>
        <NuxtLink class="sh-more" :to="`/store/${id}/product`">
          全部产品
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </NuxtLink>
      </header>

      <ul v-if="goods.length" class="sh-goods">
        <li v-for="g in goods" :key="g.id" class="sh-good">
          <NuxtLink class="sh-good__pic" :to="`/goods/${g.id}`" target="_blank">
            <img v-if="picOf(g) && !imgFail[g.id]" :src="picOf(g)" :alt="g.name" loading="lazy" @error="imgFail[g.id] = true" />
            <span v-else class="sh-good__ph">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
            </span>
          </NuxtLink>
          <div class="sh-good__body">
            <NuxtLink class="sh-good__name" :to="`/goods/${g.id}`" target="_blank" :title="g.name">{{ g.name }}</NuxtLink>
            <span class="sh-good__sku sku">{{ g.sku || '—' }}</span>
            <div class="sh-good__foot">
              <span class="sh-good__price"><i>¥</i>{{ money(g.price) }}</span>
              <span v-if="g.cate_name && g.cate_name !== '---'" class="sh-good__cate">{{ g.cate_name }}</span>
            </div>
          </div>
        </li>
      </ul>
      <p v-else class="sh-empty">该店铺暂无在售产品</p>
    </section>

    <!-- 荣誉资质 -->
    <section class="sh-card">
      <header class="sh-card__hd">
        <h2 class="u-section-title">荣誉资质</h2>
        <span class="sh-hint">{{ honors.length ? `共 ${honors.length} 项` : '' }}</span>
      </header>

      <ul v-if="honors.length" class="sh-honors">
        <li v-for="(h, i) in honors" :key="i" class="sh-honor">
          <button class="sh-honor__btn" type="button" @click="lightbox = h">
            <img v-if="!honorFail[i]" :src="h" alt="荣誉资质" loading="lazy" @error="honorFail[i] = true" />
            <span v-else class="sh-honor__ph">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>
          </button>
        </li>
      </ul>
      <p v-else class="sh-empty">该店铺暂未上传荣誉资质</p>
    </section>

    <!-- 店铺资讯 -->
    <section v-if="news.length" class="sh-card">
      <header class="sh-card__hd">
        <h2 class="u-section-title">店铺资讯</h2>
        <NuxtLink class="sh-more" :to="`/store/${id}/news`">
          更多资讯
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </NuxtLink>
      </header>
      <ul class="sh-news">
        <li v-for="n in news" :key="n.id" class="sh-news__item">
          <NuxtLink :to="`/store/${id}/news?news-id=${n.id}`" :title="n.title">{{ n.title }}</NuxtLink>
          <span class="sh-news__date num">{{ String(n.create_time || '').slice(0, 10) }}</span>
        </li>
      </ul>
    </section>

    <!-- 图片查看 -->
    <div v-if="lightbox" class="sh-lb" @click="lightbox = ''">
      <img :src="lightbox" alt="荣誉资质预览" />
    </div>
  </div>
</template>

<script setup lang="ts">
// 品牌专区/行业期刊仅 管理员(group_id=1)/运维(2) 可见
definePageMeta({ middleware: 'staff' })
import { firstImage, money } from '~/composables/useApi'

const route = useRoute()
const id = computed(() => Number(route.params.id))

const { data } = await useAsyncData(`store-about-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/about', { id: id.value })
  } catch {
    return {}
  }
})

const info = computed(() => data.value?.info)
const goods = computed<any[]>(() => data.value?.info?.goods_list || [])
const news = computed<any[]>(() => data.value?.info?.alist || [])
const honors = computed<string[]>(() => {
  const h = info.value?.honor
  if (Array.isArray(h)) return h.filter(Boolean)
  if (typeof h === 'string' && h) return [h]
  return []
})

const imgFail = ref<Record<number, boolean>>({})
const honorFail = ref<Record<number, boolean>>({})
const lightbox = ref('')

function picOf(g: any) {
  return firstImage(g?.slider_image) || ''
}
</script>

<style scoped>
.sh {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.sh-card {
  padding: 22px 24px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.sh-card__hd {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--c-line-2);
}
.sh-card__hd .u-section-title {
  font-size: 18px;
  padding-left: 12px;
}
.sh-card__hd .u-section-title::before {
  width: 3px;
  height: 18px;
}
.sh-more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  color: var(--c-accent);
  font-size: 12.5px;
  text-decoration: none;
}
.sh-more svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}
.sh-more:hover {
  color: var(--c-accent-dark);
}
.sh-more:hover svg {
  transform: translateX(2px);
}
.sh-hint {
  margin-left: auto;
  color: var(--c-label);
  font-size: 12.5px;
}
.sh-empty {
  margin: 0;
  padding: 34px 0;
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}

/* ---------- 公司介绍 ---------- */
.sh-desc {
  color: var(--c-muted);
  font-size: 14px;
  line-height: 2;
  word-break: break-word;
}
.sh-desc :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: var(--r-sm);
}
.sh-desc :deep(p) {
  margin: 0 0 12px;
}
.sh-ys {
  margin: 0;
  padding: 14px 18px;
  border-left: 3px solid var(--c-accent);
  border-radius: var(--r-sm);
  background: var(--c-accent-soft);
  color: var(--c-ink-2);
  font-size: 14px;
  line-height: 1.9;
}

/* ---------- 热销产品 ---------- */
.sh-goods {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.sh-good {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  overflow: hidden;
  transition: var(--ease);
}
.sh-good:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
  transform: translateY(-2px);
}
.sh-good__pic {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
  background: var(--c-bg);
  overflow: hidden;
}
.sh-good__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.4s ease;
}
.sh-good:hover .sh-good__pic img {
  transform: scale(1.05);
}
.sh-good__ph {
  display: inline-flex;
  width: 34px;
  height: 34px;
  color: var(--c-label);
  opacity: 0.45;
}
.sh-good__ph svg {
  width: 100%;
  height: 100%;
}
.sh-good__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 1 auto;
  padding: 12px 14px 14px;
}
.sh-good__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--c-ink);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.5;
  text-decoration: none;
  min-height: 40px;
}
.sh-good__name:hover {
  color: var(--c-accent);
}
.sh-good__sku {
  font-size: 11.5px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.sh-good__foot {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: auto;
  padding-top: 8px;
  border-top: 1px dashed var(--c-line-2);
}
.sh-good__price {
  color: var(--c-price);
  font-size: 17px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.sh-good__price i {
  margin-right: 1px;
  font-size: 11px;
  font-style: normal;
}
.sh-good__cate {
  overflow: hidden;
  margin-left: auto;
  color: var(--c-label);
  font-size: 11.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---------- 荣誉资质 ---------- */
.sh-honors {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.sh-honor__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 132px;
  padding: 8px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  cursor: zoom-in;
  overflow: hidden;
  transition: var(--ease);
}
.sh-honor__btn:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft);
}
.sh-honor__btn img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  display: block;
}
.sh-honor__ph {
  display: inline-flex;
  width: 34px;
  height: 34px;
  color: var(--c-label);
  opacity: 0.45;
}
.sh-honor__ph svg {
  width: 100%;
  height: 100%;
}

/* ---------- 店铺资讯 ---------- */
.sh-news {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sh-news__item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 11px 0 11px 14px;
  position: relative;
  border-bottom: 1px dashed var(--c-line-2);
}
.sh-news__item:last-child {
  border-bottom: 0;
}
.sh-news__item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 19px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--c-line);
}
.sh-news__item a {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--c-muted);
  font-size: 13.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-decoration: none;
  transition: color 0.18s ease;
}
.sh-news__item a:hover {
  color: var(--c-accent);
}
.sh-news__date {
  flex: 0 0 auto;
  color: var(--c-label);
  font-size: 12px;
}

/* ---------- 图片查看 ---------- */
.sh-lb {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: rgba(0, 0, 0, 0.82);
  cursor: zoom-out;
}
.sh-lb img {
  max-width: 92vw;
  max-height: 92vh;
  object-fit: contain;
  border-radius: var(--r-xs);
  background: #fff;
}

@media (max-width: 760px) {
  .sh-card {
    padding: 16px;
  }
  .sh-goods {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .sh-honors {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
