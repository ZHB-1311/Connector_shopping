<template>
  <div class="ar-page">
    <div class="container ar-wrap">
      <!-- 页头：栏目标题 + 后台配置的广告通栏 -->
      <header class="ar-head">
        <div class="ar-head__text">
          <h1 class="ar-head__title">新闻资讯</h1>
          <p class="ar-head__desc">行业动态、技术资料与企业消息，持续更新。</p>
        </div>
        <div v-if="adImage" class="ar-head__ad">
          <img :src="adImage" alt="资讯推荐" @error="adFail = true" />
        </div>
      </header>

      <!-- 分类标签：cid 的语义与旧版一致，0 表示全部 -->
      <nav class="ar-tabs" aria-label="资讯分类">
        <NuxtLink class="ar-tab" :class="{ 'is-active': cid === 0 }" to="/article">全部</NuxtLink>
        <NuxtLink
          v-for="c in clist"
          :key="c.id"
          class="ar-tab"
          :class="{ 'is-active': cid === c.id }"
          :to="`/article?cid=${c.id}`"
        >{{ c.name }}</NuxtLink>
      </nav>

      <div class="ar-layout">
        <!-- 主栏：骨架、失败态、空态与正常列表四选一 -->
        <main class="ar-main">
          <template v-if="loading">
            <div class="ar-skeleton">
              <div class="ar-skeleton__lead"></div>
              <div class="ar-skeleton__grid">
                <div v-for="i in 4" :key="i" class="ar-skeleton__card"></div>
              </div>
            </div>
          </template>

          <template v-else-if="failed">
            <div class="ar-state">
              <p class="ar-state__title">资讯暂时加载失败</p>
              <p class="ar-state__desc">请稍后刷新页面重试。</p>
              <button class="ar-state__btn" type="button" @click="void load()">重新加载</button>
            </div>
          </template>

          <template v-else-if="!list.length">
            <div class="ar-state">
              <p class="ar-state__title">暂无相关资讯</p>
              <p class="ar-state__desc">换个分类或关键词看看。</p>
              <NuxtLink class="ar-state__btn" to="/article">查看全部资讯</NuxtLink>
            </div>
          </template>

          <template v-else>
            <!-- 首条做导读大卡，图片直接使用接口返回的封面 -->
            <article v-if="lead" class="ar-lead">
              <NuxtLink class="ar-lead__pic" :to="`/article/${lead.id}`">
                <img :src="picOf(lead)" :alt="lead.title" @error="markImgFail(lead.id)" />
              </NuxtLink>
              <div class="ar-lead__body">
                <div class="ar-lead__labels">
                  <span v-if="lead.pos == 1" class="ar-badge">置顶</span>
                  <span v-if="cateName(lead.cate_id)" class="ar-lead__cate">{{ cateName(lead.cate_id) }}</span>
                </div>
                <h2 class="ar-lead__title">
                  <NuxtLink :to="`/article/${lead.id}`">{{ lead.title }}</NuxtLink>
                </h2>
                <p v-if="lead.desc" class="ar-lead__desc">{{ lead.desc }}</p>
                <div class="ar-meta">
                  <time>{{ lead.create_time }}</time>
                  <span>阅读 <span class="num">{{ lead.views }}</span></span>
                </div>
              </div>
            </article>

            <!-- 其余资讯按两列图文卡排列，手机端收成一列 -->
            <div class="ar-grid">
              <article v-for="l in rest" :key="l.id" class="ar-card">
                <NuxtLink class="ar-card__pic" :to="`/article/${l.id}`">
                  <img :src="picOf(l)" :alt="l.title" loading="lazy" @error="markImgFail(l.id)" />
                </NuxtLink>
                <div class="ar-card__body">
                  <div class="ar-card__labels">
                    <span v-if="l.pos == 1" class="ar-badge">置顶</span>
                    <span v-if="cateName(l.cate_id)" class="ar-card__cate">{{ cateName(l.cate_id) }}</span>
                  </div>
                  <h3 class="ar-card__title">
                    <NuxtLink :to="`/article/${l.id}`">{{ l.title }}</NuxtLink>
                  </h3>
                  <p v-if="l.desc" class="ar-card__desc">{{ l.desc }}</p>
                  <div class="ar-meta">
                    <time>{{ l.create_time }}</time>
                    <span>阅读 <span class="num">{{ l.views }}</span></span>
                  </div>
                </div>
              </article>
            </div>

            <!-- 分页：继续用 page 查询参数，保留 cid 与 word -->
            <nav v-if="lastPage > 1" class="ar-pager" aria-label="分页">
              <button class="ar-pager__btn" type="button" :disabled="page <= 1" @click="go(page - 1)">上一页</button>
              <NuxtLink
                v-for="p in pageList"
                :key="p"
                class="ar-pager__num"
                :class="{ 'is-active': p === page }"
                :to="{ query: { ...route.query, page: p } }"
              >{{ p }}</NuxtLink>
              <button class="ar-pager__btn" type="button" :disabled="page >= lastPage" @click="go(page + 1)">下一页</button>
            </nav>
          </template>
        </main>

        <!-- 侧栏：搜索、热门榜与最新发布，桌面端随页面滚动吸附 -->
        <aside class="ar-side">
          <section class="ar-search">
            <label class="ar-search__label" for="ar-search-input">站内搜索</label>
            <div class="ar-search__box" :class="{ 'is-focus': searchFocus }">
              <input
                id="ar-search-input"
                v-model="word"
                class="ar-search__input"
                type="text"
                placeholder="输入标题关键词"
                @focus="searchFocus = true"
                @blur="searchFocus = false"
                @keyup.enter="search"
              />
              <button class="ar-search__btn" type="button" @click="search">搜索</button>
            </div>
          </section>

          <section class="ar-sideblock">
            <h2 class="ar-sideblock__title">热门资讯</h2>
            <ol v-if="hlist.length" class="ar-rank">
              <li v-for="(s, i) in hlist.slice(0, 6)" :key="s.id" class="ar-rank__item">
                <span class="ar-rank__no">{{ String(i + 1).padStart(2, '0') }}</span>
                <NuxtLink class="ar-rank__link" :to="`/article/${s.id}`" :title="s.title">{{ s.title }}</NuxtLink>
              </li>
            </ol>
            <p v-else class="ar-sideblock__empty">暂无数据</p>
          </section>

          <section class="ar-sideblock">
            <h2 class="ar-sideblock__title">最新发布</h2>
            <ol v-if="nlist.length" class="ar-latest">
              <li v-for="s in nlist.slice(0, 6)" :key="s.id" class="ar-latest__item">
                <NuxtLink class="ar-latest__link" :to="`/article/${s.id}`" :title="s.title">{{ s.title }}</NuxtLink>
              </li>
            </ol>
            <p v-else class="ar-sideblock__empty">暂无数据</p>
          </section>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 本页只用站点设计令牌与自有类名，不再加载旧主题 news.css / gong.css
