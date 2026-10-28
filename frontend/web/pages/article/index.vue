<template>
  <div class="news-page">
    <div class="container">
      <!-- 广告横幅（与旧版一致：通栏 new.jpg，后台配置了广告则优先） -->
      <div class="ad-banner">
        <img :src="adImage" alt="广告" class="img-fluid" @error="adFail = true" />
      </div>

      <div class="row">
        <!-- 左侧内容区域 -->
        <div class="col-lg-9">
          <!-- 新闻分类标签 -->
          <ul class="nav news-tabs" id="newsTabs">
            <li class="nav-item">
              <NuxtLink class="nav-link" :class="{ active: cid === 0 }" to="/article">全部</NuxtLink>
            </li>
            <li v-for="c in clist" :key="c.id" class="nav-item">
              <NuxtLink class="nav-link" :class="{ active: cid === c.id }" :to="`/article?cid=${c.id}`">{{ c.name }}</NuxtLink>
            </li>
          </ul>

          <!-- 新闻列表 -->
          <div class="news-category">
            <h3 class="category-title">最新新闻</h3>

            <div v-for="l in list" :key="l.id" class="news-item">
              <div class="row">
                <div class="col-md-3">
                  <NuxtLink :to="`/article/${l.id}`" :title="l.title">
                    <img :src="imgFail[l.id] ? noPic : (l.img || noPic)" alt="新闻图片" class="news-image" loading="lazy" @error="imgFail[l.id] = true" />
                  </NuxtLink>
                </div>
                <div class="col-md-9">
                  <span v-if="l.pos == 1" class="news-label label-hot">置顶</span>
                  <h4><NuxtLink :to="`/article/${l.id}`">{{ l.title }}</NuxtLink></h4>
                  <div class="news-meta">
                    <span><i class="layui-icon">&#xe60e;</i> {{ l.create_time }}</span>
                    <span class="ms-3"><i class="layui-icon">&#xe756;</i> <span class="num">{{ l.views }}</span></span>
                  </div>
                  <p class="news-summary">{{ l.desc }}</p>
                </div>
              </div>
            </div>

            <div v-if="!list.length" class="news-empty">暂无相关新闻</div>

            <div v-if="lastPage > 1" class="pages-pc">
              <ul class="pagination">
                <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
                <li v-for="p in pageList" :key="p" :class="{ active: p === page }">
                  <span v-if="p === page">{{ p }}</span>
                  <a v-else href="javascript:;" @click="go(p)">{{ p }}</a>
                </li>
                <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
              </ul>
            </div>
          </div>
        </div>

        <!-- 右侧边栏 -->
        <div class="col-lg-3">
          <div class="cardx mb-4">
            <div class="input-group mb-3">
              <input v-model="word" type="text" class="form-control" placeholder="搜索内容" @keyup.enter="search" />
              <button class="btn btn-primary" type="button" @click="search">搜索</button>
            </div>
          </div>

          <!-- 热门新闻 -->
          <div class="hot-news">
            <h3 class="hot-news-title"><i class="bi bi-fire"></i> 热门新闻</h3>
            <div v-for="l in hlist" :key="l.id" class="hot-news-item">
              <NuxtLink :to="`/article/${l.id}`" :title="l.title">{{ l.title }}</NuxtLink>
            </div>
          </div>

          <!-- 最新发布 -->
          <div class="hot-news">
            <h3 class="hot-news-title"><i class="bi bi-fire"></i> 最新发布</h3>
            <div v-for="l in nlist" :key="l.id" class="hot-news-item">
              <NuxtLink :to="`/article/${l.id}`" :title="l.title">{{ l.title }}</NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('news', 'gong')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))
const word = ref(String(route.query.word || ''))

const noPic = '/statics/home/default/image/no-pic.jpg'
const clist = ref<any[]>([])
const list = ref<any[]>([])
const hlist = ref<any[]>([])
const nlist = ref<any[]>([])
const adv = ref<any[]>([])
const lastPage = ref(1)
/* 图片 404 时降级为占位图，避免破图 */
const adFail = ref(false)
const imgFail = ref<Record<number, boolean>>({})

const adImage = computed(() => (!adFail.value && adv.value[0]?.pic) || '/statics/home/default/image/new.jpg')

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

<style scoped>
/* 结构与类名对齐旧版 article/index.html，样式由 /statics/home/default/css/news.css 提供；
   这里只补旧模板没有的少量兜底样式 */
.news-page {
  padding: 20px 0 48px;
}
.news-empty {
  padding: 60px 0;
  color: #999;
  font-size: 14.5px;
  text-align: center;
}
.news-category .pagination li.disabled a {
  color: #bbb;
  pointer-events: none;
}
</style>
