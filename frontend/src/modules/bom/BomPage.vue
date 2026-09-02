<script setup>
// BOM 物料查询
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const router = useRouter()
const key = ref('')
const num = ref('')
const brand = ref('')
const rows = ref([])
const loading = ref(false)
const error = ref('')
const cartMsg = ref('')
const checked = ref({})

function minPrice(g) {
  const lp = g.listprice || []
  if (!lp.length) return 0
  const nums = lp.map((i) => Number(i.price)).filter((n) => !isNaN(n))
  return nums.length ? Math.min(...nums) : 0
}

async function search() {
  loading.value = true
  error.value = ''
  cartMsg.value = ''
  try {
    const d = await api.get('/goods.bom/search', {
      key: key.value.trim(),
      num: num.value.trim(),
      brand: brand.value,
      limit: 50,
    })
    rows.value = (d.list && Array.isArray(d.list)) ? d.list : []
  } catch (e) {
    error.value = e.message
    rows.value = []
  }
  loading.value = false
}

async function addCart(g) {
  cartMsg.value = ''
  try {
    await api.get('/goods.bom/addCart', {
      'pid[]': g.id,
      'num[]': 1,
    })
    cartMsg.value = `已加入购物车：${g.name}`
  } catch (e) {
    cartMsg.value = e.message
  }
}

onMounted(search)
</script>

<template>
  <div>
    <PageHeader
      title="BOM 物料查询"
      desc="按物料号 / 型号 / 数量批量检索"
      :crumbs="[{ label: '首页', to: '/' }, { label: 'BOM 查询' }]"
    />

    <div class="container-px py-12">
      <div class="mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <div>
          <label class="mb-1 block text-xs text-ink-soft">物料号/型号</label>
          <input v-model="key" class="w-56 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="如 HYC134-NA-250" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-ink-soft">数量</label>
          <input v-model="num" class="w-28 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="10" />
        </div>
        <div>
          <label class="mb-1 block text-xs text-ink-soft">品牌</label>
          <input v-model="brand" class="w-32 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="Amphenol" />
        </div>
        <button class="rounded-xl bg-brand-600 px-6 py-2 text-sm font-semibold text-white hover:bg-brand-700" @click="search">
          查询
        </button>
      </div>

      <p v-if="cartMsg" class="mb-4 rounded-xl bg-success/10 px-4 py-2 text-sm text-success ring-1 ring-success/20">{{ cartMsg }}</p>
      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-2 text-sm text-danger ring-1 ring-danger/20">{{ error }}</p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">查询中…</div>

      <div v-else-if="!rows.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        未查询到物料，换个条件试试
      </div>

      <div v-else class="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-surface text-left text-xs text-ink-soft">
              <tr>
                <th class="px-4 py-3">型号/名称</th>
                <th class="px-4 py-3">品牌</th>
                <th class="px-4 py-3">阶梯价</th>
                <th class="px-4 py-3">最低单价</th>
                <th class="px-4 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <tr v-for="g in rows" :key="g.id">
                <td class="px-4 py-3">
                  <p class="font-medium text-ink">{{ g.sku || g.name }}</p>
                  <p class="text-xs text-ink-faint">{{ g.name }}</p>
                </td>
                <td class="px-4 py-3 text-ink-soft">{{ g.brand_id || '-' }}</td>
                <td class="px-4 py-3 text-ink-soft">
                  <span v-for="(p, i) in (g.listprice || [])" :key="i" class="mr-2 inline-block rounded bg-surface px-1.5 py-0.5 text-xs">
                    {{ p.num }} → ¥{{ p.price }}
                  </span>
                </td>
                <td class="px-4 py-3 font-semibold text-danger">¥{{ Number(minPrice(g)).toFixed(2) }}</td>
                <td class="px-4 py-3 text-right">
                  <div class="inline-flex gap-2">
                    <RouterLink :to="`/goods/${g.id}`" class="rounded-lg bg-surface px-3 py-1.5 text-xs text-ink hover:bg-surface-strong">详情</RouterLink>
                    <button class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700" @click="addCart(g)">加入购物车</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
