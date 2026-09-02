<script setup>
// 购物车页
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IconShoppingCart,
  IconTrash,
  IconPlus,
  IconMinus,
  IconArrowRight,
  IconLogin,
} from '@tabler/icons-vue'
import { cartApi } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const isLogin = computed(() => !!localStorage.getItem('token'))
const items = ref([])
const loading = ref(true)
const selected = ref(new Set())
const busy = ref(false)

const checkedAll = computed(
  () => items.value.length > 0 && selected.value.size === items.value.length,
)
const checkedList = computed(() => items.value.filter((i) => selected.value.has(i.id)))
const checkedCount = computed(() => checkedList.value.length)
const totalAmount = computed(() =>
  checkedList.value.reduce((sum, i) => sum + Number(i.price) * Number(i.goods_num), 0),
)

useReveal()

async function load() {
  loading.value = true
  try {
    const d = await cartApi.list()
    items.value = d.data || []
    selected.value = new Set(items.value.map((i) => i.id))
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/cart')
      return
    }
  }
  loading.value = false
}

function toggleAll() {
  if (checkedAll.value) selected.value = new Set()
  else selected.value = new Set(items.value.map((i) => i.id))
}

function toggleOne(id) {
  const s = new Set(selected.value)
  s.has(id) ? s.delete(id) : s.add(id)
  selected.value = s
}

async function changeNum(item, delta) {
  const next = Number(item.goods_num) + delta
  if (next < 1) return
  const old = item.goods_num
  item.goods_num = next
  try {
    const d = await cartApi.changeNum(item.id, next)
    if (d && d.price !== undefined) item.price = d.price
  } catch {
    item.goods_num = old
  }
}

async function removeOne(item) {
  try {
    await cartApi.remove(item.id)
    items.value = items.value.filter((i) => i.id !== item.id)
    const s = new Set(selected.value)
    s.delete(item.id)
    selected.value = s
  } catch (e) {
    alert(e.message)
  }
}

async function clearAll() {
  if (!items.value.length) return
  if (!confirm('确定清空购物车？')) return
  try {
    await cartApi.clear()
    items.value = []
    selected.value = new Set()
  } catch (e) {
    alert(e.message)
  }
}

function checkout() {
  if (!checkedCount.value) return
  busy.value = true
  router.push(`/checkout?cart_ids=${checkedList.value.map((i) => i.id).join(',')}`)
  busy.value = false
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="购物车"
      desc="管理待结算的商品"
      :crumbs="[{ label: '首页', to: '/' }, { label: '购物车' }]"
    />

    <div class="container-px py-10">
      <!-- 未登录 -->
      <div v-if="!isLogin" class="mx-auto max-w-md rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconShoppingCart :size="30" />
        </span>
        <p class="mt-5 text-ink-soft">登录后查看购物车</p>
        <RouterLink to="/login?redirect=/cart" class="mt-6 inline-flex items-center gap-2 rounded-xl bg-tech-500 px-8 py-3 text-sm font-semibold text-white shadow-tech-glow transition-all hover:bg-tech-400 active:scale-95">
          <IconLogin :size="16" /> 立即登录
        </RouterLink>
      </div>

      <template v-else>
        <!-- 空状态 -->
        <div v-if="!loading && !items.length" class="mx-auto max-w-md rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line">
          <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
            <IconShoppingCart :size="30" />
          </span>
          <p class="mt-5 text-ink-soft">购物车还是空的</p>
          <RouterLink to="/goods" class="mt-6 inline-flex items-center gap-2 rounded-xl bg-tech-500 px-8 py-3 text-sm font-semibold text-white shadow-tech-glow transition-all hover:bg-tech-400 active:scale-95">
            去逛逛 <IconArrowRight :size="16" />
          </RouterLink>
        </div>

        <!-- 列表 -->
        <div v-else class="reveal">
          <div class="flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-card ring-1 ring-line">
            <label class="flex cursor-pointer items-center gap-3 text-sm font-medium text-ink-soft">
              <input
                type="checkbox"
                class="h-4 w-4 accent-tech-500"
                :checked="checkedAll"
                @change="toggleAll"
              />
              全选（{{ items.length }}）
            </label>
            <button class="flex items-center gap-1.5 text-sm text-ink-faint transition-colors hover:text-danger" @click="clearAll">
              <IconTrash :size="15" /> 清空购物车
            </button>
          </div>

          <div class="mt-4 space-y-4">
            <div v-for="item in items" :key="item.id" class="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line sm:flex-nowrap">
              <input
                type="checkbox"
                class="h-4 w-4 shrink-0 accent-tech-500"
                :checked="selected.has(item.id)"
                @change="toggleOne(item.id)"
              />
              <RouterLink :to="`/goods/${item.goods_id}`" class="block h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line">
                <img v-if="item.images" :src="imgUrl(item.images)" :alt="item.title" class="h-full w-full object-cover" />
                <span v-else class="flex h-full items-center justify-center text-xl font-bold text-tech-200">{{ (item.title || '?').charAt(0) }}</span>
              </RouterLink>
              <div class="min-w-0 flex-1">
                <RouterLink :to="`/goods/${item.goods_id}`" class="line-clamp-2 text-sm font-semibold text-ink transition-colors hover:text-tech-500">
                  {{ item.title }}
                </RouterLink>
                <p v-if="item.sku" class="mt-1 font-mono text-xs text-ink-faint">{{ item.sku }}</p>
              </div>
              <div class="text-right sm:w-24">
                <div class="text-sm font-bold text-tech-500">¥{{ Number(item.price).toFixed(2) }}</div>
                <div v-if="Number(item.original_price) > Number(item.price)" class="mt-0.5 text-xs text-ink-faint line-through">
                  ¥{{ Number(item.original_price).toFixed(2) }}
                </div>
              </div>
              <div class="flex items-center rounded-xl border border-line">
                <button class="flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-tech-500 disabled:opacity-40" :disabled="Number(item.goods_num) <= 1" @click="changeNum(item, -1)">
                  <IconMinus :size="15" />
                </button>
                <span class="w-12 text-center text-sm font-semibold text-ink">{{ item.goods_num }}</span>
                <button class="flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-tech-500" @click="changeNum(item, 1)">
                  <IconPlus :size="15" />
                </button>
              </div>
              <div class="w-24 text-right text-sm font-bold text-ink">¥{{ (Number(item.price) * Number(item.goods_num)).toFixed(2) }}</div>
              <button class="flex h-9 w-9 items-center justify-center rounded-xl text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger" :aria-label="`删除 ${item.title}`" @click="removeOne(item)">
                <IconTrash :size="17" />
              </button>
            </div>
          </div>

          <!-- 结算条 -->
          <div class="sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-6 py-4 text-snow shadow-lift ring-1 ring-edge backdrop-blur">
            <div class="flex items-center gap-6 text-sm">
              <span>已选 <b class="text-tech-500">{{ checkedCount }}</b> 件</span>
              <span class="hidden sm:inline">
                合计
                <b class="ml-1 font-display text-xl font-bold text-tech-500">¥{{ totalAmount.toFixed(2) }}</b>
              </span>
            </div>
            <button
              class="rounded-xl bg-tech-500 px-8 py-3 text-sm font-semibold text-white shadow-tech-glow transition-all hover:bg-tech-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="!checkedCount || busy"
              @click="checkout"
            >
              去结算
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
