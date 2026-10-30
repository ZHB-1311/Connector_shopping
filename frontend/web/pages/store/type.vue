<template>
  <div class="container bt-page">
    <!-- 页头 -->
    <header class="bt-head">
      <div class="bt-head__main">
        <h1 class="bt-head__title">热销品牌</h1>
        <p class="bt-head__sub">汇聚全球优质连接器原厂品牌，按字母快速检索</p>
      </div>
      <div class="bt-head__search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
        <input v-model="keyword" type="text" placeholder="搜索品牌名称 / 英文名" />
        <button v-if="keyword" type="button" aria-label="清空" @click="keyword = ''">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
        </button>
      </div>
    </header>

    <!-- 热门品牌 -->
    <section v-if="!keyword && hotBrands.length" class="bt-hot">
      <h2 class="bt-hot__ttl">热门推荐</h2>
      <div class="bt-hot__list">
        <NuxtLink v-for="b in hotBrands" :key="b.id" class="bt-hot__card" :to="`/brand/${b.id}`">
          <span class="bt-hot__logo">
            <img v-if="b.icon" :src="b.icon" :alt="b.name" loading="lazy" @error="markFail(b.id)" />
            <em v-else>{{ initials(b.name) }}</em>
          </span>
          <span class="bt-hot__name">{{ b.name }}</span>
        </NuxtLink>
      </div>
    </section>

    <!-- 字母导航（只列有数据的字母；表里还没数据时整条隐藏，避免留一条空导航） -->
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
          <span v-if="b.logo" class="bt-brand__logo"><img :src="b.logo" :alt="b.name" loading="lazy" /></span>
          <span v-else class="bt-brand__dot" />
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
useHead({ title: '热销品牌 - 电子元器件之家' })

// 品牌分区数据：sp_hot_brand（/api/webHotBrand/index），每个品牌自带公司链接，点击直达
const { data, pending } = await useAsyncData('store-type', async () => {
  try {
    return await apiGet<any>('/api/webHotBrand/index')
  } catch {
    return {}
  }
})

// 热门推荐卡片暂不动：继续用旧的商品品牌接口，保持原有 logo 卡片与 /brand/{id} 跳转
const { data: hotSrc } = await useAsyncData('store-type-hot', async () => {
  try {
    return await apiGet<any>('/api/webBrand/index')
  } catch {
    return {}
  }
})

const loading = computed(() => pending.value)
const letters = computed<string[]>(() => data.value?.letters || [])
const alist = computed<Record<string, any[]>>(() => data.value?.alist || {})
const hotBrands = computed<any[]>(() => (hotSrc.value?.tlist || []).flat().slice(0, 12))

const keyword = ref('')
const activeLetter = ref('A')
const logoFail = ref<Record<number, boolean>>({})

function initials(name: string): string {
  const s = String(name || '').trim()
  return s ? s.slice(0, 2).toUpperCase() : '?'
}
function markFail(id: number) {
  logoFail.value[id] = true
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
  width: 320px;
  height: 42px;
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
.bt-hot__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
  gap: 12px;
}
.bt-hot__card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--r-sm);
  background: #fff;
  color: var(--c-ink-2);
  text-decoration: none;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.bt-hot__card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 24px rgba(10, 111, 214, 0.16);
}
.bt-hot__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  overflow: hidden;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  color: var(--c-accent);
  font-size: 13.5px;
  font-style: normal;
  font-weight: 700;
}
.bt-hot__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.bt-hot__logo em {
  font-style: normal;
}
.bt-hot__name {
  overflow: hidden;
  font-size: 13.5px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* 字母导航 */
.bt-letters {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 10px 12px;
  margin-bottom: 18px;
  border-radius: var(--r-md);
  background: rgba(255, 255, 255, 0.94);
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
  backdrop-filter: saturate(1.6) blur(10px);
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
/* 有 logo 的品牌用 20×20 图片占位，等高对齐 dot；object-fit contain 保证不裁切、不变形 */
.bt-brand__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 20px;
  height: 20px;
}
.bt-brand__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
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
  .bt-head__search {
    width: 100%;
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
}
</style>
