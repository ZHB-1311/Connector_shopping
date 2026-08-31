<template>
  <div>
    <!-- 工具栏 -->
    <div class="bg-white border border-slate-200 rounded-2xl p-4 mb-4 flex flex-wrap gap-3 items-center">
      <input
        v-model="name"
        @keyup.enter="load(1)"
        type="text"
        placeholder="按名称搜索"
        class="px-4 py-2 border border-slate-200 rounded-xl outline-none text-sm w-56 focus:border-brand"
      />
      <input
        v-model="sku"
        @keyup.enter="load(1)"
        type="text"
        placeholder="按型号搜索"
        class="px-4 py-2 border border-slate-200 rounded-xl outline-none text-sm w-48 focus:border-brand"
      />
      <button @click="load(1)" class="px-5 py-2 bg-brand text-white rounded-xl text-sm hover:bg-brand-dark">查询</button>
      <span class="ml-auto text-sm text-slate-400">共 {{ total }} 个商品</span>
    </div>

    <!-- 列表 -->
    <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-slate-50 text-slate-500 text-left">
            <th class="px-4 py-3 font-medium">图片</th>
            <th class="px-4 py-3 font-medium">名称 / 型号</th>
            <th class="px-4 py-3 font-medium">价格</th>
            <th class="px-4 py-3 font-medium">库存</th>
            <th class="px-4 py-3 font-medium">销量</th>
            <th class="px-4 py-3 font-medium">状态</th>
            <th class="px-4 py-3 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in goods" :key="g.id" class="border-t border-slate-100 hover:bg-slate-50">
            <td class="px-4 py-3">
              <img :src="imgUrl(g.slider_image)" class="w-12 h-12 rounded-lg object-cover bg-slate-50" />
            </td>
            <td class="px-4 py-3">
              <div class="text-slate-800 line-clamp-1 max-w-56">{{ g.name }}</div>
              <div class="text-xs text-slate-400 mt-0.5">{{ g.sku }}</div>
            </td>
            <td class="px-4 py-3 text-brand font-medium">¥{{ Number(g.price).toFixed(2) }}</td>
            <td class="px-4 py-3 text-slate-600">{{ g.stock }}</td>
            <td class="px-4 py-3 text-slate-600">{{ g.sales }}</td>
            <td class="px-4 py-3">
              <span :class="['px-2 py-1 rounded-lg text-xs', g.is_show === 1 ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500']">
                {{ g.is_show === 1 ? '上架' : '下架' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button @click="shelf(g)" :class="['px-3 py-1.5 rounded-lg text-xs', g.is_show === 1 ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100']">
                  {{ g.is_show === 1 ? '下架' : '上架' }}
                </button>
                <button @click="del(g)" class="px-3 py-1.5 rounded-lg text-xs bg-red-50 text-red-500 hover:bg-red-100">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!goods.length"><td colspan="7" class="px-4 py-16 text-center text-slate-400">暂无商品</td></tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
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
import { imgUrl } from '../../api/image'

const goods = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const name = ref('')
const sku = ref('')
const limit = 15

async function load(p = 1) {
  page.value = p
  try {
    const d = await adminPost('/goods/index', {
      limit,
      name: name.value,
      sku: sku.value,
      glm: '',
      cate_id: 0,
      tab_type: 1,
      type: 1,
      page: p,
    })
    goods.value = d.list?.data || []
    total.value = d.goodsNum || 0
    lastPage.value = d.list?.last_page || 1
  } catch { /* ignore */ }
}

async function shelf(g) {
  try {
    await adminPost('/goods/shelf', { ids: [g.id], is_show: g.is_show === 1 ? 2 : 1 })
    g.is_show = g.is_show === 1 ? 2 : 1
  } catch (e) { alert(e.message) }
}

async function del(g) {
  if (!confirm(`确认删除「${g.name}」？`)) return
  try {
    await adminPost('/goods/del', { id: String(g.id) })
    load(page.value)
  } catch (e) { alert(e.message) }
}

onMounted(() => load(1))
</script>
