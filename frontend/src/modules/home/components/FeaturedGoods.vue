<script setup>
// 精选产品
import ProductCard from '../../../components/ui/ProductCard.vue'
import SectionHeader from '../../../components/ui/SectionHeader.vue'

defineProps({
  products: { type: Array, default: () => [] },
})

function goInquiry(product) {
  window.location.href = `/portal/purchase?product_id=${product.id}&name=${encodeURIComponent(product.name)}`
}
</script>

<template>
  <section class="bg-white py-16 sm:py-20">
    <div class="container-px">
      <SectionHeader
        label="现货精选"
        title="精选产品"
        desc="厂家直供，常用型号常备库存，支持一件代发"
      >
        <template #action>
          <RouterLink
            to="/goods"
            class="hidden items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700 sm:inline-flex"
          >
            更多产品 →
          </RouterLink>
        </template>
      </SectionHeader>

      <div class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <ProductCard
          v-for="(p, i) in products.slice(0, 8)"
          :key="p.id"
          :product="p"
          class="reveal"
          :style="{ transitionDelay: `${(i % 4) * 70}ms` }"
          @inquiry="goInquiry"
        />
      </div>
    </div>
  </section>
</template>
