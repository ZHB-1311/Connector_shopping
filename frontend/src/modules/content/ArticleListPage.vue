<script setup>
// 资讯文章列表
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconSearch, IconEye } from '@tabler/icons-vue'
import { articleApi } from '../../api/shop'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const router = useRouter()
const categories = ref([])
const list = ref([])
const total = ref(0)
const perPage = 10
const page = ref(Number(route.query.page) || 1)
const cid = ref(Number(route.query.cid) || 0)
const word = ref(route.query.word || '')
const isc = ref(Number(route.query.isc) || 1)
const loading = ref(true)
const error = ref('')
const { observe } = useReveal()

function fmtDate(s) {
  return (s || '').slice(0, 10)
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await articleApi.list(cid.value, word.value, page.value, isc.value)
    categories.value = d.clist || []
    list.value = d.list?.data || []
    total.value = d.list?.total || 0
    // 侧栏热门/最新（后端附带，列表页可复用）
    hot.value = d.hlist || []
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

const hot = ref([])
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage)))

function syncQuery() {
  router.replace({
    path: '/article',
    query: {
      ...(cid.value ? { cid: cid.value } : {}),
      ...(isc.value !== 1 ? { isc: isc.value } : {}),
      ...(word.value ? { word: word.value } : {}),
      ...(page.value > 1 ? { page: page.value } : {}),
    },
  })
}

function pickCate(id) {
  cid.value = id
  page.value = 1
  syncQuery()
  load()
}

function search() {
  page.value = 1
  syncQuery()
  load()
}

function goPage(p) {
  page.value = p
  syncQuery()
  load()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(load)
watch(
  () => route.query,
  (q) => {
    cid.value = Number(q.cid) || 0
    isc.value = Number(q.isc) || 1
    word.value = q.word || ''
    page.value = Number(q.page) || 1
    load()
  }
)
</script>

<template>
  <div>
    <PageHeader
      title="行业资讯"
      desc="电子元器件市场动态、价格趋势与行业解读"
      :crumbs="[{ label: '首页', to: '/' }, { label: '行业资讯' }]"
    />

    <div class="container-px py-12">
      <div class="grid gap-8 lg:grid-cols-[1fr_300px]">
        <!-- 主区 -->
        <div>
          <!-- 搜索 + 分类 -->
          <div class="reveal mb-6 flex flex-col gap-4">
            <form class="flex gap-3" @submit.prevent="search">
              <div class="relative flex-1">
                <IconSearch
                  :size="18"
                  class="absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  v-model="word"
                  type="text"
                  placeholder="搜索资讯标题…"
                  class="h-12 w-full rounded-2xl bg-white pl-11 pr-4 text-sm text-ink ring-1 ring-line outline-none transition-colors focus:ring-brand-300"
                />
              </div>
              <button
                class="h-12 rounded-2xl bg-brand-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
              >
                搜索
              </button>
            </form>

            <div class="flex flex-wrap gap-2">
              <button
                class="rounded-full px-4 py-1.5 text-sm transition-colors"
                :class="cid === 0 ? 'bg-brand-600 font-semibold text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
                @click="pickCate(0)"
              >
                全部
              </button>
              <button
                v-for="c in categories"
                :key="c.id"
                class="rounded-full px-4 py-1.5 text-sm transition-colors"
                :class="cid === c.id ? 'bg-brand-600 font-semibold text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
                @click="pickCate(c.id)"
              >
                {{ c.name }}
              </button>
            </div>
          </div>

          <p v-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
            {{ error }}
          </p>

          <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

          <div
            v-else-if="!list.length"
            class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
          >
            未找到相关资讯
          </div>

          <div v-else class="space-y-4">
            <article
              v-for="a in list"
              :key="a.id"
              class="reveal group flex gap-5 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
            >
              <RouterLink :to="`/article/${a.id}`" class="shrink-0">
                <img
                  :src="a.img"
                  :alt="a.title"
                  class="h-32 w-44 rounded-2xl bg-surface object-cover"
                />
              </RouterLink>
              <div class="flex min-w-0 flex-1 flex-col">
                <RouterLink
                  :to="`/article/${a.id}`"
                  class="line-clamp-2 text-lg font-semibold text-ink transition-colors group-hover:text-brand-600"
                >
                  {{ a.title }}
                </RouterLink>
                <p class="mt-2 line-clamp-2 text-sm text-ink-soft">{{ a.desc }}</p>
                <div class="mt-auto flex items-center gap-4 pt-3 text-xs text-ink-faint">
                  <span>{{ fmtDate(a.create_time) }}</span>
                  <span class="inline-flex items-center gap-1">
                    <IconEye :size="14" /> {{ a.views }}
                  </span>
                </div>
              </div>
            </article>
          </div>

          <!-- 分页 -->
          <div v-if="totalPages > 1" class="mt-8 flex items-center justify-center gap-2">
            <button
              v-for="p in totalPages"
              :key="p"
              class="h-9 min-w-9 rounded-lg px-3 text-sm transition-colors"
              :class="p === page ? 'bg-brand-600 font-semibold text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
              @click="goPage(p)"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <!-- 侧栏：热门资讯 -->
        <aside class="reveal">
          <div class="sticky top-24 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line">
            <h3 class="mb-4 text-sm font-semibold text-ink">热门资讯</h3>
            <ul class="space-y-3">
              <li v-for="h in hot" :key="h.id">
                <RouterLink
                  :to="`/article/${h.id}`"
                  class="line-clamp-2 text-sm text-ink-soft transition-colors hover:text-brand-600"
                >
                  {{ h.title }}
                </RouterLink>
              </li>
              <li v-if="!hot.length" class="text-xs text-ink-faint">暂无热门资讯</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
