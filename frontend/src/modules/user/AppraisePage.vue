<script setup>
// 订单评价：商品评分 + 服务评分 + 图文内容
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconStar, IconCamera, IconX } from '@tabler/icons-vue'
import { userOrderApi, uploadFile } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const router = useRouter()

const orderId = computed(() => route.query.order_id)
const detailId = computed(() => route.query.order_detail_id)

const info = ref(null)
const loading = ref(true)
const error = ref('')
const submitting = ref(false)
const uploading = ref(false)
const fileInput = ref(null)

// type: 1好评 2中评 3差评
const type = ref(1)
const typeMap = [
  { v: 1, l: '好评' },
  { v: 2, l: '中评' },
  { v: 3, l: '差评' },
]
const scores = ref({ desc_match: 5, seller_service: 5, express_service: 5 })
const scoreItems = [
  { k: 'desc_match', l: '描述相符' },
  { k: 'seller_service', l: '服务态度' },
  { k: 'express_service', l: '物流服务' },
]
const content = ref('')
const pictures = ref([])

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  return false
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await userOrderApi.appraiseInfo(orderId.value, detailId.value)
    info.value = d.info || null
    if (!info.value) error.value = '该商品不可评价'
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

function pickFile() {
  if (pictures.value.length >= 3) return
  fileInput.value?.click()
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  try {
    pictures.value.push(await uploadFile(file))
  } catch (err) {
    error.value = err.message
  }
  uploading.value = false
  e.target.value = ''
}

function removePic(i) {
  pictures.value.splice(i, 1)
}

async function submit() {
  if (!content.value.trim()) return (error.value = '请填写评价内容')

  error.value = ''
  submitting.value = true
  try {
    await userOrderApi.appraise({
      order_id: Number(orderId.value),
      order_detail_id: Number(detailId.value),
      type: type.value,
      desc_match: scores.value.desc_match,
      seller_service: scores.value.seller_service,
      express_service: scores.value.express_service,
      content: content.value,
      pictures: pictures.value.join(','),
    })
    alert('评价成功，感谢您的反馈')
    router.push(`/user/orders/${orderId.value}`)
  } catch (e) {
    error.value = e.message
  }
  submitting.value = false
}

useReveal()
onMounted(() => {
  if (ensureLogin()) load()
})
</script>

<template>
  <div>
    <PageHeader
      title="订单评价"
      desc="您的评价将帮助其他采购商做决策"
      :crumbs="[{ label: '首页', to: '/' }, { label: '我的订单', to: '/user/orders' }, { label: '订单评价' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mx-auto mb-4 max-w-2xl rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="info" class="mx-auto max-w-2xl space-y-6">
        <!-- 商品 -->
        <section class="reveal flex items-center gap-4 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
          <img :src="imgUrl(info.logo)" :alt="info.goods_name" class="h-20 w-20 rounded-xl bg-surface object-cover" />
          <div class="min-w-0 flex-1">
            <p class="line-clamp-2 text-sm font-medium text-ink">{{ info.goods_name }}</p>
            <p v-if="info.rule" class="mt-1 text-xs text-ink-faint">{{ info.rule }}</p>
            <p class="mt-1.5 text-sm text-tech-500">¥{{ Number(info.price || 0).toFixed(2) }} × {{ info.cart_num }}</p>
          </div>
        </section>

        <!-- 评价表单 -->
        <section class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
          <div>
            <span class="mb-3 block text-sm text-ink-soft">总体评价</span>
            <div class="flex gap-3">
              <button
                v-for="t in typeMap"
                :key="t.v"
                class="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors"
                :class="type === t.v
                  ? 'bg-tech-500 text-white shadow-tech-glow'
                  : 'bg-white text-ink-soft ring-1 ring-line hover:text-tech-500'"
                @click="type = t.v"
              >
                <IconStar :size="15" /> {{ t.l }}
              </button>
            </div>
          </div>

          <div class="mt-7 space-y-5 border-t border-line pt-6">
            <div v-for="s in scoreItems" :key="s.k" class="flex flex-wrap items-center gap-4">
              <span class="w-20 text-sm text-ink-soft">{{ s.l }}</span>
              <div class="flex items-center gap-1">
                <button
                  v-for="n in 5"
                  :key="n"
                  class="transition-colors"
                  :class="n <= scores[s.k] ? 'text-amber-400' : 'text-line'"
                  :aria-label="`${s.l} ${n} 分`"
                  @click="scores[s.k] = n"
                >
                  <IconStar :size="22" :fill="n <= scores[s.k] ? 'currentColor' : 'none'" />
                </button>
              </div>
              <span class="text-sm text-ink-faint">{{ scores[s.k] }}.0 分</span>
            </div>
          </div>

          <label class="mt-7 block border-t border-line pt-6">
            <span class="mb-1.5 block text-sm text-ink-soft">评价内容</span>
            <textarea
              v-model="content"
              rows="4"
              maxlength="200"
              placeholder="说说商品质量、发货速度、服务体验…"
              class="w-full resize-none rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-tech-300"
            />
          </label>

          <div class="mt-5">
            <span class="mb-2 block text-sm text-ink-soft">上传图片（选填，最多 3 张）</span>
            <div class="flex flex-wrap gap-3">
              <div
                v-for="(p, i) in pictures"
                :key="i"
                class="relative h-20 w-20 overflow-hidden rounded-xl bg-surface ring-1 ring-line"
              >
                <img :src="imgUrl(p)" class="h-full w-full object-cover" />
                <button
                  class="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-ink/60 text-white"
                  @click="removePic(i)"
                >
                  <IconX :size="12" />
                </button>
              </div>
              <button
                v-if="pictures.length < 3"
                class="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line text-xs text-ink-faint transition-colors hover:border-tech-300 hover:text-tech-500"
                :disabled="uploading"
                @click="pickFile"
              >
                <IconCamera :size="18" />
                {{ uploading ? '上传中' : '上传' }}
              </button>
            </div>
            <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />
          </div>

          <button
            class="mt-7 w-full rounded-xl bg-tech-500 py-3 text-sm font-semibold text-white shadow-tech-glow transition-colors hover:bg-tech-400 disabled:opacity-50"
            :disabled="submitting"
            @click="submit"
          >
            {{ submitting ? '提交中…' : '发布评价' }}
          </button>
        </section>
      </div>
    </div>
  </div>
</template>
