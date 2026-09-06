<template>
  <el-container class="layout">
    <el-aside width="220px">
      <div class="logo">{{ config.APP_NAME }}</div>
      <el-menu :default-active="$route.path" router background-color="#001529" text-color="#c9d0da" active-text-color="#fff">
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path">
          <el-icon v-if="m.icon"><component :is="m.icon" /></el-icon>
          <span>{{ m.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span>{{ config.APP_NAME }} 管理后台</span>
        <el-dropdown @command="onCommand">
          <span class="user">{{ userStore.name || 'admin' }}</span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { appConfig } from '@/config'
import { useUserStore } from '@/store/user'
import { logout, getAdminIndex } from '@/api/admin'

const config = appConfig
const userStore = useUserStore()
const router = useRouter()

// TODO: 菜单应由后端 /admin/menu 下发并动态路由。此处先放静态占位，后续按后端返回生成。
const menus = ref([
  { path: '/dashboard', title: '仪表盘', icon: 'Odometer' }
])

async function onCommand(cmd) {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确定退出登录？', '提示', { type: 'warning' })
    try { await logout() } catch (e) { /* ignore */ }
    userStore.logout()
    router.replace('/login')
  }
}
onMounted(async () => {
  try { const info = await getAdminIndex(); userStore.setUser(info) } catch (e) {}
})
</script>

<style scoped>
.layout { height: 100vh; }
.logo { height: 60px; line-height: 60px; text-align: center; color: #fff; font-weight: 600; background: #002140; }
.header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; background: #fff; }
.user { cursor: pointer; }
.el-menu { border-right: none; height: 100%; }
</style>
