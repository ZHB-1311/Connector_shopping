<template>
  <div class="m-shell" :class="{ 'is-collapsed': collapsed }">
    <!-- ================= 侧栏（浅色，区别于管理后台的深色侧栏） ================= -->
    <aside class="m-side">
      <router-link class="m-side__brand" to="/dashboard">
        <span class="m-side__logo">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
            <path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="m-side__brandtxt">
          <b>供应商中心</b>
          <em>Supplier Center</em>
        </span>
      </router-link>

      <div class="m-side__shop">
        <span class="m-side__shoplabel">当前店铺</span>
        <span class="m-side__shopname" :title="shopName">{{ shopName }}</span>
      </div>

      <el-scrollbar class="m-side__scroll">
        <el-menu
          class="m-menu"
          :default-active="$route.path"
          :collapse="collapsed"
          :collapse-transition="false"
          unique-opened
          @select="onSelect"
        >
          <sidebar-item v-for="m in menuTree" :key="m.title + (m.path || m.title)" :item="m" />
        </el-menu>
        <p v-if="!menuTree.length" class="m-side__empty">暂无可访问的菜单</p>
      </el-scrollbar>

      <div class="m-side__foot">
        <a class="m-side__footlink" href="/" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.6 12 4l8 6.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><path d="M6 10v9.2h12V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
          回到商城
        </a>
      </div>
    </aside>

    <!-- ================= 主区 ================= -->
    <div class="m-main">
      <header class="m-top">
        <button class="m-top__toggle" type="button" :title="collapsed ? '展开菜单' : '收起菜单'" @click="collapsed = !collapsed">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
        </button>

        <el-breadcrumb separator="/" class="m-top__crumb">
          <el-breadcrumb-item>供应商中心</el-breadcrumb-item>
          <el-breadcrumb-item v-if="$route.meta?.title">{{ $route.meta.title }}</el-breadcrumb-item>
        </el-breadcrumb>

        <div class="m-top__right">
          <button class="m-top__icon" type="button" title="刷新当前页" @click="reload">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 1 0-2.6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /><path d="M20 6v5.5h-5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </button>

          <el-dropdown @command="onCommand">
            <span class="m-user">
              <span class="m-user__avatar">{{ avatarText }}</span>
              <span class="m-user__info">
                <b>{{ userStore.name || '供应商' }}</b>
                <em>{{ shopName }}</em>
              </span>
              <svg class="m-user__caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="pwd">修改密码</el-dropdown-item>
                <el-dropdown-item command="home">回到商城前台</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="m-body">
        <router-view v-slot="{ Component }">
          <component :is="Component" :key="$route.fullPath" />
        </router-view>
      </main>
    </div>

    <!-- 修改密码 -->
    <el-dialog v-model="pwdVisible" title="修改密码" width="420px" append-to-body>
      <el-form :model="pwdForm" label-width="88px">
        <el-form-item label="原密码">
          <el-input v-model="pwdForm.old_pwd" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="pwdForm.new_pwd" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="pwdForm.confirm" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pwdVisible = false">取消</el-button>
        <el-button type="primary" :loading="pwdSaving" @click="savePwd">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/store/user'
import { buildMenuTree } from '@/utils/menu'
import { logout, editPassword } from '@/api/admin'
import SidebarItem from './SidebarItem.vue'

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

const collapsed = ref(false)
const menuTree = computed(() => buildMenuTree(userStore.menu))
const shopName = computed(() => userStore.userInfo?.seller_name || '—')
const avatarText = computed(() => String(userStore.name || 'S').slice(0, 1).toUpperCase())

function onSelect(index) {
  if (!index) return
  if (index.startsWith('ext:')) {
    window.open(index.slice(4), '_blank')
    return
  }
  if (route.path !== index) router.push(index)
}

function reload() {
  window.location.reload()
}

/* ---------- 修改密码 ---------- */
const pwdVisible = ref(false)
const pwdSaving = ref(false)
const pwdForm = reactive({ old_pwd: '', new_pwd: '', confirm: '' })

async function savePwd() {
  if (!pwdForm.old_pwd) return ElMessage.warning('请输入原密码')
  if (!pwdForm.new_pwd) return ElMessage.warning('请输入新密码')
  if (pwdForm.new_pwd !== pwdForm.confirm) return ElMessage.warning('两次输入的新密码不一致')
  pwdSaving.value = true
  try {
    await editPassword({ old_pwd: pwdForm.old_pwd, new_pwd: pwdForm.new_pwd })
    ElMessage.success('密码已修改')
    pwdVisible.value = false
    pwdForm.old_pwd = pwdForm.new_pwd = pwdForm.confirm = ''
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    pwdSaving.value = false
  }
}

async function onCommand(cmd) {
  if (cmd === 'pwd') {
    pwdVisible.value = true
    return
  }
  if (cmd === 'home') {
    window.open('/', '_blank')
    return
  }
  if (cmd === 'logout') {
    try {
      await ElMessageBox.confirm('确定退出登录？', '提示', { type: 'warning' })
    } catch (e) {
      return
    }
    try {
      await logout()
    } catch (e) {
      /* ignore */
    }
    userStore.logout()
    router.replace('/login')
  }
}
</script>

