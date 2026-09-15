<template>
  <div class="container">
    <div class="brand-pic">
      <h2 class="BD-hd">
        <span class="BD-hd__cap">推荐品牌</span>
      </h2>

      <div class="multipleColumn">
        <div class="bd">
          <div class="ulWrap">
            <ul v-for="(chunk, ci) in tlist" :key="ci">
              <li v-for="b in chunk" :key="b.id">
                <div class="pic">
                  <NuxtLink :to="`/brand/${b.id}`" target="_blank">
                    <img :src="b.icon || noPic" :alt="b.name">
                  </NuxtLink>
                </div>
                <div class="title">
                  <NuxtLink :to="`/brand/${b.id}`" target="_blank">{{ b.name }}<template v-if="b.enname">/{{ b.enname }}</template></NuxtLink>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <h2 class="BD-hd-srh">
        <span class="BD-hd__cap">所有品牌A-Z</span>

        <div class="BD_srhClrwrp">
          <em>品牌筛选&nbsp;:&nbsp;</em>
          <span class="BD_srhClrbtn"></span>
        </div>
        <div class="input-group BD_srhFrm">
          <input id="bd_srhKeyword" v-model="keyword" type="text" class="form-control" placeholder="请输品牌关键字" maxlength="50" @keyup.enter="applySearch">
          <i class="iconfont icon-x" @click="keyword = ''"></i>
          <span class="input-group-btn"><button id="bd_srhSub" class="btn btn-primary" type="button" @click="applySearch">搜索</button></span>
        </div>
      </h2>
      <div class="BD-inxWrp">
        <div class="BD-inx" id="brandInx">
          <span>按字母索引：</span>
          <a
            v-for="l in letters"
            :key="l"
            :data-id="`id_${l}`"
            href="javascript:void(0);"
            :class="{ 'is-active': activeLetter === l }"
            @click="gotoLetter(l)"
          >{{ l }}</a>
          <a data-id="id_Oth" href="javascript:void(0);" :class="{ 'is-active': activeLetter === 'Oth' }" @click="gotoLetter('Oth')">#</a>
        </div>
      </div>
      <div class="BD-lst" id="bandList" style="height: auto;">
        <div v-for="(arr, key) in alist" :key="key" :id="`id_${key}`" class="BD-lstSec" v-show="sectionVisible(arr)">
          <h2 class="BD-lstSec__hd">{{ key }}</h2>
          <div class="BD-lstSec__con clear">
            <div v-for="ps in filteredBrands(arr)" :key="ps.id" class="BD-lstSec__ul">
              <li>
                <NuxtLink :to="`/brand/${ps.id}`" target="_blank" :title="`${ps.name} / ${ps.enname || ''}`">
                  {{ ps.name }}<template v-if="ps.enname"> / {{ ps.enname }}</template>
                </NuxtLink>
                <em>（{{ ps.num }}）</em>
              </li>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('brand')
useHead({ title: '品牌大全 - 电子元器件之家' })

const { data } = await useAsyncData('brand-index', async () => {
  try {
    return await apiGet<any>('/api/webBrand/index')
  } catch {
    return {}
  }
})

const letters = computed<string[]>(() => data.value?.letter || [])
const tlist = computed<any[][]>(() => data.value?.tlist || [])
const alist = computed<Record<string, any[]>>(() => data.value?.alist || {})
const keyword = ref('')
const noPic = '/statics/home/default/image/no-pic.jpg'
const activeLetter = ref('')

const otherKey = computed<string>(() => Object.keys(alist.value).find((k) => !letters.value.includes(k)) || '')

watch(letters, (v) => {
  if (!v.length) return
  if (!activeLetter.value || !v.includes(activeLetter.value)) activeLetter.value = v[0]
}, { immediate: true })

function match(b: any): boolean {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return true
  return String(b.name || '').toLowerCase().includes(k) || String(b.enname || '').toLowerCase().includes(k)
}
function filteredBrands(arr: any[]): any[] {
  return (arr || []).filter(match)
}
function sectionVisible(arr: any[]): boolean {
  if (!keyword.value.trim()) return true
  return filteredBrands(arr).length > 0
}
function applySearch() {
  if (import.meta.client) {
    document.getElementById('bandList')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
function gotoLetter(l: string) {
  activeLetter.value = l
  if (!import.meta.client) return
  const key = l === 'Oth' ? otherKey.value : l
  if (!key) return
  document.getElementById(`id_${key}`)?.scrollIntoView({ behavior: 'smooth' })
}
</script>
