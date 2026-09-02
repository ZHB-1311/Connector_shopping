<script setup>
// 产品卡片：深色工业科技风 B2B 商品卡
import { useRouter } from 'vue-router'
import { IconShoppingCart, IconArrowRight } from '@tabler/icons-vue'

const props = defineProps({
  product: { type: Object, required: true },
  compact: { type: Boolean, default: false },
})

const emit = defineEmits(['inquiry'])
const router = useRouter()

const imageSrc = (p) => p.image || (p.images && p.images[0]) || ''
const price = (p) =>
  typeof p.price === 'number' ? p.price : Number(p.price || 0)

// 整卡点击进详情页（询价按钮会阻止冒泡，保留自身行为）
function goDetail() {
  if (!props.product?.id) return
  router.push(`/goods/${props.product.id}`)
}
</script>

<template>
  <article
    class="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-night-3 ring-1 ring-edge card-hover"
    @click="goDetail"
  >
    <!-- 图片区 -->
    <div class="relative aspect-[4/3] overflow-hidden bg-night-2">
      <img
        v-if="imageSrc(product)"
        :src="imageSrc(product)"
        :alt="product.name"
        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
      />
      <div
        v-else
        class="flex h-full w-full items-center justify-center bg-gradient-to-br from-night-4 to-night-2"
      >
        <span class="text-3xl font-bold text-tech-400">
          {{ (product.name || '?').charAt(0) }}
        </span>
      </div>
      <!-- 品牌徽章 -->
      <span
        v-if="product.glc"
        class="absolute left-3 top-3 rounded-md bg-night/80 px-2 py-0.5 text-[11px] font-semibold text-snow ring-1 ring-edge backdrop-blur"
      >
        {{ product.glc }}
      </span>
      <span
        v-if="product.brand"
        class="absolute right-3 top-3 rounded-md bg-tech-500/90 px-2 py-0.5 text-[11px] font-semibold text-night backdrop-blur"
      >
        {{ product.brand }}
      </span>
    </div>

    <!-- 内容区 -->
    <div class="flex flex-1 flex-col p-4" :class="compact ? 'gap-2' : 'gap-3'">
      <h3 class="line-clamp-2 text-sm font-semibold leading-snug text-snow">
        {{ product.name }}
      </h3>

      <div v-if="product.spec || product.package" class="flex flex-wrap gap-1.5">
        <span
          v-for="t in [product.spec, product.package].filter(Boolean).slice(0, 2)"
          :key="t"
          class="rounded-md bg-night-2 px-2 py-0.5 font-mono-tech text-[11px] text-mist ring-1 ring-edge"
        >
          {{ t }}
        </span>
      </div>

      <div class="mt-auto flex items-end justify-between gap-2 pt-2">
        <div>
          <p class="text-[11px] text-fog">参考价</p>
          <p class="text-lg font-bold text-tech-400">
            ¥{{ price(product).toLocaleString('zh-CN', { maximumFractionDigits: 2 }) }}
            <span class="text-xs font-medium text-fog">/{{ product.unit || '个' }}</span>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            v-if="!compact"
            class="flex h-9 items-center gap-1.5 rounded-xl bg-tech-500 px-3.5 text-xs font-semibold text-night transition-all hover:bg-tech-400 active:scale-95"
            @click.stop="emit('inquiry', product)"
          >
            <IconShoppingCart :size="15" />
            询价
          </button>
          <RouterLink
            :to="`/goods/${product.id}`"
            class="flex h-9 w-9 items-center justify-center rounded-xl text-fog transition-colors hover:bg-night-2 hover:text-tech-400"
            :aria-label="`查看 ${product.name}`"
            @click.stop
          >
            <IconArrowRight :size="17" />
          </RouterLink>
        </div>
      </div>
    </div>
  </article>
</template>
