<template>
  <div class="container">
    <nav class="journal-filter-nav" aria-label="期刊分类筛选">
      <h2 class="journal-title__text">期刊分类</h2>
      <div class="clear"></div>
      <div class="journal-filter-container">
        <ul class="journal-filter-list">
          <li class="journal-filter-item" :class="{ 'journal-filter-item--active': cid < 1 }">
            <NuxtLink to="/journal" class="journal-filter-link" title="全部期刊">全部 ({{ zs }}) </NuxtLink>
          </li>
          <li v-for="c in clist" :key="c.id" class="journal-filter-item" :class="{ 'journal-filter-item--active': Number(c.id) === cid }" :data-num="c.count">
            <NuxtLink :to="`/journal?cid=${c.id}`" class="journal-filter-link" :title="`${c.name} (${c.count})`">{{ c.name }} ({{ c.count }}) </NuxtLink>
          </li>
        </ul>
      </div>
    </nav>

    <section class="journal-recommendations">
      <template v-if="cid > 0">
        <div class="header-jour-two">
          <div class="header-jour-cont-two">
            <span> {{ name }}<b>({{ ocount }})</b> </span>
            <NuxtLink to="/journal" class="journal-view-all">全部海报</NuxtLink>
          </div>
          <ul>
            <li v-for="c in conlist" :key="c.id" :class="{ cur: Number(c.id) === cid }">
              <NuxtLink :to="`/journal?cid=${c.id}`" :title="c.name">{{ c.name }} ({{ c.count }}) </NuxtLink>
            </li>
          </ul>
        </div>
        <div class="clear"></div>
      </template>
      <template v-else>
        <div class="header-jour">
          <div class="header-jour-cont">
            <span> 全部期刊 </span>
            <NuxtLink to="/journal" class="journal-view-all">全部海报</NuxtLink>
          </div>
        </div>
      </template>

      <ul class="journal-grid">
        <li v-for="(j, key) in list" :key="j.id" class="journal-card" :class="{ 'journal-card--last-in-row': (key + 1) % 7 === 0 }">
          <NuxtLink :to="`/journal/${j.id}`" class="journal-card__link">
            <figure class="journal-card__figure">
              <div class="journal-card__image-container">
                <picture>
                  <img
                    :src="j.pic"
                    :alt="`${j.name}封面`"
                    loading="lazy"
                    class="journal-card__image"
                    width="220"
                    height="300"
                    @load="onImgLoad"
                    @error="onImgError"
                  >
                </picture>
                <div class="journal-card__loader">
                  <div class="journal-spinner"></div>
                </div>
              </div>
              <figcaption class="journal-card__caption">
                <h4 class="journal-card__title">{{ j.name }}({{ j.count }})</h4>
                <p v-if="j.issn" class="journal-card__meta">ISSN: {{ j.issn }}</p>
              </figcaption>
            </figure>
          </NuxtLink>
          <span class="progress"></span>
        </li>
      </ul>

      <div v-if="!list.length" class="no-jres">
        <div class="no-box"><span>暂无期刊</span></div>
      </div>
    </section>

    <div class="pc-more-goods" style="width: 100%">
      <div v-if="lastPage > 1" class="list_pagination" id="list_pageWrp">
        <div class="pagination" id="list_pagination">
          <ul class="pagination">
            <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
            <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
            <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
          </ul>
        </div>
        <div id="numData"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('journal')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const conlist = ref<any[]>([])
const name = ref('')
const ocount = ref(0)
const zs = ref(0)
const lastPage = ref(1)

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

function onImgLoad(e: Event) {
  const img = e.target as HTMLElement
  img.closest('.journal-card__image-container')?.classList.add('loaded')
}

const noPic = '/statics/home/default/image/no-pic.jpg'
function onImgError(e: Event) {
  const img = e.target as HTMLImageElement
  if (!img.src.endsWith('no-pic.jpg')) img.src = noPic
  img.closest('.journal-card__image-container')?.classList.add('loaded')
}

// SSR/缓存图片可能在 hydration 前已加载完，load 事件不再触发；挂载后补标记
function markLoaded() {
  if (!import.meta.client) return
  document.querySelectorAll<HTMLImageElement>('.journal-card__image').forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.closest('.journal-card__image-container')?.classList.add('loaded')
    }
  })
}
onMounted(markLoaded)

async function load() {
  try {
    const d = await apiGet<any>('/api/webJournal/index', { cid: cid.value, page: page.value })
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    clist.value = d.clist || []
    conlist.value = d.conlist || []
    name.value = d.name || ''
    ocount.value = d.ocount || 0
    zs.value = d.zs || 0
  } catch {
    list.value = []
  }
  await nextTick()
  markLoaded()
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
useHead({ title: '行业期刊 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>