// 取当前路由，用于读取分类、页码和关键词参数
const route = useRoute()
// 取路由实例，用于切页与提交搜索
const router = useRouter()
// 当前分类，0 表示全部分类
const cid = computed(() => Number(route.query.cid || 0))
// 当前页码，缺省为第一页
const page = computed(() => Number(route.query.page || 1))
// 搜索框内容，与 word 查询参数双向同步
const word = ref(String(route.query.word || ''))
// 搜索框是否聚焦，焦点环画在容器上而不是 input 上
const searchFocus = ref(false)
// 列表是否正在加载，用于显示骨架屏
const loading = ref(false)
// 接口是否失败，用来区分加载失败和真的没有数据
const failed = ref(false)
// 占位封面图，接口没返回封面或图片 404 时使用
const noPic = '/statics/home/default/image/no-pic.jpg'
// 默认广告图，后台未配置广告位时使用
const defaultAd = '/statics/home/default/image/new.jpg'
// 分类列表，来自列表接口
const clist = ref<any[]>([])
// 当前页的资讯列表
const list = ref<any[]>([])
// 热门榜数据
const hlist = ref<any[]>([])
// 最新发布数据
const nlist = ref<any[]>([])
// 广告位数据，保留原有接口字段
const adv = ref<any[]>([])
// 总页数，决定分页器是否显示
const lastPage = ref(1)
// 广告图是否加载失败，失败后回退默认图
const adFail = ref(false)
// 每条资讯封面的失败标记，key 为文章 id
const imgFail = ref<Record<number, boolean>>({})
// 首条资讯作为导读大卡
const lead = computed(() => list.value[0] || null)
// 剩余资讯进入两列图文卡网格
const rest = computed(() => list.value.slice(1))
// 广告图地址优先取后台配置，失败后回退默认图
const adImage = computed(() => (!adFail.value && adv.value[0]?.pic) || defaultAd)
// 计算分页器上显示的页码，最多展示 7 个连续页码
const pageList = computed<number[]>(() => {
  // 总页数至少为 1，避免算出空数组
  const last = lastPage.value || 1
  // 当前页码，接口可能返回超出范围的页码
  const cur = page.value
  // 先以当前页往前留 3 页，让当前页靠左显示
  let start = Math.max(1, cur - 3)
  // 结束页不能超过总页数
  const end = Math.min(last, start + 6)
  // 再以结束页反推起始页，靠近末页时保持 7 个页码宽度
  start = Math.max(1, end - 6)
  // 存放最终页码的数组
  const arr: number[] = []
  // 从起始页循环到结束页
  for (let i = start; i <= end; i++) {
    // 每轮把当前页码放进数组
    arr.push(i)
  }
  // 返回给分页器渲染
  return arr
})
// 根据分类 id 找到分类名，列表接口只返回 cate_id 不返回名称
function cateName(id: number): string {
  // 在分类表里查找同 id 的分类
  const c = clist.value.find((x: any) => Number(x.id) === Number(id))
  // 找不到时返回空串，模板用 v-if 隐藏标签
  return c?.name || ''
}
// 根据封面失败标记返回实际展示的图片地址
function picOf(item: any): string {
  // 这张图加载失败过，直接返回占位图
  if (imgFail.value[item.id]) return noPic
  // 正常情况用接口返回的封面图
  return item.img || noPic
}
// 图片 404 时记住失败状态，让模板换成占位图
function markImgFail(id: number) {
  // 写入响应式对象，触发对应图片重新计算地址
  imgFail.value[id] = true
}
// 加载列表数据，SSR 首屏与客户端切页共用同一套逻辑
async function load() {
  // 每次请求前打开骨架屏
  loading.value = true
  // 每次请求前清掉上次的失败提示
  failed.value = false
  // 调列表接口，参数与旧版完全一致
  try {
    // 请求资讯列表，cid 为 0 表示全部分类
    const d = await apiGet<any>('/api/article/index', { cid: cid.value, page: page.value, word: word.value })
    // 分类标签直接来自接口，保持筛选口径不变
    clist.value = d.clist || []
    // 分页数据藏在接口的 list.data 里
    list.value = d.list?.data || []
    // 总页数决定分页器是否出现
    lastPage.value = d.list?.last_page || 1
    // 热门榜取接口返回的前几条
    hlist.value = d.hlist || []
    // 最新发布取接口返回的前几条
    nlist.value = d.nlist || []
    // 广告位数据保留，供顶部通栏使用
    adv.value = d.adv || []
  } catch {
    // 接口异常时清空列表，避免展示上一次筛选的结果
    list.value = []
    // 标记失败态，模板显示加载失败而不是暂无数据
    failed.value = true
  } finally {
    // 无论成功失败都关闭骨架屏
    loading.value = false
  }
}
// 切页时保留原有查询参数，只替换页码
function go(p: number) {
  // 越界页码直接忽略，防止接口返回空列表
  if (p < 1 || p > (lastPage.value || 1)) return
  // 用新页码生成路由，cid 与 word 从当前路由继承
  router.push({ query: { ...route.query, page: p } })
  // 切页后回到列表顶部，避免停在上一页底部
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
// 提交搜索时清掉旧页码，从第一页开始展示结果
function search() {
  // 路径保持 /article，避免生成新路由
  router.push({
    // 查询里只放关键词，旧 page 参数自然被丢弃
    query: { word: word.value }
  })
}
// 页面标题沿用旧版，避免 SEO 波动
useHead({ title: '文章资讯 - 电子元器件之家' })
// SSR 首屏直接取数，保证搜索引擎拿到完整列表
await load()
// 路由查询变化后重新取数，覆盖分类、搜索和分页
watch(
  // 只监听 query，避免 hash 变化触发多余请求
  () => route.query,
  () => {
    // 同步搜索框，防止浏览器后退时输入框与结果不一致
    word.value = String(route.query.word || '')
    // 用新参数重新加载列表
    void load()
  }
)
</script>

<style scoped>
/* ---------- 页面骨架 ---------- */
.ar-page {
  padding-bottom: 56px;
  background: var(--c-bg);
  color: var(--c-ink-2);
}
.ar-wrap {
  padding-top: 24px;
}

/* ---------- 页头 ---------- */
.ar-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 420px);
  align-items: center;
  gap: 28px;
  padding: 22px 26px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-lg);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.ar-head__title {
  margin: 0 0 8px;
  color: var(--c-ink);
  font-size: var(--fs-xl);
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
}
.ar-head__desc {
  margin: 0;
  color: var(--c-muted);
  font-size: var(--fs-sm);
  line-height: 1.6;
}
.ar-head__ad {
  overflow: hidden;
  border-radius: var(--r-md);
  background: var(--c-bg);
}
.ar-head__ad img {
  display: block;
  width: 100%;
  max-height: 132px;
  object-fit: cover;
}

