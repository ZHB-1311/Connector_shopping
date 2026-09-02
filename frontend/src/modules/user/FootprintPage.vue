<script setup>
// 我的足迹
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconHistory, IconTrash } from '@tabler/icons-vue'
import { footprintApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
// 后端按日期分组返回：[{ date, list:[{ id, goods, date }] }]
const groups = ref([])
const total = ref(0)
const page = ref(1)
const limit = 20
const loading = ref(true)
const error = ref('')
const { observe } = useReveal()

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  const path = router.currentRoute.value.fullPath
  router.push(`/login?redirect=${encodeURIComponent(path)}`)
  return false
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await footprintApi.list(page.value, limit)
    groups.value = d.data || []
    total.value = d.page?.total || 0
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/footprint')
      return
    }
    error.value = e.message
  }
  loading.value = false
}

function goPage(p) {
  page.value = p
  load()
}

// 商品可能已下架，goods 为空时隐藏详情
function goodsOf(item) {
  return item.goods || {}
}

async function clearAll() {
  if (!confirm('确定清空全部浏览足迹吗？此操作不可恢复。')) return
  try {
    await footprintApi.clear()
    groups.value = []
    total.value = 0
  } catch (e) {
    alert(e.message)
  }
}

onMounted(() => {
  if (ensureLogin()) load()
})
</script>

<template>
  <div>
    <PageHeader
      title="我的足迹"
      desc="记录您近期浏览过的型号，方便快速找回"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '我的足迹' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div
        v-else-if="!groups.length"
        class="rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
      >
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconHistory :size="30" />
        </span>
        <p class="mt-5 text-sm text-ink-soft">暂无浏览足迹</p>
        <RouterLink
          to="/goods"
          class="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
        >
          去逛逛
        </RouterLink>
      </div>

      <template v-else>
        <div class="mb-5 flex items-center justify-between">
          <p class="text-sm text-ink-soft">共 {{ total }} 条浏览记录</p>
          <button
            class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-ink-faint ring-1 ring-line transition-colors hover:text-danger hover:ring-danger"
            @click="clearAll"
          >
            <IconTrash :size="14" /> 清空足迹
          </button>
        </div>

        <div class="space-y-8">
          <section v-for="g in groups" :key="g.date" class="reveal">
            <h3 class="mb-3 text-sm font-semibold text-ink-faint">{{ g.date }}</h3>
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div
                v-for="item in g.list"
                :key="item.id"
                class="group flex gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
              >
                <RouterLink
                  v-if="goodsOf(item).id"
                  :to="`/goods/${goodsOf(item).id}`"
                  class="shrink-0"
                >
                  <img
                    :src="imgUrl(goodsOf(item).slider_image)"
                    :alt="goodsOf(item).name"
                    class="h-24 w-24 rounded-xl bg-surface object-cover"
                  />
                </RouterLink>
                <div v-else class="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-surface text-ink-faint">
                  已下架
                </div>

                <div class="flex min-w-0 flex-1 flex-col">
                  <RouterLink
                    v-if="goodsOf(item).id"
                    :to="`/goods/${goodsOf(item).id}`"
                    class="line-clamp-2 text-sm font-medium text-ink transition-colors hover:text-brand-600"
                  >
                    {{ goodsOf(item).name }}
                  </RouterLink>
                  <p v-else class="line-clamp-2 text-sm font-medium text-ink-soft">
                    {{ goodsOf(item).name || '商品已下架' }}
                  </p>
                  <p class="mt-1 font-display text-base font-bold text-brand-600">
                    ¥{{ Number(goodsOf(item).price || 0).toFixed(2) }}
                  </p>
                  <p v-if="item.date" class="mt-auto pt-3 text-xs text-ink-faint">{{ item.date }}前浏览</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- 分页 -->
        <div v-if="total > limit" class="mt-8 flex items-center justify-center gap-2">
          <button
            v-for="p in Math.ceil(total / limit)"
            :key="p"
            class="h-9 min-w-9 rounded-lg px-3 text-sm transition-colors"
            :class="p === page ? 'bg-brand-600 font-semibold text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
