<template>
  <img class="store-banner" :src="banner" width="100%" />
  <div class="container box-height store-index">
    <div class="store-box">
      <div class="tstore">
        <div class="title">2000+国内外知名品牌</div>
        <div class="swiper mySwiper">
          <div class="swiper-wrapper">
            <div v-for="vo in tseller" :key="vo.id" class="swiper-slide">
              <NuxtLink :title="vo.name" :to="`/store/${vo.id}`">
                <img :src="vo.shop_logo || noPic" :alt="vo.name" />
                <div class="txt" :title="vo.name">{{ vo.name }}</div>
              </NuxtLink>
            </div>
          </div>
          <div class="swiper-pagination"></div>
        </div>
      </div>

      <div class="clear"></div>
      <div class="store-tuijian">
        <div class="tuijian-l">
          <div class="title">最新入驻</div>
          <template v-for="(s, ks) in nseller" :key="s.id">
            <div v-if="ks === 0" class="new-one-store">
              <NuxtLink :to="`/store/${s.id}`">
                <div class="img"><img :src="s.shop_logo || noPic" :alt="s.name" /></div>
              </NuxtLink>
              <div class="one-txt">
                <NuxtLink :to="`/store/${s.id}`">
                  <div class="name">{{ s.name }}</div>
                  <div class="desc">{{ s.desc }}</div>
                </NuxtLink>
              </div>
            </div>
            <div v-else class="th-store" :style="ks === 3 ? 'margin-right:0' : ''">
              <NuxtLink :to="`/store/${s.id}`">
                <div class="name">{{ s.name }}</div>
                <div class="desc">{{ s.desc }}</div>
              </NuxtLink>
            </div>
          </template>
        </div>

        <div class="tuijian-l" style="margin-right: 0">
          <div class="title">品牌资讯</div>
          <template v-for="(s, ks) in alist" :key="s.id">
            <div v-if="ks === 0" class="stor-new-one">
              <NuxtLink :to="`/store/${s.seller_id}/news?news-id=${s.id}`">
                <div class="img"><img :src="s.img || noPic" :alt="s.title" /></div>
              </NuxtLink>
              <div class="news-desc">
                <NuxtLink target="_blank" :to="`/store/${s.seller_id}/news?news-id=${s.id}`">{{ s.title }}</NuxtLink>
                <div class="desc-one">{{ s.desc }}</div>
              </div>
            </div>
            <div v-else class="two-list">
              <NuxtLink target="_blank" :to="`/store/${s.seller_id}/news?news-id=${s.id}`"> ○ {{ s.title }}</NuxtLink>
              <span class="new-time">{{ fmtMD(s.create_time) }}</span>
            </div>
          </template>
        </div>
      </div>

      <div class="clear"></div>
      <div class="zm-store">
        <div class="zm-store-l">
          <div class="zm-store-l-cate">
            <div class="title">筛选器</div>
            <div class="search-b">
              <input v-model="keyword" placeholder="请输入店铺名称" maxlength="50" class="ant-input" type="text" @keyup.enter="applyKeyword" />
              <span class="ant-input-suffix" @click="applyKeyword"><i class="layui-icon">&#xe615;</i></span>
            </div>
            <div class="cate-name">店铺类型</div>
            <div class="cate-group">
              <div class="store-boxs">
                <input v-model="types" class="type-checkbox-input" data-name="国际" type="checkbox" value="2" /><span class="txt"> 国际</span>
                <input v-model="types" class="type-checkbox-input" data-name="国产" type="checkbox" value="1" /><span class="txt">国产</span>
              </div>
            </div>
            <div class="cate-name">目录分类(<font id="snum">{{ cateList.length }}</font>)</div>
            <div class="cate-group">
              <div v-for="l in cateList" :key="l.id" class="cate-group-box">
                <span class="cate-group-checkbox">
                  <input
                    :id="`checkbox_${l.id}`"
                    v-model="cids"
                    class="cate-group-input"
                    :data-name="l.name"
                    type="checkbox"
                    :value="l.id"
                  />
                  <label style="cursor: pointer" :for="`checkbox_${l.id}`" class="text">{{ l.name }} ({{ l.shop_count }})</label>
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="zm-store-r">
          <div v-if="selectedCates.length" class="filter-box-one">
            <div class="title">筛选条件</div>
            <div class="filter-boxs">
              <span v-for="c in selectedCates" :key="c.id" class="txt">
                {{ c.name }}<i class="icontwo icon-quxiao" @click="removeCate(c.id)"></i>
              </span>
            </div>
            <div class="clear"></div>
          </div>

          <div class="title">商家店铺筛选({{ totalNum }})</div>

          <div class="zm-list">
            <a
              v-for="l in letters"
              :key="l"
              :class="{ cur: activeLetter === l }"
              href="javascript:;"
              :data-id="l"
              @click="scrollTo(l)"
            >{{ l }}</a>
          </div>

          <div v-if="!sorted" id="note-bnt" @click="sortAll">无排序</div>

          <div v-if="!sorted" id="descs">
            <div v-for="l in letters" :id="`100${l}`" :key="l" class="zm-box" :data-id="l">
              <div class="title2 dtext" :data-num="groups[l].num">{{ l }} ({{ groups[l].num }})</div>
              <div class="zb-box-list">
                <div class="name">
                  <NuxtLink
                    v-for="zs in groups[l].list"
                    :key="zs.id"
                    class="store-link"
                    :data-id="zs.id"
                    target="_blank"
                    :to="`/store/${zs.id}`"
                  >{{ zs.name }}</NuxtLink>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="combined-list">
            <NuxtLink
              v-for="zs in allStores"
              :key="zs.id"
              class="store-link"
              :data-id="zs.id"
              target="_blank"
              :to="`/store/${zs.id}`"
            >{{ zs.name }}</NuxtLink>
          </div>
        </div>
      </div>

      <div class="clear"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('store')
