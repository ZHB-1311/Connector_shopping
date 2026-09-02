<script setup>
// 商家店铺主页
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const storeId = ref(Number(route.query.id) || 0)
const info = ref({})
const goods = ref([])
const loading = ref(true)
const error = ref('')

function firstImg(g) {
  if (Array.isArray(g.slider_image)) return g.slider_image[0]
  try {
    const arr = JSON.parse(g.slider_image)
    return Array.isArray(arr) ? arr[0] : ''
  } catch {
    return g.slider_image || g.pic || ''
  }
}

async function load() {
  if (!storeId.value) {
    error.value = '缺少店铺参数'
    loading.value = false
    return
  }
  loading.value = true
  error.value = ''
  try {
    info.value = await api.get('/store/index', { id: storeId.value })
    const gl = await api.get('/store/goodsList', { seller_id: storeId.value, limit: 100 })
    goods.value = (gl && gl.data) || gl || []
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      :title="info.name || '商家店铺'"
      :desc="`店铺编号 ${storeId} · 关注 ${info.follow_num || 0}`"
      :crumbs="[{ label: '首页', to: '/' }, { label: '商家店铺' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!error">
        <div class="mb-8 flex items-center gap-5 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
          <img
            :src="info.shop_logo"
            :alt="info.name"
            class="h-20 w-20 rounded-2xl bg-surface object-cover ring-1 ring-line"
          />
          <div>
            <h2 class="text-xl font-bold text-ink">{{ info.name }}</h2>
            <p class="mt-1 text-sm text-ink-soft">店铺评分 {{ info.score || 0 }} · {{ info.follow_num || 0 }} 人关注</p>
          </div>
        </div>

        <h3 class="mb-4 text-lg font-bold text-ink">店铺商品</h3>
        <div v-if="!goods.length" class="rounded-3xl bg-white py-16 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
          该店铺暂未上架商品
        </div>
        <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            v-for="g in goods"
            :key="g.id"
            :to="`/goods/${g.id}`"
            class="reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
          >
            <div class="aspect-square w-full bg-surface">
              <img :src="firstImg(g)" :alt="g.name" class="h-full w-full object-cover" />
            </div>
            <div class="p-4">
              <p class="line-clamp-2 min-h-10 text-sm font-medium text-ink">{{ g.name }}</p>
              <p class="mt-2 text-lg font-bold text-brand-600">¥{{ Number(g.price).toFixed(2) }}</p>
            </div>
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
