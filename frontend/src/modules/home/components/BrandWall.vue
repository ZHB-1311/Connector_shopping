<script setup>
// 品牌专区：现代化品牌 logo 网格
import { IconArrowRight } from '@tabler/icons-vue'
import SectionHeader from '../../../components/ui/SectionHeader.vue'

defineProps({
  brands: { type: Array, default: () => [] },
})

function goBrand(b) {
  window.location.href = `/portal/brand/${b.id}`
}
</script>

<template>
  <section class="bg-tech-wash py-16 sm:py-20">
    <div class="container-px">
      <SectionHeader
        label="品牌专区"
        title="国际大牌 · 原厂正品"
        desc="覆盖连接器、被动元件、半导体等多品类品牌"
      >
        <template #action>
          <RouterLink
            to="/brand"
            class="hidden items-center gap-1 text-sm font-semibold text-tech-500 hover:text-tech-600 sm:inline-flex"
          >
            查看更多品牌
            <IconArrowRight :size="16" />
          </RouterLink>
        </template>
      </SectionHeader>

      <div v-if="brands.length" class="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        <button
          v-for="b in brands"
          :key="b.id"
          @click="goBrand(b)"
          class="reveal group flex h-20 items-center justify-center rounded-2xl bg-night-3 px-4 ring-1 ring-edge card-hover"
        >
          <img
            v-if="b.logo"
            :src="b.logo"
            :alt="b.name"
            class="max-h-10 max-w-full object-contain opacity-70 grayscale transition-all group-hover:opacity-100 group-hover:grayscale-0"
          />
          <span v-else class="text-sm font-semibold text-mist group-hover:text-tech-500">{{ b.name }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
