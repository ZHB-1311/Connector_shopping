<script setup>
// 帮助中心：按「购物指南 / 支付配送 / 售后服务」三个资讯分类聚合
import { ref, onMounted } from 'vue'
import { IconBook2, IconCreditCard, IconShieldCheck, IconChevronRight } from '@tabler/icons-vue'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const groups = [
  { cid: 3, name: '购物指南', icon: IconBook2 },
  { cid: 4, name: '支付配送', icon: IconCreditCard },
  { cid: 5, name: '售后服务', icon: IconShieldCheck },
]

const data = ref({})
const loading = ref(true)
const error = ref('')

useReveal()

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await Promise.all(
      groups.map(async (g) => {
        try {
          const d = await api.get('/article/index', { cid: g.cid, isc: 2, word: '', page: 1 })
          const list = d.list?.data || d.data?.data || d.data || []
          return [g.cid, Array.isArray(list) ? list.slice(0, 6) : []]
        } catch {
          return [g.cid, []]
        }
      })
    )
    data.value = Object.fromEntries(res)
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="帮助中心"
      desc="购物流程、支付配送与售后服务的常见问题"
      :crumbs="[{ label: '首页', to: '/' }, { label: '帮助中心' }]"
    />

    <div class="container-px py-12">
      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <p v-else-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">
        {{ error }}
      </p>

      <div v-else class="grid gap-6 md:grid-cols-3">
        <section
          v-for="g in groups"
          :key="g.cid"
          class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-7"
        >
          <div class="flex items-center gap-3">
            <span class="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
              <component :is="g.icon" :size="22" stroke="1.7" />
            </span>
            <h3 class="text-base font-bold text-ink">{{ g.name }}</h3>
          </div>

          <ul class="mt-5 space-y-1">
            <li v-for="a in data[g.cid] || []" :key="a.id">
              <RouterLink
                :to="`/article/${a.id}`"
                class="group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-brand-50/60 hover:text-brand-600"
              >
                <span class="line-clamp-1">{{ a.title }}</span>
                <IconChevronRight :size="15" class="shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
              </RouterLink>
            </li>
            <li v-if="!(data[g.cid] || []).length" class="px-3 py-2.5 text-sm text-ink-faint">
              暂无内容
            </li>
          </ul>

          <RouterLink
            :to="`/article?cid=${g.cid}&isc=2`"
            class="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            查看全部 <IconChevronRight :size="13" />
          </RouterLink>
        </section>
      </div>
    </div>
  </div>
</template>
