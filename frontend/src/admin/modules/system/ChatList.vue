<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-bold text-ink">客服聊天</h2>
      <button @click="loadCustomers" class="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-brand-600">刷新</button>
    </div>

    <div class="grid grid-cols-1 gap-4 md:grid-cols-[20rem_1fr]">
      <!-- 客户列表 -->
      <div class="max-h-[70vh] overflow-y-auto rounded-2xl bg-white p-2 shadow-card ring-1 ring-line">
        <p v-if="!customers.length" class="p-4 text-center text-sm text-ink-soft">暂无会话</p>
        <button v-for="c in customers" :key="c.uid" @click="select(c)"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-brand-50/50"
          :class="current?.uid === c.uid ? 'bg-brand-50' : ''">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600">
            {{ (c.name || '?').slice(0, 1) }}
          </div>
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium text-ink">{{ c.name }}</div>
            <div class="truncate text-xs text-ink-soft">ID: {{ c.uid }}</div>
          </div>
          <span v-if="c.unread" class="rounded-full bg-danger px-1.5 text-xs text-white">{{ c.unread }}</span>
        </button>
      </div>

      <!-- 聊天记录 -->
      <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <p v-if="!current" class="py-20 text-center text-sm text-ink-soft">请选择左侧客户查看会话</p>
        <div v-else class="max-h-[70vh] space-y-3 overflow-y-auto">
          <div v-for="(m, i) in logs" :key="i"
            class="flex" :class="m.status === 2 ? 'justify-end' : 'justify-start'">
            <div class="max-w-[75%] rounded-2xl px-4 py-2 text-sm"
              :class="m.status === 2 ? 'bg-brand-600 text-white' : 'bg-line text-ink'">
              {{ m.content || m.msg || m.message || JSON.stringify(m) }}
              <div class="mt-1 text-[10px] opacity-60">{{ m.create_time }}</div>
            </div>
          </div>
          <p v-if="!logs.length" class="py-10 text-center text-sm text-ink-soft">暂无消息</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminGet } from '../../api'

const customers = ref([])
const current = ref(null)
const logs = ref([])

async function loadCustomers() {
  try {
    const d = await adminGet('/chat/getCustomerList?type=first')
    customers.value = Array.isArray(d) ? d : (d.rows || d.data || [])
  } catch (e) {
    customers.value = []
  }
}

async function select(c) {
  current.value = c
  logs.value = []
  try {
    const d = await adminGet('/chat/getChatLog?customer_id=' + encodeURIComponent(c.uid) + '&limit=50')
    logs.value = Array.isArray(d) ? d : (d.rows || d.data || [])
  } catch (e) {
    logs.value = []
  }
}

onMounted(loadCustomers)
</script>
