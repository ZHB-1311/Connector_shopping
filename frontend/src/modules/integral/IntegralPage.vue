<script setup>
// 积分商城
import { ref, onMounted } from 'vue'
import { addonApi } from '../../api/addon'
import PageHeader from '../../components/ui/PageHeader.vue'

const goods = ref([])
const signInfo = ref({})
const detail = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const home = await addonApi.get('/addons/integral/api.index/index', { limit: 20 })
    goods.value = (home.goodsList && home.goodsList.data) || home.goodsList || []
    signInfo.value = await addonApi.get('/addons/integral/api.sign/index')
    detail.value = await addonApi.get('/addons/integral/api.index/detail', { limit: 10 })
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function sign() {
  try {
    await addonApi.post('/addons/integral/api.sign/sign')
    alert('签到成功')
    load()
  } catch (e) {
    alert(e.message)
  }
}

function img(g) {
  return (g.slider_image && g.slider_image[0]) || g.image || ''
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="积分商城"
      desc="签到赚积分，积分兑换好物"
      :crumbs="[{ label: '首页', to: '/' }, { label: '积分商城' }]"
    />

    <div class="container-px py-12">
      <div class="mb-8 grid gap-4 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:grid-cols-3">
        <div>
          <p class="text-xs text-ink-faint">我的积分</p>
          <p class="mt-1 text-3xl font-bold text-brand-600">{{ signInfo.integral || 0 }}</p>
        </div>
        <div class="flex items-end">
          <button
            @click="sign"
            class="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
          >
            今日签到
          </button>
        </div>
        <p class="flex items-end justify-end text-xs text-ink-faint sm:text-right">
          连续签到可获额外积分奖励
        </p>
      </div>

      <p v-if="error" class="mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else>
        <h3 class="mb-4 text-lg font-bold text-ink">积分好物</h3>
        <div v-if="!goods.length" class="rounded-3xl bg-white py-16 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
          暂无可兑换商品
        </div>
        <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <RouterLink
            v-for="g in goods"
            :key="g.id"
            to="/user"
            class="reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
          >
            <div class="aspect-square w-full bg-surface">
              <img :src="img(g)" :alt="g.name" class="h-full w-full object-cover" />
            </div>
            <div class="p-4">
              <p class="line-clamp-2 min-h-10 text-sm font-medium text-ink">{{ g.name }}</p>
              <div class="mt-3 flex items-center justify-between">
                <span class="text-lg font-bold text-brand-600">{{ g.integral }}<span class="text-xs font-medium">积分</span></span>
              </div>
            </div>
          </RouterLink>
        </div>

        <h3 v-if="detail.length" class="mb-4 mt-12 text-lg font-bold text-ink">积分明细</h3>
        <div v-if="detail.length" class="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
                <th class="px-4 py-3">说明</th>
                <th class="px-4 py-3">积分</th>
                <th class="px-4 py-3">时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in detail" :key="d.id" class="border-t border-line">
                <td class="px-4 py-3 text-ink-soft">{{ d.remark || '积分变动' }}</td>
                <td class="px-4 py-3 font-semibold text-brand-600">{{ d.changes || d.integral }}</td>
                <td class="px-4 py-3 text-xs text-ink-faint">{{ d.create_time }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
