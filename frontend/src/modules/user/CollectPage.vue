<script setup>
// 我的收藏
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconHeart, IconTrash, IconShoppingCart } from '@tabler/icons-vue'
import { collectApi, cartApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const list = ref([])
const total = ref(0)
const page = ref(1)
const limit = 12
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
    const d = await collectApi.myCollect(page.value, limit)
    list.value = d.data || []
    total.value = d.total || 0
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/collect')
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

async function remove(item) {
  if (!confirm(`确定取消收藏「${item.goods_name}」吗？`)) return
  try {
    await collectApi.remove(item.id)
    await load()
  } catch (e) {
    alert(e.message)
  }
}

async function addCart(item) {
  try {
    await cartApi.add(item.goods_id, 1)
    await cartApi.list()
    if (confirm('已加入购物车，是否前往购物车结算？')) {
      router.push('/cart')
    }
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
      title="我的收藏"
      desc="收藏的型号可一键加购，快速复用采购清单"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '我的收藏' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div
        v-else-if="!list.length"
        class="rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
      >
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconHeart :size="30" />
        </span>
        <p class="mt-5 text-sm text-ink-soft">您还没有收藏任何商品</p>
        <RouterLink
          to="/goods"
          class="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
        >
          去逛逛
        </RouterLink>
      </div>

      <template v-else>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="c in list"
            :key="c.id"
            class="reveal group flex gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
          >
            <RouterLink :to="`/goods/${c.goods_id}`" class="shrink-0">
              <img
                :src="imgUrl(c.goods_pic)"
                :alt="c.goods_name"
                class="h-24 w-24 rounded-xl bg-surface object-cover"
              />
            </RouterLink>
            <div class="flex min-w-0 flex-1 flex-col">
              <RouterLink
                :to="`/goods/${c.goods_id}`"
                class="line-clamp-2 text-sm font-medium text-ink transition-colors hover:text-brand-600"
              >
                {{ c.goods_name }}
              </RouterLink>
              <p class="mt-1 font-display text-base font-bold text-brand-600">
                ¥{{ Number(c.price || 0).toFixed(2) }}
              </p>
              <div class="mt-auto flex items-center gap-2 pt-3">
                <button
                  class="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-500"
                  @click="addCart(c)"
                >
                  <IconShoppingCart :size="14" /> 加购
                </button>
                <button
                  class="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs text-ink-faint ring-1 ring-line transition-colors hover:text-danger hover:ring-danger"
                  @click="remove(c)"
                >
                  <IconTrash :size="14" /> 取消收藏
                </button>
              </div>
            </div>
          </div>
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
