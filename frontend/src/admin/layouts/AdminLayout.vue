<script setup>
// 管理后台布局（专业后台：面包屑 + 多标签页 + 可折叠分组菜单 + 顶栏）
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  IconLayoutDashboard, IconPackage, IconClipboardList, IconBuildingFactory,
  IconLogout, IconMenu2, IconX, IconCircuitBattery, IconReceipt, IconCoin, IconCash,
  IconUsers, IconBuildingStore, IconFileText, IconSettings, IconTruckDelivery,
  IconBox, IconTruck, IconPhoto, IconPlug, IconMessageCircle, IconFileImport,
  IconChevronDown, IconChevronRight, IconMaximize, IconHome,
} from '@tabler/icons-vue'
import { crudRegistry, crudGroups } from '../modules/crud/registry'

const route = useRoute()
const router = useRouter()
const sidebarOpen = ref(false)
const collapsedGroups = ref({})

const iconMap = {
  IconLayoutDashboard, IconPackage, IconClipboardList, IconBuildingFactory,
  IconReceipt, IconCoin, IconCash, IconUsers, IconBuildingStore, IconFileText,
  IconSettings, IconTruckDelivery, IconBox, IconTruck, IconPhoto,
  IconPlug, IconMessageCircle, IconFileImport,
}

// 固定导航
const fixedNav = [
  { to: '/dashboard', label: '仪表盘', icon: 'IconLayoutDashboard' },
  { to: '/order', label: '订单管理', icon: 'IconReceipt' },
  { to: '/refund', label: '退款管理', icon: 'IconCoin' },
  { to: '/finance', label: '财务中心', icon: 'IconCash' },
  { to: '/user', label: '用户管理', icon: 'IconUsers' },
  { to: '/seller', label: '商家管理', icon: 'IconBuildingStore' },
  { to: '/content', label: '内容管理', icon: 'IconFileText' },
  { to: '/system', label: '系统设置', icon: 'IconSettings' },
  { to: '/plugin', label: '插件管理', icon: 'IconPlug' },
  { to: '/chat', label: '客服聊天', icon: 'IconMessageCircle' },
  { to: '/log', label: '系统日志', icon: 'IconClipboardList' },
  { to: '/goods-import', label: '商品导入', icon: 'IconFileImport' },
  { to: '/logistics', label: '物流管理', icon: 'IconTruckDelivery' },
]

// 分组导航（通用 CRUD 实体）
const groupNav = crudGroups.map(g => ({
  title: g.title,
  icon: g.icon,
  items: g.items.map(it => {
    const isObj = typeof it === 'object'
    const k = isObj ? it.k : it
    return { to: isObj ? it.r : '/crud/' + it, label: crudRegistry[k].title }
  }),
}))
groupNav.forEach(g => { if (!(g.title in collapsedGroups.value)) collapsedGroups.value[g.title] = true })

// 面包屑
const titleMap = {
  dashboard: '仪表盘', goods: '商品管理', order: '订单管理', refund: '退款管理',
  finance: '财务中心', user: '用户管理', seller: '商家管理', content: '内容管理',
  system: '系统设置', logistics: '物流管理', plugin: '插件管理', chat: '客服聊天',
  log: '系统日志', 'goods-import': '商品导入', journal: '期刊日志', purchase: '采购需求',
  supply: '供应信息', goodsadv: '商品广告', quality: '质检管理', attachment: '附件管理',
  message: '消息管理', sitemap: '站点地图',
}
const breadcrumbs = computed(() => {
  const p = route.path
  if (p === '/dashboard') return [{ label: '首页' }, { label: '仪表盘' }]
  const name = route.name
  const label = (name && titleMap[name]) || (p.startsWith('/crud/') ? crudRegistry[p.split('/')[2]]?.title : '管理后台')
  const isCrud = p.startsWith('/crud/')
  const group = isCrud ? groupNav.find(g => g.items.some(it => it.to === p)) : null
  return [
    { label: '首页', to: '/dashboard' },
    ...(group ? [{ label: group.title }] : []),
    { label: label || '管理' },
  ]
})
const currentTitle = computed(() => breadcrumbs.value[breadcrumbs.value.length - 1].label)

// 多标签页（打开的页面）
const tabs = ref([])
const addTab = (p, label) => {
  if (!p || p === '/login') return
  if (!tabs.value.some(t => t.to === p)) tabs.value.push({ to: p, label })
}
const closeTab = (t) => {
  const i = tabs.value.findIndex(x => x.to === t.to)
  if (i === -1) return
  tabs.value.splice(i, 1)
  if (route.path === t.to && tabs.value.length) router.push(tabs.value[Math.max(0, i - 1)].to)
  if (!tabs.value.length) router.push('/dashboard')
}
watch(() => route.path, p => addTab(p, currentTitle.value), { immediate: true })

const adminName = computed(() => localStorage.getItem('admin_name') || '管理员')
function logout() {
  localStorage.removeItem('admin_token')
  localStorage.removeItem('admin_name')
  router.push('/login')
}
function fullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen()
  else document.exitFullscreen()
}
</script>

