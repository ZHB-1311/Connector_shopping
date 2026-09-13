<template>
  <div class="auth-wrap">
    <div class="auth-card">
      <h1 class="auth-title">登录</h1>
      <div class="tabs">
        <span :class="{ on: mode === 'account' }" @click="mode = 'account'">账号登录</span>
        <span :class="{ on: mode === 'sms' }" @click="mode = 'sms'">短信登录</span>
      </div>

      <form @submit.prevent="submit">
        <div class="field">
          <label>手机号 / 账号</label>
          <input v-model.trim="form.phone" type="text" placeholder="请输入手机号或账号" />
        </div>

        <div v-if="mode === 'account'" class="field">
          <label>密码</label>
          <input v-model="form.password" type="password" placeholder="请输入密码" />
        </div>

        <div v-else class="field">
          <label>验证码</label>
          <div class="sms-row">
            <input v-model.trim="form.code" type="text" placeholder="短信验证码" />
            <button type="button" class="btn" :disabled="counting" @click="sendCode">
              {{ counting ? `${seconds}s后重发` : '获取验证码' }}
            </button>
          </div>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <button class="btn btn-primary submit" type="submit" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>

      <div class="foot">
        <span class="muted">还没有账号？</span>
        <NuxtLink to="/register">立即注册</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '登录 - 电子元器件之家' })
const route = useRoute()
const { loginByAccount, loginBySms, sendSms, fetchUser } = useAuth()

const mode = ref<'account' | 'sms'>('account')
const form = reactive({ phone: '', password: '', code: '' })
const loading = ref(false)
const error = ref('')
const counting = ref(false)
const seconds = ref(60)

async function sendCode() {
  if (!form.phone) {
    error.value = '请先填写手机号'
    return
  }
  error.value = ''
  try {
    await sendSms(form.phone, 'login_sms_code')
    counting.value = true
    seconds.value = 60
    const t = setInterval(() => {
      seconds.value--
      if (seconds.value <= 0) {
        clearInterval(t)
        counting.value = false
      }
    }, 1000)
  } catch (e: any) {
    error.value = e?.message || '验证码发送失败'
  }
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    if (mode.value === 'account') {
      if (!form.phone || !form.password) throw new Error('请填写完整信息')
      await loginByAccount(form.phone, form.password)
    } else {
      if (!form.phone || !form.code) throw new Error('请填写完整信息')
      await loginBySms(form.phone, form.code, 'login_sms_code')
    }
    await fetchUser(true)
    const redirect = (route.query.redirect as string) || '/user'
    await navigateTo(redirect)
  } catch (e: any) {
    error.value = e?.message || '登录失败'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap { display: flex; justify-content: center; padding: 40px 0; }
.auth-card { width: 400px; background: #fff; border-radius: var(--radius); padding: 28px 32px 32px; box-shadow: 0 6px 24px rgba(0, 0, 0, .06); }
.auth-title { margin: 0 0 20px; font-size: 22px; }
.tabs { display: flex; gap: 24px; border-bottom: 1px solid var(--border); margin-bottom: 20px; }
.tabs span { padding: 8px 2px; cursor: pointer; color: var(--text-2); border-bottom: 2px solid transparent; }
.tabs span.on { color: var(--primary); border-color: var(--primary); font-weight: 600; }
.field { margin-bottom: 16px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input { width: 100%; height: 42px; padding: 0 12px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.field input:focus { border-color: var(--primary); }
.sms-row { display: flex; gap: 8px; }
.sms-row input { flex: 1; }
.sms-row .btn { white-space: nowrap; height: 42px; }
.submit { width: 100%; height: 44px; margin-top: 6px; }
.error { color: var(--primary); font-size: 13px; margin: 0 0 10px; }
.foot { margin-top: 16px; display: flex; gap: 6px; justify-content: center; font-size: 13px; }
</style>
