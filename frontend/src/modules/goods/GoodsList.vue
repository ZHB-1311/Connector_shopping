<template>
  <div>
    <PageHeader
      title="产品中心"
      desc="覆盖连接器、TYPE-C、排针排母、USB 等多品类，厂家直供现货充足"
      :crumbs="[{ label: '首页', to: '/' }, { label: '产品中心' }]"
    />

    <div class="container-px py-10">
      <div class="flex gap-8">
        <!-- 分类侧栏 -->
        <aside class="hidden w-60 shrink-0 md:block">
          <div class="sticky top-24 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
            <h3 class="mb-4 flex items-center gap-2 text-sm font-bold text-ink">
              <span class="h-4 w-1 rounded-full bg-brand-500" />
              产品分类
            </h3>
            <div class="space-y-1">
              <div
                @click="selectCate(null)"
                :class="[
                  'cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  !activeCate ? 'bg-brand-600 text-white shadow-glow' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                ]"
              >
                全部产品
              </div>
              <div
                v-for="c in cates"
                :key="c.id"
                @click="selectCate(c.id)"
                :class="[
                  'cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  activeCate === c.id ? 'bg-brand-600 text-white shadow-glow' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                ]"
              >
                {{ c.name }}
              </div>
            </div>
          </div>
        </aside>

        <!-- 主内容 -->
        <div class="min-w-0 flex-1">
          <!-- 搜索栏 -->
          <div class="flex gap-3">
            <div class="flex flex-1 items-center rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-300">
              <IconSearch :size="18" class="ml-3 shrink-0 text-ink-faint" />
              <input
                v-model="keyword"
                @keyup.enter="applyKeyword"
                type="text"
                placeholder="搜索型号 / SKU / 名称"
                class="h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
              <button
                @click="applyKeyword"
                class="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95"
              >
                搜索
              </button>
            </div>
          </div>

          <!-- 排序条 -->
          <div class="mt-5 flex flex-wrap items-center gap-2">
            <span
              v-for="s in sorts"
              :key="s.key"
              @click="setSort(s.key)"
              :class="[
                'cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition-all',
                activeSort === s.key
                  ? 'bg-brand-600 text-white shadow-glow'
                  : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600',
              ]"
            >
              {{ s.label }}
            </span>
            <span class="ml-auto text-sm text-ink-faint">共 {{ total }} 个型号</span>
          </div>

          <!-- 商品网格 -->
          <div v-if="goods.length" class="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
            <ProductCard
              v-for="(g, i) in goods"
              :key="g.id"
              :product="g"
              class="reveal"
              :style="{ transitionDelay: `${(i % 4) * 60}ms` }"
            />
          </div>
          <div v-else class="py-24 text-center">
            <IconPackageOff :size="44" class="mx-auto text-ink-faint/60" />
            <p class="mt-4 text-sm text-ink-faint">暂无匹配产品，换个关键词试试</p>
          </div>

          <!-- 分页 -->
          <div v-if="totalPages > 1" class="mt-12 flex items-center justify-center gap-4">
            <button
              :disabled="page <= 1"
              @click="goPage(page - 1)"
              class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            >上一页</button>
            <span class="text-sm text-ink-soft">{{ page }} / {{ totalPages }}</span>
            <button
              :disabled="page >= totalPages"
              @click="goPage(page + 1)"
              class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            >下一页</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { IconSearch, IconPackageOff } from '@tabler/icons-vue'
import { api } from '../../api'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import ProductCard from '../../components/ui/ProductCard.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const cates = ref([])
const goods = ref([])
const keyword = ref('')
const activeCate = ref(null)
const activeSort = ref('default')
const page = ref(1)
const total = ref(0)
const limit = 12

const { observe } = useReveal()

const sorts = [
  { key: 'default', label: '默认' },
  { key: 'sales', label: '销量' },
  { key: 'price_asc', label: '价格↑' },
  { key: 'price_desc', label: '价格↓' },
]

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)))

async function load() {
  const params = { limit, page: page.value }
  if (activeCate.value) params.cate_id = activeCate.value
  if (keyword.value) params.keyword = keyword.value
  if (activeSort.value === 'sales') params.order_by_sales = 1
  if (activeSort.value === 'price_asc') params.order_by_price = 1
  if (activeSort.value === 'price_desc') params.order_by_price = 2

  try {
    const d = await api.get('/goods/list', params)
    goods.value = (d.data || []).map((g) => ({
      ...g,
      image: imgUrl(g.slider_image),
    }))
    total.value = d.total || 0
    // 商品卡片异步渲染，需重新观察 reveal 元素，否则默认 opacity:0 导致空白
    nextTick(() => observe())
  } catch { /* ignore */ }
}

function selectCate(id) {
  activeCate.value = id
  page.value = 1
  load()
}
function setSort(key) {
  activeSort.value = key
  page.value = 1
  load()
}
function applyKeyword() {
  page.value = 1
  load()
}
function goPage(p) {
  page.value = p
  window.scrollTo({ top: 0, behavior: 'smooth' })
  load()
}

useReveal()

onMounted(async () => {
  try {
    cates.value = (await api.get('/goods_cate/cateList')).filter((c) => c.level === 1)
  } catch { /* ignore */ }

  if (route.query.cate) activeCate.value = Number(route.query.cate)
  if (route.query.keyword) keyword.value = route.query.keyword
  load()
})
</script>
