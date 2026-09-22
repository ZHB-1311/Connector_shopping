<template>
  <nav v-if="lastPage > 1" class="list_pagination" aria-label="分页">
    <div class="pagination">
      <ul class="pagination">
        <li :class="{ disabled: page <= 1 }">
          <a href="javascript:;" @click.prevent="go(page - 1)">上一页</a>
        </li>
        <li v-for="(p, i) in pages" :key="i" :class="{ active: p === page, disabled: p === '...' }">
          <span v-if="p === '...'" class="delimiter">…</span>
          <a v-else href="javascript:;" @click.prevent="go(p)">{{ p }}</a>
        </li>
        <li :class="{ disabled: page >= lastPage }">
          <a href="javascript:;" @click.prevent="go(page + 1)">下一页</a>
        </li>
      </ul>
    </div>
  </nav>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ page: number; lastPage: number }>(), { page: 1, lastPage: 1 })
const emit = defineEmits<{ (e: 'change', p: number): void }>()

const pages = computed<(number | '...')[]>(() => {
  const last = Math.max(1, props.lastPage || 1)
  const cur = Math.min(Math.max(1, props.page || 1), last)
  const out: (number | '...')[] = []
  const push = (n: number | '...') => {
    if (out[out.length - 1] !== n) out.push(n)
  }
  for (let p = 1; p <= last; p++) {
    if (p === 1 || p === last || Math.abs(p - cur) <= 2) push(p)
    else push('...')
  }
  return out
})

function go(p: number) {
  if (p >= 1 && p <= (props.lastPage || 1) && p !== props.page) emit('change', p)
}
</script>

<style scoped>
/* 响应式：窄屏分页允许换行、收小点击区（用 .site 前缀提高优先级以覆盖全局分页样式） */
@media (max-width: 760px) {
  .site .list_pagination ul.pagination {
    flex-wrap: wrap;
  }
  .site .list_pagination ul.pagination > li > a {
    min-width: 32px;
    height: 32px;
    padding: 0 8px;
  }
}
@media (max-width: 480px) {
  .site .list_pagination ul.pagination > li > a {
    min-width: 28px;
    height: 28px;
    font-size: 12px;
  }
}
</style>
