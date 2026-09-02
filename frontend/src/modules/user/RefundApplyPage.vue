<script setup>
// 申请售后：选择商品数量 → 退款方式/原因 → 提交
// 后端契约：refundTrail 的 order_num_data 传数组；refund 申请时传 JSON 字符串
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconClipboardList, IconCamera, IconX } from '@tabler/icons-vue'
import { refundApi, userOrderApi, uploadFile } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const router = useRouter()

const orderId = computed(() => route.query.order_id)
const loading = ref(true)
const error = ref('')
const submitting = ref(false)

const orderInfo = ref(null)
const orderList = ref([])
const refundConf = ref({})
const totalNum = ref(0)
const canSelectNum = ref(false)

// 每个订单明细的申请数量
const numMap = ref({})
const selected = ref({}) // { detailId: true }

const refundType = ref(1)
const reason = ref('')
const remark = ref('')
const imgs = ref([])
const uploading = ref(false)
const fileInput = ref(null)

const reasonOptions = computed(() =>
  refundType.value === 2
    ? refundConf.value.goods_refund || []
    : refundConf.value.only_refund || []
)

// 已勾选的明细
const pickedList = computed(() => orderList.value.filter((d) => selected.value[d.id]))
const pickedNum = computed(() =>
  pickedList.value.reduce((s, d) => s + Number(numMap.value[d.id] || 0), 0)
)

// 预估退款金额（按比例折算，实际以后端审批为准）
const estimate = computed(() => {
  const o = orderInfo.value
  if (!o || !Number(o.order_price)) return 0
  let amount = 0
  pickedList.value.forEach((d) => {
    amount += Number(d.price || 0) * Number(numMap.value[d.id] || 0)
  })
  return Math.round((Number(o.pay_price) - Number(o.pay_postage)) * (amount / Number(o.order_price)) * 100) / 100
})

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  return false
}

