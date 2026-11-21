<template>
  <div class="container bt-page">
    <!-- 页头 -->
    <header class="bt-head">
      <div class="bt-head__main">
        <h1 class="bt-head__title">连接器黄页</h1>
        <p class="bt-head__sub">汇聚全球优质连接器原厂品牌授权 · 优品现货 · 一站直采</p>
      </div>
      <!-- 页头统计：对齐品牌专区 .st-hero__stats 的三列数字，数据来自 /api/webHotBrand/index -->
      <ul class="bt-head__stats">
        <li><b class="num">{{ hotBrands.length }}</b><span>热门推荐</span></li>
        <li><b class="num">{{ letters.length }}</b><span>品牌分组</span></li>
        <li><b class="num">{{ totalNum }}</b><span>入住品牌</span></li>
      </ul>
    </header>

    <!-- 热门品牌：自动轮播，每页 30 个纯 logo；底部圆点只指示当前页（点一下也能跳页） -->
    <section v-if="!keyword && hotBrands.length" class="bt-hot" @mouseenter="hotPause" @mouseleave="hotPlay">
      <h2 class="bt-hot__ttl">热门推荐</h2>
      <div class="bt-hot__viewport">
        <div class="bt-hot__track" :style="{ transform: `translateX(-${hotPage * 100}%)` }">
          <div v-for="(pg, pi) in hotPagesList" :key="pi" class="bt-hot__page">
            <a
              v-for="b in pg"
              :key="b.id"
              class="bt-hot__card"
              :href="b.link || 'javascript:;'"
              :target="b.link ? '_blank' : undefined"
              rel="noopener noreferrer nofollow"
              :title="b.name"
            >
              <img v-if="b.logo" :src="b.logo" :alt="b.name" loading="lazy" />
              <em v-else>{{ initials(b.name) }}</em>
            </a>
          </div>
        </div>
      </div>
      <div v-if="hotPages > 1" class="bt-hot__dots">
        <span
          v-for="p in hotPages"
          :key="p"
          class="bt-hot__dot"
          :class="{ 'is-on': hotPage === p - 1 }"
          @click="hotPage = p - 1"
        />
      </div>
    </section>

    <!-- 字母导航 + 搜索：同一行，搜索框贴右；v-if 只挂在 nav 上，字母没数据时搜索框仍可用 -->
    <div class="bt-bar">
      <nav v-if="letters.length" class="bt-letters" aria-label="品牌首字母">
        <a
          v-for="l in letters"
          :key="l"
          href="javascript:;"
          class="bt-letters__item"
          :class="{ 'is-on': activeLetter === l, 'is-off': !(alist[l] && alist[l].length) }"
          @click="jump(l)"
        >{{ l }}</a>
      </nav>
      <div class="bt-head__search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
        <input v-model="keyword" type="text" placeholder="搜索品牌名称 / 英文名" />
        <button v-if="keyword" type="button" aria-label="清空" @click="keyword = ''">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </div>
    </div>

    <!-- 品牌分区 -->
    <section v-for="l in visibleLetters" :id="`bt-${l}`" :key="l" class="bt-sec" :style="{ '--lc': letterColor(l) }">
      <h2 class="bt-sec__ttl">
        <span class="bt-sec__letter">{{ l }}</span>
        <span class="bt-sec__count num">{{ filtered(l).length }}</span>
      </h2>
      <div class="bt-sec__grid">
        <a
          v-for="b in filtered(l)"
          :key="b.id"
          class="bt-brand"
          :href="b.link"
          target="_blank"
          rel="noopener noreferrer nofollow"
          :title="b.name"
        >
          <span class="bt-brand__dot" />
          <span class="bt-brand__name">{{ b.name }}</span>
        </a>
      </div>
    </section>

    <div v-if="!loading && !hitCount" class="bt-empty">
      <p>{{ keyword.trim() ? '没有匹配的品牌，换个关键词试试' : '品牌数据准备中，请稍后再来看看' }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('brand')
useHead({ title: '连接器黄页 - 电子元器件之家' })

// 品牌分区数据：sp_hot_brand（/api/webHotBrand/index），每个品牌自带公司链接，点击直达
const { data, pending } = await useAsyncData('store-type', async () => {
  try {
    return await apiGet<any>('/api/webHotBrand/index')
  } catch {
    return {}
  }
})

const loading = computed(() => pending.value)
const letters = computed<string[]>(() => data.value?.letters || [])
const alist = computed<Record<string, any[]>>(() => data.value?.alist || {})
// 装修块后台数据（position=2=热门推荐）：优先用它覆盖，没有再回退接口 hot
const { data: decoHot } = await useAsyncData('store-type-deco', async () => {
  try {
    return await apiGet<any>('/api/webDecoration/index?position=2')
  } catch {
    return { list: [] }
  }
})
// 热门推荐：优先后台「Logo墙管理」的 position=2 数据；为空才回退 /api/webHotBrand 的 hot
const hotBrands = computed<any[]>(() => {
  const deco = decoHot.value?.list || []
  if (deco.length) {
    // 把装修块字段映射成模板要的 {id,name,link,logo}；链接去空格，空串由模板兜底成不可点
    return deco.map((d: any) => ({
      // 装修行 id，仅作 v-for key
      id: d.id,
      // 品牌名，用于 title/首字母兜底
      name: d.name,
      // 点击跳转链接，可能为空
      link: String(d.target_url || '').trim(),
      // logo 图地址，加载失败时模板显示首字母
      logo: d.pic_url
    }))
  }
  return data.value?.hot || []
})

// totalNum：页头「收录品牌」总数——优先取接口 total，旧接口没该字段时按字母分组累加兜底
const totalNum = computed<number>(() => {
  // 把接口总数转成数字，接口异常或字段缺失时按 0 处理，避免模板显示 undefined
  const t = Number(data.value?.total || 0)
  // 大于 0 说明是新接口，直接返回，不必再遍历全量品牌分组数据
  if (t > 0) {
    // 后端统计值原样交给模板展示，导入新品牌后会自动变化
    return t
  }
  // 兜底：遍历 alist 的每个字母分组，把各组条数累加成总数
  return Object.values(alist.value).reduce((n, arr) => n + (arr as any[]).length, 0)
})

// —— 热门轮播：每页 18 个（6 列 × 3 行），与一排 6 个的网格匹配，页高不变 ——
const HOT_PER_PAGE = 18
const hotPage = ref(0)
const hotPages = computed(() => Math.max(1, Math.ceil(hotBrands.value.length / HOT_PER_PAGE)))
// hotPagesList：把热门品牌按每页 30 个切成数组，轨道一次渲染一屏
const hotPagesList = computed<any[][]>(() => {
  const out: any[][] = []
  for (let i = 0; i < hotBrands.value.length; i += HOT_PER_PAGE) out.push(hotBrands.value.slice(i, i + HOT_PER_PAGE))
  return out
})
// hotGo：翻到下一页（step=1）或上一页（step=-1），到末尾绕回第一页
function hotGo(step: number) {
  const n = hotPages.value
  hotPage.value = (hotPage.value + step + n) % n
}
// hotPlay：启动自动轮播（每 4 秒翻一页）；已启动或只有一页时直接返回
function hotPlay() {
  if (hotTimer || hotPages.value < 2) return
  hotTimer = setInterval(() => hotGo(1), 4000)
}
// hotPause：清掉自动轮播定时器（鼠标移入暂停、组件卸载时调用）
function hotPause() {
  if (hotTimer) {
    clearInterval(hotTimer)
    hotTimer = null
  }
}
let hotTimer: ReturnType<typeof setInterval> | null = null
onMounted(hotPlay)
onBeforeUnmount(hotPause)

const keyword = ref('')
const activeLetter = ref('A')

// initials：取公司名前两个字符做角标，万一某条没有图时兜底
function initials(name: string): string {
  const s = String(name || '').trim()
  return s ? s.slice(0, 2).toUpperCase() : '?'
}
/* 按首字母给分区/品牌上色，区分不同字母（对齐 test 站的颜色区分） */
const LETTER_COLORS = [
  '#0a6fd6', '#12b76a', '#f79009', '#7c5cd6', '#e5484d',
  '#0ea5b7', '#d946ef', '#f43f5e', '#2563eb', '#65a30d'
]
function letterColor(l: string): string {
  const i = letters.value.indexOf(l)
  return LETTER_COLORS[(i < 0 ? 0 : i) % LETTER_COLORS.length]
}
function match(b: any): boolean {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return true
  return String(b.name || '').toLowerCase().includes(k) || String(b.enname || '').toLowerCase().includes(k)
}
function filtered(l: string): any[] {
  return (alist.value[l] || []).filter(match)
}
const visibleLetters = computed<string[]>(() => {
  if (keyword.value.trim()) return letters.value.filter((l) => filtered(l).length)
  return letters.value
})
const hitCount = computed(() =>
  Object.values(alist.value).reduce((n, arr) => n + (arr as any[]).filter(match).length, 0)
)

function jump(l: string) {
  activeLetter.value = l
  if (!import.meta.client) return
  const el = document.getElementById(`bt-${l}`)
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 120, behavior: 'smooth' })
}

