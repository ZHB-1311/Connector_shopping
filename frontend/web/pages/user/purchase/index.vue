<template>
  <div class="content_detail uc-stack">
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">求购管理</h1>
        <p class="uc-head__sub">我发布的求购信息 · 报价记录 · 回收站</p>
      </div>
      <div class="uc-head__acts">
        <span class="uc-cnt">共 {{ total }} 条</span>
        <NuxtLink class="u-btn is-primary" to="/purchase/publish">发布求购</NuxtLink>
      </div>
    </section>

    <section class="uc-card">
      <div class="pq-tabs">
        <button v-for="t in tabs" :key="t.key" class="pq-tab" :class="{ 'is-on': tab === t.key }" type="button" @click="switchTab(t.key)">
          {{ t.label }}
        </button>
      </div>

      <div class="uc-card__bd uc-card__bd--flush">
        <table v-if="list.length" class="uc-table">
          <thead>
            <tr>
              <th>标题</th>
              <th style="width: 110px">状态</th>
              <th style="width: 110px">报价</th>
              <th style="width: 170px">更新时间</th>
              <th style="width: 300px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in list" :key="p.id">
              <td>
                <NuxtLink v-if="tab !== 'recycle'" class="uc-link" :to="`/purchase/${p.id}`" :title="p.title">{{ p.title }}</NuxtLink>
                <span v-else class="uc-link is-static" :title="p.title">{{ p.title }}</span>
                <p class="pq-sub">{{ p.product_name }} · {{ p.qty }} 件 · {{ budgetText(p) }}</p>
              </td>
              <td><span class="uc-badge" :class="badgeOf(p.status)">{{ p.status_text }}</span></td>
              <td>
                <button v-if="p.quotation_count > 0" class="pq-quote" type="button" @click="openQuotes(p)">
                  收到 {{ p.quotation_count }} 份
                </button>
                <span v-else class="uc-muted">—</span>
              </td>
              <td class="uc-num uc-muted">{{ fmtTime(p.up_time) }}</td>
              <td class="uc-col-act">
                <template v-if="tab === 'recycle'">
                  <button class="u-btn" type="button" @click="act(p, 'restore')">恢复</button>
                  <button class="u-btn pq-danger" type="button" @click="forceDelete(p)">永久删除</button>
                </template>
                <template v-else>
                  <NuxtLink v-if="p.status !== 2" class="u-btn" :to="`/purchase/publish?id=${p.id}`">编辑</NuxtLink>
                  <button v-if="p.status === 1" class="u-btn" type="button" @click="act(p, 'close')">关闭</button>
                  <button v-if="p.status === 1" class="u-btn" type="button" @click="act(p, 'markDone')">标记成交</button>
                  <button v-if="[2, 3, 4].includes(Number(p.status))" class="u-btn" type="button" @click="act(p, 'reopen')">重新开放</button>
                  <button class="u-btn" type="button" @click="act(p, 'recycle')">回收站</button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-else class="uc-empty">
          <span class="uc-empty__ico">📋</span>
          <p>{{ loading ? '加载中…' : emptyText }}</p>
          <NuxtLink v-if="tab !== 'recycle'" class="u-btn" to="/purchase/publish">发布第一条求购</NuxtLink>
        </div>
      </div>

      <footer v-if="lastPage > 1" class="uc-card__ft uc-pager">
        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </footer>
    </section>

    <!-- 报价记录抽屉 -->
    <Teleport to="body">
      <div v-if="quoteFor" class="pq-mask" @click.self="quoteFor = null">
        <aside class="pq-drawer">
          <header class="pq-drawer__hd">
            <div>
              <h2>收到的报价</h2>
              <p>{{ quoteFor.title }}</p>
            </div>
            <button type="button" class="pq-drawer__close" @click="quoteFor = null">×</button>
          </header>
          <div class="pq-drawer__bd">
            <div v-if="quotesLoading" class="uc-muted">加载中…</div>
            <div v-else-if="quotes.length" class="pq-quotes">
              <article v-for="q in quotes" :key="q.id" class="pq-q">
                <div class="pq-q__hd">
                  <strong>{{ q.supplier_name || '供应商' }}</strong>
                  <span class="pq-q__amount num">¥{{ Number(q.total_amount || 0).toFixed(2) }}</span>
                </div>
                <p class="pq-q__meta">
                  联系人：{{ q.supplier_contact || '—' }} · 电话：{{ q.supplier_phone || '—' }}
                </p>
                <p class="pq-q__meta">
                  交期：{{ q.delivery_days || '—' }} 天 · 有效期：{{ q.valid_until || '—' }}
                  · {{ Number(q.tax_included) === 1 ? '含税' : '不含税' }}
                  · {{ Number(q.freight_included) === 1 ? '含运费' : '不含运费' }}
                </p>
                <p v-if="q.remarks" class="pq-q__remark">{{ q.remarks }}</p>
                <p class="pq-q__no">报价单号 {{ q.quotation_no }}</p>
              </article>
            </div>
            <div v-else class="uc-empty"><p>该需求还没有收到报价</p></div>
          </div>
        </aside>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { apiGet, apiPost } from '~/composables/useApi'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const router = useRouter()
