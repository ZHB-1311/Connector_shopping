<template>
  <NuxtLink class="clr-card" :class="{ 'is-out': item.sold_out }" :to="`/goods/${item.id}`" :title="item.name">
    <div class="clr-card__pic">
      <img v-if="item.image" :src="item.image" :alt="item.name" loading="lazy" />
      <span v-else class="clr-card__noimg">暂无图片</span>
      <span v-if="item.discount_text" class="clr-card__badge">
        <b>{{ rateNumber(item.discount_text) }}</b><i>折</i>
      </span>
      <span v-else class="clr-card__badge is-word">清仓</span>
      <span v-if="item.is_featured" class="clr-card__feat">精选</span>
      <span v-if="item.sold_out" class="clr-card__mask">已售罄</span>
    </div>
    <div class="clr-card__bd">
      <h3 class="clr-card__ttl">{{ item.name }}</h3>
      <p class="clr-card__sku">{{ item.sku || '—' }}</p>
      <div class="clr-card__price">
        <span class="clr-card__now num">¥{{ item.clearance_price }}</span>
        <span v-if="Number(item.original_price) > 0" class="clr-card__old num">¥{{ item.original_price }}</span>
      </div>
      <div class="clr-card__ft">
        <span class="clr-card__self">平台自营</span>
        <span v-if="item.sold_out" class="clr-card__stock is-out">已售罄</span>
        <span v-else-if="item.allow_purchase === 0" class="clr-card__stock is-pause">暂停销售</span>
        <span v-else class="clr-card__stock">库存 {{ item.stock }}</span>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{ item: any }>()

/* 「7折」→ 7；「7.5折」→ 7.5（数字单独放大，折字小一号） */
function rateNumber(text: any): string {
  return String(text || '').replace(/折/g, '').trim()
}
</script>

<style scoped>
.clr-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  color: inherit;
  text-decoration: none;
  box-shadow: var(--sh-soft);
  transition: var(--ease);
}
.clr-card:hover {
  border-color: var(--c-accent);
  box-shadow: var(--sh-soft-hover);
  transform: translateY(-2px);
}
.clr-card__pic {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 0.78;
  background: #fff;
  overflow: hidden;
}
.clr-card__pic img {
  max-width: 92%;
  max-height: 92%;
  object-fit: contain;
  transition: transform 0.25s ease;
}
.clr-card:hover .clr-card__pic img {
  transform: scale(1.04);
}
.clr-card__noimg {
  color: var(--c-label);
  font-size: 12px;
}
.clr-card__badge {
  position: absolute;
  top: 2px;
  left: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 90px;
  height: 95px;
  background: url('/img/clearance-badge.png') center / 100% 100% no-repeat;
  color: #fff;
  line-height: 1;
  pointer-events: none;
}
.clr-card__badge b {
  font-size: 42px;
  font-weight: 900;
  line-height: 0.9;
  letter-spacing: -0.04em;
  text-shadow: 0 1px 2px rgba(150, 28, 8, 0.45);
}
.clr-card__badge i {
  margin: 15px 0 0 1px;
  font-size: 13px;
  font-style: normal;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(150, 28, 8, 0.45);
}
.clr-card__badge.is-word {
  font-size: 13px;
  font-weight: 700;
}
.clr-card__feat {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 2px 8px;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: 11px;
}
.clr-card__mask {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(11, 31, 51, 0.46);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.clr-card__bd {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px 14px;
}
.clr-card__ttl {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 42px;
  margin: 0;
  color: var(--c-ink);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
}
.clr-card__sku {
  margin: 0;
  overflow: hidden;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.clr-card__price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: auto;
}
.clr-card__now {
  color: var(--c-price);
  font-size: 19px;
  font-weight: 700;
}
.clr-card__old {
  color: var(--c-text-3, var(--c-label));
  font-size: 12px;
  text-decoration: line-through;
}
.clr-card__ft {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px dashed var(--c-line-2);
  font-size: 12px;
}
.clr-card__self {
  color: var(--c-accent);
  font-weight: 600;
}
.clr-card__stock {
  color: var(--c-label);
}
.clr-card__stock.is-out {
  color: var(--c-label);
}
.clr-card__stock.is-pause {
  color: var(--c-hot);
}
.clr-card.is-out {
  filter: grayscale(0.25);
}
</style>
