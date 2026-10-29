<template>
  <div class="sa-page">
    <StoreBanner :images="spics" :height="420" />

    <div class="container sa-body">
      <div class="sa-grid">
        <StoreAside :id="id" :info="info" :clist="cate" />

        <div class="sh">
          <!-- 热销产品（对齐旧站 detail.html：首屏右栏第一块） -->
          <section class="sh-card">
            <header class="sh-card__hd">
              <h2 class="u-section-title">热销产品</h2>
              <NuxtLink class="sh-more" :to="`/store/${id}`">
                全部产品
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </NuxtLink>
            </header>

            <div v-if="goods.length" class="pt-grid">
              <ProductTile v-for="g in goods" :key="g.id" :goods="g" />
            </div>
            <p v-else class="sh-empty">该店铺暂无在售产品</p>
          </section>

          <!-- 公司介绍（品牌导航「公司介绍」锚点落到这里） -->
          <section id="company" class="sh-card">
            <header class="sh-card__hd">
              <h2 class="u-section-title">公司介绍</h2>
            </header>
            <div v-if="info?.desc" class="sh-desc" v-html="info.desc" />
            <p v-else class="sh-empty">该店铺还没有填写公司介绍</p>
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
        </div>
      </div>
    </div>

    <!-- 图片查看 -->
    <div v-if="lightbox" class="sh-lb" @click="lightbox = ''">
      <img :src="lightbox" alt="荣誉资质预览" />
    </div>
  </div>
</template>

<script setup lang="ts">
// 店铺「商家店铺」页（迷你站首页）：banner 轮播 + 左栏诚信档案 + 右栏热销/公司介绍/荣誉/资讯。
// 品牌头与导航由页面外壳 [id].vue 的 StoreSiteHeader 提供（本页声明 storeSite: true）。
definePageMeta({ middleware: 'staff', storeSite: true })

const { id, info, cate } = await useStoreDetail()

// spics：店铺 banner 图数组（sp_seller.spics），没传图时 StoreBanner 自己不渲染
const spics = computed<string[]>(() => {
  const v = info.value?.spics
  return Array.isArray(v) ? v.filter(Boolean) : []
})

const { data } = await useAsyncData(
  () => `store-about-${id.value}`,
  async () => {
    try {
      return await apiGet<any>('/api/webStore/about', { id: id.value })
    } catch {
      return {}
    }
  },
  { watch: [id] }
)

const goods = computed<any[]>(() => data.value?.info?.goods_list || [])
const news = computed<any[]>(() => data.value?.info?.alist || [])
const honors = computed<string[]>(() => {
  const h = data.value?.info?.honor
  if (Array.isArray(h)) return h.filter(Boolean)
  if (typeof h === 'string' && h) return [h]
  return []
})

const honorFail = ref<Record<number, boolean>>({})
const lightbox = ref('')

useHead({ title: `${info.value?.name || '店铺'} - 商家店铺 - 电子元器件之家` })
</script>

<style scoped>
.sa-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 30px;
}
/* banner 通栏铺满，正文回到 1200 容器内 */
.sa-body {
  padding-top: 6px;
}
.sa-grid {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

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
  font-size: 18.5px;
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
  font-size: 13px;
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
  font-size: 13px;
}
.sh-empty {
  margin: 0;
  padding: 34px 0;
  color: var(--c-label);
  font-size: 14px;
  text-align: center;
}

/* ---------- 公司介绍 ---------- */
.sh-desc {
  color: var(--c-muted);
  font-size: 14.5px;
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
  font-size: 14.5px;
  line-height: 1.9;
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
  font-size: 14px;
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
  font-size: 12.5px;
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

@media (max-width: 1000px) {
  .sa-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 760px) {
  .sh-card {
    padding: 16px;
  }
  .sh-honors {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
