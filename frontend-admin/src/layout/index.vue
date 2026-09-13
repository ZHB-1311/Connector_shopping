<template>
  <el-container class="layout">
    <el-aside width="230px">
      <div class="logo">{{ config.APP_NAME }}</div>
      <el-scrollbar class="side-scroll">
        <el-menu :default-active="$route.path" @select="onSelect" background-color="#001529"
          text-color="rgba(255,255,255,0.68)" active-text-color="#fff" unique-opened>
          <sidebar-item v-for="m in menuTree" :key="m.title + (m.path || m.title)" :item="m" />
        </el-menu>
      </el-scrollbar>
    </el-aside>
    <el-container>
      <el-header class="header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item>{{ config.APP_NAME }}</el-breadcrumb-item>
          <el-breadcrumb-item v-if="$route.meta?.title">{{ $route.meta.title }}</el-breadcrumb-item>
        </el-breadcrumb>
        <el-dropdown @command="onCommand">
          <span class="user"><el-icon><User /></el-icon> {{ userStore.name || 'admin' }}</span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <tabs-bar />
      <el-main class="main">
        <router-view v-slot="{ Component }">
          <keep-alive :include="tabsStore.cached">
            <component :is="Component" :key="$route.path" />
          </keep-alive>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { appConfig } from '@/config'
import { useUserStore } from '@/store/user'
import { useTabsStore } from '@/store/tabs'
import { buildMenuTree } from '@/utils/menu'
import { logout } from '@/api/admin'
import SidebarItem from './SidebarItem.vue'
import TabsBar from '@/components/TabsBar.vue'

const config = appConfig
const userStore = useUserStore()
const tabsStore = useTabsStore()
const route = useRoute()
const router = useRouter()

const menuTree = computed(() => buildMenuTree(userStore.menu))

// 路由变化时把页面加入顶部标签栏（仅带 cacheName 的页面路由）
watch(() => route.path, () => {
  if (route.meta?.title && route.meta?.cacheName) {
    tabsStore.addTab({ path: route.path, title: route.meta.title, name: route.meta.cacheName })
  }
}, { immediate: true })

function onSelect(index) {
  if (!index) return
  if (index.startsWith('ext:')) { window.open(index.slice(4), '_blank'); return }
  if (route.path !== index) router.push(index)
}

async function onCommand(cmd) {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确定退出登录？', '提示', { type: 'warning' })
    try { await logout() } catch (e) { /* ignore */ }
    userStore.logout()
    tabsStore.reset()
    router.replace('/login')
  }
}
</script>

<style scoped>
.layout { height: 100vh; }
.logo { height: 60px; line-height: 60px; text-align: center; color: #fff; font-weight: 600; background: #002140; overflow: hidden; white-space: nowrap; }
.side-scroll { background: #001529; height: calc(100vh - 60px); }
.header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; background: #fff; }
.user { cursor: pointer; display: inline-flex; align-items: center; gap: 4px; }
.main { background: #f0f2f5; }
</style>
