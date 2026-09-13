<template>
  <div class="store-wrap">
    <section class="section store-head">
      <img v-if="info?.shop_logo" :src="info.shop_logo" :alt="info.name" class="logo" />
      <div class="meta">
        <h1>{{ info?.name || '店铺' }}</h1>
        <p class="muted">{{ info?.desc || info?.miaoshu || '' }}</p>
      </div>
      <button class="btn btn-primary follow" @click="onFollow">
        {{ isFollow ? '已关注' : '+ 关注' }}
      </button>
    </section>

    <nav class="tabs">
      <NuxtLink :to="`/store/${id}`" exact-active-class="on">店铺首页</NuxtLink>
      <NuxtLink :to="`/store/${id}/product`" active-class="on">全部商品</NuxtLink>
      <NuxtLink :to="`/store/${id}/photos`" active-class="on">店铺相册</NuxtLink>
      <NuxtLink :to="`/store/${id}/news`" active-class="on">店铺资讯</NuxtLink>
      <NuxtLink :to="`/store/${id}/journal`" active-class="on">行业期刊</NuxtLink>
    </nav>

    <NuxtPage :store-id="id" :store-info="info" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { loggedIn } = useAuth()
const { user } = useAuth()

const info = ref<any>(null)
const isFollow = ref(false)

async function load() {
  try {
    const d = await apiGet<any>('/api/webStore/detail', { id: id.value })
    info.value = d.info
    isFollow.value = !!d.isFollow
    useHead({ title: `${info.value?.name || '店铺'} - 电子元器件之家` })
  } catch {
    /* ignore */
  }
}

async function onFollow() {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  try {
    await apiPost('/api/webStore/follow', { seller_id: id.value, type: isFollow.value ? 2 : 1 })
    isFollow.value = !isFollow.value
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}

await load()
watch(id, load)
</script>

<style scoped>
.store-head { display: flex; align-items: center; gap: 18px; }
.store-head .logo { width: 72px; height: 72px; object-fit: contain; }
.store-head h1 { margin: 0 0 6px; font-size: 22px; }
.follow { margin-left: auto; }
.tabs { display: flex; gap: 4px; background: #fff; border-radius: var(--radius); margin-top: 16px; padding: 0 8px; }
.tabs a { padding: 14px 18px; border-bottom: 2px solid transparent; color: var(--text-2); }
.tabs a.on { color: var(--primary); border-color: var(--primary); font-weight: 600; }
</style>
