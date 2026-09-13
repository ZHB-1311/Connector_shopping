<template>
  <div class="article-page">
    <div class="layout">
      <aside class="section side">
        <h2 class="section-title">文章分类</h2>
        <ul class="cat-list">
          <li v-for="c in clist" :key="c.id">
            <NuxtLink :to="`/article?cid=${c.id}`" :class="{ on: Number(cid) === c.id }">{{ c.name }}</NuxtLink>
          </li>
        </ul>
      </aside>

      <section class="section main">
        <h2 class="section-title">文章列表</h2>
        <ul class="art-list">
          <li v-for="a in list" :key="a.id">
            <NuxtLink :to="`/article/${a.id}`" class="title">{{ a.title }}</NuxtLink>
            <span class="muted">{{ (a.create_time || '').slice(0, 10) }}</span>
          </li>
        </ul>
        <div v-if="!list.length" class="empty">暂无文章</div>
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

const clist = ref<any[]>([])
const list = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/article/index', { cid: cid.value, page: page.value })
    clist.value = d.clist || []
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}
useHead({ title: '文章资讯 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>

<style scoped>
.layout { display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: start; }
.cat-list { list-style: none; margin: 0; padding: 0; }
.cat-list li a { display: block; padding: 9px 10px; border-radius: var(--radius); color: var(--text-2); }
.cat-list li a.on, .cat-list li a:hover { background: #fff7f8; color: var(--primary); }
.art-list { list-style: none; margin: 0; padding: 0; }
.art-list li { display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-bottom: 1px dashed var(--border); }
.art-list .title { font-size: 15px; }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
@media (max-width: 992px) { .layout { grid-template-columns: 1fr; } }
</style>