/* ---------- 分类标签 ---------- */
.ar-tabs {
  display: flex;
  gap: 8px;
  margin: 20px 0 22px;
  padding-bottom: 4px;
  overflow-x: auto;
  scrollbar-width: none;
  white-space: nowrap;
}
.ar-tabs::-webkit-scrollbar {
  display: none;
}
.ar-tab {
  flex: 0 0 auto;
  padding: 8px 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: var(--fs-sm);
  text-decoration: none;
  transition: var(--ease);
}
.ar-tab:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.ar-tab.is-active {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: var(--c-card);
  font-weight: 600;
}

/* ---------- 两栏布局 ---------- */
.ar-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 24px;
  align-items: start;
}
.ar-main {
  min-width: 0;
}

/* ---------- 导读大卡 ---------- */
.ar-lead {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 24px;
  padding: 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-lg);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.ar-lead__pic {
  display: block;
  overflow: hidden;
  aspect-ratio: 16 / 10;
  border-radius: var(--r-md);
  background: var(--c-line-2);
}
.ar-lead__pic img,
.ar-card__pic img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}
.ar-lead:hover .ar-lead__pic img,
.ar-card:hover .ar-card__pic img {
  transform: scale(1.03);
}
.ar-lead__body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-width: 0;
  padding: 8px 10px 8px 0;
}
.ar-lead__labels,
.ar-card__labels {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}
.ar-badge {
  padding: 2px 10px;
  border-radius: var(--r-xs);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: var(--fs-xs);
  font-weight: 600;
}
.ar-lead__cate,
.ar-card__cate {
  color: var(--c-label);
  font-size: var(--fs-xs);
}
.ar-lead__title {
  margin: 0 0 12px;
  color: var(--c-ink);
  font-size: var(--fs-lg);
  font-weight: 700;
  line-height: 1.45;
}
.ar-lead__title a,
.ar-card__title a,
.ar-rank__link,
.ar-latest__link {
  color: inherit;
  text-decoration: none;
  transition: color 0.2s ease;
}
.ar-lead__title a:hover,
.ar-card__title a:hover,
.ar-rank__link:hover,
.ar-latest__link:hover {
  color: var(--c-accent);
}
.ar-lead__desc {
  display: -webkit-box;
  overflow: hidden;
  margin: 0 0 16px;
  color: var(--c-muted);
  font-size: var(--fs-sm);
  line-height: 1.75;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
}
.ar-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: auto;
  color: var(--c-label);
  font-size: var(--fs-xs);
}
.ar-meta .num {
  font-variant-numeric: tabular-nums;
}

