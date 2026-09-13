<template>
  <div class="login-box">
    <div class="banner">
      <h2 class="shop-title">{{ title }}</h2>
    </div>
    <div class="login-content-box">
      <div class="header">
        <div class="logo">
          <NuxtLink to="/"><img :src="logo" height="40px" /></NuxtLink>
        </div>
      </div>
      <div class="login-form">
        <div class="login_tab">
          <NuxtLink to="/login"><div class="login_label">登录</div></NuxtLink>
          <div class="login_label label_active" style="margin-left: 20px">注册</div>
        </div>
        <div class="reg_form_box" style="display: block">
          <div id="k_login">
            <div class="form_input_div">
              <input v-model.trim="form.phone" type="text" class="form_input reg_phone" placeholder="请输入手机号" />
            </div>
            <div class="form_input_div" style="margin-top: 20px">
              <input v-model="form.password" type="password" class="form_input reg_pwd" placeholder="请输入密码" />
            </div>
            <div class="form_input_div" style="margin-top: 20px">
              <input v-model="form.repassword" type="password" class="form_input reg_rpwd1" placeholder="请重复输入密码" />
            </div>
            <div class="form_input_code_div">
              <input v-model.trim="form.code" type="text" class="form_input reg_code" placeholder="请输入验证码" style="width: 255px" />
              <button class="code" style="height: 60px; width: 96px" :disabled="counting" @click="sendCode">
                {{ counting ? `${seconds}s` : '获取验证码' }}
              </button>
            </div>
          </div>
          <div class="user_word">
            <span><input v-model="agree" type="checkbox" style="height: 20px; width: 20px" class="agree" /></span>
            <span style="margin-left: 20px">
              已阅读并同意
              <a target="_blank" rel="noopener noreferrer" href="/index/agreement?type=1">用户协议</a> 和
              <a target="_blank" rel="noopener noreferrer" href="/index/agreement?type=2">隐私政策</a>
            </span>
          </div>
          <p v-if="error" class="error" style="color: #e93323">{{ error }}</p>
          <button class="user_login_submit reg_btn" :disabled="loading" @click="submit">
            {{ loading ? '注册中...' : '注 册' }}
          </button>
        </div>
      </div>
      <div class="footer">
        <p>Copyright &copy; 2026. 本商城由 {{ title }} 驱动</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('login')
definePageMeta({ layout: 'blank' })
useHead({ title: '用户注册 - 电子元器件之家' })
const { register, sendSms, loginByAccount } = useAuth()
const { conf } = useSite()

const logo = '/statics/home/default/image/logo.png'
const title = computed(() => conf.value?.title || conf.value?.name || '电子元器件之家')

const form = reactive({ phone: '', code: '', password: '', repassword: '' })
const loading = ref(false)
const error = ref('')
const agree = ref(false)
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
  if (!agree.value) {
    error.value = '请先阅读并同意用户协议和隐私政策'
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
