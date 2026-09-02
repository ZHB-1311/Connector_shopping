<script setup>
// 报价单管理
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const router = useRouter()
const type = ref('1')
const list = ref([])
const loading = ref(true)
const error = ref('')

const statusMap = {
  0: { t: '草稿', c: 'bg-surface text-ink-soft' },
  1: { t: '待确认', c: 'bg-amber-500/10 text-amber-600' },
  2: { t: '已确认', c: 'bg-success/10 text-success' },
  3: { t: '已拒绝', c: 'bg-danger/10 text-danger' },
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await api.get('/user.quotation/list', { type: Number(type.value) })
    list.value = (d.list && Array.isArray(d.list)) ? d.list : []
  } catch (e) {
    error.value = e.message
    list.value = []
  }
  loading.value = false
}

function open(id) {
  router.push(`/quotation/${id}`)
}

async function del(id) {
  try {
    await api.get('/user.quotation/del', { id })
    load()
  } catch (e) {
    error.value = e.message
  }
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="报价单"
      desc="我的报价与收到的报价"
      :crumbs="[{ label: '首页', to: '/' }, { label: '报价单' }]"
    />

    <div class="container-px py-12">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div class="flex gap-2">
          <button
            v-for="t in [{ v: '1', l: '我的报价' }, { v: '2', l: '收到的报价' }]"
            :key="t.v"
            class="rounded-full px-5 py-2 text-sm font-medium transition"
            :class="type === t.v ? 'bg-brand-600 text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-ink'"
            @click="type = t.v; load()"
          >
            {{ t.l }}
          </button>
        </div>
        <RouterLink to="/quotation/create" class="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          新建报价单
        </RouterLink>
      </div>

      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">{{ error }}</p>

      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!list.length" class="rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line">
        暂无报价单
      </div>

      <div v-else class="space-y-3">
        <div v-for="q in list" :key="q.id" class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate font-semibold text-ink">{{ q.title || q.product_name || `报价单 #${q.id}` }}</p>
              <p class="mt-1 text-xs text-ink-faint">单号：{{ q.order_no || q.quotation_no || q.id }} · {{ q.created_at }}</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="rounded-lg px-2.5 py-1 text-xs font-medium" :class="(statusMap[q.status] || statusMap[0]).c">
                {{ (statusMap[q.status] || statusMap[0]).t }}
              </span>
              <button class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700" @click="open(q.id)">查看</button>
              <button class="rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-danger" @click="del(q.id)">删除</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
