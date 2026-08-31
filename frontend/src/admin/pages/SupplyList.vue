<template>
  <div>
    <div class="bg-white border border-slate-200 rounded-2xl p-4 mb-4 flex flex-wrap gap-3 items-center">
      <input v-model="name" @keyup.enter="load(1)" type="text" placeholder="按标题搜索"
        class="px-4 py-2 border border-slate-200 rounded-xl outline-none text-sm w-56 focus:border-brand" />
      <button @click="load(1)" class="px-5 py-2 bg-brand text-white rounded-xl text-sm hover:bg-brand-dark">查询</button>
      <span class="ml-auto text-sm text-slate-400">共 {{ total }} 条供应</span>
    </div>

    <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-slate-50 text-slate-500 text-left">
            <th class="px-4 py-3 font-medium">ID</th>
            <th class="px-4 py-3 font-medium">标题</th>
            <th class="px-4 py-3 font-medium">型号</th>
            <th class="px-4 py-3 font-medium">品牌</th>
            <th class="px-4 py-3 font-medium">价格</th>
            <th class="px-4 py-3 font-medium">数量</th>
            <th class="px-4 py-3 font-medium">联系电话</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in list" :key="s.id" class="border-t border-slate-100 hover:bg-slate-50">
            <td class="px-4 py-3 text-slate-400">{{ s.id }}</td>
            <td class="px-4 py-3 text-slate-800">{{ s.title }}</td>
            <td class="px-4 py-3 text-slate-600">{{ s.sku }}</td>
            <td class="px-4 py-3 text-slate-600">{{ s.brand }}</td>
            <td class="px-4 py-3 text-brand font-medium">¥{{ Number(s.price).toFixed(2) }}</td>
            <td class="px-4 py-3 text-slate-600">{{ s.num }} {{ s.unit }}</td>
            <td class="px-4 py-3 text-slate-500">{{ s.tel }}</td>
          </tr>
          <tr v-if="!list.length"><td colspan="7" class="px-4 py-16 text-center text-slate-400">暂无供应数据</td></tr>
        </tbody>
      </table>
    </div>

    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4 mt-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm disabled:opacity-40">上一页</button>
      <span class="text-sm text-slate-500">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm disabled:opacity-40">下一页</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminPost } from '../api'

const list = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const name = ref('')

async function load(p = 1) {
  page.value = p
  try {
    const d = await adminPost('/supply/index', { limit: 15, type: 0, cate_id: 0, name: name.value, page: p })
    list.value = d.list?.data || []
    total.value = d.list?.total || 0
    lastPage.value = d.list?.last_page || 1
  } catch { /* ignore */ }
}

onMounted(() => load(1))
</script>
