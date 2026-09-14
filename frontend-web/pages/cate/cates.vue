<template>
  <div class="container box-height goods_cate">
    <div class="zm-store">
      <div class="cate-l">
        <div class="one-tab">
          <a href="javascript:;" class="hover">连接器</a>
          <a href="javascript:;" style="display: none">线材线束</a>
          <NuxtLink v-if="isGroup1" to="/cate/catesall">全部产品</NuxtLink>
        </div>
        <div class="zm-store-l">
          <div class="zm-store-l-cate">
            <div class="title">类别</div>
            <div class="cate-group">
              <div v-for="c in cates" :key="c.id" class="cate-group-box">
                <span class="text hjk" @click="scrollTo(c.id)">{{ c.name }}({{ fmt(c.amount) }})</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="zm-store-r">
        <div class="title"><span id="tname">全部连接器</span>{{ fmt(total) }}</div>
        <div class="search-b">
          <input v-model="search" placeholder="在结果中查找" maxlength="50" class="ant-input" type="text" />
          <span class="ant-input-suffix" @click="search = search.trim()"><i class="layui-icon">&#xe615;</i></span>
        </div>
        <div class="clear"></div>
        <div id="descs">
          <div v-for="c in filteredCates" :id="`k100${c.id}`" :key="c.id" class="zm-box" :data-id="c.id">
            <div class="title2">
              <NuxtLink :to="`/cate/${c.id}`">{{ c.name }}</NuxtLink>({{ fmt(c.amount) }})
            </div>
            <div v-if="c.children && c.children.length" class="zb-box-list">
              <div class="name">
                <NuxtLink
                  v-for="s in c.children"
                  :key="s.id"
                  :title="`${s.name}(${fmt(s.amount)})`"
                  :to="`/cate/${s.id}/2`"
                >
                  <span>{{ s.name }}</span> ({{ fmt(s.amount) }})
                </NuxtLink>
              </div>
            </div>
          </div>
          <div v-if="!filteredCates.length" class="zm-empty">没有匹配的分类</div>
        </div>
      </div>
    </div>
    <div class="rmore"></div>
  </div>
</template>

<script setup lang="ts">
usePageCss('goods_cate', 'index')
useHead({ title: '商品分类-电子元器件之家' })

const { loggedIn } = useAuth()
const isGroup1 = computed(() => loggedIn.value)

const { data } = await useAsyncData('cate-cates', async () => {
  try {
    return await apiGet<any>('/api/webCate/cates', { id: 0 })
  } catch {
    return { list: [], amount: 0 }
  }
})

const cates = computed<any[]>(() =>
  (data.value?.list || []).filter((c: any) => String(c?.name || '').trim())
)
const total = computed(() => Number(data.value?.amount || 0))

const search = ref('')
const filteredCates = computed(() => {
  const kw = search.value.trim().toLowerCase()
  if (!kw) return cates.value
  return cates.value.filter(
    (c) =>
      String(c.name || '').toLowerCase().includes(kw) ||
      (c.children || []).some((s: any) => String(s.name || '').toLowerCase().includes(kw))
  )
})

function fmt(n: any) {
  return Number(n || 0).toLocaleString()
}

function scrollTo(id: number) {
  if (!import.meta.client) return
  const el = document.getElementById(`k100${id}`)
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' })
}
</script>
