<template>
  <div>
    <PageHeader
      :title="g ? g.name : '产品详情'"
      desc="厂家直供 · 正品保障 · 现货充足"
      :crumbs="[{ label: '首页', to: '/' }, { label: '产品中心', to: '/goods' }, { label: '产品详情' }]"
    />

    <div class="container-px py-10">
      <div v-if="g" class="grid gap-10 md:grid-cols-2">
        <!-- 图库 -->
        <div class="reveal">
          <div class="flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
            <img v-if="currentImg" :src="currentImg" :alt="g.name" class="h-full w-full object-cover" />
            <span v-else class="text-5xl font-bold text-brand-200">{{ (g.name || '?').charAt(0) }}</span>
          </div>
          <div v-if="images.length > 1" class="mt-4 flex gap-3 overflow-x-auto pb-1">
            <div
              v-for="(img, i) in images"
              :key="i"
              @click="currentImg = img"
              :class="[
                'h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-xl ring-2 transition-all',
                img === currentImg ? 'ring-brand-500' : 'ring-line hover:ring-brand-300',
              ]"
            >
              <img :src="img" class="h-full w-full object-cover" />
            </div>
          </div>
        </div>

        <!-- 信息 -->
        <div class="reveal" style="transition-delay: 100ms">
          <div class="flex flex-wrap items-center gap-2">
            <span v-if="g.bname" class="rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 ring-1 ring-brand-100">
              {{ g.bname }}
            </span>
            <span v-if="g.sku" class="rounded-lg bg-surface-2 px-3 py-1 font-mono text-xs text-ink-soft">
              {{ g.sku }}
            </span>
          </div>

          <div class="mt-5 rounded-3xl bg-gradient-to-br from-brand-50 to-surface p-6 ring-1 ring-brand-100">
            <div class="flex flex-wrap items-end gap-3">
              <span class="pb-1 text-sm text-ink-soft">参考价</span>
              <span
                class="font-display text-4xl font-bold tracking-tight text-brand-600"
              >{{ isNegotiable ? '面议' : '¥' + unitPrice.toFixed(2) }}</span>
              <span class="pb-1.5 text-sm text-ink-soft">{{ g.unit }}</span>
              <span v-if="currentGradPrice" class="mb-1 rounded-lg bg-brand-600/10 px-2.5 py-1 text-xs font-semibold text-brand-600">
                当前数量档位 {{ currentGradPrice.num }}
              </span>
            </div>

            <!-- 阶梯价格 -->
            <div v-if="gradPrices.length" class="mt-5">
              <div class="mb-2 flex items-center gap-1.5 text-xs text-ink-faint">
                <IconChartHistogram :size="14" /> 批量采购阶梯价（买得越多越优惠）
              </div>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div
                  v-for="(gp, gi) in gradPrices"
                  :key="gi"
                  class="rounded-xl px-3 py-2.5 text-center ring-1 transition-all"
                  :class="gp.active
                    ? 'bg-white text-brand-600 ring-2 ring-brand-500'
                    : 'bg-white/70 text-ink-soft ring-line'"
                >
                  <span class="block text-xs">{{ gp.num }} {{ g.unit }}</span>
                  <span class="mt-0.5 block font-display text-base font-bold">{{ gradPriceText(gp.price) }}</span>
                </div>
              </div>
            </div>

            <div class="mt-5 grid grid-cols-3 gap-3 text-sm">
              <div v-if="g.moq > 0" class="rounded-xl bg-white/70 px-3 py-2.5 ring-1 ring-line">
                <span class="block text-xs text-ink-faint">起订量</span>
                <span class="mt-0.5 block font-semibold text-ink">{{ g.moq }}</span>
              </div>
              <div v-if="g.stock" class="rounded-xl bg-white/70 px-3 py-2.5 ring-1 ring-line">
                <span class="block text-xs text-ink-faint">库存</span>
                <span class="mt-0.5 block font-semibold text-ink">{{ g.stock }}</span>
              </div>
              <div v-if="g.sales" class="rounded-xl bg-white/70 px-3 py-2.5 ring-1 ring-line">
                <span class="block text-xs text-ink-faint">销量</span>
                <span class="mt-0.5 block font-semibold text-ink">{{ g.sales }}</span>
              </div>
            </div>
          </div>

          <!-- 购买区 -->
          <div class="mt-6 rounded-2xl bg-white p-5 ring-1 ring-line">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <span class="text-sm text-ink-soft">购买数量</span>
              <div class="flex items-center rounded-xl border border-line">
                <button class="flex h-10 w-10 items-center justify-center text-ink-soft transition-colors hover:text-brand-600 disabled:opacity-40" :disabled="num <= minNum" @click="num = Math.max(minNum, num - 1)">
                  <IconMinus :size="15" />
                </button>
                <input
                  v-model.number="num"
                  type="number"
                  :min="minNum"
                  class="w-16 border-x border-line text-center text-sm font-semibold text-ink outline-none"
                />
                <button class="flex h-10 w-10 items-center justify-center text-ink-soft transition-colors hover:text-brand-600" @click="num = num + 1">
                  <IconPlus :size="15" />
                </button>
              </div>
            </div>
            <div v-if="Number(g.moq) > 1" class="mt-2 text-xs text-ink-faint">起订量 {{ g.moq }} 件起</div>

            <div class="mt-4 flex gap-3">
              <button
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-brand-300 bg-white px-6 py-3.5 text-sm font-semibold text-brand-600 transition-all hover:bg-brand-50 active:scale-95"
                :disabled="adding"
                @click="addToCart"
              >
                <IconShoppingCart :size="17" />
                {{ added ? '已加入 ✓' : adding ? '加入中…' : '加入购物车' }}
              </button>
              <button
                class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
                @click="buyNow"
              >
                立即购买
              </button>
              <button
                class="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-2xl border border-line bg-white transition-all hover:border-brand-300"
                :class="favorited ? 'text-danger' : 'text-ink-faint hover:text-brand-600'"
                :aria-label="favorited ? '取消收藏' : '收藏商品'"
                @click="toggleFavorite"
              >
                <IconHeart :size="20" :fill="favorited ? 'currentColor' : 'none'" />
              </button>
            </div>
            <div class="mt-3 flex items-center justify-center gap-4 text-xs text-ink-faint">
              <RouterLink :to="`/purchase?sku=${g.sku || g.id}`" class="transition-colors hover:text-brand-600">需要询价？点此提交询价单</RouterLink>
              <span v-if="collectTotal">· {{ collectTotal }} 人收藏</span>
              <span v-if="g.views">· {{ g.views }} 次浏览</span>
            </div>
          </div>

          <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
            <span v-if="goodPercent" class="flex items-center gap-1.5">
              <IconHeart :size="15" class="text-danger" /> 好评率 {{ goodPercent }}%
            </span>
            <span class="flex items-center gap-1.5"><IconTruck :size="15" class="text-brand-600" /> 支持一件代发</span>
            <span class="flex items-center gap-1.5"><IconBuildingFactory :size="15" class="text-brand-600" /> 厂家直供</span>
            <span
              v-for="e in ensures"
              :key="e"
              class="flex items-center gap-1.5 text-brand-600"
            >
              <IconCircleCheck :size="15" /> {{ e }}
            </span>
          </div>
        </div>
      </div>

      <div v-else-if="!loading" class="py-24 text-center text-ink-faint">未找到该商品</div>

      <!-- 详情区 + 推荐侧栏 -->
      <div v-if="g" class="mt-14 grid gap-10 lg:grid-cols-[1fr_300px]">
        <section class="rounded-3xl bg-white p-8 shadow-card ring-1 ring-line">
        <h2 class="flex items-center gap-3 border-b border-line pb-5 text-lg font-bold text-ink">
          <span class="h-5 w-1 rounded-full bg-brand-500" /> 产品参数
        </h2>
        <div class="mt-6 grid gap-x-10 gap-y-1 text-sm md:grid-cols-2">
          <div v-for="row in specRows" :key="row.k" class="flex border-b border-surface-2 py-3">
            <span class="w-32 shrink-0 text-ink-faint">{{ row.k }}</span>
            <span class="text-ink">{{ row.v }}</span>
          </div>
        </div>

        <template v-if="hasDocs">
          <h2 class="mt-10 flex items-center gap-3 border-b border-line pb-5 text-lg font-bold text-ink">
            <span class="h-5 w-1 rounded-full bg-brand-500" /> 资料下载
          </h2>
          <div class="mt-6 flex flex-wrap gap-3">
            <a
              v-for="doc in docList"
              :key="doc.key"
              :href="doc.url"
              target="_blank"
              class="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-2.5 text-sm text-ink-soft transition-all hover:border-brand-300 hover:text-brand-600"
            >
              <IconFile3d v-if="doc.icon === '3d'" :size="16" />
              <IconCube v-else-if="doc.icon === 'cube'" :size="16" />
              <IconShieldCheck v-else-if="doc.icon === 'shield'" :size="16" />
              <IconFileText v-else :size="16" />
              {{ doc.label }}
            </a>
          </div>
        </template>

        <!-- 替换型号 -->
        <template v-if="replaceModels.length">
          <h2 class="mt-10 flex items-center gap-3 border-b border-line pb-5 text-lg font-bold text-ink">
            <span class="h-5 w-1 rounded-full bg-brand-500" /> 替换型号
          </h2>
          <div class="mt-6 flex flex-wrap gap-2">
            <span
              v-for="m in replaceModels"
              :key="m"
              class="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-4 py-1.5 font-mono text-sm text-ink-soft ring-1 ring-line"
            >
              <IconTag :size="14" class="text-brand-600" /> {{ m }}
            </span>
          </div>
        </template>

        <!-- 商品详情富文本 -->
        <template v-if="content">
          <h2 class="mt-10 flex items-center gap-3 border-b border-line pb-5 text-lg font-bold text-ink">
            <span class="h-5 w-1 rounded-full bg-brand-500" /> 商品详情
          </h2>
          <div class="prose mt-6 max-w-none text-sm text-ink-soft" v-html="content"></div>
        </template>
        </section>

        <!-- 推荐/热销交叉推荐侧栏 -->
        <aside class="self-start lg:sticky lg:top-24">
          <RecommendSidebar :goods-id="g.id" />
        </aside>
      </div>

      <!-- 供应商信息 -->
      <section v-if="seller" class="mt-8 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
        <h2 class="flex items-center gap-3 border-b border-line pb-5 text-lg font-bold text-ink">
          <span class="h-5 w-1 rounded-full bg-brand-500" /> 供应商信息
        </h2>
        <div class="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
          <div class="flex items-center gap-4">
            <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <IconBuildingFactory :size="26" />
            </div>
            <div>
              <p class="font-display text-base font-bold text-ink">{{ seller.name }}</p>
              <p class="mt-0.5 flex items-center gap-1 text-xs text-ink-faint">
                <IconShieldCheck :size="13" class="text-brand-600" /> 认证供应商
              </p>
            </div>
          </div>
          <div class="flex flex-wrap gap-x-10 gap-y-3">
            <div v-for="s in sellerScores" :key="s.label" class="text-sm">
              <span class="block text-xs text-ink-faint">{{ s.label }}</span>
              <span class="mt-0.5 flex items-center gap-1 font-display font-bold text-ink">
                {{ s.value }}
                <IconStar :size="13" class="text-amber-400" />
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- 商品评价 -->
      <section class="mt-8 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
        <h2 class="flex items-center gap-3 border-b border-line pb-5 text-lg font-bold text-ink">
          <span class="h-5 w-1 rounded-full bg-brand-500" /> 商品评价
          <span v-if="commentTotal" class="text-sm font-medium text-ink-faint">（{{ commentTotal }} 条）</span>
        </h2>
        <div v-if="comments.length" class="mt-6 space-y-5">
          <div v-for="(c, ci) in comments" :key="ci" class="border-b border-surface-2 pb-5 last:border-0 last:pb-0">
            <div class="flex items-center justify-between">
              <span class="text-sm font-semibold text-ink">{{ c.user_name }}</span>
              <span class="text-xs text-ink-faint">{{ c.create_time }}</span>
            </div>
            <p class="mt-2 text-sm text-ink-soft">{{ c.content }}</p>
          </div>
        </div>
        <div v-else class="py-10 text-center text-sm text-ink-faint">暂无评价</div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IconShoppingCart,
  IconHeart,
  IconTruck,
  IconBuildingFactory,
  IconFileText,
  IconMinus,
  IconPlus,
  IconChartHistogram,
  IconShieldCheck,
  IconStar,
  IconCube,
  IconFile3d,
  IconTag,
  IconCircleCheck,
} from '@tabler/icons-vue'
import { api } from '../../api'
import { imgUrl, parseImages } from '../../api/image'
import RecommendSidebar from '../goods/RecommendSidebar.vue'
import { cartApi, collectApi, commentApi } from '../../api/shop'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const router = useRouter()
const g = ref(null)
const loading = ref(true)
const currentImg = ref('')