const page = computed(() => Math.max(1, Number(route.query.page || 1)))
const tab = computed(() => String(route.query.tab || 'all'))
const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const loading = ref(false)
const quotes = ref<any[]>([])
const quotesLoading = ref(false)
const quoteFor = ref<any>(null)

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'open', label: '开放中' },
  { key: 'closed', label: '已关闭' },
  { key: 'done', label: '已成交' },
  { key: 'recycle', label: '回收站' }
]

const emptyText = computed(() => {
  if (tab.value === 'recycle') return '回收站是空的'
  if (tab.value === 'closed') return '没有已关闭的求购'
  if (tab.value === 'done') return '没有已成交的求购'
  return '暂无求购信息'
})

async function load() {
  loading.value = true
  try {
    const d: any = await apiGet('/api/webPurchase/myList', { page: page.value, limit: 10, tab: tab.value })
    list.value = d.list || []
    total.value = d.total || 0
    lastPage.value = d.last_page || 1
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function switchTab(key: string) {
  router.push({ path: '/user/purchase', query: { tab: key === 'all' ? undefined : key } })
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

async function act(p: any, action: string) {
  const labels: Record<string, string> = {
    close: '确认关闭该需求？关闭后公开列表不再可见。',
    reopen: '确认重新开放该需求？',
    recycle: '确认移入回收站？',
    restore: '确认从回收站恢复？',
    markDone: '确认标记为已成交？'
  }
  if (!confirm(labels[action] || '确认操作？')) return
  try {
    await apiPost(`/api/webPurchase/${action}`, { id: p.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}

async function forceDelete(p: any) {
  const answer = prompt('永久删除后无法恢复，将同时删除联系方式。请输入「永久删除」确认：')
  if (answer !== '永久删除') return
  try {
    await apiPost('/api/webPurchase/forceDelete', { id: p.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}

async function openQuotes(p: any) {
  quoteFor.value = p
  quotes.value = []
  quotesLoading.value = true
  try {
    const d: any = await apiGet('/api/webPurchase/quotationList', { type: 2 })
    const rows = d.list?.data || d.list || []
    quotes.value = rows.filter((q: any) => Number(q.qid) === Number(p.id))
  } catch {
    quotes.value = []
  } finally {
    quotesLoading.value = false
  }
}

function badgeOf(s: any) {
  const v = Number(s)
  if (v === 1) return 'uc-badge--ok'
  if (v === 2) return 'uc-badge--info'
  if (v === 3) return 'uc-badge--hot'
  if (v === 4) return 'uc-badge--wait'
  if (v === 9) return 'uc-badge--wait'
  return 'uc-badge--wait'
}
function budgetText(p: any) {
  const min = p.budget_min
  const max = p.budget_max
  if (min == null && max == null) return '预算面议'
  if (min != null && max != null) return `预算 ¥${min}–${max}`
  if (min != null) return `预算 ≥¥${min}`
  return `预算 ≤¥${max}`
}
function fmtTime(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const d = new Date(n * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

useHead({ title: '求购管理 - 电子元器件之家', meta: [{ name: 'robots', content: 'noindex,follow' }] })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.uc-link {
  color: var(--c-ink-2);
  font-weight: 500;
  text-decoration: none;
}
.uc-link:hover {
  color: var(--c-accent);
}
.uc-link.is-static {
  color: var(--c-muted);
}
.pq-sub {
  margin: 4px 0 0;
  color: var(--c-label);
  font-size: 12px;
  font-weight: 400;
}
.pq-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding: 12px 18px;
  border-bottom: 1px solid var(--c-line-2);
}
.pq-tab {
  padding: 6px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
}
.pq-tab.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.pq-quote {
  padding: 3px 10px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-pill);
  background: transparent;
  color: var(--c-accent);
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
}
.pq-quote:hover {
  background: var(--c-accent);
  color: #fff;
}
.pq-danger {
  border-color: var(--c-hot);
  color: var(--c-hot);
}
.pq-mask {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  justify-content: flex-end;
  background: rgba(11, 31, 51, 0.45);
}
.pq-drawer {
  display: flex;
  flex-direction: column;
  width: 520px;
  max-width: 92vw;
  height: 100%;
  background: var(--c-card);
  box-shadow: -12px 0 40px rgba(11, 31, 51, 0.2);
}
.pq-drawer__hd {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px;
  border-bottom: 1px solid var(--c-line-2);
}
.pq-drawer__hd h2 {
  margin: 0 0 4px;
  color: var(--c-ink);
  font-size: 17px;
}
.pq-drawer__hd p {
  margin: 0;
  color: var(--c-label);
  font-size: 12.5px;
}
.pq-drawer__close {
  border: 0;
  background: transparent;
  color: var(--c-label);
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}
.pq-drawer__bd {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 16px 20px;
}
.pq-quotes {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.pq-q {
  padding: 14px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
}
.pq-q__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.pq-q__hd strong {
  color: var(--c-ink);
  font-size: 14px;
}
.pq-q__amount {
  color: var(--c-price);
  font-size: 16px;
  font-weight: 700;
}
.pq-q__meta {
  margin: 8px 0 0;
  color: var(--c-muted);
  font-size: 12.5px;
  line-height: 1.7;
}
.pq-q__remark {
  margin: 8px 0 0;
  padding: 8px 10px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-ink-2);
  font-size: 12.5px;
}
.pq-q__no {
  margin: 8px 0 0;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11.5px;
}
@media (max-width: 760px) {
  .uc-card__bd--flush {
    overflow-x: auto;
  }
  .uc-table {
    min-width: 860px;
  }
}
</style>
