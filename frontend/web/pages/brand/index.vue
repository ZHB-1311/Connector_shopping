<template>
  <div class="container brand-page">
    <!-- ============ 推荐品牌（轮播，对齐 test：multipleColumn + SuperSlide） ============ -->
    <div class="brand-pic recommend">
      <h2 class="BD-hd"><span class="BD-hd__cap">推荐品牌</span></h2>

      <div class="multipleColumn">
        <div class="bd">
          <div class="ulWrap" :style="trackStyle">
            <ul v-for="(col, ci) in recommendCols" :key="ci">
              <li v-for="b in col" :key="b.id">
                <div class="pic">
                  <NuxtLink :to="`/brand/${b.id}`" target="_blank">
                    <img v-if="!logoFail[b.id]" :src="b.icon || noPic" :alt="b.name" @error="logoFail[b.id] = true" />
                    <span v-else class="bd-ph">{{ initials(b.name) }}</span>
                  </NuxtLink>
                </div>
                <div class="title">
                  <NuxtLink :to="`/brand/${b.id}`" target="_blank">{{ brandTitle(b) }}</NuxtLink>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- ============ 所有品牌 A-Z ============ -->
    <h2 class="BD-hd-srh">
      <span class="BD-hd__cap">所有品牌A-Z</span>

      <div class="BD_srhClrwrp" v-show="kw.trim()">
        <em>品牌筛选：</em>
        <span class="BD_srhClrbtn">
          {{ kw.trim() }}
          <i class="icon-x-bold" @click="clearKw">×</i>
        </span>
      </div>

      <div class="input-group BD_srhFrm">
        <input
          v-model="kw"
          type="text"
          class="form-control"
          placeholder="请输品牌关键字"
          maxlength="50"
          @keyup.enter="applySearch"
        />
        <button class="btn btn-primary" type="button" @click="applySearch">搜索</button>
      </div>
    </h2>

    <div class="BD-inxWrp">
      <div ref="inxEl" class="BD-inx" :class="{ 'is-fixed': indexFixed }">
        <span>按字母索引：</span>
        <a
          v-for="l in groupLetters"
          :key="l"
          :href="`#id_${l}`"
          :class="{ 'is-active': activeLetter === l }"
          @click.prevent="gotoLetter(l)"
        >{{ l === 'other' ? '#' : l }}</a>
      </div>
    </div>

    <div id="bandList" class="BD-lst">
      <template v-for="l in groupLetters" :key="l">
        <div v-show="filtered(alist[l]).length" :id="`id_${l}`" class="BD-lstSec" :class="{ 'is-active': activeLetter === l }">
          <h2 class="BD-lstSec__hd">{{ l === 'other' ? '#' : l }}</h2>
          <div class="BD-lstSec__con clear">
            <ul v-for="b in filtered(alist[l])" :key="b.id" class="BD-lstSec__ul">
              <li>
                <NuxtLink :to="`/brand/${b.id}`" target="_blank" :title="brandTitle(b)">{{ brandTitle(b) }}</NuxtLink>
                <em>（{{ Number(b.num) || 0 }}）</em>
              </li>
            </ul>
          </div>
        </div>
      </template>

      <p v-if="!hasHit" class="bd-empty">没有匹配「{{ kw.trim() }}」的品牌</p>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('brand')
useHead({ title: '宣传栏 - 电子元器件之家' })

const { data } = await useAsyncData('brand-index', async () => {
  try {
    return await apiGet<any>('/api/webBrand/index')
  } catch {
    return {}
  }
})

const letters = computed<string[]>(() => data.value?.letter || [])
const alist = computed<Record<string, any[]>>(() => data.value?.alist || {})
const recommendCols = computed<any[][]>(() => data.value?.tlist || [])

const noPic = '/statics/home/default/image/no-pic.jpg'
const logoFail = ref<Record<number, boolean>>({})
const kw = ref('')
const activeLetter = ref('')

/* 字母分组顺序：A-Z + 其它(#) */
const groupLetters = computed<string[]>(() => {
  const extra = Object.keys(alist.value).filter((k) => !letters.value.includes(k))
  return [...letters.value, ...extra]
})

function brandTitle(b: any): string {
  const name = String(b?.name || '')
  const en = String(b?.enname || '')
  return en && en !== name ? `${name}/${en}` : name
}
function initials(name: string): string {
  const s = String(name || '').trim()
  return s ? s.slice(0, 2).toUpperCase() : '?'
}
function match(b: any): boolean {
  const k = kw.value.trim().toLowerCase()
  if (!k) return true
  return String(b?.name || '').toLowerCase().includes(k) || String(b?.enname || '').toLowerCase().includes(k)
}
function filtered(arr: any[]): any[] {
  return (arr || []).filter(match)
}
const hasHit = computed(() => (kw.value.trim() ? Object.values(alist.value).some((arr) => filtered(arr as any[]).length) : true))

/* ---------- 推荐品牌轮播：每屏 5 列，自动左滑 ---------- */
const VISIBLE = 5
const pos = ref(0)
const maxPos = computed(() => Math.max(0, recommendCols.value.length - VISIBLE))
const trackStyle = computed(() => ({
  transform: `translateX(${-pos.value * 240}px)`,
  transition: 'transform .5s ease'
}))
let carTimer: ReturnType<typeof setInterval> | null = null

function applySearch() {
  if (!import.meta.client) return
  document.getElementById('bandList')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function clearKw() {
  kw.value = ''
}

/* ---------- 字母索引吸顶 + 点击滚动（对齐 test brand.js） ---------- */
const inxEl = ref<HTMLElement | null>(null)
const indexFixed = ref(false)
let inxTop = 0
function onScroll() {
  indexFixed.value = window.scrollY >= inxTop
}
function gotoLetter(l: string) {
  activeLetter.value = l
  if (!import.meta.client) return
  document.getElementById(`id_${l}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  if (import.meta.client && inxEl.value) {
    inxTop = inxEl.value.getBoundingClientRect().top + window.scrollY
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
  }
  if (recommendCols.value.length > VISIBLE) {
    carTimer = setInterval(() => {
      pos.value = pos.value >= maxPos.value ? 0 : pos.value + 1
    }, 3000)
  }
})
onUnmounted(() => {
  if (import.meta.client) window.removeEventListener('scroll', onScroll)
  if (carTimer) clearInterval(carTimer)
})
</script>

<style scoped>
/* test 站 brand.css 已随 usePageCss('brand') 加载，这里只补新站所需的少量覆盖 */
.brand-page {
  padding-top: 18px;
  padding-bottom: 40px;
}

/* 推荐品牌：把 test 的浮动列改为可平移的横向轨道 */
.recommend .multipleColumn :deep(.ulWrap) {
  display: flex;
}
.recommend .multipleColumn :deep(.ulWrap > ul) {
  float: none;
  flex: 0 0 240px;
}
.bd-ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80%;
  height: 35px;
  background: #f3f3f3;
  color: #0b75be;
  font-size: 12px;
  font-weight: 700;
}

/* 字母索引吸顶时居中（test 依赖容器静态左边界，这里显式居中） */
.BD-inx.is-fixed {
  left: 50%;
  transform: translateX(-50%);
}

/* 品牌筛选清除按钮里的 × */
.BD_srhClrbtn .icon-x-bold {
  font-style: normal;
}

.bd-empty {
  padding: 80px 0;
  color: #999;
  text-align: center;
}
</style>