// 供应商 / 评价 / 详情内容 / 收藏
const seller = ref(null)
const goodPercent = ref(0)
const commentTotal = ref(0)
const content = ref('')
const favorited = ref(false)
const collectTotal = ref(0)
const comments = ref([])
const favoriting = ref(false)
// 结构化商品参数（goodsAttr）与商品服务承诺（ensure），后端在响应顶层返回
const goodsAttr = ref([])
const ensureData = ref([])

// 购买数量
const num = ref(1)
const minNum = computed(() => Math.max(1, Number(g.value?.moq || 1)))
const adding = ref(false)
const added = ref(false)

const images = computed(() => {
  if (!g.value) return []
  return parseImages(g.value.slider_image)
})

// 阶梯价格：[{ num: '10+', number: '10', price: '0.025' }]
const gradPrices = computed(() => {
  const raw = g.value?.listprice
  if (!Array.isArray(raw) || !raw.length) return []
  return raw
    .filter((r) => r && r.price !== undefined)
    .map((r) => ({ ...r, active: Number(r.number) <= Number(num.value) }))
})

// 当前数量命中的阶梯价
const currentGradPrice = computed(() => {
  if (!gradPrices.value.length) return null
  let hit = gradPrices.value[0]
  gradPrices.value.forEach((r) => {
    if (Number(num.value) >= Number(r.number)) hit = r
  })
  return hit
})

