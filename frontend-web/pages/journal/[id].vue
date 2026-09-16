<template>
  <div class="jouinfo">
    <div class="container">
      <div class="jou-top">
        <NuxtLink to="/">首页</NuxtLink>
        > <NuxtLink to="/journal">期刊 </NuxtLink> >
        <template v-if="cate?.id > 0">
          <NuxtLink :to="`/journal?cid=${cate.id}`">{{ cate.name }} </NuxtLink>>
        </template>
        {{ info?.name }}
      </div>
      <div class="clear"></div>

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
        <div class="sel-tit">
          <div class="tbbx">
            <span class="tv0">黑色：正常店铺</span> |
            <span class="tv1">绿色：即无店铺也无产品</span> |
            <span class="tv2">红色：无产品</span> |
            <span class="tv3">蓝色：无店铺</span>
          </div>
          <button id="time-sort-btn" class="sort-btn" @click="toggleSort">
            <span>按时间排序 <i class="layui-icon icon-asc" :class="ord === 'old' ? 'layui-icon-up' : 'layui-icon-down'"></i> </span>
          </button>
        </div>
        <div class="title-desc"> {{ info?.desc1 }}</div>
        <div class="j_cate">
          <div class="j_cate_li">
            <a href="javascript:;">
              <div class="title" :title="`${info?.name}(${address.length})`"> {{ info?.name }} ({{ address.length }}) </div>
            </a>
            <div class="search-b">
              <input v-model="cname" placeholder="输入公司名称查找" maxlength="50" class="inp" id="cname" type="text" @keyup.enter="onSearch">
              <span class="ant-input-suffix" @click="onSearch"> <i class="layui-icon">&#xe615;</i> </span>
            </div>
            <ul id="plist">
              <li v-for="(img, key) in filteredAddress" :key="key" style="text-indent: 0" :title="img.txt || img.img">
                <a
                  :data-index="key + 1"
                  :id="`txt${key + 1}`"
                  href="javascript:;"
                  :class="linkClass(img)"
                  :data-herf="img.img"
                  @click.prevent="openLightbox(img.img)"
                >
                  {{ img.txt || img.img }}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div v-if="!filteredAddress.length" class="no-results" id="no-results">
          <i class="layui-icon layui-icon-face-cry" style="font-size: 48px; margin-bottom: 10px;"></i>
          <p>未找到相关公司</p>
        </div>
        <div class="jou-list">
          <ul class="image-list">
            <li v-for="(l, key) in pagedAddress" :key="key">
              <div class="img-container img">
                <div class="loading-spinner"></div>
                <a :data-index="(page - 1) * perPage + key + 1" href="javascript:;" :data-herf="l.img" @click.prevent="openLightbox(l.img)">
                  <img
                    :src="l.oimg"
                    :alt="l.txt"
                    loading="lazy"
                    :data-herf="l.img"
                    @load="onImgLoad"
                    @error="onImgError"
                  >
                </a>
                <NuxtLink v-if="l.seller_id" target="_blank" class="store-a" :to="`/store/${l.seller_id}`">店铺</NuxtLink>
              </div>
              <div class="name">
                <NuxtLink
                  v-if="l.seller_id"
                  target="_blank"
                  :to="`/store/${l.seller_id}`"
                  :class="linkClass(l)"
                >
                  {{ l.txt }}
                </NuxtLink>
                <a v-else href="javascript:;" :class="linkClass(l)">{{ l.txt }}</a>
              </div>
            </li>
          </ul>

          <div class="pagination1" id="pagination">
            <template v-if="lastPage > 1">
              <a class="first" :class="{ disabled: page <= 1 }" @click="go(1)">首页</a>
              <a class="prev" :class="{ disabled: page <= 1 }" @click="go(page - 1)">上一页</a>
              <a v-for="p in pageList" :key="p" class="page" :class="{ active: p === page }" @click="go(p)">{{ p }}</a>
              <a class="next" :class="{ disabled: page >= lastPage }" @click="go(page + 1)">下一页</a>
              <a class="last" :class="{ disabled: page >= lastPage }" @click="go(lastPage)">尾页</a>
            </template>
          </div>
        </div>
      </template>
      <div v-else class="no-jres">
        <div class="no-box">
          <span>该期刊为空，请查看其它期刊</span>
        </div>
      </div>

      <div v-if="lightbox" class="jl-lightbox" @click="lightbox = ''">
        <img :src="lightbox" alt="预览">
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('journal', 'viewer')
const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const ord = computed(() => String(route.query.ord || 'new'))

const info = ref<any>(null)
const cate = ref<any>(null)
const clist = ref<any[]>([])
const zs = ref(0)
const cname = ref('')
const page = ref(1)
const perPage = 40

const address = computed<any[]>(() => info.value?.address || [])

const filteredAddress = computed<any[]>(() => {
  const k = cname.value.trim().toLowerCase()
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

function linkClass(it: any): string {
  return [!it.class ? 'nourl' : '', !it.class1 ? 'nogoods' : '', !it.class1 && !it.class ? 'nourlgoods' : ''].filter(Boolean).join(' ')
}
function go(p: number) {
  if (p < 1 || p > lastPage.value) return
  page.value = p
}
function onImgLoad(e: Event) {
  const img = e.target as HTMLElement
  img.closest('.img-container')?.classList.add('loaded')
}
function onImgError(e: Event) {
  const img = e.target as HTMLImageElement
  if (!img.src.endsWith('no-pic.jpg')) img.src = '/statics/home/default/image/no-pic.jpg'
  img.closest('.img-container')?.classList.add('loaded')
}
const lightbox = ref('')
function openLightbox(src: string) {
  if (src) lightbox.value = src
}
function onSearch() {
  page.value = 1
}
function toggleSort() {
  router.push({ query: { ...route.query, ord: ord.value === 'old' ? 'new' : 'old' } })
}
watch(cname, () => {
  page.value = 1
})

async function load() {
  try {
    const d = await apiGet<any>('/api/webJournal/info', { id: id.value, ord: ord.value })
    info.value = d.info
    cate.value = d.cate
    clist.value = d.clist || []
    zs.value = d.zs || 0
    page.value = 1
  } catch {
    info.value = null
  }
}
useHead(() => ({ title: `${info.value?.name || '期刊'} - 电子元器件之家` }))
await load()
watch([id, ord], load)
</script>

<style scoped>
.jl-lightbox {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.82);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  cursor: zoom-out;
}
.jl-lightbox img {
  max-width: 92vw;
  max-height: 92vh;
  object-fit: contain;
  background: #fff;
  border-radius: var(--r-xs);
}
</style>
