<script setup>
// 消息详情
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const msg = ref({})
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    msg.value = await api.get('/user.message/detail', { id: route.params.id })
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

async function remove() {
  try {
    await api.get('/user.message/delete', { id: route.params.id })
    router.push('/message')
  } catch (e) {
    error.value = e.message
  }
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="消息详情"
      :crumbs="[{ label: '首页', to: '/' }, { label: '站内消息', to: '/message' }, { label: '消息详情' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">{{ error }}</p>
      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>
      <div v-else class="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-card ring-1 ring-line">
        <h2 class="text-xl font-bold text-ink">{{ msg.title }}</h2>
        <p class="mt-2 text-xs text-ink-faint">{{ msg.created_at }} · 来自 {{ msg.sender_name || '系统' }}</p>
        <div class="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink" v-html="msg.content"></div>
        <div class="mt-8 flex justify-end gap-2">
          <RouterLink to="/message" class="rounded-lg bg-surface px-4 py-2 text-sm text-ink">返回</RouterLink>
          <button class="rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger hover:bg-danger/20" @click="remove">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>