const unitPrice = computed(() => {
  const p = currentGradPrice.value ? currentGradPrice.value.price : g.value?.price
  return Number(p || 0)
})

// 阶梯价/主价为 0 时表示「面议」（大宗采购询价），不展示 ¥0.000
const isNegotiable = computed(() => {
  const p = currentGradPrice.value ? currentGradPrice.value.price : g.value?.price
  return !(p && Number(p) > 0)
})

function gradPriceText(price) {
  return Number(price) > 0 ? '¥' + Number(price).toFixed(3) : '面议'
}

// 资料下载：覆盖规格书/说明书/SGS/2D/3D/3D多图/完整承认书
const docList = computed(() => {
  const gd = g.value
  if (!gd) return []
  const items = [
    { key: 'epdf', label: '规格书 PDF', icon: 'file' },
    { key: 'ppdf', label: '说明书 PDF', icon: 'file' },
    { key: 'sgsimg', label: '认证报告 SGS', icon: 'shield' },
    { key: 'img2d', label: '2D 图纸', icon: 'file' },
    { key: 'img3d', label: '3D 模型', icon: 'cube' },
    { key: 'comimg', label: '完整承认书', icon: 'file' },
  ].filter((i) => gd[i.key])
  const res = items.map((i) => ({ ...i, url: imgUrl(gd[i.key]) }))
  // img3dlist 为图片数组（3D 多图）
  if (Array.isArray(gd.img3dlist) && gd.img3dlist.length) {
    gd.img3dlist.forEach((u, i) =>
      res.push({ key: `img3dlist${i}`, label: `3D 多图 ${i + 1}`, icon: '3d', url: imgUrl(u) })
    )
  }
  return res
})

