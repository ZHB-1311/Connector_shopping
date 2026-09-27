<template>
  <div class="jouinfo">
    <div class="container">
      <!-- 面包屑 -->
      <div class="jou-top">
        <template v-for="(c, i) in crumbs" :key="i">
          <span v-if="i > 0"> &gt; </span>
          <NuxtLink v-if="c.to && i < crumbs.length - 1" :to="c.to">{{ c.label }}</NuxtLink>
          <template v-else>{{ c.label }}</template>
        </template>
      </div>
      <div class="clear"></div>

      <!-- 期刊分类筛选 -->
      <nav class="journal-filter-nav" aria-label="期刊分类筛选">
        <h2 class="journal-title__text">期刊分类</h2>
        <div class="clear"></div>
        <div class="journal-filter-container">
          <ul class="journal-filter-list">
            <li class="journal-filter-item">
              <NuxtLink to="/journal" class="journal-filter-link" title="全部期刊">全部({{ zs }})</NuxtLink>
            </li>
            <li v-for="c in clist" :key="c.id" class="journal-filter-item">
              <NuxtLink :to="`/journal?cid=${c.id}`" class="journal-filter-link" :title="`${c.name}(${c.count})`">{{ c.name }} ({{ c.count }}) </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>

      <template v-if="address.length">
        <!-- 图例 + 排序 -->
        <div class="sel-tit">
          <div class="tbbx">
            <span class="tv0">黑色：正常店铺</span> |
            <span class="tv1">绿色：即无店铺也无产品</span> |
            <span class="tv2">红色：无产品</span> |
            <span class="tv3">蓝色：无店铺</span>
          </div>
          <button class="sort-btn" type="button" @click="emit('sort')">
            <span>按时间排序 <i class="layui-icon icon-asc" :class="ord === 'old' ? 'layui-icon-up' : 'layui-icon-down'"></i> </span>
          </button>
        </div>
        <div class="title-desc"> {{ info?.desc1 }}</div>

        <!-- 左：公司名录 -->
        <div class="j_cate">
          <div class="j_cate_li">
            <a href="javascript:;"> <div class="title" :title="`${info?.name}(${address.length})`"> {{ info?.name }} ({{ address.length }}) </div> </a>
            <div class="search-b">
              <input v-model="cname" placeholder="输入公司名称查找" maxlength="50" class="inp" type="text" @keyup.enter="doSearch" />
              <span class="ant-input-suffix" @click="doSearch"> <i class="layui-icon">&#xe615;</i> </span>
            </div>
            <ul class="plist">
              <li v-for="(img, key) in filteredAddress" :key="key" style="text-indent: 0" :title="img.txt || img.img">
                <a
                  href="javascript:;"
                  :data-index="indexOf(img)"
                  :data-herf="img.img"
                  :class="stateClass(img)"
                  @click="openLightbox(indexOf(img))"
                  v-html="hl(img.txt || img.img)"
                ></a>
              </li>
            </ul>
          </div>
        </div>
        <div class="no-results" v-show="!filteredAddress.length">
          <i class="layui-icon layui-icon-face-cry" style="font-size: 48px; margin-bottom: 10px;"></i>
          <p>未找到相关公司</p>
        </div>

        <!-- 右：海报列表 -->
        <div class="jou-list" v-show="filteredAddress.length">
          <ul class="image-list">
            <li v-for="(l, key) in pagedAddress" :key="key">
              <div class="img-container img">
                <div class="loading-spinner"></div>
                <a :data-index="indexOf(l)" href="javascript:;" :data-herf="l.img" @click="openLightbox(indexOf(l))">
                  <img :src="l.oimg" :alt="l.txt" loading="lazy" />
                </a>
                <NuxtLink v-if="l.seller_id" target="_blank" class="store-a" :to="`/store/${l.seller_id}`">店铺</NuxtLink>
              </div>
              <div class="name">
                <NuxtLink v-if="l.seller_id" target="_blank" :to="`/store/${l.seller_id}`" :class="stateClass(l)"><span v-html="hl(l.txt)"></span></NuxtLink>
                <a v-else href="javascript:;" :class="stateClass(l)" v-html="hl(l.txt)"></a>
              </div>
            </li>
          </ul>

          <div class="pagination1" v-if="lastPage > 1">
            <a href="javascript:;" :class="{ disabled: page <= 1 }" @click="go(1)">首页</a>
            <a href="javascript:;" :class="{ disabled: page <= 1 }" @click="go(page - 1)">上一页</a>
            <a v-for="p in pageList" :key="p" href="javascript:;" :class="{ active: p === page }" @click="go(p)">{{ p }}</a>
            <a href="javascript:;" :class="{ disabled: page >= lastPage }" @click="go(page + 1)">下一页</a>
            <a href="javascript:;" :class="{ disabled: page >= lastPage }" @click="go(lastPage)">尾页</a>
          </div>
        </div>
      </template>
      <div v-else class="no-jres">
        <div class="no-box">
          <span>该期刊为空，请查看其它期刊</span>
        </div>
      </div>
      <div class="clear"></div>
    </div>

    <!-- 大图查看（同旧站 viewer：左右翻页） -->
    <div v-if="lightboxIdx >= 0" class="jv-lb" @click="lightboxIdx = -1">
      <button class="jv-lb__nav is-prev" type="button" aria-label="上一张" @click.stop="lbGo(-1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <img :src="lbImg" alt="海报预览" @click.stop />
      <button class="jv-lb__nav is-next" type="button" aria-label="下一张" @click.stop="lbGo(1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5.5 6.5 6.5-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <div class="jv-lb__title">{{ lbTitle }}<em>{{ lightboxIdx + 1 }}/{{ address.length }}</em></div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  info: any
  crumbs: Array<{ label: string; to?: string }>
  ord: string
  clist: any[]
  zs: number
}>()
const emit = defineEmits<{ (e: 'sort'): void }>()

