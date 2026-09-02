<script setup>
// 品牌专区
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const router = useRouter()
const brands = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    brands.value = await api.get('/content.brand/index')
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

function openBrand(b) {
  router.push(`/brand/${b.id}`)
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="品牌专区"
      desc="国际大牌 原厂正品"
      :crumbs="[{ label: '首页', to: '/' }, { label: '品牌专区' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!brands.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        暂无品牌
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <button
          v-for="b in brands"
          :key="b.id"
          @click="openBrand(b)"
          class="reveal flex items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
        >
          <div v-if="b.logo" class="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface">
            <img :src="b.logo" :alt="b.name" class="h-full w-full object-contain" />
          </div>
          <div class="min-w-0">
            <p class="truncate font-semibold text-ink">{{ b.name }}</p>
            <p v-if="b.sub_name" class="mt-0.5 truncate text-xs text-ink-soft">{{ b.sub_name }}</p>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>
