<script setup>
// 行业期刊 / 海报画廊
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const journals = ref([])
const total = ref(0)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await api.get('/content.journal/index', { cid: 0 })
    journals.value = (d.list && d.list.data) || []
    total.value = (d.list && d.list.total) || journals.value.length
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

function openJournal(j) {
  router.push(`/journal/${j.id}`)
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="行业期刊"
      desc="洞见产业，把握趋势"
      :crumbs="[{ label: '首页', to: '/' }, { label: '行业期刊' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!journals.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        暂无期刊
      </div>

      <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="j in journals"
          :key="j.id"
          @click="openJournal(j)"
          class="reveal overflow-hidden rounded-3xl bg-white text-left shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
        >
          <div class="aspect-[16/10] w-full bg-surface">
            <img :src="j.pic" :alt="j.name" class="h-full w-full object-cover" />
          </div>
          <div class="p-4">
            <h3 class="text-base font-bold text-ink">{{ j.name }}</h3>
            <p class="mt-1 text-xs text-ink-faint">共 {{ j.count ?? 0 }} 页 · 打开浏览</p>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>
