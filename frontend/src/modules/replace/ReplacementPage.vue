<script setup>
// 替代料查询
import { ref } from 'vue'
import { IconSearch, IconArrowRight, IconPackageOff } from '@tabler/icons-vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const word = ref('')
const results = ref([])
const searched = ref(false)
const loading = ref(false)

useReveal()

async function search() {
  if (!word.value.trim() || loading.value) return
  loading.value = true
  searched.value = true
  results.value = []
  try {
    const res = await fetch('/index/replace/find', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
      body: new URLSearchParams({ word: word.value.trim() }),
    })
    const text = await res.text()
    const json = JSON.parse(text.replace(/^\uFEFF/, ''))
    if (json.code === 0 && json.data && json.data.list) {
      results.value = json.data.list
    }
  } catch { /* ignore */ }
  loading.value = false
}
</script>

<template>
  <div>
    <PageHeader
      title="替代料查询"
      desc="输入现有型号 / SKU，快速匹配可替代的供应方案"
      :crumbs="[{ label: '首页', to: '/' }, { label: '替代料' }]"
    />

    <div class="container-px py-12">
      <!-- 搜索 -->
      <div class="reveal mx-auto max-w-2xl">
        <div class="flex items-center rounded-2xl bg-white p-1.5 shadow-lift ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-300">
          <IconSearch :size="18" class="ml-3 shrink-0 text-ink-faint" />
          <input
            v-model="word"
            @keyup.enter="search"
            type="text"
            placeholder="请输入原厂型号，如 SIM7200-6-0-18-00-A"
            class="h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
          />
          <button
            @click="search"
            :disabled="loading"
            class="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-7 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95 disabled:opacity-60"
          >
            {{ loading ? '查询中...' : '查询' }}
          </button>
        </div>
        <p class="mt-3 text-center text-xs text-ink-faint">支持型号、SKU 模糊匹配，智能推荐最接近的替代方案</p>
      </div>

      <!-- 结果 -->
      <div v-if="searched" class="mx-auto mt-12 max-w-3xl">
        <template v-if="results.length">
          <h2 class="reveal mb-5 flex items-center gap-2 text-lg font-bold text-ink">
            <span class="h-5 w-1 rounded-full bg-brand-500" />
            找到 {{ results.length }} 个可替代方案
          </h2>
          <div class="space-y-3">
            <div
              v-for="(r, i) in results"
              :key="r.id"
              class="reveal group flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line card-hover"
              :style="{ transitionDelay: `${i * 60}ms` }"
            >
              <div class="min-w-0">
                <div class="font-semibold text-ink">{{ r.name }}</div>
                <div class="mt-1 font-mono text-sm text-ink-soft">型号：{{ r.sku }}</div>
              </div>
              <RouterLink
                :to="`/goods/${r.id}`"
                class="flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-50 px-5 py-2.5 text-sm font-semibold text-brand-600 ring-1 ring-brand-100 transition-all group-hover:bg-brand-600 group-hover:text-white"
              >
                查看详情
                <IconArrowRight :size="15" />
              </RouterLink>
            </div>
          </div>
        </template>
        <div v-else class="reveal rounded-3xl bg-white py-16 text-center shadow-card ring-1 ring-line">
          <IconPackageOff :size="44" class="mx-auto text-ink-faint/60" />
          <p class="mt-4 text-sm text-ink-faint">未找到该型号的替代方案</p>
          <p class="mt-1 text-xs text-ink-faint">可尝试输入完整型号，或提交采购需求由客服协助匹配</p>
          <RouterLink to="/purchase" class="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95">
            提交采购需求
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
