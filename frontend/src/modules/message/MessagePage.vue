<script setup>
// 站内消息
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const router = useRouter()
const type = ref('all')
const list = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    list.value = await api.get('/user.message/list', { type: type.value })
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function markRead(id) {
  try {
    await api.get('/user.message/markRead', { id })
  } catch (e) { /* ignore */ }
  const m = list.value.find((x) => x.id === id)
  if (m) m.is_read = 1
}

async function remove(id) {
  try {
    await api.get('/user.message/delete', { id })
    list.value = list.value.filter((x) => x.id !== id)
  } catch (e) {
    error.value = e.message
  }
}

function open(id) {
  markRead(id)
  router.push(`/message/${id}`)
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="站内消息"
      desc="订单、系统与业务通知"
      :crumbs="[{ label: '首页', to: '/' }, { label: '站内消息' }]"
    />

    <div class="container-px py-12">
      <div class="mb-6 flex gap-2">
        <button
          v-for="t in [{ v: 'all', l: '全部' }, { v: 'unread', l: '未读' }, { v: 'read', l: '已读' }]"
          :key="t.v"
          class="rounded-full px-5 py-2 text-sm font-medium transition"
          :class="type === t.v ? 'bg-brand-600 text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-ink'"
          @click="type = t.v; load()"
        >
          {{ t.l }}
        </button>
      </div>

      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!list.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        暂无消息
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="m in list"
          :key="m.id"
          class="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line"
        >
          <span class="h-2.5 w-2.5 shrink-0 rounded-full" :class="m.is_read ? 'bg-line' : 'bg-danger'" />
          <button class="min-w-0 flex-1 text-left" @click="open(m.id)">
            <p class="truncate font-medium text-ink" :class="{ 'font-semibold': !m.is_read }">{{ m.title }}</p>
            <p class="mt-0.5 truncate text-xs text-ink-soft">{{ m.txt || m.content }}</p>
            <p class="mt-1 text-xs text-ink-faint">{{ m.created_at }}</p>
          </button>
          <button class="shrink-0 rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-danger" @click="remove(m.id)">
            删除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
