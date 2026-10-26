<template>
  <section class="ab">
    <header class="ab__hd">
      <span class="ab__ico" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M4 9.5v5a1.5 1.5 0 0 0 1.5 1.5H8l5.2 3.6c.7.5 1.8 0 1.8-.9V5.3c0-.9-1.1-1.4-1.8-.9L8 8H5.5A1.5 1.5 0 0 0 4 9.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /><path d="M18 9.2a4 4 0 0 1 0 5.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /></svg>
      </span>
      <h2 class="ab__ttl">商城公告</h2>
      <NuxtLink class="ab__more" to="/promo/announcements">
        查看全部
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5.5 7 6.5-7 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </NuxtLink>
    </header>

    <ul v-if="items.length" class="ab__list">
      <li v-for="item in items" :key="item.id" class="ab__item">
        <NuxtLink class="ab__link" :to="{ path: `/promo/announcements/${item.id}` }">
          <span v-if="item.is_top" class="ab__top">置顶</span>
          <span class="ab__name" :title="item.title">{{ item.title }}</span>
          <time class="ab__date">{{ dateOf(item.create_time) }}</time>
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="ab__empty">暂无公告</p>

    <footer v-if="total > items.length" class="ab__foot">
      <NuxtLink to="/promo/announcements">还有 {{ total - items.length }} 条公告，去公告列表查看</NuxtLink>
    </footer>
  </section>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ items: any[]; total?: number }>(), { items: () => [], total: 0 })

function dateOf(v: any): string {
  const s = String(v || '')
  return s ? s.slice(0, 10) : ''
}
</script>

<style scoped>
.ab {
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
}
.ab__hd {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 22px;
  border-bottom: 1px solid var(--c-line-2);
  background: var(--c-accent-soft);
}
.ab__ico {
  display: inline-flex;
  width: 20px;
  height: 20px;
  color: var(--c-accent);
}
.ab__ico svg {
  width: 100%;
  height: 100%;
}
.ab__ttl {
  margin: 0;
  color: var(--c-ink);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.ab__more {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
  color: var(--c-muted);
  font-size: 12.5px;
  text-decoration: none;
  transition: var(--ease);
}
.ab__more svg {
  width: 14px;
  height: 14px;
}
.ab__more:hover {
  color: var(--c-accent);
}

.ab__list {
  margin: 0;
  padding: 4px 0;
  list-style: none;
}
.ab__item + .ab__item {
  border-top: 1px dashed var(--c-line-2);
}
.ab__link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 22px;
  color: var(--c-muted);
  text-decoration: none;
  transition: var(--ease);
}
.ab__link:hover {
  background: var(--c-bg);
  color: var(--c-accent);
}
.ab__top {
  flex: 0 0 auto;
  padding: 1px 7px;
  border-radius: var(--r-xs);
  background: var(--c-accent);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.6;
}
.ab__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--c-ink);
  font-size: 13.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ab__link:hover .ab__name {
  color: var(--c-accent);
}
.ab__date {
  flex: 0 0 auto;
  color: var(--c-label);
  font-family: var(--font-mono);
  font-size: 11.5px;
}
.ab__empty {
  margin: 0;
  padding: 36px 0;
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}
.ab__foot {
  padding: 10px 22px 14px;
  border-top: 1px solid var(--c-line-2);
  color: var(--c-label);
  font-size: 12px;
  text-align: center;
}
.ab__foot a {
  color: var(--c-muted);
  text-decoration: none;
}
.ab__foot a:hover {
  color: var(--c-accent);
}

@media (max-width: 760px) {
  .ab__hd,
  .ab__link,
  .ab__foot {
    padding-left: 16px;
    padding-right: 16px;
  }
  .ab__date {
    font-size: 11px;
  }
}
</style>
