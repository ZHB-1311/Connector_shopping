<template>
  <div class="max-w-7xl mx-auto px-6 py-10">
    <div class="flex gap-8">
      <!-- 分类侧栏 -->
      <aside class="hidden md:block w-56 shrink-0">
        <div class="bg-white border border-slate-200 rounded-2xl p-5 sticky top-20">
          <h3 class="font-semibold text-slate-900 mb-4">产品分类</h3>
          <div class="space-y-1">
            <div
              @click="selectCate(null)"
              :class="['px-3 py-2 rounded-lg cursor-pointer text-sm', !activeCate ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-50']"
            >
              全部产品
            </div>
            <div
              v-for="c in cates"
              :key="c.id"
              @click="selectCate(c.id)"
              :class="['px-3 py-2 rounded-lg cursor-pointer text-sm', activeCate === c.id ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-50']"
            >
              {{ c.name }}
            </div>
          </div>
        </div>
      </aside>

      <!-- 主内容 -->
      <div class="flex-1 min-w-0">
        <!-- 搜索栏 -->
        <div class="flex gap-3 mb-6">
          <input
            v-model="keyword"
            @keyup.enter="applyKeyword"
            type="text"
            placeholder="搜索型号 / SKU / 名称"
            class="flex-1 px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
          />
          <button @click="applyKeyword" class="px-6 bg-brand text-white rounded-xl text-sm hover:bg-brand-dark transition-colors">
            搜索
          </button>
        </div>

        <!-- 排序条 -->
        <div class="flex items-center gap-2 mb-6 flex-wrap">
          <span
            v-for="s in sorts"
            :key="s.key"
            @click="setSort(s.key)"
            :class="['px-4 py-2 rounded-lg text-sm cursor-pointer border transition-colors', activeSort === s.key ? 'border-brand text-brand bg-brand/5' : 'border-slate-200 text-slate-600 bg-white hover:border-brand']"
          >
            {{ s.label }}
          </span>
          <span class="ml-auto text-sm text-slate-400">共 {{ total }} 个型号</span>
        </div>

        <!-- 商品网格 -->
        <div v-if="goods.length" class="grid grid-cols-2 lg:grid-cols-3 gap-5">
          <router-link
            v-for="g in goods"
            :key="g.id"
            :to="`/goods/${g.id}`"
            class="group bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-brand hover:shadow-lg transition-all"
          >
            <div class="aspect-square bg-slate-50 overflow-hidden flex items-center justify-center">
              <img :src="imgUrl(g.slider_image)" :alt="g.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
            </div>
            <div class="p-4">
              <div class="text-sm text-slate-700 line-clamp-2 h-10 leading-5">{{ g.name }}</div>
              <div class="mt-2 flex items-baseline gap-2">
                <span class="text-brand font-bold">¥{{ Number(g.price).toFixed(2) }}</span>
                <span v-if="g.original_price" class="text-xs text-slate-400 line-through">{{ g.original_price }}</span>
              </div>
            </div>
          </router-link>
        </div>
        <div v-else class="text-center py-20 text-slate-400">暂无匹配产品</div>

        <!-- 分页 -->
        <div v-if="totalPages > 1" class="flex justify-center items-center gap-4 mt-10">
          <button
            :disabled="page <= 1"
            @click="goPage(page - 1)"
            class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:border-brand"
          >上一页</button>
          <span class="text-sm text-slate-600">{{ page }} / {{ totalPages }}</span>
          <button
            :disabled="page >= totalPages"
            @click="goPage(page + 1)"
            class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm disabled:opacity-40 hover:border-brand"
          >下一页</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../api'
import { imgUrl } from '../../api/image'

const route = useRoute()
const router = useRouter()
const cates = ref([])
const goods = ref([])
const keyword = ref('')
const activeCate = ref(null)
const activeSort = ref('default')
const page = ref(1)
const total = ref(0)
const limit = 12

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
    goods.value = d.data || []
    total.value = d.total || 0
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
  load()
}

onMounted(async () => {
  try {
    cates.value = (await api.get('/goods_cate/index')).filter((c) => c.level === 1)
  } catch { /* ignore */ }

  if (route.query.cate) activeCate.value = Number(route.query.cate)
  if (route.query.keyword) keyword.value = route.query.keyword
  load()
})
</script>
