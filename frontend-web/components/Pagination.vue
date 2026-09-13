<template>
  <div class="pager">
    <button class="btn" :disabled="page <= 1" @click="go(page - 1)">上一页</button>
    <span class="info">{{ page }} / {{ lastPage || 1 }}</span>
    <button class="btn" :disabled="page >= (lastPage || 1)" @click="go(page + 1)">下一页</button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ page: number; lastPage: number }>()
const emit = defineEmits<{ (e: 'change', p: number): void }>()
function go(p: number) {
  if (p >= 1 && p <= (props.lastPage || 1)) emit('change', p)
}
</script>

<style scoped>
.pager { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 20px 0; }
.pager .info { color: var(--text-2); }
</style>
