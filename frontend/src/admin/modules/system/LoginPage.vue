<script setup>
// 管理后台登录
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconLock, IconUser, IconShieldLock, IconCircuitBattery, IconArrowRight } from '@tabler/icons-vue'

const router = useRouter()
const form = reactive({ username: '', password: '', captcha: '' })
const captchaKey = ref('')
const captchaImg = ref('')
const error = ref('')
const loading = ref(false)

async function parseJson(res, url) {
  const text = await res.text()
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ''))
  } catch (e) {
    throw new Error(`[${url}] HTTP ${res.status}，响应不是JSON，内容开头: ${text.slice(0, 200)}`)
  }
}

async function loadCaptcha() {
  try {
    const r = await fetch('/portal/admin/login/captcha', { cache: 'no-store' })
    const j = await parseJson(r, '/admin/login/captcha')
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
    const r = await fetch('/portal/admin/login/doLogin', {
      method: 'POST',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        username: form.username,
        password: form.password,
        captcha: form.captcha,
        key: captchaKey.value,
      }),
    })
    const j = await parseJson(r, '/admin/login/doLogin')
    if (j.code === 0 && j.data) {
      localStorage.setItem('admin_token', j.data.token)
      localStorage.setItem('admin_name', j.data.userInfo?.userName || '管理员')
      router.push('/dashboard')
    } else {
      error.value = j.msg || '登录失败'
      loadCaptcha()
      form.captcha = ''
    }
  } catch (err) {
    error.value = '网络异常: ' + (err && err.message ? err.message : String(err))
  }
  loading.value = false
}

onMounted(loadCaptcha)
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink p-6">
    <!-- 背景 -->
    <div class="absolute inset-0 bg-grid opacity-30" />
    <div class="absolute inset-0"
      style="background: radial-gradient(50% 70% at 20% 15%, rgb(59 99 255 / 0.35) 0%, transparent 60%), radial-gradient(45% 65% at 85% 85%, rgb(14 165 233 / 0.22) 0%, transparent 55%);" />

    <div class="relative w-full max-w-md">
      <!-- Logo -->
      <div class="mb-8 flex items-center justify-center gap-3">
        <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
          <IconCircuitBattery :size="24" stroke="1.8" class="text-white" />
        </span>
        <div class="leading-none">
          <p class="text-lg font-bold tracking-tight text-white">元器件供应链</p>
          <p class="mt-1 text-[10px] font-medium tracking-[0.2em] text-white/40">MANAGEMENT CONSOLE</p>
        </div>
      </div>

      <div class="rounded-3xl bg-white p-8 shadow-lift">
        <h1 class="text-lg font-bold text-ink">管理后台登录</h1>
        <p class="mt-1 text-sm text-ink-soft">请使用管理员账号登录</p>

        <form @submit.prevent="login" class="mt-7 space-y-5">
          <div>
            <label class="mb-2 block text-sm font-semibold text-ink">用户名</label>
            <div class="flex items-center rounded-xl border border-line bg-surface/50 px-4 transition-all focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-50">
              <IconUser :size="17" class="shrink-0 text-ink-faint" />
              <input
                v-model="form.username"
                type="text"
                required
                placeholder="请输入用户名"
                class="h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold text-ink">密码</label>
            <div class="flex items-center rounded-xl border border-line bg-surface/50 px-4 transition-all focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-50">
              <IconLock :size="17" class="shrink-0 text-ink-faint" />
              <input
                v-model="form.password"
                type="password"
                required
                placeholder="请输入密码"
                class="h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold text-ink">验证码</label>
            <div class="flex gap-3">
              <div class="flex flex-1 items-center rounded-xl border border-line bg-surface/50 px-4 transition-all focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-50">
                <IconShieldLock :size="17" class="shrink-0 text-ink-faint" />
                <input
                  v-model="form.captcha"
                  type="text"
                  required
                  placeholder="请输入验证码"
                  class="h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                />
              </div>
              <img
                v-if="captchaImg"
                :src="captchaImg"
                @click="loadCaptcha"
                title="点击刷新"
                class="h-11 w-28 shrink-0 cursor-pointer rounded-xl border border-line object-contain bg-surface-2"
              />
            </div>
          </div>

          <div v-if="error" class="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
            {{ error }}
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-bold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-[0.99] disabled:opacity-60"
          >
            {{ loading ? '登录中...' : '登 录' }}
            <IconArrowRight :size="16" class="transition-transform group-hover:translate-x-0.5" />
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