const address = computed<any[]>(() => props.info?.address || [])
const cname = ref('')
const appliedKw = ref('')
const page = ref(1)
const perPage = 40
const lightboxIdx = ref(-1)

const filteredAddress = computed<any[]>(() => {
  const k = appliedKw.value.trim().toLowerCase()
  if (!k) return address.value
  return address.value.filter((it) => String(it.txt || '').toLowerCase().includes(k))
})
const lastPage = computed(() => Math.max(1, Math.ceil(filteredAddress.value.length / perPage)))
const pagedAddress = computed<any[]>(() => {
  const start = (page.value - 1) * perPage
  return filteredAddress.value.slice(start, start + perPage)
})
const pageList = computed<number[]>(() => {
  const last = lastPage.value
  const cur = page.value
  let start = Math.max(1, cur - 4)
  const end = Math.min(last, start + 8)
  start = Math.max(1, end - 8)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

const lbImg = computed(() => String(address.value[lightboxIdx.value]?.img || ''))
const lbTitle = computed(() => {
  const it: any = address.value[lightboxIdx.value] || {}
  return [it.cate_name, it.txt || it.img].filter(Boolean).join('-')
})

/* class=有店铺，class1=有产品；缺哪个标哪种颜色（与旧站类名一致） */
function stateClass(it: any): string {
  const cls: string[] = []
  if (!it?.class) cls.push('nourl')
  if (!it?.class1) cls.push('nogoods')
  if (!it?.class && !it?.class1) cls.push('nourlgoods')
  return cls.join(' ')
}
function indexOf(it: any): number {
  return address.value.indexOf(it)
}

function escapeHtml(s: string): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
/* 搜索命中高亮（同旧站黄色标记） */
function hl(text: any): string {
  const safe = escapeHtml(String(text ?? ''))
  const k = appliedKw.value.trim()
  if (!k) return safe
  const re = new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
  return safe.replace(re, (m) => `<span class="search-highlight">${m}</span>`)
}

function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  page.value = p
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
function doSearch() {
  appliedKw.value = cname.value.trim()
  page.value = 1
}
function openLightbox(idx: number) {
  if (idx >= 0 && idx < address.value.length) lightboxIdx.value = idx
}
function lbGo(d: number) {
  const n = address.value.length
  if (!n || lightboxIdx.value < 0) return
  lightboxIdx.value = ((lightboxIdx.value + d) % n + n) % n
}
function onLbKey(e: KeyboardEvent) {
  if (lightboxIdx.value < 0) return
  if (e.key === 'ArrowLeft') lbGo(-1)
  else if (e.key === 'ArrowRight') lbGo(1)
  else if (e.key === 'Escape') lightboxIdx.value = -1
}
onMounted(() => window.addEventListener('keydown', onLbKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onLbKey))

/* 数据刷新（期刊切换/排序切换）后重置交互状态 */
watch(() => props.info, () => {
  page.value = 1
  lightboxIdx.value = -1
  cname.value = ''
  appliedKw.value = ''
})
</script>

<style scoped>
/* 旧站 .container 固定 1200px：左栏 240px + 右侧 946px 右浮动才能对齐 */
.jouinfo .container {
  width: 1200px;
  max-width: 1200px;
}
/* 未找到相关公司提示（旧站 info.html 内联样式） */
.no-results {
  text-align: center;
  padding: 40px 0;
  color: #999;
  width: 100%;
  float: left;
}
.no-results p {
  margin: 0;
}
/* 搜索高亮 */
.search-highlight {
  background-color: yellow;
  font-weight: bold;
}
/* 选中项 */
.redc {
  font-size: 16px;
  font-weight: bold;
}

/* ---------- 大图查看（同旧站 viewer 外观） ---------- */
.jv-lb {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.85);
  cursor: zoom-out;
}
.jv-lb img {
  max-width: 86vw;
  max-height: 86vh;
  object-fit: contain;
  background: #fff;
  cursor: default;
}
.jv-lb__nav {
  position: fixed;
  top: 44%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 70px;
  height: 70px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: #656565;
  color: #eee;
  cursor: pointer;
  transition: background 0.2s;
}
.jv-lb__nav:hover {
  background: #ccc;
  color: #333;
}
.jv-lb__nav.is-prev {
  left: 8%;
}
.jv-lb__nav.is-next {
  right: 8%;
}
.jv-lb__nav svg {
  width: 34px;
  height: 34px;
}
.jv-lb__title {
  position: fixed;
  bottom: 5px;
  right: 10px;
  max-width: 86%;
  height: 50px;
  padding: 0 14px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 16px;
  line-height: 50px;
  white-space: nowrap;
  text-overflow: ellipsis;
  border-radius: 15px;
}
.jv-lb__title em {
  margin-left: 10px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 13px;
  font-style: normal;
}
</style>
