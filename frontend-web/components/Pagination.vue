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
    <!-- 跳页：输入页码后回车或点确定 -->
    <div class="page-jump">
      <span>共 {{ lastPage }} 页，跳至第</span>
      <input v-model="jump" type="text" inputmode="numeric" aria-label="页码" @keyup.enter="doJump">
      <span>页</span>
      <button type="button" @click="doJump">确定</button>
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

/* 跳页输入：非法值忽略，超范围收敛到 [1, lastPage] */
const jump = ref('')
function doJump() {
  const n = Number(String(jump.value).trim())
  jump.value = ''
  if (!Number.isFinite(n) || n <= 0) return
  const last = Math.max(1, props.lastPage || 1)
  const p = Math.min(Math.max(1, Math.trunc(n)), last)
  go(p)
}
</script>

<style scoped>
/* 跳页模块 */
.page-jump {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
  color: var(--c-label);
  font-size: 13px;
}
.page-jump input {
  width: 54px;
  height: 30px;
  padding: 0 6px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: #fff;
  color: var(--c-ink-2);
  font-family: inherit;
  font-size: 13px;
  text-align: center;
  outline: 0;
  transition: border-color 0.2s ease;
}
.page-jump input:focus {
  border-color: var(--c-accent);
}
.page-jump button {
  height: 30px;
  padding: 0 14px;
  border: 1px solid var(--c-accent);
  border-radius: var(--r-sm);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.page-jump button:hover {
  background: var(--c-accent-dark);
  border-color: var(--c-accent-dark);
}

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
