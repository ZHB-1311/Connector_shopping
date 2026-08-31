<template>
  <div class="min-h-screen flex">
    <!-- 侧边栏 -->
    <aside class="w-60 bg-[#0b1e3d] text-slate-300 flex flex-col shrink-0">
      <div class="h-16 flex items-center px-5 border-b border-white/10">
        <span class="text-white font-bold text-lg tracking-tight">元器件供应链</span>
      </div>
      <nav class="flex-1 py-4 px-3 space-y-1">
        <router-link
          v-for="m in menus"
          :key="m.to"
          :to="m.to"
          class="flex items-center gap-3 px-4 py-3 rounded-xl text-sm hover:bg-white/10 hover:text-white"
          active-class="!bg-white/15 !text-white"
        >
          <span>{{ m.icon }}</span>{{ m.label }}
        </router-link>
      </nav>
    </aside>

    <!-- 主区 -->
    <div class="flex-1 flex flex-col min-w-0">
      <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
        <span class="font-medium text-slate-800">{{ currentTitle }}</span>
        <div class="flex items-center gap-4">
          <span class="text-sm text-slate-500">{{ adminName }}</span>
          <button @click="logout" class="text-sm text-slate-400 hover:text-red-500">退出</button>
        </div>
      </header>
      <main class="flex-1 p-6 overflow-auto">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const menus = [
  { to: '/dashboard', label: '仪表盘', icon: '📊' },
  { to: '/goods', label: '商品管理', icon: '📦' },
  { to: '/purchase', label: '采购询价', icon: '📋' },
  { to: '/supply', label: '供应商', icon: '🏭' },
]

const titles = {
  dashboard: '仪表盘',
  goods: '商品管理',
  purchase: '采购询价管理',
  supply: '供应商管理',
}

const currentTitle = computed(() => titles[route.name] || '管理后台')
const adminName = computed(() => localStorage.getItem('admin_name') || '管理员')

function logout() {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_name')
  router.push('/login')
}
</script>