async function loadTrail() {
  loading.value = true
  error.value = ''
  try {
    // 先用订单详情拿到明细 id 与可退数量
    const d = await userOrderApi.detail(orderId.value)
    const o = d.order || null
    if (!o) {
      error.value = '订单不存在'
      return
    }
    orderInfo.value = o

    const list = (o.detail || []).filter((g) => g.refunded_flag == 1)
    if (!list.length) {
      error.value = '该订单无可退商品'
      return
    }

    const map = {}
    const sel = {}
    list.forEach((g) => {
      map[g.id] = g.cart_num
      sel[g.id] = true
    })
    numMap.value = map
    selected.value = sel

    await fetchTrail(list)
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function fetchTrail(list = pickedList.value.length ? orderList.value : []) {
  const source = list.length
    ? list
    : orderList.value.length
      ? orderList.value
      : (orderInfo.value?.detail || []).filter((g) => g.refunded_flag == 1)

  const ids = source.map((d) => d.id).join(',')
  const numData = source.map((d) => ({
    order_detail_id: d.id,
    num: Number(numMap.value[d.id] ?? d.cart_num),
  }))

  const d = await refundApi.trail({
    order_id: Number(orderId.value),
    order_detail_id: ids,
    order_num_data: numData,
  })

  orderList.value = d.orderList || []
  refundConf.value = d.refundConf || {}
  totalNum.value = d.totalNum || 0
  canSelectNum.value = !!d.canSelectNum
  if (!reason.value) reason.value = (d.refundConf?.only_refund || [])[0] || ''
}

function pickFile() {
  if (imgs.value.length >= 3) return
  fileInput.value?.click()
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    imgs.value.push(await uploadFile(file))
  } catch (err) {
    error.value = err.message
  }
  uploading.value = false
  e.target.value = ''
}

function removeImg(i) {
  imgs.value.splice(i, 1)
}

async function changeNum(d) {
  let n = Number(numMap.value[d.id] || 1)
  if (n < 1) n = 1
  if (n > d.cart_num) n = d.cart_num
  numMap.value[d.id] = n
  try {
    await fetchTrail()
  } catch {
    /* 试算失败不影响填写 */
  }
}

async function submit() {
  if (!pickedList.value.length) return (error.value = '请选择要售后的商品')
  if (!reason.value) return (error.value = '请选择退款原因')
  if (pickedNum.value <= 0) return (error.value = '退款数量需大于 0')

  const ids = pickedList.value.map((d) => d.id).join(',')
  const numData = pickedList.value.map((d) => ({
    order_detail_id: d.id,
    num: Number(numMap.value[d.id] || 0),
  }))

  error.value = ''
  submitting.value = true
  try {
    await refundApi.apply({
      order_id: Number(orderId.value),
      order_detail_id: ids,
      refund_type: refundType.value,
      apply_refund_reason: reason.value,
      remark: remark.value,
      refund_num: pickedNum.value,
      refund_img: imgs.value.join(','),
      // 后端对申请参数做 json_decode，此处必须传字符串
      order_num_data: JSON.stringify(numData),
    })
    alert('售后申请已提交，请耐心等待审批')
    router.push('/user/refund')
  } catch (e) {
    error.value = e.message
  }
  submitting.value = false
}

useReveal()
onMounted(() => {
  if (!orderId.value) {
    error.value = '缺少订单参数'
    loading.value = false
    return
  }
  if (ensureLogin()) loadTrail()
})
</script>

<template>
  <div>
    <PageHeader
      title="申请售后"
      desc="选择需要售后的商品并填写原因"
      :crumbs="[{ label: '首页', to: '/' }, { label: '售后退款', to: '/user/refund' }, { label: '申请售后' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="orderInfo" class="grid gap-6 lg:grid-cols-[1fr_360px]">
        <!-- 左：商品与表单 -->
        <div class="space-y-6">
          <!-- 商品 -->
          <section class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
            <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
              <span class="h-4 w-1 rounded-full bg-brand-500" /> 选择售后商品
            </h3>

            <div
              v-for="d in orderList"
              :key="d.id"
              class="mt-5 flex flex-wrap items-center gap-4 border-b border-surface-2 pb-5 last:border-0 last:pb-0"
            >
              <input
                v-model="selected[d.id]"
                type="checkbox"
                class="h-4 w-4 accent-brand-600"
              />
              <img :src="imgUrl(d.logo)" :alt="d.goods_name" class="h-16 w-16 rounded-xl bg-surface object-cover" />
              <div class="min-w-0 flex-1">
                <p class="line-clamp-2 text-sm font-medium text-ink">{{ d.goods_name }}</p>
                <p class="mt-1 text-xs text-ink-faint">
                  单价 ¥{{ Number(d.price || 0).toFixed(2) }} · 可退 {{ d.cart_num }} 件
                </p>
              </div>

              <div v-if="canSelectNum && selected[d.id]" class="flex items-center gap-2">
                <button
                  class="flex h-7 w-7 items-center justify-center rounded-lg ring-1 ring-line text-ink-soft transition-colors hover:text-brand-600 disabled:opacity-40"
                  :disabled="Number(numMap[d.id]) <= 1"
                  @click="numMap[d.id] = Math.max(1, Number(numMap[d.id]) - 1); changeNum(d)"
                >
                  -
                </button>
                <input
                  :value="numMap[d.id]"
                  type="number"
                  min="1"
                  :max="d.cart_num"
                  class="h-7 w-14 rounded-lg border border-line bg-surface text-center text-sm text-ink outline-none"
                  @change="changeNum(d)"
                />
                <button
                  class="flex h-7 w-7 items-center justify-center rounded-lg ring-1 ring-line text-ink-soft transition-colors hover:text-brand-600 disabled:opacity-40"
                  :disabled="Number(numMap[d.id]) >= d.cart_num"
                  @click="numMap[d.id] = Math.min(d.cart_num, Number(numMap[d.id]) + 1); changeNum(d)"
                >
                  +
                </button>
              </div>
              <span v-else class="text-sm text-ink-soft">× {{ d.cart_num }}</span>
            </div>
          </section>

          <!-- 表单 -->
          <section class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
            <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
              <span class="h-4 w-1 rounded-full bg-brand-500" /> 售后信息
            </h3>

            <div class="mt-5 space-y-5">
              <div>
                <span class="mb-2 block text-sm text-ink-soft">服务类型</span>
                <div class="flex gap-3">
                  <button
                    v-for="t in [{ v: 1, l: '仅退款' }, { v: 2, l: '退货退款' }]"
                    :key="t.v"
                    class="rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
                    :class="refundType === t.v
                      ? 'bg-brand-600 text-white shadow-glow'
                      : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600'"
                    @click="refundType = t.v; reason = reasonOptions[0] || ''"
                  >
                    {{ t.l }}
                  </button>
                </div>
              </div>

              <label class="block">
                <span class="mb-1.5 block text-sm text-ink-soft">
                  {{ refundType === 2 ? '退货原因' : '退款原因' }}
                </span>
                <select
                  v-model="reason"
                  class="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                >
                  <option v-for="r in reasonOptions" :key="r" :value="r">{{ r }}</option>
                </select>
              </label>

              <label class="block">
                <span class="mb-1.5 block text-sm text-ink-soft">退款说明（选填，最多 200 字）</span>
                <textarea
                  v-model="remark"
                  rows="3"
                  maxlength="200"
                  placeholder="补充说明问题情况"
                  class="w-full resize-none rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none focus:border-brand-400"
                />
              </label>

              <div>
                <span class="mb-2 block text-sm text-ink-soft">上传凭证（选填，最多 3 张）</span>
                <div class="flex flex-wrap gap-3">
                  <div
                    v-for="(im, i) in imgs"
                    :key="i"
                    class="relative h-20 w-20 overflow-hidden rounded-xl bg-surface ring-1 ring-line"
                  >
                    <img :src="imgUrl(im)" class="h-full w-full object-cover" />
                    <button
                      class="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/60 text-white"
                      @click="removeImg(i)"
                    >
                      <IconX :size="12" />
                    </button>
                  </div>
                  <button
                    v-if="imgs.length < 3"
                    class="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-xs text-ink-faint transition-colors hover:border-brand-300 hover:text-brand-600"
                    :disabled="uploading"
                    @click="pickFile"
                  >
                    <IconCamera :size="18" />
                    {{ uploading ? '上传中' : '上传' }}
                  </button>
                </div>
                <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />
              </div>
            </div>
          </section>
        </div>

        <!-- 右：汇总 -->
        <aside class="reveal h-fit rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" style="transition-delay: 80ms">
          <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
            <IconClipboardList :size="18" /> 申请汇总
          </h3>

          <div class="mt-5 space-y-3 text-sm">
            <div class="flex justify-between">
              <span class="text-ink-faint">订单号</span>
              <span class="text-ink">{{ orderInfo.order_no }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-ink-faint">订单实付</span>
              <span class="text-ink">¥{{ Number(orderInfo.pay_price || 0).toFixed(2) }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-ink-faint">申请件数</span>
              <span class="text-ink">{{ pickedNum }} 件</span>
            </div>
            <div class="flex justify-between border-t border-line pt-3">
              <span class="text-ink-soft">预估退款</span>
              <b class="font-display text-xl font-bold text-brand-600">¥{{ estimate.toFixed(2) }}</b>
            </div>
            <p class="text-xs text-ink-faint">最终退款金额以商家审批结果为准</p>
          </div>

          <button
            class="mt-6 w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50"
            :disabled="submitting"
            @click="submit"
          >
            {{ submitting ? '提交中…' : '提交申请' }}
          </button>
          <RouterLink
            to="/user/refund"
            class="mt-3 block text-center text-sm text-ink-faint transition-colors hover:text-ink"
          >
            取消
          </RouterLink>
        </aside>
      </div>
    </div>
  </div>
</template>