const hasDocs = computed(() => docList.value.length > 0)

// 替换型号（rskus 为数组，老数据 rsku 为单值）
const replaceModels = computed(() => {
  const gd = g.value
  if (!gd) return []
  if (Array.isArray(gd.rskus) && gd.rskus.length) return gd.rskus.filter(Boolean)
  if (gd.rsku) return [gd.rsku]
  return []
})

// 商品服务承诺（ensure：[{ ensure: { name } }]）
const ensures = computed(() => {
  const e = ensureData.value
  if (!Array.isArray(e)) return []
  return e.map((x) => (x && x.ensure ? x.ensure.name : x?.name || '')).filter(Boolean)
})

// 供应商三项评分
const sellerScores = computed(() => {
  const s = seller.value
  if (!s) return []
  return [
    { label: '描述相符', value: s.desc_match || '-' },
    { label: '服务态度', value: s.seller_service || '-' },
    { label: '物流服务', value: s.express_service || '-' },
  ]
})

const specRows = computed(() => {
  if (!g.value) return []
  const map = [
    ['型号', g.value.sku],
    ['品牌', g.value.bname],
    ['单位', g.value.unit],
    ['材质', g.value.caizhi],
    ['规格', g.value.rule],
    ['货号/代码', g.value.pcode || g.value.code],
    ['净重(kg)', g.value.weight && Number(g.value.weight) > 0 ? g.value.weight : ''],
    ['起订量', g.value.moq || ''],
    ['库存', g.value.stock || ''],
  ]
  const rows = map.filter(([, v]) => v !== '' && v !== null && v !== undefined)
  // 追加后端结构化的商品参数（goodsAttr：名称/值 对），避免与上方核心字段重复
  const labels = new Set(rows.map((r) => r[0]))
  ;(goodsAttr.value || []).forEach((a) => {
    if (a && a.name && a.value && !labels.has(a.name)) rows.push([a.name, a.value])
  })
  return rows
})

