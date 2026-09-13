<template>
  <NuxtLink :to="`/goods/${goods.id}`" class="goods-card">
    <div class="thumb">
      <img v-if="img" :src="img" :alt="goods.name" loading="lazy" />
    </div>
    <div class="body">
      <div class="name" :title="goods.name">{{ goods.name }}</div>
      <div v-if="goods.sku" class="sku">{{ goods.sku }}</div>
      <div class="foot">
        <span class="price"><span class="unit">¥</span>{{ goods.price }}</span>
        <span class="muted">销量 {{ goods.sales ?? 0 }}</span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import { firstImage } from '~/composables/useApi'
const props = defineProps<{ goods: any }>()
const img = computed(() => firstImage(props.goods?.slider_image))
</script>
