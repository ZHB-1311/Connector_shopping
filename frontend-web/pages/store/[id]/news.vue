<template>
  <div class="container">
    <!-- 左栏（旧 public/store_left.html） -->
    <div class="dual-column-section left-index">
      <div class="index-about">
        <div class="catename">诚信档案</div>
        <div class="index-cont">
          <div class="ab-name">{{ info?.name }}</div>
          <div class="ab-li"><span>店铺类型：</span>{{ Number(info?.type_id) === 2 ? '企业用户' : '个人用户' }}</div>
          <div class="ab-li">
            <span>认证模式：</span>
            <div class="mode">
              <i class="fas fa-address-card"></i>
              {{ Number(info?.type_id) === 2 ? '已核验企业营业执照' : '已实名认证' }}
            </div>
          </div>
          <div class="ab-li"><span>地址：</span>{{ info?.address }}</div>
          <div class="ab-li"><span>简介：</span>{{ info?.desc }}</div>
        </div>
      </div>

      <div class="left-cate">
        <div class="catename">产品分类</div>
        <div v-for="vo in clist" :key="vo.cate_id" class="category-card">
          <NuxtLink class="category-link" :to="`/store/${id}/product?cate_id=${vo.cate_id}`">{{ vo.name }} （{{ vo.num }}）</NuxtLink>
        </div>
      </div>

      <div class="column66">
        <div class="left-column">
          <h2 class="title888">我们的优势</h2>
          <ul class="feature-list">
            <li>
              <div class="feature-icon"><i class="fas fa-award"></i></div>
              <div><h3>品质保证</h3><p>所有产品均通过ISO9001质量体系认证，严格把控生产流程</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-cogs"></i></div>
              <div><h3>专业制造</h3><p>20年行业经验，拥有先进生产设备和专业技术团队</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-shipping-fast"></i></div>
              <div><h3>快速交付</h3><p>常规产品72小时发货，紧急订单24小时加急处理</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-headset"></i></div>
              <div><h3>专业服务</h3><p>7×24小时客服在线，一对一技术支持和售后服务</p></div>
            </li>
          </ul>
        </div>
      </div>

      <div class="column66">
        <div class="left-column">
          <h2 class="title888">联系我们</h2>
          <div class="contact-info">
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-map-marker-alt"></i></div>
              <div><h3>公司地址</h3><p>{{ info?.address }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-phone-alt"></i></div>
              <div><h3>联系电话</h3><p>{{ info?.phone || info?.tel }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-envelope"></i></div>
              <div><h3>电子邮箱</h3><p>{{ info?.email }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-clock"></i></div>
              <div><h3>工作时间</h3><p>周一至周五: 9:00 - 18:00</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右栏（旧 news.html） -->
    <div class="right-index">
      <section class="featured-section66">
        <div class="section-title66"><h2>新闻中心</h2></div>

        <template v-if="nid < 1">
          <div v-if="list.length" class="news-layout">
            <section class="news-list">
              <article v-for="vo in list" :key="vo.id" class="news-item">
                <div class="news-content">
                  <span class="news-category" style="display: none">公告通知</span>
                  <h3>
                    <NuxtLink :to="`/store/${id}/news?news-id=${vo.id}`"> {{ vo.title }}</NuxtLink>
                  </h3>
                  <p class="news-excerpt">{{ vo.desc }}</p>
                  <div class="news-meta">
                    <span><i class="far fa-calendar-alt"></i> {{ fmt(vo.create_time) }}</span>
                    <span><i class="far fa-eye"></i> {{ vo.views }}</span>
                  </div>
                </div>
              </article>
            </section>
          </div>

          <div v-if="lastPage > 1" class="news-pagination">
            <ul class="pagination">
              <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
              <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
              <li :class="{ disabled: !hasNext }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
            </ul>
          </div>
          <div v-else class="no-res">暂无新闻</div>
        </template>

        <template v-else>
          <div class="news-layout">
            <article class="new-view">
              <header class="article-header">
                <h1 class="article-title">{{ ainfo?.title }}</h1>
                <div class="article-meta">
                  <span><i class="far fa-calendar-alt"></i> 发布时间：{{ ainfo?.create_time }}</span>
                  <span><i class="far fa-eye"></i> 阅读：{{ ainfo?.views }}</span>
                </div>
              </header>

              <div class="article-content" v-html="ainfo?.content || ainfo?.desc" />

              <div class="article-navigation">
                <NuxtLink v-if="prev && prev !== '无'" class="nav-item prev" :to="`/store/${id}/news?news-id=${prev.id}`">
                  <div class="nav-label"><i class="fas fa-chevron-left"></i> 上一篇</div>
                  <div class="nav-title">{{ prev.title }}</div>
                </NuxtLink>
                <a v-else href="javascript:;" class="nav-item prev">
                  <div class="nav-label"><i class="fas fa-chevron-left"></i> 上一篇</div>
                  <div class="nav-title">无</div>
                </a>

                <NuxtLink v-if="next && next !== '无'" class="nav-item next" :to="`/store/${id}/news?news-id=${next.id}`">
                  <div class="nav-label">下一篇 <i class="fas fa-chevron-right"></i></div>
                  <div class="nav-title">{{ next.title }}</div>
                </NuxtLink>
                <a v-else href="javascript:;" class="nav-item next">
                  <div class="nav-label">下一篇 <i class="fas fa-chevron-right"></i></div>
                  <div class="nav-title">无</div>
                </a>
              </div>
            </article>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('store')
const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const nid = computed(() => Number(route.query['news-id'] || 0))
const page = computed(() => Number(route.query.page || 1))

const { data } = await useAsyncData(`store-news-${id.value}-${nid.value}-${page.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/news', { id: id.value, 'news-id': nid.value, page: page.value })
  } catch {
    return {}
  }
})

const info = computed(() => data.value?.info)
const clist = computed<any[]>(() => data.value?.clist || [])
const list = computed<any[]>(() => data.value?.list || [])
const ainfo = computed(() => (nid.value ? data.value?.ainfo : null))
const prev = computed(() => data.value?.prev)
const next = computed(() => data.value?.next)
const lastPage = computed(() => Number(data.value?.last_page || 1))
const hasNext = computed(() => page.value < lastPage.value)
const pageList = computed<number[]>(() => {
  const last = lastPage.value
  const cur = page.value
  let start = Math.max(1, cur - 2)
  const end = Math.min(last, start + 4)
  start = Math.max(1, end - 4)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
function fmt(t: string) {
  return t ? String(t).slice(0, 10) : ''
}
</script>

<style scoped>
.dual-column-section { float: left; width: 240px; margin-right: 20px; }
.right-index { overflow: hidden; }
.index-about,
.left-cate { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.catename { font-size: 16px; font-weight: 600; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 10px; }
.ab-name { font-size: 15px; font-weight: 600; margin-bottom: 8px; }
.ab-li { font-size: 13px; color: #555; line-height: 1.9; }
.ab-li > span { color: #999; }
.category-card { padding: 6px 0; font-size: 13px; }
.category-link { color: #555; }
.category-link:hover { color: var(--c-accent); }
.left-column { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.title888 { font-size: 15px; margin: 0 0 10px; }
.feature-list { list-style: none; margin: 0; padding: 0; }
.feature-list li { display: flex; gap: 10px; margin-bottom: 12px; }
.feature-list h3 { margin: 0; font-size: 14px; }
.feature-list p { margin: 2px 0 0; font-size: 12px; color: #888; }
.feature-icon { color: var(--c-accent); }
.contact-item { display: flex; gap: 10px; margin-bottom: 12px; }
.contact-item h3 { margin: 0; font-size: 14px; }
.contact-item p { margin: 2px 0 0; font-size: 12px; color: #888; }
.contact-icon { color: var(--c-accent); }
.featured-section66 { background: #fff; border-radius: var(--r-sm); padding: 18px; }
.section-title66 { border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 14px; }
.section-title66 h2 { margin: 0; font-size: 18px; }
.news-item { padding: 14px 0; border-bottom: 1px dashed #eee; }
.news-item h3 { margin: 0 0 6px; font-size: 16px; }
.news-item h3 a { color: #333; }
.news-item h3 a:hover { color: var(--c-accent); }
.news-excerpt { color: #888; font-size: 13px; margin: 0 0 8px; }
.news-meta { color: #aaa; font-size: 12px; display: flex; gap: 16px; }
.article-title { font-size: 22px; margin: 0 0 10px; }
.article-meta { color: #aaa; font-size: 12px; display: flex; gap: 16px; margin-bottom: 16px; }
.article-content { line-height: 1.9; color: #444; }
.article-content :deep(img) { max-width: 100%; }
.article-navigation { display: flex; justify-content: space-between; gap: 16px; margin-top: 24px; border-top: 1px solid #eee; padding-top: 14px; }
.nav-item { max-width: 48%; font-size: 13px; color: #555; }
.nav-label { color: #999; }
.no-res { text-align: center; color: #999; padding: 40px 0; }
@media (max-width: 992px) {
  .dual-column-section { float: none; width: 100%; margin-right: 0; }
}
</style>
