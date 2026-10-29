<template>
  <section class="sb">
    <!-- 品牌信息条：Logo + 店铺名 + 进入品牌官网 + 简介 -->
    <div class="sb-info">
      <div class="sb-info__logo">
        <img v-if="logo && !logoFail" :src="logo" :alt="name" @error="logoFail = true">
        <span v-else class="sb-info__ph">{{ (name || '?').slice(0, 1) }}</span>
      </div>

      <div class="sb-info__main">
        <div class="sb-info__top">
          <h1 class="sb-info__name" :title="name">{{ name || '店铺' }}</h1>
          <a v-if="webUrl" class="sb-info__web" href="javascript:;" @click.prevent="openWeb">进入品牌官网 &gt;</a>
        </div>

        <p v-if="desc" class="sb-info__desc" :class="{ 'is-open': descOpen }">{{ desc }}</p>
        <p v-else class="sb-info__desc is-empty">该店铺还没有填写店铺简介</p>

        <button v-if="descLong" class="sb-info__more" type="button" @click="descOpen = !descOpen">
          {{ descOpen ? '收起介绍' : '展示更多介绍' }}
          <svg class="sb-info__more-ico" :class="{ 'is-open': descOpen }" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
      </div>
    </div>

    <!-- 目录 / 店铺 双入口（对齐 www 站 desc 页的「商家目录 / 商家店铺」） -->
    <nav class="sb-tabs">
      <NuxtLink class="sb-tab" :class="{ 'is-on': active === 'desc' }" :to="`/store/${id}`">商家目录</NuxtLink>
      <NuxtLink class="sb-tab" :class="{ 'is-on': active === 'shop' }" :to="`/store/${id}/about`">商家店铺</NuxtLink>

      <button class="sb-follow" :class="{ 'is-on': isFollow }" type="button" @click="onFollow">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="!isFollow" d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path v-else d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        {{ isFollow ? '已关注' : '关注店铺' }}
      </button>
    </nav>
  </section>
</template>

<script setup lang="ts">
// 店铺页公共头部：品牌信息条 + 「商家目录 / 商家店铺」切换 + 关注按钮。
// 数据来自 useStoreDetail（与页面壳共用同一 asyncData key，不会重复请求）。
defineProps<{ active: 'desc' | 'shop' }>()

const route = useRoute()
const { id, info, isFollow, refreshStoreDetail } = await useStoreDetail()
const { loggedIn } = useAuth()

const logoFail = ref(false)
const descOpen = ref(false)

const name = computed(() => String(info.value?.name || '').trim())
const logo = computed(() => String(info.value?.shop_logo || '').trim())
const desc = computed(() => String(info.value?.desc || '').replace(/<[^>]+>/g, '').trim())
// 简介超过 90 字才给「展示更多介绍」按钮，短简介直接全展示
const descLong = computed(() => desc.value.length > 90)

// webUrl：后台填的官网可能是裸域名（www.xxx.com），补上协议再用
const webUrl = computed(() => {
  const w = String(info.value?.web || '').trim()
  if (!w) return ''
  return /^https?:\/\//i.test(w) ? w : `https://${w}`
})

// openWeb：点「进入品牌官网」先提示外链风险，确认后新窗口打开（对齐参考站口径）
function openWeb() {
  const w = webUrl.value
  if (!w) return
  if (!import.meta.client) return
  if (window.confirm(`温馨提示\n即将跳转到第三方网站，请注意您的账号和财产安全。\n${w}`)) {
    window.open(w, '_blank', 'noopener')
  }
}

// onFollow：点「关注店铺」切换关注状态；未登录先去登录再回本页
async function onFollow() {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  try {
    await apiPost('/api/webStore/follow', { seller_id: id.value, type: isFollow.value ? 2 : 1 })
    await refreshStoreDetail()
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '操作失败')
  }
}
</script>

<style scoped>
.sb {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ---------- 品牌信息条 ---------- */
.sb-info {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 22px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.sb-info__logo {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 168px;
  height: 100px;
  padding-right: 20px;
  border-right: 1px solid var(--c-line-2);
}
.sb-info__logo img {
  max-width: 148px;
  max-height: 88px;
  object-fit: contain;
  display: block;
}
.sb-info__ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 88px;
  height: 88px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, var(--c-accent-soft), var(--c-blue-soft));
  color: var(--c-accent);
  font-size: 34.5px;
  font-weight: 700;
}
.sb-info__main {
  flex: 1 1 auto;
  min-width: 0;
}
.sb-info__top {
  display: flex;
  align-items: baseline;
  gap: 14px;
  flex-wrap: wrap;
}
.sb-info__name {
  margin: 0;
  color: var(--c-ink);
  font-size: 21.5px;
  font-weight: 600;
  line-height: 1.4;
}
.sb-info__web {
  flex: 0 0 auto;
  color: var(--c-accent);
  font-size: 13.5px;
  text-decoration: none;
  transition: var(--ease);
}
.sb-info__web:hover {
  color: var(--c-accent-dark);
  text-decoration: underline;
}
.sb-info__desc {
  display: -webkit-box;
  overflow: hidden;
  margin: 10px 0 0;
  color: var(--c-muted);
  font-size: 14px;
  line-height: 1.9;
  word-break: break-word;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.sb-info__desc.is-open {
  -webkit-line-clamp: unset;
  display: block;
}
.sb-info__desc.is-empty {
  color: var(--c-label);
}
.sb-info__more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--c-accent);
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
}
.sb-info__more-ico {
  width: 13px;
  height: 13px;
  transition: transform 0.2s ease;
}
.sb-info__more-ico.is-open {
  transform: rotate(180deg);
}

/* ---------- 商家目录 / 商家店铺 ---------- */
.sb-tabs {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.sb-tab {
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 22px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-accent);
  font-size: 14.5px;
  text-decoration: none;
  transition: var(--ease);
}
.sb-tab:hover {
  background: var(--c-accent-soft);
}
.sb-tab.is-on {
  background: var(--c-accent);
  color: #fff;
  font-weight: 600;
}
.sb-tab.is-on:hover {
  background: var(--c-accent-dark);
}
.sb-follow {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  margin-left: auto;
  padding: 0 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-family: inherit;
  font-size: 13.5px;
  cursor: pointer;
  transition: var(--ease);
}
.sb-follow svg {
  width: 14px;
  height: 14px;
}
.sb-follow:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.sb-follow.is-on {
  border-color: var(--c-line);
  background: var(--c-line-2);
  color: var(--c-muted);
}
.sb-follow.is-on:hover {
  border-color: var(--c-hot);
  background: var(--c-hot-soft);
  color: var(--c-hot);
}

@media (max-width: 760px) {
  .sb-info {
    flex-wrap: wrap;
    gap: 12px;
    padding: 14px;
  }
  .sb-info__logo {
    width: 100%;
    height: auto;
    padding: 0 0 10px;
    border-right: 0;
    border-bottom: 1px solid var(--c-line-2);
  }
  .sb-info__logo img {
    max-height: 64px;
  }
  .sb-info__name {
    font-size: 18.5px;
  }
  .sb-tabs {
    padding: 10px 12px;
  }
  .sb-tab {
    padding: 0 14px;
    font-size: 14px;
  }
}
</style>