watch(keyword, (v) => {
  if (!v.trim()) activeLetter.value = 'A'
})
</script>

<style scoped>
.bt-page {
  padding-top: 18px;
  padding-bottom: 40px;
}

/* 页头 */
.bt-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding: 6px 2px 20px;
}
/* 页头统计数字：沿用品牌专区的三列排版，但本页是浅底，数字改主色、分隔线用浅灰 */
.bt-head__stats {
  display: flex;
  align-items: stretch;
  margin: 0;
  padding: 0;
  list-style: none;
}
.bt-head__stats li {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 18px;
  border-left: 1px solid var(--c-line);
}
.bt-head__stats li:first-child {
  padding-left: 0;
  border-left: 0;
}
.bt-head__stats b {
  color: var(--c-accent);
  font-family: var(--font-mono);
  font-size: 24.5px;
  font-weight: 700;
  line-height: 1.1;
}
.bt-head__stats span {
  color: var(--c-label);
  font-size: 12.5px;
}
.bt-head__title {
  margin: 0;
  color: var(--c-ink);
  font-size: 26.5px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.bt-head__sub {
  margin: 8px 0 0;
  color: var(--c-label);
  font-size: 14px;
}
.bt-head__search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 0 0 232px;
  width: 232px;
  height: 36px;
  padding: 0 12px;
  border: 1.5px solid var(--c-line);
  border-radius: var(--r-pill);
  background: #fff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.bt-head__search:hover {
  border-color: #bcd6f0;
}
/* 聚焦态交给胶囊容器：边框转主色 + 4px 外环（与 AppHeader 的 .hd-search、分类页 .ct-search 同一套写法） */
.bt-head__search:focus-within {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 4px rgba(10, 111, 214, 0.1);
}
.bt-head__search:focus-within svg {
  color: var(--c-accent);
}
.bt-head__search svg {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  color: var(--c-label);
}
.bt-head__search input {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  padding: 0 8px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-size: 14px;
}
/* 输入框自身要清掉全局焦点环：main.css 的 .site input:focus-visible{outline:2px} 与
   token-bridge.css 的 .site input:focus{box-shadow:0 0 0 3px 淡蓝}，
   否则会在胶囊内部画出一圈贴边方框，正好顶到右侧清空按钮。
   本文件是 <style scoped>，选择器自带 [data-v-*]，特异性 (0,3,1) 压得过全局的 (0,2,1) */
