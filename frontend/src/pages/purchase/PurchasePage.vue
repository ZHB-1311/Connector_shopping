<template>
  <div class="max-w-3xl mx-auto px-6 py-14">
    <div class="text-center mb-10">
      <h1 class="text-3xl font-bold text-slate-900">采购询价</h1>
      <p class="text-slate-500 mt-3">提交您的采购需求，专属客服将尽快与您联系报价</p>
    </div>

    <form @submit.prevent="submit" class="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">采购产品 / 型号 <span class="text-red-500">*</span></label>
        <input
          v-model="form.title"
          type="text"
          required
          placeholder="如：USB TYPE C 连接器 14P"
          class="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">采购需求说明 <span class="text-red-500">*</span></label>
        <textarea
          v-model="form.details"
          rows="5"
          required
          placeholder="请填写规格参数、数量、交期等需求信息"
          class="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand resize-none"
        ></textarea>
      </div>

      <div class="grid md:grid-cols-2 gap-5">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">联系电话 <span class="text-red-500">*</span></label>
          <input
            v-model="form.mobile"
            type="tel"
            required
            pattern="1[0-9]{10}"
            title="请输入11位手机号"
            placeholder="请输入手机号"
            class="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">联系人</label>
          <input
            v-model="form.contact"
            type="text"
            placeholder="您的称呼"
            class="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
          />
        </div>
      </div>

      <div v-if="error" class="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{{ error }}</div>
      <div v-if="ok" class="text-sm text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">提交成功！我们将在 1 小时内与您联系。</div>

      <button
        type="submit"
        :disabled="submitting"
        class="w-full py-3.5 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-colors disabled:opacity-60"
      >
        {{ submitting ? '提交中...' : '提交询价单' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const form = reactive({ title: '', details: '', mobile: '', contact: '' })
const error = ref('')
const ok = ref(false)
const submitting = ref(false)

async function submit() {
  error.value = ''
  ok.value = false
  submitting.value = true
  try {
    const res = await fetch('/index/purchase/fasesave', {
      method: 'POST',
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
