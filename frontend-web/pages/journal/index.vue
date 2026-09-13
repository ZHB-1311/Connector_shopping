<template>
  <div class="journal-page">
    <div class="layout">
      <aside class="section side">
        <h2 class="section-title">期刊分类</h2>
        <ul class="cat-list">
          <li><NuxtLink to="/journal" :class="{ on: !cid }">全部</NuxtLink></li>
          <li v-for="c in clist" :key="c.id">
            <NuxtLink :to="`/journal?cid=${c.id}`" :class="{ on: cid === c.id }">{{ c.name }}<em v-if="c.count">({{ c.count }})</em></NuxtLink>
            <ul v-if="c.children?.length" class="sub">
              <li v-for="s in c.children" :key="s.id">
                <NuxtLink :to="`/journal?cid=${s.id}`" :class="{ on: cid === s.id }">{{ s.name }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
      </aside>

      <section class="section main">
        <h2 class="section-title">{{ name || '行业期刊' }}</h2>
        <div v-if="list.length" class="grid grid-4">
          <NuxtLink v-for="j in list" :key="j.id" :to="`/journal/${j.id}`" class="journal-card">
            <div class="thumb"><img :src="j.pic" :alt="j.name" /></div>
            <div class="body">
              <div class="jname">{{ j.name }}</div>
              <div class="muted">共 {{ j.count || 0 }} 款</div>
            </div>
          </NuxtLink>
        </div>
        <div v-else class="empty">暂无期刊</div>
        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const name = ref('')
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/webJournal/index', { cid: cid.value, page: page.value })
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    clist.value = d.clist || []
    name.value = d.name || ''
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}
useHead({ title: '行业期刊 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.layout { display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: start; }
.cat-list { list-style: none; margin: 0; padding: 0; }
.cat-list a { display: block; padding: 8px 10px; border-radius: var(--radius); color: var(--text-2); }
.cat-list a.on, .cat-list a:hover { background: #fff7f8; color: var(--primary); }
.cat-list em { font-style: normal; color: var(--text-3); font-size: 12px; }
.sub { list-style: none; margin: 0; padding-left: 14px; }
.journal-card { background: #fff; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.journal-card .thumb { aspect-ratio: 3/4; background: #fafafa; }
.journal-card .thumb img { width: 100%; height: 100%; object-fit: cover; }
.journal-card .body { padding: 10px; }
.jname { font-size: 13px; margin-bottom: 4px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
@media (max-width: 992px) { .layout { grid-template-columns: 1fr; } }
</style>