.bt-head__search input:focus,
.bt-head__search input:focus-visible {
  outline: none;
  box-shadow: none;
}
.bt-head__search button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 0;
  border-radius: 50%;
  background: var(--c-line-2);
  color: var(--c-muted);
  cursor: pointer;
}
.bt-head__search button svg {
  width: 12px;
  height: 12px;
}

/* 热门推荐 */
.bt-hot {
  padding: 18px 20px 20px;
  margin-bottom: 18px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, #f3f8ff, #eef4ff);
  border: 1px solid var(--c-accent-soft);
}
.bt-hot__ttl {
  margin: 0 0 14px;
  color: var(--c-ink);
  font-size: 15.5px;
  font-weight: 700;
}
/* 热门轮播：每页 30 个 logo，桌面 10 列 × 3 行，窄屏 5 列 × 6 行 */
/* 上下左右各留 4px，避免卡片 hover 上浮时被裁掉 */
.bt-hot__viewport {
  overflow: hidden;
  padding: 4px;
  margin: -4px;
}
.bt-hot__track {
  display: flex;
  transition: transform 0.45s var(--ease, ease);
}
.bt-hot__page {
  display: grid;
  flex: 0 0 100%;
  /* 一排 6 个，与热门店铺/热门品牌页的展示口径统一 */
  grid-template-columns: repeat(6, minmax(0, 1fr));
  grid-auto-rows: 74px;
  gap: 10px;
}
.bt-hot__card {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: var(--r-sm);
  background: #fff;
  text-decoration: none;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.bt-hot__card img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.bt-hot__card em {
  color: var(--c-accent);
  font-size: 14px;
  font-style: normal;
  font-weight: 700;
}
.bt-hot__card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(10, 111, 214, 0.16);
}
.bt-hot__dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 14px;
}
/* 圆点是 span，必须 inline-block 才吃宽高（button 默认就不是 inline） */
.bt-hot__dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: var(--c-line);
  cursor: pointer;
  transition: width 0.2s ease, background 0.2s ease;
}
.bt-hot__dot.is-on {
  width: 18px;
  background: var(--c-accent);
}

