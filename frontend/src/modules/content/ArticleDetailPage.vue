<script setup>
// 资讯文章详情
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { IconEye, IconArrowLeft } from '@tabler/icons-vue'
import { articleApi } from '../../api/shop'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const router = useRouter()
const info = ref({})
const prev = ref(null)
const next = ref(null)
const hot = ref([])
const loading = ref(true)
const error = ref('')

function fmtDate(s) {
  return (s || '').slice(0, 10)
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await articleApi.detail(route.params.id)
    info.value = d.info || {}
    // prev/next 在无值时后端返回字符串“无”
    prev.value = d.prev && d.prev.id ? d.prev : null
    next.value = d.next && d.next.id ? d.next : null
    hot.value = d.hlist || []
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

onMounted(load)
watch(() => route.params.id, load)
</script>

<template>
  <div>
    <PageHeader
      :title="info.title || '资讯详情'"
      :desc="info.desc || ''"
      :crumbs="[
        { label: '首页', to: '/' },
        { label: '行业资讯', to: '/article' },
        { label: info.title || '详情' },
      ]"
    />

    <div class="container-px py-12">
      <div class="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <button
            class="mb-5 inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-brand-600"
            @click="router.push('/article')"
          >
            <IconArrowLeft :size="16" /> 返回列表
          </button>

          <p v-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
            {{ error }}
          </p>

          <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

          <article v-else class="rounded-3xl bg-white p-8 shadow-card ring-1 ring-line">
            <h1 class="text-2xl font-bold leading-snug text-ink">{{ info.title }}</h1>
            <div class="mt-3 flex items-center gap-4 border-b border-line pb-5 text-xs text-ink-faint">
              <span>{{ fmtDate(info.create_time) }}</span>
              <span class="inline-flex items-center gap-1"><IconEye :size="14" /> {{ info.views }}</span>
            </div>
            <div
              class="prose-content mt-6 text-[15px] leading-8 text-ink-soft"
              v-html="info.content"
            ></div>

            <!-- 上一篇 / 下一篇 -->
            <div class="mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
              <RouterLink
                v-if="prev"
                :to="`/article/${prev.id}`"
                class="rounded-2xl bg-surface-2 px-5 py-4 transition-colors hover:bg-brand-50"
              >
                <p class="text-xs text-ink-faint">上一篇</p>
                <p class="mt-1 line-clamp-2 text-sm font-medium text-ink">{{ prev.title }}</p>
              </RouterLink>
              <span v-else></span>
              <RouterLink
                v-if="next"
                :to="`/article/${next.id}`"
                class="rounded-2xl bg-surface-2 px-5 py-4 text-right transition-colors hover:bg-brand-50"
              >
                <p class="text-xs text-ink-faint">下一篇</p>
                <p class="mt-1 line-clamp-2 text-sm font-medium text-ink">{{ next.title }}</p>
              </RouterLink>
            </div>
          </article>
        </div>

        <!-- 侧栏：热门资讯 -->
        <aside>
          <div class="sticky top-24 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line">
            <h3 class="mb-4 text-sm font-semibold text-ink">热门资讯</h3>
            <ul class="space-y-3">
              <li v-for="h in hot" :key="h.id">
                <RouterLink
                  :to="`/article/${h.id}`"
                  class="line-clamp-2 text-sm text-ink-soft transition-colors hover:text-brand-600"
                >
                  {{ h.title }}
                </RouterLink>
              </li>
              <li v-if="!hot.length" class="text-xs text-ink-faint">暂无热门资讯</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style>
/* 资讯正文富文本排版 */
.prose-content {
  word-break: break-word;
}
.prose-content p {
  margin: 0 0 1rem;
}
.prose-content img {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  margin: 0.5rem 0;
}
.prose-content h1,
.prose-content h2,
.prose-content h3,
.prose-content h4 {
  margin: 1.5rem 0 0.75rem;
  font-weight: 700;
  color: #1f2937;
  line-height: 1.4;
}
.prose-content a {
  color: #2563eb;
  text-decoration: underline;
}
.prose-content ul,
.prose-content ol {
  margin: 0 0 1rem 1.25rem;
  list-style: revert;
}
.prose-content blockquote {
  margin: 0 0 1rem;
  padding: 0.5rem 1rem;
  border-left: 3px solid #e5e7eb;
  color: #6b7280;
  background: #f9fafb;
  border-radius: 0 8px 8px 0;
}
</style>