<style scoped>
.m-shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: var(--m-bg);
}

/* ================= 侧栏 ================= */
.m-side {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
  width: 232px;
  border-right: 1px solid var(--m-line);
  background: var(--m-card);
  transition: width 0.22s ease;
}
.m-shell.is-collapsed .m-side {
  width: 66px;
}
.m-side__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 62px;
  padding: 0 16px;
  border-bottom: 1px solid var(--m-line-2);
  text-decoration: none;
}
.m-side__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: var(--m-r-sm);
  background: linear-gradient(135deg, var(--m-brand), var(--m-brand-dark));
  color: #fff;
  box-shadow: 0 6px 16px rgba(14, 147, 132, 0.28);
}
.m-side__logo svg {
  width: 19px;
  height: 19px;
}
.m-side__brandtxt {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}
.m-side__brandtxt b {
  color: var(--m-ink);
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
}
.m-side__brandtxt em {
  color: var(--m-label);
  font-size: 10px;
  font-style: normal;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  white-space: nowrap;
}
.m-shell.is-collapsed .m-side__brandtxt,
.m-shell.is-collapsed .m-side__shop,
.m-shell.is-collapsed .m-side__footlink span {
  display: none;
}

.m-side__shop {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 12px 12px 6px;
  padding: 10px 12px;
  border-radius: var(--m-r-sm);
  background: var(--m-brand-soft);
}
.m-side__shoplabel {
  color: #4b9c92;
  font-size: 10.5px;
  letter-spacing: 0.06em;
}
.m-side__shopname {
  overflow: hidden;
  color: var(--m-brand-dark);
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.m-side__scroll {
  flex: 1 1 auto;
  min-height: 0;
}
.m-side__empty {
  margin: 18px 14px;
  color: var(--m-label);
  font-size: 12.5px;
  line-height: 1.7;
}

/* 菜单：浅色 + 圆角胶囊 */
.m-menu {
  border-right: 0;
  padding: 6px 8px 10px;
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--m-muted);
  --el-menu-hover-bg-color: var(--m-line-2);
  --el-menu-active-color: var(--m-brand);
  --el-menu-item-height: 42px;
  --el-menu-sub-item-height: 38px;
}
.m-menu :deep(.el-menu-item),
.m-menu :deep(.el-sub-menu__title) {
  margin-bottom: 2px;
  border-radius: var(--m-r-sm);
  font-size: 13.5px;
}
.m-menu :deep(.el-menu-item.is-active) {
  background: var(--m-brand-soft);
  font-weight: 600;
}
.m-menu :deep(.el-sub-menu .el-menu) {
  padding-left: 0;
}
.m-menu :deep(.el-sub-menu .el-menu-item) {
  min-width: 0;
  padding-left: 42px !important;
}

.m-side__foot {
  padding: 10px 12px 14px;
  border-top: 1px solid var(--m-line-2);
}
.m-side__footlink {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: var(--m-r-sm);
  color: var(--m-muted);
  font-size: 13px;
  text-decoration: none;
  transition: var(--m-ease);
}
.m-side__footlink svg {
  width: 16px;
  height: 16px;
  flex: 0 0 auto;
}
.m-side__footlink:hover {
  background: var(--m-brand-soft);
  color: var(--m-brand);
}

/* ================= 主区 ================= */
.m-main {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
}
.m-top {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 0 0 auto;
  height: 62px;
  padding: 0 22px;
  border-bottom: 1px solid var(--m-line);
  background: var(--m-card);
}
.m-top__toggle,
.m-top__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border: 1px solid var(--m-line);
  border-radius: var(--m-r-sm);
  background: transparent;
  color: var(--m-muted);
  cursor: pointer;
  transition: var(--m-ease);
}
.m-top__toggle svg,
.m-top__icon svg {
  width: 17px;
  height: 17px;
}
.m-top__toggle:hover,
.m-top__icon:hover {
  border-color: var(--m-brand);
  background: var(--m-brand-soft);
  color: var(--m-brand);
}
.m-top__crumb {
  flex: 1 1 auto;
  min-width: 0;
}
.m-top__right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 0 0 auto;
}
.m-user {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 5px 10px 5px 5px;
  border: 1px solid var(--m-line);
  border-radius: 999px;
  cursor: pointer;
  outline: none;
  transition: var(--m-ease);
}
.m-user:hover {
  border-color: var(--m-brand);
  background: var(--m-brand-soft);
}
.m-user__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--m-brand), var(--m-brand-dark));
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}
.m-user__info {
  display: flex;
  flex-direction: column;
  gap: 0;
  line-height: 1.25;
}
.m-user__info b {
  color: var(--m-ink);
  font-size: 13px;
  font-weight: 600;
}
.m-user__info em {
  max-width: 160px;
  overflow: hidden;
  color: var(--m-label);
  font-size: 10.5px;
  font-style: normal;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.m-user__caret {
  width: 12px;
  height: 12px;
  color: var(--m-label);
}

.m-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 18px 22px 26px;
  overflow-y: auto;
}
</style>