<template>
  <div class="flex min-h-screen">
    <!-- 侧边栏 -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="-translate-x-full" enter-to-class="translate-x-0"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0" leave-to-class="-translate-x-full"
    >
      <aside v-if="sidebarOpen"
        class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-ink text-white/70 lg:static lg:z-auto lg:translate-x-0 lg:transition-none">
        <!-- Logo -->
        <div class="flex h-16 shrink-0 items-center gap-2.5 border-b border-white/10 px-5">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow">
            <IconCircuitBattery :size="20" stroke="1.8" class="text-white" />
          </span>
          <span class="text-base font-bold tracking-tight text-white">元器件供应链</span>
          <button class="ml-auto text-white/50 lg:hidden" @click="sidebarOpen = false"><IconX :size="20" /></button>
        </div>

        <!-- 菜单 -->
        <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <RouterLink v-for="m in fixedNav" :key="m.to" :to="m.to"
            class="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all hover:bg-white/10 hover:text-white"
            active-class="!bg-brand-600/90 !text-white shadow-glow">
            <component :is="iconMap[m.icon]" :size="18" stroke="1.8" />
            {{ m.label }}
          </RouterLink>

          <!-- 分组（可折叠） -->
          <div v-for="g in groupNav" :key="g.title" class="mt-1">
            <button @click="collapsedGroups[g.title] = !collapsedGroups[g.title]"
              class="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-white/60 transition-colors hover:bg-white/10 hover:text-white">
              <component :is="iconMap[g.icon]" :size="18" stroke="1.8" />
              {{ g.title }}
              <span class="ml-auto"><IconChevronDown v-if="collapsedGroups[g.title]" :size="14" /><IconChevronRight v-else :size="14" /></span>
            </button>
            <div v-show="collapsedGroups[g.title]" class="mt-0.5 space-y-0.5 pl-4">
              <RouterLink v-for="it in g.items" :key="it.to" :to="it.to"
                class="flex items-center gap-2 rounded-lg px-4 py-2 pl-6 text-sm font-medium text-white/55 transition-all hover:bg-white/10 hover:text-white"
                active-class="!bg-brand-600/90 !text-white shadow-glow">
                <span class="h-1.5 w-1.5 rounded-full bg-white/30" />
                {{ it.label }}
              </RouterLink>
            </div>
          </div>
        </nav>

        <!-- 底部用户 -->
        <div class="border-t border-white/10 p-4">
          <div class="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600/80 text-sm font-bold text-white">{{ adminName.charAt(0) }}</span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-white">{{ adminName }}</p>
              <p class="text-xs text-white/40">系统管理员</p>
            </div>
            <button @click="logout" title="退出登录" class="text-white/50 transition-colors hover:text-danger"><IconLogout :size="18" /></button>
          </div>
        </div>
      </aside>
    </Transition>
    <div v-if="sidebarOpen" class="fixed inset-0 z-30 bg-ink/50 lg:hidden" @click="sidebarOpen = false" />

    <!-- 主区 -->
    <div class="flex min-w-0 flex-1 flex-col">
      <!-- 顶栏 -->
      <header class="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white/90 px-5 backdrop-blur">
        <button class="lg:hidden" @click="sidebarOpen = true"><IconMenu2 :size="22" /></button>
        <nav class="hidden items-center gap-1.5 text-sm text-ink-faint md:flex">
          <RouterLink v-for="(b, i) in breadcrumbs" :key="i" :to="b.to || ''"
            class="flex items-center gap-1.5 transition-colors hover:text-brand-600"
            :class="{ 'text-ink font-semibold': i === breadcrumbs.length - 1 }">
            <IconHome v-if="i === 0" :size="14" />
            {{ b.label }}
            <IconChevronRight v-if="i < breadcrumbs.length - 1" :size="13" class="text-ink-faint/60" />
          </RouterLink>
        </nav>
        <h1 class="text-base font-bold tracking-tight text-ink md:hidden">{{ currentTitle }}</h1>
        <div class="ml-auto flex items-center gap-2">
          <button @click="fullscreen" title="全屏" class="rounded-lg p-2 text-ink-soft transition-colors hover:bg-surface-2 hover:text-brand-600"><IconMaximize :size="17" /></button>
          <span class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-600 ring-1 ring-brand-100">{{ adminName }}</span>
          <button @click="logout" title="退出" class="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:text-danger">
            <IconLogout :size="15" /> 退出
          </button>
        </div>
      </header>

      <!-- 标签页 -->
      <div v-if="tabs.length" class="flex h-10 shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-white px-4">
        <button v-for="t in tabs" :key="t.to" @click="router.push(t.to)"
          class="group flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-colors"
          :class="route.path === t.to ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-surface-2'">
          {{ t.label }}
          <span @click.stop="closeTab(t)" class="opacity-50 transition-opacity hover:opacity-100"><IconX :size="13" /></span>
        </button>
      </div>

      <main class="flex-1 overflow-auto p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>
