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
          <div class="login_label label_active">登录</div>
          <NuxtLink to="/register"><div class="login_label" style="margin-left: 20px">注册</div></NuxtLink>
        </div>
        <div class="login_form_box">
          <div id="phone_login" :style="{ display: mode === 'account' ? 'block' : 'none' }">
            <div class="form_input_div">
              <input v-model.trim="form.phone" type="text" class="form_input login_phone" placeholder="请输入手机号/用户名/邮箱" />
            </div>
            <div class="form_input_div" style="margin-top: 20px">
              <input v-model="form.password" type="password" class="form_input login_pwd" placeholder="请输入密码" />
            </div>
          </div>
          <div id="phone_code_login" :style="{ display: mode === 'sms' ? 'block' : 'none' }">
            <div class="form_input_div">
              <input v-model.trim="form.phone" type="text" class="form_input login_code_phone" placeholder="请输入手机号" />
            </div>
            <div class="form_input_code_div">
              <input v-model.trim="form.code" type="text" class="form_input login_code" placeholder="请输入验证码" style="width: 255px" />
              <button class="code" style="height: 60px; width: 96px" :disabled="counting" @click="sendCode">
                {{ counting ? `${seconds}s` : '获取验证码' }}
              </button>
            </div>
          </div>
          <p v-if="error" class="error" style="color: #e93323">{{ error }}</p>
          <button class="user_login_submit login_btn" :disabled="loading" @click="submit">
            {{ loading ? '登录中...' : '登 录' }}
          </button>
          <div class="login-tool">
            <div style="margin-left: 26px">
              <NuxtLink to="/login">忘记密码？</NuxtLink>
            </div>
            <div style="float: right; margin-right: 26px">
              <a href="javascript:;" id="login_type" @click="toggleMode">{{ mode === 'account' ? '免密码登录' : '密码登录' }}</a>
            </div>
          </div>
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
useHead({ title: '用户登录 - 电子元器件之家' })
const route = useRoute()
const { loginByAccount, loginBySms, sendSms, fetchUser } = useAuth()
const { conf } = useSite()

const logo = '/statics/home/default/image/logo.png'
const title = computed(() => conf.value?.title || conf.value?.name || '电子元器件之家')

const mode = ref<'account' | 'sms'>('account')
const form = reactive({ phone: '', password: '', code: '' })
const loading = ref(false)
const error = ref('')
const counting = ref(false)
const seconds = ref(60)

function toggleMode() {
  mode.value = mode.value === 'account' ? 'sms' : 'account'
}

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