function ensureLogin() {
  if (!localStorage.getItem('token')) {
    router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return false
  }
  return true
}

async function addToCart() {
  if (!g.value || adding.value) return
  if (!ensureLogin()) return
  const count = Math.max(minNum.value, Number(num.value) || 1)
  adding.value = true
  added.value = false
  try {
    await cartApi.add(g.value.id, count)
    added.value = true
    setTimeout(() => (added.value = false), 2000)
  } catch (e) {
    alert(e.message || '加入购物车失败')
  }
  adding.value = false
}

function buyNow() {
  if (!g.value) return
  if (!ensureLogin()) return
  const count = Math.max(minNum.value, Number(num.value) || 1)
  router.push(`/checkout?goods_id=${g.value.id}&num=${count}`)
}

useReveal()

async function loadComments(goodsId) {
  try {
    const d = await commentApi.list(goodsId, 5)
    comments.value = d.list?.data || d.list || []
    if (Array.isArray(comments.value)) {
      comments.value = comments.value
    }
  } catch {
    comments.value = []
  }
}

async function toggleFavorite() {
  if (!ensureLogin()) return
  if (favoriting.value) return
  favoriting.value = true
  const prev = favorited.value
  favorited.value = !prev
  try {
    if (prev) {
      await collectApi.removeByGoodsId(g.value.id)
      collectTotal.value = Math.max(0, collectTotal.value - 1)
    } else {
      await collectApi.add({
        id: g.value.id,
        name: g.value.name,
        image: images.value[0] || '',
        price: g.value.price,
      })
      collectTotal.value += 1
    }
  } catch (e) {
    favorited.value = prev
    alert(e.message || '操作失败')
  }
  favoriting.value = false
}

onMounted(async () => {
  try {
    const d = await api.get('/goods/detail', { id: route.params.id })
    g.value = d.goodsDetail
    // 好评率/评价数/收藏状态在响应顶层，不在 goodsDetail 内
    seller.value = d.sellerInfo || null
    goodPercent.value = Number(d.goodPercent || 0)
    commentTotal.value = Number(d.commentTotal || 0)
    content.value = d.goodsContent?.content || ''
    favorited.value = !!d.favorite
    collectTotal.value = Number(g.value?.collects || 0)
    goodsAttr.value = d.goodsAttr || g.value?.goodsAttr || []
    ensureData.value = d.ensure || g.value?.ensure || []
    num.value = minNum.value
    if (images.value.length) currentImg.value = images.value[0]
    if (g.value?.id) loadComments(g.value.id)
  } catch {
    g.value = null
  }
  loading.value = false
})
</script>
