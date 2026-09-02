<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h2 class="text-lg font-bold text-ink">系统日志 / 操作日志</h2>
      <div class="flex items-center gap-2">
        <input v-model="keyword" @keyup.enter="load(1)" placeholder="搜索日志内容"
          class="h-9 w-56 rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" />
        <button @click="load(1)" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">搜索</button>
      </div>
    </div>

    <div class="overflow-x-auto rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead class="bg-soft text-ink-soft">
          <tr>
            <th class="px-4 py-3 text-left">ID</th>
            <th class="px-4 py-3 text-left">类型</th>
            <th class="px-4 py-3 text-left">内容</th>
            <th class="px-4 py-3 text-left">商家/用户</th>
            <th class="px-4 py-3 text-left">时间</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in list" :key="r.id" class="border-t border-line">
            <td class="px-4 py-3 text-ink-soft">{{ r.id }}</td>
            <td class="px-4 py-3"><span class="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-600">{{ r.type || '-' }}</span></td>
            <td class="px-4 py-3 text-ink">{{ r.content }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ r.seller_id || r.uid || '-' }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ r.ctime || r.create_time }}</td>
          </tr>
          <tr v-if="!list.length"><td colspan="5" class="px-4 py-10 text-center text-ink-soft">暂无日志</td></tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-between text-sm text-ink-soft">
      <span>共 {{ total }} 条</span>
      <div class="flex items-center gap-2">
        <button @click="page > 1 && load(page - 1)" :disabled="page <= 1"
          class="rounded-lg bg-white px-3 py-1.5 ring-1 ring-line disabled:opacity-50">上一页</button>
        <span>第 {{ page }} 页</span>
        <button @click="load(page + 1)" :disabled="list.length < limit"
          class="rounded-lg bg-white px-3 py-1.5 ring-1 ring-line disabled:opacity-50">下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminGet } from '../../api'

const list = ref([])
const total = ref(0)
const page = ref(1)
const limit = ref(15)
const keyword = ref('')

async function load(p = 1) {
  page.value = p
  try {
    const d = await adminGet('/log/index', { page: p, limit: limit.value, keyword: keyword.value })
    list.value = d.rows || []
    total.value = d.total || 0
  } catch (e) {
    list.value = []
  }
}

onMounted(() => load(1))
</script>
