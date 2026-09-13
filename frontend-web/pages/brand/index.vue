<template>
  <div class="brand-page">
    <section v-if="recommend.length" class="section">
      <h2 class="section-title">推荐品牌</h2>
      <div class="rec-grid">
        <NuxtLink v-for="b in recommend" :key="b.id" :to="`/brand/${b.id}`" class="rec-item">
          <img v-if="b.icon" :src="b.icon" :alt="b.name" />
          <span>{{ b.name }}</span>
        </NuxtLink>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">全部品牌</h2>
      <div class="letter-nav">
        <a v-for="l in letters" :key="l" :href="`#letter-${l}`">{{ l }}</a>
      </div>
      <div v-for="l in letters" :id="`letter-${l}`" :key="l" class="letter-block">
        <template v-if="grouped[l]?.length">
          <h3 class="letter">{{ l }}</h3>
          <div class="brand-grid">
            <NuxtLink v-for="b in grouped[l]" :key="b.id" :to="`/brand/${b.id}`" class="brand-item">
              <img v-if="b.icon" :src="b.icon" :alt="b.name" />
              <span class="bname">{{ b.name }}</span>
              <span class="bnum">{{ b.num }} 件</span>
            </NuxtLink>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '品牌大全 - 电子元器件之家' })
const { data } = await useAsyncData('brand-index', async () => {
  try {
    return await apiGet<any>('/api/webBrand/index')
  } catch {
    return {}
  }
})
const letters = computed<string[]>(() => data.value?.letter || [])
const grouped = computed<Record<string, any[]>>(() => data.value?.alist || {})
const recommend = computed<any[]>(() => (data.value?.tlist || []).flat())
</script>

<style scoped>
.rec-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; }
.rec-item { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px; border: 1px solid var(--border); border-radius: var(--radius); font-size: 13px; }
.rec-item img { height: 36px; object-fit: contain; }
.letter-nav { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.letter-nav a { width: 26px; height: 26px; line-height: 26px; text-align: center; border: 1px solid var(--border); border-radius: 4px; font-size: 13px; }
.letter-nav a:hover { background: var(--primary); color: #fff; border-color: var(--primary); }
.letter-block { margin-bottom: 10px; }
.letter { margin: 14px 0 8px; font-size: 16px; color: var(--primary); border-bottom: 1px solid var(--border); padding-bottom: 4px; }
.brand-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.brand-item { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px; border: 1px solid var(--border); border-radius: var(--radius); text-align: center; }
.brand-item img { height: 30px; object-fit: contain; }
.bname { font-size: 13px; }
.bnum { font-size: 11px; color: var(--text-3); }
@media (max-width: 992px) { .rec-grid, .brand-grid { grid-template-columns: repeat(3, 1fr); } }
</style>