const banner = '/statics/home/default/image/brand-banner-4.jpg'
const noPic = '/statics/home/default/image/no-pic.jpg'

const keyword = ref('')
const applied = ref('')
const types = ref<string[]>([])
const cids = ref<number[]>([])
const sorted = ref(false)
const activeLetter = ref('')

const { data } = await useAsyncData(
  'store-index',
  () => apiGet<any>('/api/webStore/index', {
    cids: cids.value.join(','),
    types: types.value.join(',')
  }).catch(() => ({})),
  { watch: [cids, types] }
)

const tseller = computed<any[]>(() => data.value?.tseller || [])
const nseller = computed<any[]>(() => data.value?.nseller || [])
const alist = computed<any[]>(() => data.value?.alist || [])
const cateList = computed<any[]>(() => data.value?.cate_list || [])

const rawGroups = computed<Record<string, any>>(() => data.value?.slist || {})

const groups = computed<Record<string, any>>(() => {
  const kw = applied.value.trim()
  const out: Record<string, any> = {}
  for (const l of Object.keys(rawGroups.value)) {
    const g = rawGroups.value[l]
    const list = (g.list || []).filter((s: any) => !kw || String(s.name).includes(kw))
    if (list.length) out[l] = { num: list.length, list }
  }
  return out
})

const letters = computed(() => Object.keys(groups.value))
const totalNum = computed(() => letters.value.reduce((n, l) => n + groups.value[l].num, 0))
const selectedCates = computed(() => cateList.value.filter((c) => cids.value.includes(c.id)))
const allStores = computed(() => {
  const arr: any[] = []
  for (const l of Object.keys(rawGroups.value)) arr.push(...(rawGroups.value[l].list || []))
  return arr.sort((a, b) => Number(b.id) - Number(a.id))
})

watch(letters, (v) => {
  if (!v.length) {
    activeLetter.value = ''
    return
  }
  if (!v.includes(activeLetter.value)) activeLetter.value = v[0]
}, { immediate: true })

function fmtMD(t: string) {
  if (!t) return ''
  return String(t).slice(5, 10)
}
function applyKeyword() {
  applied.value = keyword.value
}
function removeCate(id: number) {
  cids.value = cids.value.filter((c) => c !== id)
}
function sortAll() {
  sorted.value = true
}
function scrollTo(l: string) {
  activeLetter.value = l
  if (import.meta.client) {
    const el = document.getElementById(`100${l}`)
    if (el) window.scrollTo({ top: el.offsetTop + 10, behavior: 'smooth' })
  }
}

onMounted(async () => {
  try {
    await loadScript('/statics/home/default/swiper/swiper-bundle.min.js')
    const S = (window as any).Swiper
    if (S) {
      new S('.mySwiper', {
        slidesPerView: 6,
        grid: { rows: 2 },
        slidesPerGroup: 6,
        spaceBetween: 16,
        pagination: { el: '.swiper-pagination', clickable: true },
        breakpoints: {
          0: { slidesPerView: 2, grid: { rows: 2 }, slidesPerGroup: 2, spaceBetween: 10 },
          768: { slidesPerView: 4, grid: { rows: 2 }, slidesPerGroup: 4, spaceBetween: 12 },
          1200: { slidesPerView: 6, grid: { rows: 2 }, slidesPerGroup: 6, spaceBetween: 16 }
        }
      })
    }
  } catch {
    /* ignore */
  }
})

useHead({ title: '商家专区 - 电子元器件之家' })
</script>

<style scoped>
.store-banner { display: block; }
.combined-list { display: flex; flex-wrap: wrap; gap: 8px 16px; padding: 10px 0; }
</style>
