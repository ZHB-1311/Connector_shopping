<template>
  <div class="tabs-bar">
    <div v-for="t in tabs" :key="t.path" class="tab" :class="{ active: t.path === route.path }"
      @click="go(t)">
      <span class="title">{{ t.title }}</span>
      <el-icon v-if="t.closable" class="close" @click.stop="close(t)"><Close /></el-icon>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Close } from '@element-plus/icons-vue'
import { useTabsStore } from '@/store/tabs'

const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()
const tabs = computed(() => tabsStore.tabs)

function go(t) {
  if (t.path !== route.path) router.push(t.path)
}
function close(t) {
  const next = tabsStore.closeTab(t.path, route.path)
  if (next && next !== route.path) router.push(next)
}
</script>

<style scoped>
.tabs-bar { display: flex; align-items: center; gap: 6px; height: 40px; padding: 0 12px;
  background: #fff; border-bottom: 1px solid #e4e7ed; overflow-x: auto; overflow-y: hidden;
  white-space: nowrap; scrollbar-width: thin; }
.tabs-bar::-webkit-scrollbar { height: 6px; }
.tabs-bar::-webkit-scrollbar-thumb { background: #d0d3d9; border-radius: 3px; }
.tabs-bar::-webkit-scrollbar-thumb:hover { background: #b4b8c0; }
.tab { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; max-width: 180px;
  height: 28px; padding: 0 10px; font-size: 13px; color: #606266; background: #f4f4f5;
  border: 1px solid #e4e7ed; border-radius: 4px; cursor: pointer; user-select: none; }
.tab .title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tab:hover { color: #409eff; }
.tab.active { color: #fff; background: #409eff; border-color: #409eff; }
.tab .close { flex: 0 0 auto; font-size: 12px; border-radius: 50%; }
.tab .close:hover { background: rgba(0, 0, 0, 0.15); }
.tab.active .close:hover { background: rgba(255, 255, 255, 0.3); }
</style>