/* 字母导航 + 搜索外壳：独占一行；吸顶、白底、阴影从 .bt-letters 移到这里，
   否则内层 nav 吸顶时会脱离外壳背景，滚动中搜索框与白底错位 */
.bt-bar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  margin-bottom: 18px;
  border-radius: var(--r-md);
  background: rgba(255, 255, 255, 0.94);
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
  backdrop-filter: saturate(1.6) blur(10px);
}
/* 字母排布：吃满剩余宽度；容器不够宽时字母自动换行，不会挤扁右侧搜索框 */
.bt-letters {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.bt-letters__item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.18s ease, color 0.18s ease;
}
.bt-letters__item:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.bt-letters__item.is-on {
  background: var(--c-accent);
  color: #fff;
}
.bt-letters__item.is-off {
  opacity: 0.35;
  pointer-events: none;
}

/* 品牌分区 */
.bt-sec {
  padding: 18px 20px 20px;
  margin-bottom: 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.04);
}
.bt-sec__ttl {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
}
.bt-sec__letter {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: var(--r-sm);
  background: color-mix(in srgb, var(--lc, var(--c-accent)) 14%, #fff);
  color: var(--lc, var(--c-accent));
  font-size: 16.5px;
  font-weight: 800;
}
.bt-sec__count {
  color: var(--c-label);
  font-size: 13px;
}
.bt-sec__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 6px 14px;
}
.bt-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 14px;
  text-decoration: none;
  transition: background 0.18s ease, color 0.18s ease;
}
.bt-brand__dot {
  flex: 0 0 auto;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--lc, var(--c-accent));
  opacity: 0.85;
}
.bt-brand:hover {
  background: color-mix(in srgb, var(--lc, var(--c-accent)) 10%, #fff);
  color: var(--lc, var(--c-accent));
}
/* 公司名最长 59 字符（含中文括号），单行省略，避免把 minmax(240px) 的网格撑变形 */
.bt-brand__name {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.bt-brand__en {
  overflow: hidden;
  color: var(--c-label);
  font-size: 12.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.bt-brand:hover .bt-brand__en {
  color: inherit;
}
.bt-brand__num {
  margin-left: auto;
  padding: 0 8px;
  border-radius: var(--r-pill);
  background: color-mix(in srgb, var(--lc, var(--c-accent)) 12%, #fff);
  color: var(--lc, var(--c-accent));
  font-size: 11.5px;
  line-height: 1.7;
}
.bt-empty {
  padding: 60px 0;
  color: var(--c-label);
  font-size: 14.5px;
  text-align: center;
}

@media (max-width: 760px) {
  /* 窄屏：搜索框掉到字母条下一行、占满整宽 */
  .bt-bar {
    flex-wrap: wrap;
  }
  .bt-head__search {
    flex: 1 1 100%;
    width: 100%;
  }
  /* 窄屏：统计条单独占一行，三项均分，避免和标题/搜索框挤在一起 */
  .bt-head__stats {
    width: 100%;
    justify-content: space-between;
  }
  .bt-head__stats li {
    padding: 0 12px;
  }
  .bt-head__title {
    font-size: 22.5px;
  }
  .bt-sec__grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .bt-letters__item {
    width: 26px;
    height: 26px;
    font-size: 13px;
  }
  .bt-hot__page {
    /* 窄屏降列：6 列的一半取 3 列 */
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-auto-rows: 62px;
    gap: 8px;
  }
}
</style>
