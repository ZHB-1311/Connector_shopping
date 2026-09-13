<template>
  <div class="home">
    <!-- 轮播 -->
    <section v-if="flash.length" class="banner">
      <div class="slides" :style="{ transform: `translateX(-${slide * 100}%)` }">
        <a v-for="(f, i) in flash" :key="i" :href="f.target_url || '#'" class="slide">
          <img :src="f.pic_url" :alt="f.name" />
        </a>
      </div>
      <div class="dots">
        <span v-for="(f, i) in flash" :key="i" :class="{ on: slide === i }" @click="slide = i" />
      </div>
    </section>

    <!-- 数据条 -->
    <section class="stats">
      <div class="stat"><b>{{ scount }}+</b><span>入驻商家</span></div>
      <div class="stat"><b>{{ ucount }}+</b><span>注册用户</span></div>
      <div class="stat"><b>{{ cateCount }}</b><span>商品分类</span></div>
      <div class="stat"><b>100%</b><span>正品保障</span></div>
    </section>

    <!-- 分类快捷 -->
    <section class="section">
      <h2 class="section-title">商品分类</h2>
      <div class="cate-grid">
        <NuxtLink v-for="c in topCates" :key="c.id" :to="`/cate/${c.id}`" class="cate-item">
          <span class="cate-name">{{ c.name }}</span>
          <span class="cate-children">
            <em v-for="s in childrenOf(c.id).slice(0, 4)" :key="s.id">{{ s.name }}</em>
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- 热门分类商品 -->
    <section v-for="(blk, cid) in hotBlocks" :key="cid" class="section">
      <h2 class="section-title">{{ blk.name }}</h2>
      <div class="grid grid-5">
        <GoodsCard v-for="g in blk.glist" :key="g.id" :goods="g" />
      </div>
    </section>

    <!-- 热卖 -->
    <section v-if="hotlists.length" class="section">
      <h2 class="section-title">热卖商品</h2>
      <div class="grid grid-5">
        <GoodsCard v-for="g in hotlists" :key="g.id" :goods="g" />
      </div>
    </section>

    <!-- 最新商品 -->
    <section v-if="newlist.length" class="section">
      <h2 class="section-title">最新上架</h2>
      <div class="grid grid-5">
        <GoodsCard v-for="g in newlist" :key="g.id" :goods="g" />
      </div>
    </section>

    <!-- 求购 / 供货 -->
    <div class="two-col">
      <section class="section">
        <h2 class="section-title">最新求购</h2>
        <ul class="list">
          <li v-for="p in purlist" :key="p.id">
            <NuxtLink :to="`/purchase/${p.id}`">{{ p.title }}</NuxtLink>
            <span class="muted">{{ p.num }}{{ typeof p.num === 'number' ? ' PCS' : '' }}</span>
          </li>
        </ul>
      </section>
      <section class="section">
        <h2 class="section-title">最新供货</h2>
        <ul class="list">
          <li v-for="s in suplist" :key="s.id">
            <NuxtLink :to="`/supply/${s.id}`">{{ s.title }}</NuxtLink>
            <span class="muted">{{ s.price }}</span>
          </li>
        </ul>
      </section>
    </div>

    <!-- 店铺 / 品牌 -->
    <div class="two-col">
      <section class="section">
        <h2 class="section-title">推荐店铺</h2>
        <div class="store-grid">
          <NuxtLink v-for="s in storelist.slice(0, 12)" :key="s.id" :to="`/store/${s.id}`" class="store-item">
            <img v-if="s.shop_logo" :src="s.shop_logo" alt="" />
            <span>{{ s.name }}</span>
          </NuxtLink>
        </div>
      </section>
      <section class="section">
        <h2 class="section-title">热门品牌</h2>
        <div class="brand-grid">
          <NuxtLink v-for="b in brand1" :key="b.id" :to="`/brand/${b.id}`" class="brand-item">
            <img v-if="b.icon" :src="b.icon" :alt="b.name" />
            <span>{{ b.name }}</span>
          </NuxtLink>
        </div>
      </section>
    </div>

    <!-- 资讯 -->
    <section class="section">
      <h2 class="section-title">行业资讯</h2>
      <ul class="list news">
        <li v-for="n in companyNews" :key="n.id">
          <NuxtLink :to="`/article/${n.id}`">{{ n.title }}</NuxtLink>
          <span class="muted">{{ (n.create_time || '').slice(0, 10) }}</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '电子元器件之家 - 首页' })
