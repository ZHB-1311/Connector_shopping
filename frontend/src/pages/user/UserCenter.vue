<template>
  <div class="max-w-5xl mx-auto px-6 py-10">
    <!-- 未登录 -->
    <div v-if="!isLogin" class="text-center py-24 bg-white border border-slate-200 rounded-2xl">
      <div class="text-5xl mb-4">👤</div>
      <p class="text-slate-500 mb-6">请先登录账号</p>
      <router-link to="/login" class="px-8 py-3 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-colors">
        立即登录
      </router-link>
    </div>

    <!-- 已登录 -->
    <template v-else>
      <!-- 用户卡片 -->
      <div class="bg-gradient-to-r from-brand to-brand-dark rounded-2xl p-8 text-white flex items-center gap-6">
        <div class="w-20 h-20 rounded-full bg-white/20 overflow-hidden flex items-center justify-center text-3xl shrink-0">
          <img v-if="user.avatar" :src="imgUrl(user.avatar)" class="w-full h-full object-cover" />
          <span v-else>👤</span>
        </div>
        <div class="flex-1">
          <h2 class="text-xl font-bold">{{ user.nickname || '用户' }}</h2>
          <p class="text-white/70 text-sm mt-1">{{ user.phone ? user.phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') : '' }}</p>
        </div>
        <div class="text-right hidden md:block">
          <div class="text-2xl font-bold">{{ Number(user.balance || 0).toFixed(2) }}</div>
          <div class="text-white/70 text-sm">账户余额</div>
        </div>
      </div>

      <!-- 数据区 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div v-for="s in stats" :key="s.k" class="bg-white border border-slate-200 rounded-2xl p-5 text-center">
          <div class="text-xl font-bold text-slate-900">{{ s.v }}</div>
          <div class="text-sm text-slate-500 mt-1">{{ s.k }}</div>
        </div>
      </div>

      <!-- 快捷入口 -->
      <div class="bg-white border border-slate-200 rounded-2xl mt-6 p-6">
        <h3 class="font-semibold text-slate-900 mb-4">我的服务</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div v-for="m in menu" :key="m.t" @click="toast(m.t)" class="p-4 rounded-xl border border-slate-100 hover:border-brand hover:bg-brand/5 cursor-pointer text-center transition-colors">
            <div class="text-2xl mb-2">{{ m.i }}</div>
            <div class="text-sm text-slate-600">{{ m.t }}</div>
          </div>
        </div>
      </div>

      <!-- 退出 -->
      <button @click="logout" class="mt-6 w-full py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 hover:border-red-300 hover:text-red-500 transition-colors">
        退出登录
      </button>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'
import { imgUrl } from '../../api/image'

const router = useRouter()
const user = ref({})
const isLogin = computed(() => !!localStorage.getItem('token'))

const stats = computed(() => [
  { k: '余额', v: Number(user.value.balance || 0).toFixed(2) },
  { k: '积分', v: user.value.integral || 0 },
  { k: '经验值', v: user.value.experience || 0 },
  { k: '会员等级', v: user.value.vip_level || 0 },
])

const menu = [
  { i: '📋', t: '我的询价' },
  { i: '🛒', t: '我的订单' },
  { i: '📍', t: '收货地址' },
  { i: '⭐', t: '我的收藏' },
]

onMounted(async () => {
  if (!isLogin.value) return
  try {
    user.value = await api.get('/user/user/index')
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login')
    }
  }
})

function logout() {
  localStorage.removeItem('token')
  user.value = {}
  router.push('/')
}

function toast() { /* 后续版本实现 */ }
</script>
