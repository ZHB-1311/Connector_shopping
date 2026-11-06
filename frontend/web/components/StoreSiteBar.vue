<template>
  <!-- 官网化店铺的产品目录页顶部条：一行搞定「回官网首页 / 关注 / 商家店铺 / 进入品牌官网」。
       与全站头并存，所以做成单行细条，不再重复 LOGO 与大标题 -->
  <div class="spb" :class="`spb--${tpl}`">
    <div class="container spb__in">
      <NuxtLink class="spb__home" :to="siteTo">
        <img v-if="logo" :src="logo" :alt="name">
        <span v-else class="spb__ph">{{ (name || '?').slice(0, 1) }}</span>
        <b>{{ name }}</b>
        <em>官网首页 &gt;</em>
      </NuxtLink>

      <div class="spb__acts">
        <button class="spb__act" :class="{ 'is-on': isFollow }" type="button" @click="onFollow">
          {{ isFollow ? '已关注' : '关注店铺' }}<i v-if="followNum" class="num">{{ followNum }}</i>
        </button>
        <NuxtLink class="spb__act" to="/store/type">商家目录</NuxtLink>
        <a v-if="webUrl" class="spb__act spb__act--web" href="javascript:;" @click.prevent="openWeb">进入品牌官网 &gt;</a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// StoreSiteBar：仅「已开启官网化」的店铺在产品目录页顶部显示，属于官网化后的统一入口条。
const route = useRoute()
const { id, info, isFollow, refreshStoreDetail } = await useStoreDetail()
const { loggedIn } = useAuth()

const name = computed(() => String(info.value?.name || '').trim())
const logo = computed(() => String(info.value?.shop_logo || '').trim())
const followNum = computed(() => Number(info.value?.follow_num || 0))
const tpl = computed(() => {
  const t = String(info.value?.site_tpl || 'a')
  return t === 'b' || t === 'c' ? t : 'a'
})
const siteTo = computed(() => `/store/${id.value}/home`)

// webUrl：裸域名补协议，非 http(s) 视为无效（防注入）
const webUrl = computed(() => {
  const w = String(info.value?.web || '').trim()
  if (!w) return ''
  if (/^https?:\/\//i.test(w)) return w
  return /^[\w-]+(\.[\w-]+)+/.test(w) ? `https://${w}` : ''
})

// openWeb：外链二次确认后新窗口打开
function openWeb() {
  const w = webUrl.value
  if (!w || !import.meta.client) return
  if (window.confirm(`温馨提示\n即将跳转到第三方网站，请注意您的账号和财产安全。\n${w}`)) {
    window.open(w, '_blank', 'noopener')
  }
}

// onFollow：关注切换；未登录先去登录
async function onFollow() {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  try {
    await apiPost('/api/webStore/follow', { seller_id: id.value, type: isFollow.value ? 2 : 1 })
    await refreshStoreDetail()
  } catch (e) { /* useApi 已提示 */ }
}
</script>

<style scoped>
.container { max-width: var(--max); margin: 0 auto; padding: 0 24px; }
.spb { border-bottom: 1px solid var(--c-line); background: var(--c-card); }
.spb__in { display: flex; align-items: center; gap: 16px; height: 46px; }
.spb__home { display: inline-flex; min-width: 0; align-items: center; gap: 8px; color: var(--c-ink); text-decoration: none; }
.spb__home img { width: 24px; height: 24px; border-radius: var(--r-xs); object-fit: contain; }
.spb__ph { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: var(--r-xs); background: var(--c-accent-soft); color: var(--c-accent); font-size: 13px; font-weight: 700; }
.spb__home b { overflow: hidden; max-width: 320px; font-size: var(--fs-sm); white-space: nowrap; text-overflow: ellipsis; }
.spb__home em { flex: 0 0 auto; color: var(--c-accent); font-size: var(--fs-xs); font-style: normal; }
.spb__home:hover b { color: var(--c-accent); }

.spb__acts { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.spb__act { display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 13px; border: 1px solid var(--c-line); border-radius: var(--r-pill); background: var(--c-card); color: var(--c-muted); font-size: var(--fs-xs); text-decoration: none; cursor: pointer; transition: var(--ease); }
.spb__act:hover { border-color: var(--c-accent); color: var(--c-accent); }
.spb__act.is-on { border-color: var(--c-accent); background: var(--c-accent-soft); color: var(--c-accent); }
.spb__act i { font-style: normal; }
.spb__act--web { border-color: var(--c-accent); background: var(--c-accent); color: #fff; }
.spb__act--web:hover { border-color: var(--c-accent-dark); background: var(--c-accent-dark); color: #fff; }

/* 模板差异：B 用直角，C 用更圆的胶囊，A 保持默认 */
.spb--b .spb__act { border-radius: var(--r-xs); }
.spb--c .spb__act { border-radius: var(--r-pill); }

@media (max-width: 900px) {
  .container { padding: 0 14px; }
  .spb__in { height: auto; flex-wrap: wrap; gap: 8px; padding: 10px 0; }
  .spb__home b { max-width: 180px; }
  .spb__acts { width: 100%; margin-left: 0; overflow-x: auto; }
  .spb__act { flex: 0 0 auto; }
}
</style>