const { topCates, childrenOf, load } = useSite()

const { data } = await useAsyncData('home', async () => {
  try {
    return await apiGet<any>('/api/home/index')
  } catch {
    return {}
  }
})

const flash = computed(() => data.value?.flash || [])
const scount = computed(() => data.value?.scount || 0)
const ucount = computed(() => data.value?.ucount || 0)
const hotlists = computed(() => data.value?.hotlists || [])
const newlist = computed(() => data.value?.newlist || [])
const purlist = computed(() => data.value?.purlist || [])
const suplist = computed(() => data.value?.suplist || [])
const storelist = computed(() => data.value?.storelist || [])
const brand1 = computed(() => data.value?.brand1 || [])
const companyNews = computed(() => data.value?.companyNews || [])

const cateCount = computed(() => (data.value?.cate?.length ?? 0))

const hotBlocks = computed(() => {
  const arr = data.value?.c_array
  if (!arr) return []
  return Object.values(arr).filter((b: any) => b?.glist?.length)
})

const slide = ref(0)
let timer: any = null
onMounted(() => {
  load()
  if (flash.value.length > 1) {
    timer = setInterval(() => {
      slide.value = (slide.value + 1) % flash.value.length
    }, 4000)
  }
})
onUnmounted(() => timer && clearInterval(timer))
</script>

<style scoped>
.banner { position: relative; border-radius: var(--radius); overflow: hidden; height: 320px; background: #eee; }
.slides { display: flex; height: 100%; transition: transform .5s; }
.slide { min-width: 100%; height: 100%; }
.slide img { width: 100%; height: 100%; object-fit: cover; }
.dots { position: absolute; bottom: 12px; left: 0; right: 0; display: flex; justify-content: center; gap: 8px; }
.dots span { width: 10px; height: 10px; border-radius: 50%; background: rgba(255, 255, 255, .5); cursor: pointer; }
.dots span.on { background: #fff; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 16px; }
.stat { background: #fff; border-radius: var(--radius); padding: 18px; text-align: center; }
.stat b { display: block; font-size: 26px; color: var(--primary); }
.stat span { color: var(--text-2); font-size: 13px; }
.cate-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
.cate-item { border: 1px solid var(--border); border-radius: var(--radius); padding: 12px; }
.cate-name { display: block; font-weight: 600; margin-bottom: 6px; }
.cate-children { display: flex; flex-wrap: wrap; gap: 4px 10px; }
.cate-children em { font-style: normal; font-size: 12px; color: var(--text-3); }
.two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.list { list-style: none; margin: 0; padding: 0; }
.list li { display: flex; justify-content: space-between; gap: 10px; padding: 9px 0; border-bottom: 1px dashed var(--border); }
.list li:last-child { border-bottom: none; }
.list a { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.news li { border-bottom-style: solid; }
.store-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.store-item { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px; border: 1px solid var(--border); border-radius: var(--radius); font-size: 12px; text-align: center; }
.store-item img { width: 44px; height: 44px; object-fit: contain; }
.brand-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; }
.brand-item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px; border: 1px solid var(--border); border-radius: var(--radius); font-size: 12px; text-align: center; }
.brand-item img { height: 30px; object-fit: contain; }
@media (max-width: 992px) {
  .cate-grid, .store-grid, .brand-grid { grid-template-columns: repeat(2, 1fr); }
  .two-col, .stats { grid-template-columns: 1fr; }
}
</style>
