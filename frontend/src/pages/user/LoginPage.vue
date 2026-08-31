<template>
  <div class="max-w-md mx-auto px-6 py-20">
    <div class="text-center mb-8">
      <h1 class="text-2xl font-bold text-slate-900">欢迎回来</h1>
      <p class="text-slate-500 mt-2 text-sm">登录后即可询价、下单与查看报价</p>
    </div>

    <form @submit.prevent="login" class="bg-white border border-slate-200 rounded-2xl p-8 space-y-5">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">手机号</label>
        <input
          v-model="phone"
          type="tel"
          required
          pattern="1[0-9]{10}"
          placeholder="请输入手机号"
          class="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">密码</label>
        <input
          v-model="password"
          type="password"
          required
          placeholder="请输入密码"
          class="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none text-sm focus:border-brand"
        />
      </div>

      <div v-if="error" class="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{{ error }}</div>

      <button
        type="submit"
        :disabled="loading"
        class="w-full py-3.5 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-colors disabled:opacity-60"
      >
        {{ loading ? '登录中...' : '登 录' }}
      </button>

      <p class="text-center text-sm text-slate-400">
        还没有账号？<span class="text-brand cursor-pointer" @click="goRegister">免费注册</span>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'

const router = useRouter()
const phone = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function login() {
  error.value = ''
  loading.value = true
  try {
    const d = await api.post('/login/loginByAccount', { phone: phone.value, password: password.value })
    localStorage.setItem('token', d.token)
    router.push('/user')
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

function goRegister() {
  error.value = '注册功能即将上线，敬请期待'
}
</script>
