<template>
  <div class="container">
    <div class="goods-cate-menu" style="margin-top:10px;position: relative; margin-bottom: 20px">
      <NuxtLink to="/">首页</NuxtLink>
      <template v-if="cateinfo?.name">
        &gt; <NuxtLink :to="`/article?cid=${cateinfo.id}`">{{ cateinfo.name }}</NuxtLink>
      </template>
      <template v-if="info?.title">&gt; <span>{{ info.title }}</span></template>
    </div>

    <div v-if="!info" class="no-jres">
      <div class="no-box"><span>文章不存在或已删除</span></div>
    </div>

    <div v-else class="_clearfix">
      <div class="l-article_mn">
        <div class="article_main">
          <article class="article">
            <header>
              <h1>{{ info?.title }}</h1>

              <div class="article_info">
                <span>
                  <i class="layui-icon">&#xe60e;</i>
                  <em>{{ info?.create_time }}</em>
                </span>
                <span>
                  <i class="layui-icon">&#xe6af;</i>
                  <em>{{ info?.views }}</em>
                </span>

                <span v-for="(t, i) in tags" :key="i">
                  <NuxtLink :to="`/article/${id}`">#{{ t }}</NuxtLink>
                </span>
              </div>
            </header>
            <div class="article_desc">{{ info?.desc }}</div>

            <div class="article_content" v-html="info?.content || ''"></div>
            <div class="clearfix" style="clear: both;"></div>
          </article>
        </div>
      </div>
      <div class="l-article_sd">
        <div class="article_sec">
          <h1>热门文章</h1>
          <ul class="article_hots">
            <li v-for="s in hotnews" :key="s.id"><NuxtLink :to="`/article/${s.id}`">{{ s.title }}</NuxtLink></li>
          </ul>
        </div>

        <div class="article_sec">
          <h1>最新文章</h1>
          <ul class="article_hots">
            <li v-for="s in newnews" :key="s.id"><NuxtLink :to="`/article/${s.id}`">{{ s.title }}</NuxtLink></li>
          </ul>
        </div>

        <div class="article_PNwrp">
          <NuxtLink v-if="isArticle(prev)" class="article_PN" :to="`/article/${prev.id}`">
            <h1>上一篇：</h1>
            <p>{{ prev.title }}</p>
          </NuxtLink>
          <a v-else class="article_PN" href="#">
            <h1>上一篇：</h1>
            <p>无</p>
          </a>

          <NuxtLink v-if="isArticle(next)" class="article_PN" :to="`/article/${next.id}`">
            <h1>下一篇：</h1>
            <p>{{ next.title }}</p>
          </NuxtLink>
          <a v-else class="article_PN" href="#">
            <h1>下一篇：</h1>
            <p>无</p>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('news', 'gong')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`article-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/article/detail', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
const cateinfo = computed(() => data.value?.cateinfo)
const prev = computed(() => data.value?.prev)
const next = computed(() => data.value?.next)
const hotnews = computed<any[]>(() => data.value?.hotnews || [])
const newnews = computed<any[]>(() => data.value?.newnews || [])
const tags = computed<any[]>(() => {
  const t = info.value?.tag
  return Array.isArray(t) ? t : []
})
function isArticle(v: any): boolean {
  return !!v && typeof v === 'object' && !!v.id
}
useHead(() => ({ title: `${info.value?.title || '文章'} - 电子元器件之家` }))
</script>
