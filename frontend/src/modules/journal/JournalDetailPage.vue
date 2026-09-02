<script setup>
// 期刊详情：海报画廊
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const info = ref({})
const pages = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await api.get('/content.journal/info', { id: route.params.id })
    info.value = d.info || {}
    pages.value = info.value.address || []
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

function openStore(p) {
  if (p.seller_id) router.push(`/store?id=${p.seller_id}`)
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      :title="info.name || '期刊详情'"
      :desc="`共 ${pages.length} 页海报`"
      :crumbs="[{ label: '首页', to: '/' }, { label: '行业期刊', to: '/journal' }, { label: '期刊详情' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!pages.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        该期刊暂无内容
      </div>

      <div v-else class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="(p, i) in pages"
          :key="i"
          class="reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line"
        >
          <div class="aspect-[3/4] w-full bg-surface">
            <img :src="p.oimg || p.img" :alt="p.txt" class="h-full w-full object-contain" />
          </div>
          <div class="flex items-center justify-between p-3">
            <span class="text-sm font-medium text-ink">{{ p.txt || '供应商' }}</span>
            <button
              v-if="p.seller_id"
              class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700"
              @click="openStore(p)"
            >
              进店 ({{ p.class1 || 0 }})
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
