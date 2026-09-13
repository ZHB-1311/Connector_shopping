<template>
  <div class="container">
    <main class="container">
      <div class="ad-banner">
        <img :src="adImage" alt="广告" class="img-fluid">
      </div>

      <div class="row">
        <div class="col-lg-9">
          <ul class="nav news-tabs" id="newsTabs">
            <li class="nav-item">
              <NuxtLink class="nav-link" :class="{ active: cid === 0 }" to="/article" data-category="all">全部</NuxtLink>
            </li>
            <li v-for="c in clist" :key="c.id" class="nav-item">
              <NuxtLink class="nav-link" :class="{ active: cid === c.id }" :to="`/article?cid=${c.id}`" data-category="politics">{{ c.name }}</NuxtLink>
            </li>
          </ul>

          <div class="news-category">
            <h3 class="category-title">最新新闻</h3>

            <div v-for="a in list" :key="a.id" class="news-item">
              <div class="row">
                <div class="col-md-3">
                  <img :src="a.img" alt="新闻图片" class="news-image">
                </div>
                <div class="col-md-9">
                  <span v-if="a.pos == 1" class="news-label label-hot">置顶</span>
                  <h4><NuxtLink :to="`/article/${a.id}`">{{ a.title }}</NuxtLink></h4>
                  <div class="news-meta">
                    <span><i class="layui-icon">&#xe60e;</i> {{ a.create_time }}</span>
                    <span class="ms-3"><i class="layui-icon">&#xe756;</i> {{ a.views }}</span>
                  </div>
                  <p class="news-summary">{{ a.desc }}</p>
                </div>
              </div>
            </div>

            <div v-if="!list.length" class="no-jres">
              <div class="no-box"><span>暂无相关新闻</span></div>
            </div>

            <div class="pages-pc">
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
        </div>

        <div class="col-lg-3">
          <div class="cardx mb-4">
            <div class="input-group mb-3">
              <input v-model="word" type="text" id="word" class="form-control" placeholder="搜索内容" @keyup.enter="search">
              <button class="btn btn-primary" type="button" id="png" @click="search">搜索</button>
            </div>
          </div>

          <div class="hot-news">
            <h3 class="hot-news-title"><i class="bi bi-fire"></i> 热门新闻</h3>
            <div v-for="a in hlist" :key="a.id" class="hot-news-item">
              <NuxtLink :to="`/article/${a.id}`">{{ a.title }}</NuxtLink>
            </div>
          </div>

          <div class="hot-news">
            <h3 class="hot-news-title"><i class="bi bi-fire"></i>最新新闻</h3>
            <div v-for="a in nlist" :key="a.id" class="hot-news-item">
              <NuxtLink :to="`/article/${a.id}`">{{ a.title }}</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
usePageCss('news', 'gong')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))
const word = ref(String(route.query.word || ''))

const clist = ref<any[]>([])
const list = ref<any[]>([])
const hlist = ref<any[]>([])
const nlist = ref<any[]>([])
const adv = ref<any[]>([])
const lastPage = ref(1)

const adImage = computed(() => adv.value[0]?.pic || '/statics/home/default/image/new.jpg')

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
  try {
    const d = await apiGet<any>('/api/article/index', { cid: cid.value, page: page.value, word: word.value })
    clist.value = d.clist || []
    const p = d.list
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
    hlist.value = d.hlist || []
    nlist.value = d.nlist || []
    adv.value = d.adv || []
  } catch {
    list.value = []
  }
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
}
function search() {
  router.push({ path: '/article', query: { word: word.value } })
}
useHead({ title: '文章资讯 - 电子元器件之家' })
await load()
watch(
  () => route.query,
  () => {
    word.value = String(route.query.word || '')
    load()
  }
)
</script>
