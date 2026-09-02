<script setup>
// 登录 / 注册 / 短信登录
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconLock, IconPhone, IconArrowRight, IconShieldCheck, IconUserPlus } from '@tabler/icons-vue'
import { api } from '../../api'
import AppLogo from '../../components/ui/AppLogo.vue'

const route = useRoute()
const router = useRouter()

// tab: login | reg（支持 /login?tab=reg 直达注册）
const tab = ref(route.query.tab === 'reg' ? 'reg' : 'login')
// 登录方式: account | sms
const way = ref('account')

const phone = ref('')
const password = ref('')
const password2 = ref('')
const smsCode = ref('')
const error = ref('')
const notice = ref('')
const loading = ref(false)
const counting = ref(0)

const perks = [
  '询价报价实时推送',
  '专属采购顾问服务',
  '历史价格一键对比',
  '批量 BOM 智能匹配',
]

const phoneOk = computed(() => /^1[0-9]{10}$/.test(phone.value.trim()))
const redirect = computed(() => route.query.redirect || '/user')

let timer = null

function startCount() {
  counting.value = 60
  clearInterval(timer)
  timer = setInterval(() => {
    counting.value -= 1
    if (counting.value <= 0) clearInterval(timer)
  }, 1000)
}

async function sendCode(type = 'reg_sms_code') {
  if (!phoneOk.value) {
    error.value = '请输入正确的 11 位手机号'
    return
  }
  if (counting.value > 0) return
  error.value = ''
  notice.value = ''
  try {
    const d = await api.post('/common/sendMsg', { phone: phone.value.trim(), type })
    // 未配置短信服务商时，后端会在 msg 中回显验证码（仅本地/开发态）
    notice.value = d?.msg || '验证码已发送，请注意查收'
    startCount()
  } catch (e) {
    error.value = e.message
  }
}

async function afterAuth(token) {
  localStorage.setItem('token', token)
  router.push(redirect.value)
}

