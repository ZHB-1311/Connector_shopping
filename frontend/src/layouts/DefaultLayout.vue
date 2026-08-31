<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div class="flex items-center gap-10">
          <router-link to="/" class="text-xl font-bold tracking-tight text-brand">
            元器件供应链
          </router-link>
          <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <router-link to="/" class="hover:text-brand">首页</router-link>
            <router-link to="/goods" class="hover:text-brand">产品中心</router-link>
            <router-link to="/replace" class="hover:text-brand">替代料</router-link>
            <router-link to="/supply" class="hover:text-brand">供应链</router-link>
            <router-link to="/purchase" class="hover:text-brand">采购询价</router-link>
            <router-link to="/" class="hover:text-brand">关于我们</router-link>
          </nav>
        </div>
        <div class="flex items-center gap-3">
          <router-link
            to="/login"
            class="text-sm text-slate-600 hover:text-brand px-3 py-2"
            v-if="!isLogin"
          >
            登录
          </router-link>
          <router-link
            to="/user"
            class="text-sm text-white bg-brand hover:bg-brand-dark px-4 py-2 rounded-lg transition-colors"
            v-if="!isLogin"
          >
            免费注册
          </router-link>
          <router-link
            to="/user"
            class="text-sm text-slate-700 border border-slate-200 px-4 py-2 rounded-lg hover:border-brand hover:text-brand"
            v-else
          >
            用户中心
          </router-link>
        </div>
      </div>
    </header>

    <main class="flex-1">
      <router-view />
    </main>

    <footer class="border-t border-slate-200 bg-white">
      <div class="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <p>© 2026 元器件供应链平台 · 一站式电子元器件采购</p>
        <div class="flex gap-6">
          <span class="hover:text-brand cursor-pointer">帮助中心</span>
          <span class="hover:text-brand cursor-pointer">联系我们</span>
          <span class="hover:text-brand cursor-pointer">入驻商家</span>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const isLogin = ref(!!localStorage.getItem('token'))
</script>
