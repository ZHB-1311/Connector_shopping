<template>
  <div v-if="detail">
    <section class="section detail">
      <div class="gallery">
        <div class="main-img"><img :src="currentImg" :alt="detail.name" /></div>
        <div class="thumbs">
          <div v-for="(img, i) in images" :key="i" class="thumb" :class="{ active: i === active }" @click="active = i">
            <img :src="img" />
          </div>
        </div>
      </div>

      <div class="info">
        <h1 class="title">{{ detail.name }}</h1>
        <div class="sub muted">{{ detail.sub_name }}</div>
        <div class="price-box">
          <span class="price big"><span class="unit">¥</span>{{ detail.price }}</span>
          <span v-if="detail.highest_price" class="muted">历史最高 ¥{{ detail.highest_price }}</span>
        </div>
        <ul class="meta">
          <li><span>料号</span><b>{{ detail.sku || '-' }}</b></li>
          <li><span>起订量</span><b>{{ detail.moq || '-' }} {{ detail.unit }}</b></li>
          <li><span>库存</span><b>{{ detail.stock ?? '-' }}</b></li>
          <li><span>销量</span><b>{{ detail.sales ?? 0 }}</b></li>
          <li><span>包装</span><b>{{ detail.bzs || '-' }} / {{ detail.bzdw || '-' }}</b></li>
        </ul>
        <div class="actions">
          <button class="btn btn-primary" @click="addCart">加入购物车</button>
        </div>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">商品参数</h2>
      <table v-if="attrs.length" class="param-table">
        <tbody>
          <tr v-for="(a, i) in attrs" :key="i"><th>{{ a.name }}</th><td>{{ a.value }}</td></tr>
        </tbody>
      </table>
      <div v-else class="empty">暂无参数</div>
    </section>

    <section class="section">
      <h2 class="section-title">商品详情</h2>
      <div class="content" v-html="contentHtml"></div>
    </section>

    <section class="section" v-if="recommend.length">
      <h2 class="section-title">相关推荐</h2>
      <div class="grid grid-5">
        <GoodsCard v-for="g in recommend" :key="g.id" :goods="g" />
      </div>
    </section>
  </div>
  <div v-else class="empty">商品不存在</div>
</template>

<script setup lang="ts">
import { apiGet, firstImage } from '~/composables/useApi'

const route = useRoute()
const id = route.params.id as string
const active = ref(0)

const { data } = await useAsyncData(`goods-${id}`, async () => {
  const res = await apiGet<any>('/api/goods/detail', { id })
  let recommend: any[] = []
  try { recommend = await apiGet<any[]>('/api/goods/getRecommendGoods', { limit: 5 }) } catch {}
  return { res, recommend }
})

const detail = computed(() => data.value?.res?.goodsDetail || null)
const recommend = computed(() => data.value?.recommend || [])
const images = computed<string[]>(() => {
  const v = detail.value?.slider_image
  if (Array.isArray(v)) return v
  const one = firstImage(v)
  return one ? [one] : []
})
const currentImg = computed(() => images.value[active.value] || '')
const attrs = computed<any[]>(() => data.value?.res?.goodsAttr || [])
const contentHtml = computed(() => data.value?.res?.goodsContent?.content || '<p class="muted">暂无详情</p>')

function addCart() {
  // 购物车需登录，先跳转提示；后续接入 /api/cart
  if (import.meta.client) alert('购物车功能待接入（需登录）')
}

useHead(() => ({ title: detail.value ? `${detail.value.name} - 电子元器件之家` : '商品详情' }))
</script>

<style scoped>
.detail { display: grid; grid-template-columns: 420px 1fr; gap: 28px; }
.gallery .main-img { border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; aspect-ratio: 1/1; }
.gallery .main-img img { width: 100%; height: 100%; object-fit: contain; }
.thumbs { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.thumbs .thumb { width: 64px; height: 64px; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; cursor: pointer; }
.thumbs .thumb.active { border-color: var(--primary); }
.thumbs .thumb img { width: 100%; height: 100%; object-fit: contain; }
.info .title { font-size: 22px; margin: 0 0 6px; }
.price-box { background: #fff7f8; border-radius: var(--radius); padding: 14px 16px; margin: 14px 0; display: flex; align-items: baseline; gap: 16px; }
.price.big { font-size: 30px; }
.meta { list-style: none; padding: 0; margin: 0 0 18px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 24px; }
.meta li { display: flex; justify-content: space-between; border-bottom: 1px dashed var(--border); padding-bottom: 6px; }
.meta li span { color: var(--text-3); }
.param-table { width: 100%; border-collapse: collapse; }
.param-table th, .param-table td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.param-table th { background: #fafafa; width: 180px; color: var(--text-2); font-weight: 500; }
.content :deep(img) { max-width: 100%; }
.empty { color: var(--text-3); padding: 24px 0; text-align: center; }
@media (max-width: 992px) { .detail { grid-template-columns: 1fr; } }
</style>
