<script setup>
// 行业资讯：浅色冷调科技风新闻卡片
import { IconEye, IconArrowRight } from '@tabler/icons-vue'
import SectionHeader from '../../../components/ui/SectionHeader.vue'

defineProps({
  news: { type: Array, default: () => [] },
})

function fmtDate(s) {
  return (s || '').slice(0, 10)
}
</script>

<template>
  <section class="container-px py-16 sm:py-20">
    <SectionHeader
      label="行业资讯"
      title="电子元器件市场动态"
      desc="聚焦行业趋势、价格走势与深度解读"
    >
      <template #action>
        <RouterLink
          to="/article"
          class="hidden items-center gap-1 text-sm font-semibold text-tech-500 hover:text-tech-600 sm:inline-flex"
        >
          更多资讯
          <IconArrowRight :size="16" />
        </RouterLink>
      </template>
    </SectionHeader>

    <div v-if="news.length" class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <RouterLink
        v-for="(n, i) in news.slice(0, 6)"
        :key="n.id"
        :to="`/article/${n.id}`"
        class="reveal group flex flex-col overflow-hidden rounded-2xl bg-night-3 ring-1 ring-edge card-hover"
        :style="{ transitionDelay: `${(i % 3) * 70}ms` }"
      >
        <div class="aspect-[16/9] overflow-hidden bg-night-2">
          <img
            v-if="n.img"
            :src="n.img"
            :alt="n.title"
            class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div v-else class="flex h-full w-full items-center justify-center bg-gradient-to-br from-tech-50 to-night-2">
            <span class="font-mono-tech text-2xl font-bold text-tech-300">{{ (n.title || '？').charAt(0) }}</span>
          </div>
        </div>
        <div class="flex flex-1 flex-col p-5">
          <h3 class="line-clamp-2 text-[15px] font-semibold leading-snug text-snow transition-colors group-hover:text-tech-500">
            {{ n.title }}
          </h3>
          <p v-if="n.desc" class="mt-2 line-clamp-2 text-sm text-mist">{{ n.desc }}</p>
          <div class="mt-auto flex items-center gap-4 pt-3 text-xs text-fog">
            <span class="font-mono-tech">{{ fmtDate(n.create_time) }}</span>
            <span v-if="n.views" class="inline-flex items-center gap-1">
              <IconEye :size="13" /> {{ n.views }}
            </span>
          </div>
        </div>
      </RouterLink>
    </div>
  </section>
</template>
