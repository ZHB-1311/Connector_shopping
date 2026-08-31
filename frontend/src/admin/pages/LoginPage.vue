<template>
  <div class="min-h-screen flex items-center justify-center bg-[#0b1e3d] p-6">
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
      <div class="text-center mb-8">
        <h1 class="text-xl font-bold text-slate-900">元器件供应链管理后台</h1>
        <p class="text-slate-400 text-sm mt-2">请登录以继续</p>
      </div>

      <form @submit.prevent="login" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1.5">用户名</label>
          <input
            v-model="form.username"
            type="text"
            required
            placeholder="请输入用户名"
            class="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1.5">密码</label>
          <input
            v-model="form.password"
            type="password"
            required
            placeholder="请输入密码"
            class="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1.5">验证码</label>
          <div class="flex gap-3">
            <input
              v-model="form.captcha"
              type="text"
              required
              placeholder="请输入验证码"
              class="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
            />
            <img
              v-if="captchaImg"
              :src="captchaImg"
              @click="loadCaptcha"
              title="点击刷新"
              class="h-11 w-28 rounded-lg border border-slate-200 cursor-pointer object-contain bg-slate-50"
            />
          </div>
        </div>

        <div v-if="error" class="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{{ error }}</div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-colors disabled:opacity-60"
        >
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const form = reactive({ username: '', password: '', captcha: '' })
const captchaKey = ref('')
const captchaImg = ref('')
const error = ref('')
const loading = ref(false)

async function parseJson(res) {
  const text = await res.text()
  return JSON.parse(text.replace(/^\uFEFF/, ''))
}

async function loadCaptcha() {
  try {
    const r = await fetch('/admin/login/captcha')
    const j = await parseJson(r)
    if (j.code === 0) {
      captchaKey.value = j.data.key
      captchaImg.value = 'data:image/png;base64,' + j.data.img
    }
  } catch { /* ignore */ }
}

async function login() {
  error.value = ''
  loading.value = true
  try {
    const r = await fetch('/admin/login/doLogin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        username: form.username,
        password: form.password,
        captcha: form.captcha,
        key: captchaKey.value,
      }),
    })
    const j = await parseJson(r)
    if (j.code === 0 && j.data) {
      localStorage.setItem('admin_token', j.data.token)
      localStorage.setItem('admin_name', j.data.userInfo?.userName || '管理员')
      router.push('/dashboard')
    } else {
      error.value = j.msg || '登录失败'
      loadCaptcha()
      form.captcha = ''
    }
  } catch {
    error.value = '网络异常'
  }
  loading.value = false
}

onMounted(loadCaptcha)
</script>