/* ---------- 图文卡网格 ---------- */
.ar-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 16px;
}
.ar-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.ar-card:hover {
  border-color: var(--c-accent-light);
  box-shadow: var(--sh-hover);
}
.ar-card__pic {
  display: block;
  aspect-ratio: 16 / 9;
  background: var(--c-line-2);
}
.ar-card__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 16px 18px 18px;
}
.ar-card__title {
  margin: 0 0 10px;
  color: var(--c-ink);
  font-size: var(--fs-md);
  font-weight: 700;
  line-height: 1.5;
}
.ar-card__desc {
  display: -webkit-box;
  overflow: hidden;
  margin: 0 0 14px;
  color: var(--c-muted);
  font-size: var(--fs-sm);
  line-height: 1.7;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* ---------- 分页 ---------- */
.ar-pager {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
}
.ar-pager__btn,
.ar-pager__num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 38px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: var(--fs-xs);
  text-decoration: none;
  transition: var(--ease);
}
.ar-pager__btn:not(:disabled):hover,
.ar-pager__num:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.ar-pager__btn:disabled {
  color: var(--c-label);
  cursor: not-allowed;
}
.ar-pager__num.is-active {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: var(--c-card);
  font-weight: 600;
}

/* ---------- 侧栏 ---------- */
.ar-side {
  position: sticky;
  top: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.ar-search {
  padding: 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.ar-search__label {
  display: block;
  margin-bottom: 10px;
  color: var(--c-ink);
  font-size: var(--fs-sm);
  font-weight: 600;
}
.ar-search__box {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 42px;
  padding: 0 4px 0 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.ar-search__box.is-focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(10, 111, 214, 0.12);
}
.ar-search__box .ar-search__input:focus,
.ar-search__box .ar-search__input:focus-visible {
  outline: none;
  box-shadow: none;
}
.ar-search__input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  border: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-size: var(--fs-xs);
}
.ar-search__input::placeholder {
  color: var(--c-label);
}
.ar-search__btn {
  flex: 0 0 auto;
  height: 34px;
  padding: 0 16px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: var(--c-card);
  font-size: var(--fs-xs);
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}
.ar-search__btn:hover {
  background: var(--c-accent-dark);
}
.ar-sideblock {
  padding: 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.ar-sideblock__title {
  margin: 0 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: var(--fs-sm);
  font-weight: 700;
}
.ar-sideblock__empty {
  margin: 0;
  color: var(--c-label);
  font-size: var(--fs-xs);
  text-align: center;
}
.ar-rank,
.ar-latest {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ar-rank__item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 7px 0;
}
.ar-rank__no {
  flex: 0 0 auto;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  font-variant-numeric: tabular-nums;
  line-height: 1.6;
}
.ar-rank__item:first-child .ar-rank__no {
  color: var(--c-accent);
  font-weight: 700;
}
.ar-rank__link,
.ar-latest__link {
  display: -webkit-box;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: var(--fs-xs);
  line-height: 1.6;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}
.ar-latest__item {
  padding: 7px 0;
}

/* ---------- 骨架与空态 ---------- */
.ar-skeleton__lead {
  height: 318px;
  border-radius: var(--r-lg);
  background: linear-gradient(100deg, var(--c-line-2) 20%, var(--c-card) 42%, var(--c-line-2) 64%);
  background-size: 220% 100%;
  animation: ar-shimmer 1.4s ease-in-out infinite;
}
.ar-skeleton__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 16px;
}
.ar-skeleton__card {
  height: 260px;
  border-radius: var(--r-md);
  background: linear-gradient(100deg, var(--c-line-2) 20%, var(--c-card) 42%, var(--c-line-2) 64%);
  background-size: 220% 100%;
  animation: ar-shimmer 1.4s ease-in-out infinite;
}
@keyframes ar-shimmer {
  from { background-position: 120% 0; }
  to { background-position: -100% 0; }
}
.ar-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-lg);
  background: var(--c-card);
  text-align: center;
}
.ar-state__title {
  margin: 0 0 8px;
  color: var(--c-ink);
  font-size: var(--fs-md);
  font-weight: 700;
}
.ar-state__desc {
  margin: 0 0 22px;
  color: var(--c-muted);
  font-size: var(--fs-sm);
}
.ar-state__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  padding: 0 24px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: var(--c-card);
  font-size: var(--fs-sm);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s ease;
}
.ar-state__btn:hover {
  background: var(--c-accent-dark);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1080px) {
  .ar-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .ar-side {
    position: static;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .ar-wrap {
    padding-top: 16px;
  }
  .ar-head {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 18px;
  }
  .ar-head__ad img {
    max-height: 96px;
  }
  .ar-lead {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    padding: 12px;
  }
  .ar-lead__body {
    padding: 0 6px 6px;
  }
  .ar-grid,
  .ar-skeleton__grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .ar-skeleton__lead {
    height: 340px;
  }
  .ar-side {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ar-lead__pic img,
  .ar-card__pic img {
    transition: none;
  }
  .ar-skeleton__lead,
  .ar-skeleton__card {
    animation: none;
  }
}
</style>
