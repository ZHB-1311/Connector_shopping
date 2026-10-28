<template>
  <div class="spr">
    <!-- 分类筛选 -->
    <section class="spr-card">
      <header class="spr-card__hd">
        <h2 class="u-section-title">产品中心</h2>
        <span class="spr-card__hint">共 <b class="num">{{ total }}</b> 款产品</span>
      </header>

      <div class="spr-filter">
        <NuxtLink class="spr-chip" :class="{ 'is-on': cid === 0 }" :to="`/store/${id}/product${wdQuery}`">全部</NuxtLink>
        <template v-for="c in clist" :key="c.cate_id">
          <NuxtLink
            class="spr-chip"
            :class="{ 'is-on': cid === Number(c.cate_id) }"
            :to="`/store/${id}/product?cate_id=${c.cate_id}${wdParam}`"
            :title="c.name"
          >{{ c.name }} <em class="num">{{ c.num }}</em></NuxtLink>
          <NuxtLink
            v-for="s in (c.children || [])"
            :key="s.cate_id"
            class="spr-chip spr-chip--sub"
            :class="{ 'is-on': cid === Number(s.cate_id) }"
            :to="`/store/${id}/product?cate_id=${s.cate_id}${wdParam}`"
            :title="s.name"
          >{{ s.name }} <em class="num">{{ s.num }}</em></NuxtLink>
        </template>
      </div>

      <div class="spr-toolbar">
        <form class="spr-srh" @submit.prevent="doSearch">
          <span class="spr-srh__ico">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          </span>
          <input v-model="keyword" class="spr-srh__input" type="text" maxlength="100" placeholder="输入产品名称 / 型号" @keyup.enter="doSearch" />
          <button class="spr-srh__btn" type="submit">搜索</button>
        </form>

      </div>

      <p v-if="wd" class="spr-wd">
        搜索「<b>{{ wd }}</b>」的结果 <NuxtLink :to="`/store/${id}/product`">清除</NuxtLink>
      </p>
    </section>

    <!-- 产品列表 -->
    <section class="spr-card">
      <div v-if="list.length" class="pt-grid">
        <ProductTile v-for="g in list" :key="g.id" :goods="g" />
      </div>

      <p v-else class="spr-empty">没有找到符合条件的产品</p>

      <nav v-if="lastPage > 1" class="list_pagination">
        <ul class="pagination">
          <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
          <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
          <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
        </ul>
      </nav>
    </section>
  </div>
</template>

<script setup lang="ts">
// 品牌专区/行业期刊仅 管理员(group_id=1)/运维(2) 可见
definePageMeta({ middleware: 'staff' })

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))
const cid = computed(() => Number(route.query.cate_id || 0))
const wd = computed(() => String(route.query.wd || ''))

const keyword = ref(wd.value)

const list = ref<any[]>([])
const clist = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)

const wdParam = computed(() => (wd.value ? `&wd=${encodeURIComponent(wd.value)}` : ''))
const wdQuery = computed(() => (wd.value ? `?wd=${encodeURIComponent(wd.value)}` : ''))

const pageList = computed<number[]>(() => {
  const last = lastPage.value || 1
  const cur = page.value
  let start = Math.max(1, cur - 3)
  const end = Math.min(last, start + 6)
  start = Math.max(1, end - 6)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})


async function load() {
  keyword.value = wd.value
  try {
    const d = await apiGet<any>('/api/webStore/product', {
      id: id.value,
      page: page.value,
      limit: 30,
      cid: cid.value,
      wd: wd.value || undefined
    })
    clist.value = d.clist || []
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    total.value = p?.total ?? list.value.length
  } catch {
    list.value = []
    clist.value = []
    total.value = 0
  }
}

function doSearch() {
  router.push({ query: { ...route.query, wd: keyword.value || undefined, page: undefined } })
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

await load()
watch(() => route.query, load)
</script>

<style scoped>
.spr {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.spr-card {
  padding: 22px 24px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.spr-card__hd {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--c-line-2);
}
.spr-card__hd .u-section-title {
  font-size: 18.5px;
  padding-left: 12px;
}
.spr-card__hd .u-section-title::before {
  width: 3px;
  height: 18px;
}
.spr-card__hint {
  margin-left: auto;
  color: var(--c-label);
  font-size: 13px;
}
.spr-card__hint b {
  color: var(--c-price);
  font-size: 14.5px;
}

/* ---------- 分类筛选 ---------- */
.spr-filter {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.spr-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 220px;
  padding: 6px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: 13.5px;
  text-decoration: none;
  transition: var(--ease);
}
.spr-chip em {
  color: var(--c-label);
  font-size: 12px;
  font-style: normal;
}
.spr-chip:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.spr-chip.is-on {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.spr-chip.is-on em {
  color: rgba(255, 255, 255, 0.8);
}
.spr-chip--sub {
  padding: 4px 12px;
  border-style: dashed;
  font-size: 13px;
}

/* ---------- 工具条 ---------- */
.spr-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.spr-srh {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1 1 300px;
  max-width: 420px;
  height: 40px;
  padding: 0 4px 0 38px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  transition: var(--ease);
}
.spr-srh:hover {
  border-color: #bcd6f0;
}
.spr-srh:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.spr-srh__ico {
  position: absolute;
  left: 14px;
  display: inline-flex;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.spr-srh__ico svg {
  width: 100%;
  height: 100%;
}
.spr-srh__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--c-ink);
  font-family: inherit;
  font-size: 13.5px;
}
.spr-srh__btn {
  flex: 0 0 auto;
  height: 32px;
  padding: 0 18px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.spr-srh__btn:hover {
  background: var(--c-accent-dark);
}
.spr-empty {
  margin: 0;
  padding: 70px 0;
  color: var(--c-label);
  font-size: 14px;
  text-align: center;
}

@media (max-width: 760px) {
  .spr-card {
    padding: 16px;
  }
  .spr-srh {
    max-width: none;
  }
}
</style>
