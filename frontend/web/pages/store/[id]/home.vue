<template>
  <div class="sh-page">
    <StoreSiteHead :tpl="tpl" active="home" />

    <main>
      <!-- 三套模板只换呈现方式，数据源统一由这里取好后下发 -->
      <component :is="tplComp" v-if="info" :info="info" :cate="cateList" :goods="goodsList" />

      <!-- 首页不展示全部商品时，给一个明确的「去产品中心」出口 -->
      <section class="sh-cta">
        <div class="container sh-cta__in">
          <div>
            <h2 class="sh-cta__t">想看全部 {{ goodsTotal }} 个在售型号？</h2>
            <p class="sh-cta__d">产品中心支持按类目、规格参数、库存与价格筛选，也能在结果中搜索型号。</p>
          </div>
          <NuxtLink class="sh-cta__btn" :to="catalogTo">进入产品中心</NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
// StoreSiteHome：官网化店铺的首页（/store/{id}/home）。按 sp_seller.site_tpl 选模板组件，
// 数据一次性取好（店铺信息 + 主营类目 + 热销商品），避免三套模板各写一份请求。
// 注意：这里不声明 storeSite —— 外壳会因此渲染 StoreSiteHeader（旧迷你站头），
// 与本页自带的 StoreSiteHead（含关注/商家店铺/进入品牌官网动作区）叠成两层头。官网页头部由本页自己负责。
definePageMeta({ middleware: 'staff' })

import StoreSiteHead from '~/components/store-tpl/StoreSiteHead.vue'
import StoreTplA from '~/components/store-tpl/StoreTplA.vue'
import StoreTplB from '~/components/store-tpl/StoreTplB.vue'
import StoreTplC from '~/components/store-tpl/StoreTplC.vue'

const route = useRoute()
const { id, info } = await useStoreDetail()

// tpl：后端已兜底成 a/b/c，这里再防御一次，避免脏值导致组件解析失败（白屏）
const tpl = computed<'a' | 'b' | 'c'>(() => {
  const t = String(info.value?.site_tpl || 'a')
  return t === 'b' || t === 'c' ? t : 'a'
})

// tplComp：模板键 → 组件
const tplComp = computed(() => ({ a: StoreTplA, b: StoreTplB, c: StoreTplC }[tpl.value]))

// catalogTo：产品中心真实地址（产品目录仍在 /store/{id}）
const catalogTo = computed(() => `/store/${id.value}`)

// goodsData：店铺商品（按销量排序），走现成的 desc 接口（getStore 按 sales desc 取前 N）
const { data: goodsData } = await useAsyncData(
  () => `store-site-goods-${id.value}`,
  () => apiGet<any>('/api/webStore/desc', { id: id.value, limit: 24 }),
  { watch: [id], default: () => ({}) }
)

// cateList：店铺主营类目（desc 接口的 info.cate_list，按店铺在售商品统计）
const cateList = computed<any[]>(() => goodsData.value?.info?.cate_list || [])

// goodsList：desc 接口把商品放在 info.goods_list，且它是**分页对象**（{ total, data, ... }）。
// 这里拍平成模板统一的 { list, total }，让三套模板不必各自判断接口外层结构（后端换接口时只改这一处）
const goodsList = computed(() => {
  const page = goodsData.value?.info?.goods_list
  const arr = Array.isArray(page?.data) ? page.data : (Array.isArray(page) ? page : [])
  return { list: arr, total: Number(page?.total || 0) || arr.length }
})

// goodsTotal：在售商品总数（给底部 CTA 用）
const goodsTotal = computed(() => goodsList.value.total)

useHead({ title: `${info.value?.name || '店铺'} - 官网 - 电子元件之家` })
</script>

<style scoped>
.sh-page { min-height: 100vh; background: var(--c-card); }
.container { max-width: var(--max); margin: 0 auto; padding: 0 24px; }

/* 底部 CTA：三套模板共用，保证每套都能引导到产品中心 */
.sh-cta { padding: 30px 0 44px; background: var(--c-card); }
.sh-cta__in { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 22px 26px; border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-accent-soft); }
.sh-cta__t { margin: 0; color: var(--c-ink); font-size: var(--fs-md); font-weight: 700; }
.sh-cta__d { margin: 6px 0 0; color: var(--c-muted); font-size: var(--fs-xs); }
.sh-cta__btn { flex: 0 0 auto; display: inline-flex; align-items: center; height: 42px; padding: 0 26px; border-radius: var(--r-pill); background: var(--c-accent); color: #fff; font-size: var(--fs-sm); font-weight: 600; text-decoration: none; }
.sh-cta__btn:hover { background: var(--c-accent-dark); }

@media (max-width: 900px) {
  .container { padding: 0 14px; }
  .sh-cta__in { flex-direction: column; align-items: flex-start; padding: 18px; }
}
</style>
