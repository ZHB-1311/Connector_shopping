<template>
  <div class="layout">
    <aside class="sidebar" :class="{ collapsed }">
      <div class="logo" :title="config.APP_NAME">
        <span v-if="!collapsed">{{ config.APP_NAME }}</span>
        <span v-else>{{ shortName }}</span>
      </div>
      <el-scrollbar class="side-scroll">
        <el-menu :default-active="$route.path" :collapse="collapsed" :collapse-transition="false"
          background-color="#001529" text-color="rgba(255,255,255,0.68)" active-text-color="#fff"
          unique-opened @select="onSelect">
          <sidebar-item v-for="m in menuTree" :key="m.title + (m.path || m.title)" :item="m" />
        </el-menu>
      </el-scrollbar>
    </aside>

    <section class="body">
      <header class="header">
        <el-icon class="collapse-btn" @click="toggleCollapse">
          <Expand v-if="collapsed" />
          <Fold v-else />
        </el-icon>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item>{{ config.APP_NAME }}</el-breadcrumb-item>
          <el-breadcrumb-item v-if="$route.meta?.title">{{ $route.meta.title }}</el-breadcrumb-item>
        </el-breadcrumb>
        <el-dropdown class="user-wrap" @command="onCommand">
          <span class="user">
            <el-avatar :size="26" :src="userStore.avatar || ''">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="uname">{{ userStore.name || 'admin' }}</span>
            <el-icon class="arrow"><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </header>

      <TabsBar class="tabs-host" />

      <main class="main">
        <router-view v-slot="{ Component }">
          <keep-alive :include="tabsStore.cached">
            <component :is="Component" :key="$route.path" />
          </keep-alive>
        </router-view>
      </main>
    </section>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Expand, Fold, User, ArrowDown } from '@element-plus/icons-vue'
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

const collapsed = ref(localStorage.getItem('admin_sidebar_collapsed') === '1')
const shortName = computed(() => (config.APP_NAME || 'A').trim().slice(0, 1))
const menuTree = computed(() => buildMenuTree(userStore.menu))

function toggleCollapse() {
  collapsed.value = !collapsed.value
  localStorage.setItem('admin_sidebar_collapsed', collapsed.value ? '1' : '0')
}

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
.layout { display: flex; height: 100vh; overflow: hidden; background: #f0f2f5; }

.sidebar { flex: 0 0 230px; width: 230px; display: flex; flex-direction: column;
  overflow: hidden; background: #001529; transition: width .2s, flex-basis .2s; }
.sidebar.collapsed { flex-basis: 64px; width: 64px; }
.logo { flex: 0 0 56px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-weight: 600; font-size: 15px; letter-spacing: .5px; background: #002140;
  overflow: hidden; white-space: nowrap; }
.side-scroll { flex: 1; min-height: 0; }
.side-scroll :deep(.el-menu) { border-right: none; }

.body { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }

.header { flex: 0 0 56px; display: flex; align-items: center; gap: 12px; padding: 0 16px;
  background: #fff; border-bottom: 1px solid #eef0f3; position: relative; z-index: 30; }
.collapse-btn { font-size: 18px; color: #606266; cursor: pointer; }
.collapse-btn:hover { color: #409eff; }
.header :deep(.el-breadcrumb) { flex: 1; }
.user-wrap { cursor: pointer; }
.user { display: inline-flex; align-items: center; gap: 6px; color: #303133; outline: none; }
.uname { font-size: 14px; }
.arrow { font-size: 12px; color: #909399; }

/* 标签栏独立成层：任何页面内容都在 .main 内部滚动，盖不到它 */
.tabs-host { flex: 0 0 auto; position: relative; z-index: 20; }

.main { flex: 1; min-height: 0; overflow: auto; padding: 16px; }
</style>
