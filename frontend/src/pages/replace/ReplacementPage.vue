<template>
  <div class="max-w-4xl mx-auto px-6 py-14">
    <div class="text-center mb-10">
      <h1 class="text-3xl font-bold text-slate-900">替代料查询</h1>
      <p class="text-slate-500 mt-3">输入您现有的型号 / SKU，快速查找可替代的供应方案</p>
    </div>

    <!-- 搜索 -->
    <div class="flex gap-3 max-w-2xl mx-auto">
      <input
        v-model="word"
        @keyup.enter="search"
        type="text"
        placeholder="请输入原厂型号，如 SIM7200-6-0-18-00-A"
        class="flex-1 px-4 py-3.5 bg-white border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
      />
      <button @click="search" :disabled="loading" class="px-8 bg-brand text-white rounded-xl text-sm hover:bg-brand-dark transition-colors disabled:opacity-60">
        {{ loading ? '查询中...' : '查询' }}
      </button>
    </div>

    <!-- 结果 -->
    <div v-if="searched" class="mt-10">
      <template v-if="results.length">
        <h2 class="text-lg font-semibold text-slate-900 mb-4">找到 {{ results.length }} 个可替代方案</h2>
        <div class="space-y-3">
          <div
            v-for="r in results"
            :key="r.id"
            class="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between hover:border-brand transition-colors"
          >
            <div>
              <div class="text-slate-800 font-medium">{{ r.name }}</div>
              <div class="text-sm text-slate-500 mt-1">型号：{{ r.sku }}</div>
            </div>
            <router-link
              :to="`/goods/${r.id}`"
              class="px-5 py-2 bg-brand/10 text-brand rounded-xl text-sm font-medium hover:bg-brand hover:text-white transition-colors shrink-0"
            >
              查看详情
            </router-link>
          </div>
        </div>
      </template>
      <div v-else class="text-center py-16 bg-white border border-slate-200 rounded-2xl text-slate-400">
        <div class="text-4xl mb-3">🔍</div>
        未找到该型号的替代方案，可尝试输入完整型号或提交采购需求
      </div>
    </div>

    <div class="text-center mt-10">
      <router-link to="/purchase" class="text-brand text-sm hover:underline">没有找到？提交采购需求 →</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const word = ref('')
const results = ref([])
const searched = ref(false)
const loading = ref(false)

async function search() {
  if (!word.value.trim() || loading.value) return
  loading.value = true
  searched.value = true
  results.value = []
  try {
    const res = await fetch('/index/replace/find', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
      body: new URLSearchParams({ word: word.value.trim() }),
    })
    const text = await res.text()
    const json = JSON.parse(text.replace(/^\uFEFF/, ''))
    if (json.code === 0 && json.data && json.data.list) {
      results.value = json.data.list
    }
  } catch {
    /* ignore */
  }
  loading.value = false
}
</script>
