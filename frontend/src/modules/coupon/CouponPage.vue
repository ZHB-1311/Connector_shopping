<script setup>
// 领券中心
import { ref, onMounted } from 'vue'
import { addonApi } from '../../api/addon'
import PageHeader from '../../components/ui/PageHeader.vue'

const list = ref([])
const myList = ref([])
const loading = ref(true)
const error = ref('')

function fmtValidity(c) {
  if (c.validity_type === 1) return `有效期至 ${(c.end_time || '').slice(0, 10)}`
  return `领取后 ${c.receive_useful_day || 0} 天内有效`
}

function fmtRule(c) {
  if (c.is_threshold === 1 && Number(c.threshold_amount) > 0) {
    return `满 ¥${Number(c.threshold_amount).toFixed(2)} 可用`
  }
  return '无门槛'
}

function fmtAmount(c) {
  if (c.type === 2 && Number(c.discount) > 0) {
    return `${c.discount}折`
  }
  return `¥${Number(c.amount).toFixed(2)}`
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    list.value = await addonApi.get('/addons/coupon/api.index/getCouponList')
    myList.value = await addonApi.get('/addons/coupon/api.UserCoupon/myCoupon')
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function receive(c) {
  if (!confirm(`确认领取「${c.name}」优惠券？`)) return
  try {
    await addonApi.post('/addons/coupon/index.index/receive', { id: c.id })
    alert('领取成功')
    load()
  } catch (e) {
    alert(e.message)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="领券中心"
      desc="优惠券，下单更划算"
      :crumbs="[{ label: '首页', to: '/' }, { label: '领券中心' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else>
        <div v-if="!list.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
          暂无可领取的优惠券
        </div>

        <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="c in list"
            :key="c.id"
            class="reveal flex items-center justify-between rounded-3xl bg-white p-5 shadow-card ring-1 ring-line"
          >
            <div class="flex items-center gap-4">
              <div class="flex h-20 w-24 flex-col items-center justify-center rounded-2xl bg-brand-600 text-white">
                <span class="text-xl font-bold">{{ fmtAmount(c) }}</span>
                <span class="text-xs text-white/80">{{ fmtRule(c) }}</span>
              </div>
              <div>
                <p class="font-semibold text-ink">{{ c.name }}</p>
                <p class="mt-1 text-xs text-ink-faint">{{ fmtValidity(c) }}</p>
                <p v-if="Number(c.max_receive_num) > 0" class="mt-0.5 text-xs text-ink-faint">
                  限领 {{ c.max_receive_num }} 张
                </p>
              </div>
            </div>
            <button
              @click="receive(c)"
              class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
            >
              领取
            </button>
          </div>
        </div>

        <div v-if="myList.length" class="mt-12">
          <h3 class="mb-4 text-lg font-bold text-ink">我的优惠券</h3>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div
              v-for="c in myList"
              :key="c.id"
              class="rounded-3xl border border-line bg-white p-5 shadow-card"
            >
              <p class="font-semibold text-ink">{{ c.name }}</p>
              <p class="mt-1 text-2xl font-bold text-brand-600">{{ fmtAmount(c) }}</p>
              <p class="mt-1 text-xs text-ink-faint">{{ fmtRule(c) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
