<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-bold text-ink">插件管理</h2>
      <span class="text-sm text-ink-soft">共 {{ total }} 个插件</span>
    </div>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="p in list" :key="p.addon || p.id" class="flex flex-col rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-bold text-ink">{{ p.name || p.addon }}</h3>
            <p class="mt-1 text-xs text-ink-soft">标识：{{ p.addon }} · v{{ p.version || '1.0.0' }}</p>
          </div>
          <span class="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold"
            :class="p.status === 1 ? 'bg-success/10 text-success' : 'bg-line text-ink-soft'">
            {{ p.status === 1 ? '已安装' : '未安装' }}
          </span>
        </div>
        <p class="mt-3 line-clamp-3 flex-1 text-sm text-ink-soft">{{ p.desc || '暂无描述' }}</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button v-if="p.status !== 1" @click="act('install', p)" :disabled="busy === p.addon"
            class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-500 disabled:opacity-50">安装</button>
          <button v-else @click="act('uninstall', p)" :disabled="busy === p.addon"
            class="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-danger disabled:opacity-50">卸载</button>
          <button @click="act('pack', p)" :disabled="busy === p.addon"
            class="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-brand-600 disabled:opacity-50">打包</button>
          <button @click="act('del', p)" :disabled="busy === p.addon"
            class="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-danger disabled:opacity-50">删除</button>
        </div>
      </div>
    </div>

    <p v-if="msg" class="text-sm" :class="ok ? 'text-success' : 'text-danger'">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminGet, adminPost } from '../../api'

const list = ref([])
const total = ref(0)
const busy = ref('')
const msg = ref('')
const ok = ref(true)

async function load() {
  try {
    const d = await adminGet('/plugin/index')
    list.value = d.rows || []
    total.value = d.total || list.value.length
  } catch (e) {
    msg.value = e.message
    ok.value = false
  }
}

async function act(type, p) {
  busy.value = p.addon
  msg.value = ''
  try {
    if (type === 'pack') {
      await adminPost('/plugin/pack', { name: p.addon })
    } else {
      await adminPost('/plugin/' + type, { id: p.id, addon: p.addon })
    }
    msg.value = '操作成功'
    ok.value = true
    await load()
  } catch (e) {
    msg.value = e.message
    ok.value = false
  } finally {
    busy.value = ''
  }
}

onMounted(load)
</script>
