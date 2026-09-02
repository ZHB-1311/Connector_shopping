<script setup>
// 采购询价
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { IconClipboardList, IconClock, IconHeadset, IconShieldCheck } from '@tabler/icons-vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const route = useRoute()
const form = reactive({ title: '', details: '', mobile: '', contact: '' })
const error = ref('')
const ok = ref(false)
const submitting = ref(false)

const services = [
  { icon: IconClock, t: '1 小时响应', d: '专属客服快速跟进报价' },
  { icon: IconShieldCheck, t: '品质保障', d: '原厂正品，售后无忧' },
  { icon: IconHeadset, t: '全程服务', d: '一对一采购顾问协助' },
]

useReveal()

onMounted(() => {
  if (route.query.sku) form.title = String(route.query.sku)
})

async function submit() {
  error.value = ''
  ok.value = false
  submitting.value = true
  try {
    const res = await fetch('/index/purchase/fasesave', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify({
        title: form.title,
        details: form.details,
        mobile: form.mobile,
        parent_id: 0,
        category_id: 0,
      }),
    })
    const text = await res.text()
    const json = JSON.parse(text.replace(/^\uFEFF/, ''))
    if (json.code === 1 || json.code === 0) {
      ok.value = true
      form.title = ''
      form.details = ''
      form.mobile = ''
      form.contact = ''
    } else {
      error.value = json.msg || '提交失败'
    }
  } catch {
    error.value = '网络异常，请稍后重试'
  }
  submitting.value = false
}
</script>

<template>
  <div>
    <PageHeader
      title="采购询价"
      desc="提交您的采购需求，专属客服将尽快与您联系报价"
      :crumbs="[{ label: '首页', to: '/' }, { label: '采购询价' }]"
    />

    <div class="container-px py-12">
      <div class="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
        <!-- 表单 -->
        <form @submit.prevent="submit" class="reveal rounded-3xl bg-white p-7 shadow-card ring-1 ring-line sm:p-8">
          <h2 class="flex items-center gap-2.5 text-lg font-bold text-ink">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-tech-50 text-tech-500">
              <IconClipboardList :size="19" />
            </span>
            填写询价信息
          </h2>

          <div class="mt-7 space-y-6">
            <div>
              <label class="mb-2 block text-sm font-semibold text-ink">
                采购产品 / 型号 <span class="text-danger">*</span>
              </label>
              <input
                v-model="form.title"
                type="text"
                required
                placeholder="如：USB TYPE C 连接器 14P"
                class="w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-semibold text-ink">
                采购需求说明 <span class="text-danger">*</span>
              </label>
              <textarea
                v-model="form.details"
                rows="5"
                required
                placeholder="请填写规格参数、数量、交期等需求信息"
                class="w-full resize-none rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
              ></textarea>
            </div>

            <div class="grid gap-6 md:grid-cols-2">
              <div>
                <label class="mb-2 block text-sm font-semibold text-ink">
                  联系电话 <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.mobile"
                  type="tel"
                  required
                  pattern="1[0-9]{10}"
                  title="请输入11位手机号"
                  placeholder="请输入手机号"
                  class="w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
                />
              </div>
              <div>
                <label class="mb-2 block text-sm font-semibold text-ink">联系人</label>
                <input
                  v-model="form.contact"
                  type="text"
                  placeholder="您的称呼"
                  class="w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
                />
              </div>
            </div>

            <div v-if="error" class="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
              {{ error }}
            </div>
            <div v-if="ok" class="rounded-xl border border-success/20 bg-success/5 px-4 py-3 text-sm text-success">
              提交成功！我们将在 1 小时内与您联系。
            </div>

            <button
              type="submit"
              :disabled="submitting"
              class="w-full rounded-2xl bg-tech-500 py-4 text-sm font-bold text-white shadow-tech-glow transition-all hover:bg-tech-400 active:scale-[0.99] disabled:opacity-60"
            >
              {{ submitting ? '提交中...' : '提交询价单' }}
            </button>
          </div>
        </form>

        <!-- 侧栏 -->
        <aside class="space-y-5">
          <div v-for="(s, i) in services" :key="s.t" class="reveal flex items-start gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line" :style="{ transitionDelay: `${i * 70}ms` }">
            <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-tech-50 to-tech-100 text-tech-500">
              <component :is="s.icon" :size="22" stroke="1.6" />
            </span>
            <div>
              <p class="font-semibold text-ink">{{ s.t }}</p>
              <p class="mt-0.5 text-sm text-ink-soft">{{ s.d }}</p>
            </div>
          </div>
          <div class="reveal rounded-2xl bg-white p-6 text-snow ring-1 ring-edge shadow-card">
            <p class="text-sm font-semibold">需要批量 BOM 询价？</p>
            <p class="mt-2 text-xs leading-relaxed text-mist">上传 BOM 清单，一键匹配多家供应商比价</p>
            <RouterLink to="/supply" class="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-tech-500 hover:text-tech-400">
              了解供应链服务 →
            </RouterLink>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
