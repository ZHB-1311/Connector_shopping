<script setup>
// 秒杀专区
import { ref, onMounted } from 'vue'
import { addonApi } from '../../api/addon'
import PageHeader from '../../components/ui/PageHeader.vue'

const goods = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await addonApi.get('/addons/seckill/api.index/index', { limit: 20 })
    goods.value = (d.goodsList && d.goodsList.data) || d.goodsList || d.data || []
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
      title="秒杀专区"
      desc="限时秒杀，手慢无"
      :crumbs="[{ label: '首页', to: '/' }, { label: '秒杀专区' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else>
        <div v-if="!goods.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
          暂未开启秒杀
        </div>

        <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            v-for="g in goods"
            :key="g.id"
            :to="`/goods/${g.goods_id || g.id}`"
            class="reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
          >
            <div class="aspect-square w-full bg-surface">
              <img :src="g.pic" :alt="g.name" class="h-full w-full object-cover" />
            </div>
            <div class="p-4">
              <p class="line-clamp-2 min-h-10 text-sm font-medium text-ink">{{ g.name }}</p>
              <div class="mt-3 flex items-end justify-between">
                <div>
                  <span class="text-xl font-bold text-danger">¥{{ Number(g.seckill_price).toFixed(2) }}</span>
                  <span class="ml-2 text-xs text-ink-faint line-through">¥{{ Number(g.original_price).toFixed(2) }}</span>
                </div>
                <span class="rounded-lg bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger">
                  仅剩 {{ g.stock }}
                </span>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
