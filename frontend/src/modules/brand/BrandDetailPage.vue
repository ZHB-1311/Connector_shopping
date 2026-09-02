<script setup>
// 品牌下商品
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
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
    return g.slider_image || ''
  }
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await api.get('/content.brand/info', { id: route.params.id })
    info.value = d.info || {}
    goods.value = d.list || []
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
      :title="info.name || '品牌商品'"
      :desc="`共 ${goods.length} 件商品`"
      :crumbs="[{ label: '首页', to: '/' }, { label: '品牌专区', to: '/brand' }, { label: '品牌商品' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!goods.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        该品牌暂无商品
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
</template>
