<template>
  <div class="auth-wrap">
    <div class="auth-card">
      <h1 class="auth-title">注册</h1>
      <form @submit.prevent="submit">
        <div class="field">
          <label>手机号</label>
          <input v-model.trim="form.phone" type="text" placeholder="请输入手机号" />
        </div>
        <div class="field">
          <label>验证码</label>
          <div class="sms-row">
            <input v-model.trim="form.code" type="text" placeholder="短信验证码" />
            <button type="button" class="btn" :disabled="counting" @click="sendCode">
              {{ counting ? `${seconds}s后重发` : '获取验证码' }}
            </button>
          </div>
        </div>
        <div class="field">
          <label>密码</label>
          <input v-model="form.password" type="password" placeholder="请设置密码" />
        </div>
        <div class="field">
          <label>确认密码</label>
          <input v-model="form.repassword" type="password" placeholder="请再次输入密码" />
        </div>
        <p v-if="error" class="error">{{ error }}</p>
        <button class="btn btn-primary submit" type="submit" :disabled="loading">
          {{ loading ? '注册中...' : '注册' }}
        </button>
      </form>
      <div class="foot">
        <span class="muted">已有账号？</span>
        <NuxtLink to="/login">去登录</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '注册 - 电子元器件之家' })
const { register, sendSms, loginByAccount } = useAuth()

const form = reactive({ phone: '', code: '', password: '', repassword: '' })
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
    await sendSms(form.phone, 'reg_sms_code')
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
  if (!form.phone || !form.code || !form.password) {
    error.value = '请填写完整信息'
    return
  }
  if (form.password !== form.repassword) {
    error.value = '两次输入的密码不一致'
    return
  }
  loading.value = true
  try {
    await register(form.phone, form.password, form.code, 'reg_sms_code')
    await loginByAccount(form.phone, form.password)
    await navigateTo('/user')
  } catch (e: any) {
    error.value = e?.message || '注册失败'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap { display: flex; justify-content: center; padding: 40px 0; }
.auth-card { width: 400px; background: #fff; border-radius: var(--radius); padding: 28px 32px 32px; box-shadow: 0 6px 24px rgba(0, 0, 0, .06); }
.auth-title { margin: 0 0 20px; font-size: 22px; }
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