async function loginByAccount() {
  if (!phoneOk.value) {
    error.value = '请输入正确的 11 位手机号'
    return
  }
  if (!password.value) {
    error.value = '请输入密码'
    return
  }
  loading.value = true
  error.value = ''
  notice.value = ''
  try {
    const d = await api.post('/login/loginByAccount', {
      phone: phone.value.trim(),
      password: password.value,
    })
    await afterAuth(d.token)
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function loginBySms() {
  if (!phoneOk.value) {
    error.value = '请输入正确的 11 位手机号'
    return
  }
  if (!smsCode.value) {
    error.value = '请输入验证码'
    return
  }
  loading.value = true
  error.value = ''
  notice.value = ''
  try {
    const d = await api.post('/login/loginBySms', {
      phone: phone.value.trim(),
      code: smsCode.value.trim(),
      type: 'login_sms_code',
    })
    await afterAuth(d.token)
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function register() {
  if (!phoneOk.value) {
    error.value = '请输入正确的 11 位手机号'
    return
  }
  if (password.value.length < 6) {
    error.value = '密码至少 6 位'
    return
  }
  if (password.value !== password2.value) {
    error.value = '两次输入的密码不一致'
    return
  }
  if (!smsCode.value) {
    error.value = '请输入短信验证码'
    return
  }
  loading.value = true
  error.value = ''
  notice.value = ''
  try {
    await api.post('/login/reg', {
      phone: phone.value.trim(),
      password: password.value,
      code: smsCode.value.trim(),
      type: 'reg_sms_code',
    })
    // 注册成功直接登录
    const d = await api.post('/login/loginByAccount', {
      phone: phone.value.trim(),
      password: password.value,
    })
    await afterAuth(d.token)
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

function submit() {
  if (tab.value === 'reg') return register()
  return way.value === 'account' ? loginByAccount() : loginBySms()
}

function switchTab(t) {
  tab.value = t
  error.value = ''
  notice.value = ''
}
</script>

<template>
  <div class="relative flex min-h-[calc(100vh-6.5rem)] overflow-hidden">
    <!-- 左侧品牌区 -->
    <div class="relative hidden w-[45%] bg-ink lg:block">
      <div class="absolute inset-0 bg-grid opacity-30" />
      <div class="absolute inset-0"
        style="background: radial-gradient(60% 80% at 20% 20%, rgb(59 99 255 / 0.35) 0%, transparent 60%), radial-gradient(50% 70% at 85% 85%, rgb(14 165 233 / 0.25) 0%, transparent 55%);" />
      <div class="relative flex h-full flex-col justify-between p-12 text-white">
        <AppLogo dark />
        <div>
          <h2 class="text-3xl font-bold leading-tight">
            元器件采购<br />从这里开始
          </h2>
          <ul class="mt-8 space-y-3.5">
            <li v-for="p in perks" :key="p" class="flex items-center gap-3 text-sm text-white/70">
              <span class="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500/20 text-brand-300">
                <span class="h-1.5 w-1.5 rounded-full bg-brand-300" />
              </span>
              {{ p }}
            </li>
          </ul>
        </div>
        <p class="text-xs text-white/35">© 2026 元器件供应链平台</p>
      </div>
    </div>

    <!-- 右侧表单 -->
    <div class="flex flex-1 items-center justify-center bg-surface px-6 py-16">
      <div class="w-full max-w-md">
        <div class="mb-8 text-center lg:hidden">
          <AppLogo size="lg" class="justify-center" />
        </div>

        <!-- Tab -->
        <div class="mb-7 flex rounded-2xl bg-white p-1 shadow-card ring-1 ring-line">
          <button
            v-for="t in [{ k: 'login', l: '登录' }, { k: 'reg', l: '注册' }]"
            :key="t.k"
            class="flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all"
            :class="tab === t.k ? 'bg-brand-600 text-white shadow-glow' : 'text-ink-soft hover:text-ink'"
            @click="switchTab(t.k)"
          >
            {{ t.l }}
          </button>
        </div>

        <h1 class="text-2xl font-bold tracking-tight text-ink">
          {{ tab === 'reg' ? '创建账号' : '欢迎回来' }}
        </h1>
        <p class="mt-2 text-sm text-ink-soft">
          {{ tab === 'reg' ? '注册后即可询价、下单与查看报价' : '登录后即可询价、下单与查看报价' }}
        </p>

        <form @submit.prevent="submit" class="mt-8 space-y-5">
          <!-- 登录方式切换 -->
          <div v-if="tab === 'login'" class="flex gap-4 text-sm">
            <label class="flex cursor-pointer items-center gap-2">
              <input v-model="way" type="radio" value="account" class="accent-brand-600" />
              <span :class="way === 'account' ? 'font-semibold text-ink' : 'text-ink-soft'">密码登录</span>
            </label>
            <label class="flex cursor-pointer items-center gap-2">
              <input v-model="way" type="radio" value="sms" class="accent-brand-600" />
              <span :class="way === 'sms' ? 'font-semibold text-ink' : 'text-ink-soft'">验证码登录</span>
            </label>
          </div>

          <div>
            <label class="mb-2 block text-sm font-semibold text-ink">手机号</label>
            <div class="flex items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50">
              <IconPhone :size="17" class="shrink-0 text-ink-faint" />
              <input
                v-model="phone"
                type="tel"
                required
                inputmode="numeric"
                maxlength="11"
                placeholder="请输入手机号"
                class="h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
          </div>

          <!-- 密码 -->
          <div v-if="tab === 'reg' || way === 'account'">
            <label class="mb-2 block text-sm font-semibold text-ink">
              {{ tab === 'reg' ? '设置密码' : '密码' }}
            </label>
            <div class="flex items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50">
              <IconLock :size="17" class="shrink-0 text-ink-faint" />
              <input
                v-model="password"
                type="password"
                :required="tab === 'reg' || way === 'account'"
                minlength="6"
                placeholder="请输入密码（至少 6 位）"
                class="h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
          </div>

          <!-- 确认密码 -->
          <div v-if="tab === 'reg'">
            <label class="mb-2 block text-sm font-semibold text-ink">确认密码</label>
            <div class="flex items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50">
              <IconLock :size="17" class="shrink-0 text-ink-faint" />
              <input
                v-model="password2"
                type="password"
                required
                placeholder="请再次输入密码"
                class="h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
          </div>

          <!-- 验证码 -->
          <div v-if="tab === 'reg' || way === 'sms'">
            <label class="mb-2 block text-sm font-semibold text-ink">短信验证码</label>
            <div class="flex gap-3">
              <div class="flex flex-1 items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50">
                <IconShieldCheck :size="17" class="shrink-0 text-ink-faint" />
                <input
                  v-model="smsCode"
                  inputmode="numeric"
                  maxlength="6"
                  placeholder="请输入验证码"
                  class="h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                />
              </div>
              <button
                type="button"
                :disabled="counting > 0"
                @click="sendCode(tab === 'reg' ? 'reg_sms_code' : 'login_sms_code')"
                class="h-12 shrink-0 rounded-xl border border-brand-300 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-line disabled:text-ink-faint"
              >
                {{ counting > 0 ? `${counting}s` : '获取验证码' }}
              </button>
            </div>
          </div>

          <div v-if="error" class="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
            {{ error }}
          </div>
          <div v-if="notice && !error" class="rounded-xl border border-success/20 bg-success/5 px-4 py-3 text-sm text-success">
            {{ notice }}
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-bold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-[0.99] disabled:opacity-60"
          >
            <IconUserPlus v-if="tab === 'reg'" :size="16" />
            {{ loading ? '处理中...' : tab === 'reg' ? '注 册' : '登 录' }}
            <IconArrowRight v-if="!loading" :size="16" class="transition-transform group-hover:translate-x-0.5" />
          </button>

          <p class="text-center text-sm text-ink-faint">
            <template v-if="tab === 'reg'">
              已有账号？
              <span class="cursor-pointer font-semibold text-brand-600 hover:text-brand-700" @click="switchTab('login')">立即登录</span>
            </template>
            <template v-else>
              还没有账号？
              <span class="cursor-pointer font-semibold text-brand-600 hover:text-brand-700" @click="switchTab('reg')">免费注册</span>
            </template>
          </p>
        </form>
      </div>
    </div>
  </div>
</template>
