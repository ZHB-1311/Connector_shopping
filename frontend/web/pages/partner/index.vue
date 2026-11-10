<template>
  <div class="pt-page">
    <div class="container">
      <!-- 顶部两个页签：热门品牌 / 合作伙伴，与首页轨道同一口径 -->
      <nav class="pt-tabs" aria-label="品牌分类">
        <button
          v-for="t in tabs"
          :key="t.value"
          class="pt-tabs__btn"
          :class="{ 'is-active': activeType === t.value }"
          type="button"
          @click="activeType = t.value"
        >{{ t.label }}</button>
      </nav>

      <div v-if="list.length" class="pt-grid">
        <a
          v-for="b in list"
          :key="b.id"
          class="pt-card"
          :href="b.url || 'javascript:;'"
          :target="b.url ? '_blank' : undefined"
          rel="noopener noreferrer nofollow"
          :title="b.name"
        >
          <img
            v-if="b.pic && !fail[b.id]"
            :src="b.pic"
            :alt="b.name"
            loading="lazy"
            @error="fail[b.id] = true"
          >
          <span v-else class="pt-card__name">{{ b.name }}</span>
        </a>
      </div>

      <div v-else class="pt-empty">暂无数据</div>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '热门品牌 / 合作伙伴 - 电子元器件之家' })

// 品牌与合作伙伴列表：/api/webPartner/index 一次给两组，切页签不重新请求
const { data } = await useAsyncData('partner-index', async () => {
  try {
    return await apiGet<any>('/api/webPartner/index')
  } catch {
    return {}
  }
})

const route = useRoute()
const tabs = [
  { value: 1, label: '热门品牌' },
  { value: 2, label: '合作伙伴' }
]
// 初始页签：支持 /partner?type=2 直接落在「合作伙伴」
const activeType = ref(Number(route.query.type) === 2 ? 2 : 1)
// logo 加载失败时降级显示品牌名，避免卡片空着
const fail = ref<Record<number, boolean>>({})
// 装修块后台数据（position=3=品牌专区「热门品牌」页签）：优先覆盖，没有回退接口 hot
const { data: decoBrand } = await useAsyncData('partner-deco', async () => {
  try {
    return await apiGet<any>('/api/webDecoration/index?position=3')
  } catch {
    return { list: [] }
  }
})
const list = computed<any[]>(() => {
  // 「合作伙伴」页签始终用原接口数据，不参与装修块覆盖
  if (activeType.value === 2) return data.value?.partner || []
  // 「热门品牌」页签优先用后台装修块
  const deco = decoBrand.value?.list || []
  if (deco.length) {
    // 映射成模板要的 {id,name,pic,url}
    return deco.map((d: any) => ({ id: d.id, name: d.name, pic: d.pic_url, url: d.target_url }))
  }
  return data.value?.hot || []
})
</script>

<style scoped>
.pt-page {
  min-height: 60vh;
  padding: 26px 0 56px;
  background: var(--c-bg);
}

/* ---------- 页签：文字居中，选中项下方主色短下划线 ---------- */
.pt-tabs {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 56px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--c-line);
}
.pt-tabs__btn {
  position: relative;
  padding: 0 2px 14px;
  border: 0;
  background: none;
  color: var(--c-muted);
  font-family: inherit;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: var(--ease);
}
.pt-tabs__btn:hover {
  color: var(--c-ink);
}
.pt-tabs__btn.is-active {
  color: var(--c-accent);
}
.pt-tabs__btn.is-active::after {
  content: '';
  position: absolute;
  left: -8px;
  right: -8px;
  bottom: -1px;
  height: 2.5px;
  border-radius: 2px;
  background: var(--c-accent);
}

/* ---------- 卡片网格：桌面 6 列，随宽度降列 ---------- */
.pt-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}
.pt-card {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 78px;
  padding: 10px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  text-decoration: none;
  transition: var(--ease);
}
.pt-card:hover {
  border-color: var(--c-accent);
  box-shadow: 0 6px 18px rgba(10, 111, 214, 0.12);
  transform: translateY(-1px);
}
.pt-card img {
  max-width: 100%;
  max-height: 46px;
  object-fit: contain;
}
.pt-card__name {
  color: var(--c-ink);
  font-size: 14.5px;
  font-weight: 700;
  text-align: center;
}

@media (max-width: 1200px) {
  .pt-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .pt-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .pt-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pt-card { min-height: 64px; padding: 8px 10px; }
  .pt-card img { max-height: 36px; }
}

.pt-empty {
  padding: 60px 0;
  color: var(--c-muted);
  text-align: center;
}
</style>