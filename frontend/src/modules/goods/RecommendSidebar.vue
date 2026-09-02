<template>
  <div class="space-y-8">
    <!-- 热销推荐 -->
    <section v-if="hot.length" class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
      <h3 class="flex items-center gap-2 text-sm font-bold text-ink">
        <IconFlame :size="16" class="text-orange-500" /> 热销推荐
      </h3>
      <ul class="mt-4 space-y-1">
        <li v-for="p in hot" :key="'h' + p.id">
          <RouterLink
            :to="`/goods/${p.id}`"
            class="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-surface"
          >
            <img
              :src="firstImg(p.slider_image)"
              :alt="p.name"
              class="h-16 w-16 shrink-0 rounded-lg object-cover ring-1 ring-line"
            />
            <div class="min-w-0 flex-1">
              <p class="line-clamp-2 text-sm leading-snug text-ink-soft transition-colors group-hover:text-brand-600">
                {{ p.name }}
              </p>
              <p class="mt-1 font-display text-sm font-bold text-brand-600">{{ priceText(p.price) }}</p>
            </div>
          </RouterLink>
        </li>
      </ul>
    </section>

    <!-- 相关推荐（同分类） -->
    <section v-if="related.length" class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
      <h3 class="flex items-center gap-2 text-sm font-bold text-ink">
        <IconTag :size="16" class="text-brand-500" /> 相关推荐
      </h3>
      <ul class="mt-4 space-y-1">
        <li v-for="p in related" :key="'r' + p.id">
          <RouterLink
            :to="`/goods/${p.id}`"
            class="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-surface"
          >
            <img
              :src="firstImg(p.slider_image)"
              :alt="p.name"
              class="h-16 w-16 shrink-0 rounded-lg object-cover ring-1 ring-line"
            />
            <div class="min-w-0 flex-1">
              <p class="line-clamp-2 text-sm leading-snug text-ink-soft transition-colors group-hover:text-brand-600">
                {{ p.name }}
              </p>
              <p class="mt-1 font-display text-sm font-bold text-brand-600">{{ priceText(p.price) }}</p>
            </div>
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { IconFlame, IconTag } from '@tabler/icons-vue'
import { relatedApi, hotApi } from '../../api/shop'
import { parseImages } from '../../api/image'

const props = defineProps({
  // 当前商品 id，用于拉取同分类相关推荐（后端自动排除自身）
  goodsId: { type: [Number, String], default: null },
})

const hot = ref([])
const related = ref([])

function firstImg(slider) {
  const arr = parseImages(slider)
  return arr[0] || ''
}

function priceText(p) {
  return Number(p) > 0 ? '¥' + Number(p).toFixed(3) : '面议'
}

onMounted(async () => {
  try {
    const [hots, rels] = await Promise.all([
      hotApi.list(5),
      props.goodsId ? relatedApi.list(props.goodsId, 5) : Promise.resolve([]),
    ])
    hot.value = (hots?.data || []).slice(0, 5)
    related.value = (rels || []).slice(0, 5)
  } catch {
    // 侧栏为非关键模块，静默失败
  }
})
</script>
