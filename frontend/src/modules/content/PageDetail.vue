<script setup>
// 单页 CMS：内容由后台「系统设置 - 协议配置」维护（/admin/system → 协议）
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { IconFileText } from '@tabler/icons-vue'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()

const TYPE_MAP = {
  1: { title: '用户服务协议', desc: '请仔细阅读并确认以下服务条款' },
  2: { title: '隐私政策', desc: '我们如何收集、使用与保护您的信息' },
  3: { title: '用户协议', desc: '平台与用户的权利与义务说明' },
}

const type = ref(Number(route.params.type) || 1)
const meta = ref(TYPE_MAP[type.value] || { title: '平台协议', desc: '' })
const content = ref('')
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await api.get('/login/agreement', { type: type.value })
    content.value = d?.content || ''
    if (!content.value) error.value = '该页面暂无内容'
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

onMounted(load)
watch(
  () => route.params.type,
  (v) => {
    type.value = Number(v) || 1
    meta.value = TYPE_MAP[type.value] || { title: '平台协议', desc: '' }
    load()
  }
)
</script>

<template>
  <div>
    <PageHeader
      :title="meta.title"
      :desc="meta.desc"
      :crumbs="[{ label: '首页', to: '/' }, { label: meta.title }]"
    />

    <div class="container-px py-12">
      <div class="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-card ring-1 ring-line sm:p-10">
        <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

        <div v-else-if="error" class="flex flex-col items-center py-20 text-center">
          <span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
            <IconFileText :size="30" />
          </span>
          <p class="mt-5 text-sm text-ink-soft">{{ error }}</p>
        </div>

        <!-- 后台保存的是富文本 HTML，此处按 HTML 渲染 -->
        <div
          v-else
          class="text-sm leading-relaxed text-ink-soft [&_a]:text-brand-600 [&_a]:underline [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-ink [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-ink [&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-xl [&_li]:mb-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_table]:w-full [&_td]:border [&_td]:border-line [&_td]:p-2 [&_th]:border [&_th]:border-line [&_th]:p-2 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5"
          v-html="content"
        />
      </div>
    </div>
  </div>
</template>
