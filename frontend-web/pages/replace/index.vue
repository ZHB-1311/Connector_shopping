<template>
  <div class="replace-page">
    <section class="section">
      <h2 class="section-title">替代料号查询</h2>
      <form class="rep-form" @submit.prevent="search">
        <input v-model.trim="word" type="text" placeholder="输入原厂料号，查询可替代型号" />
        <button class="btn btn-primary" type="submit">查询</button>
      </form>
      <p class="tip muted">提示：支持输入料号片段进行模糊匹配。</p>
    </section>

    <section v-if="searched" class="section">
      <div v-if="list.length" class="grid grid-4">
        <GoodsCard v-for="g in list" :key="g.id" :goods="g" />
      </div>
      <div v-else class="empty">{{ message || '未找到可替代的型号' }}</div>
    </section>
  </div>
</template>

<script setup lang="ts">
const word = ref('')
const list = ref<any[]>([])
const searched = ref(false)
const message = ref('')

async function search() {
  if (!word.value) return
  message.value = ''
  try {
    const d = await apiPost<any>('/api/webReplace/find', { word: word.value })
    list.value = d.list || []
  } catch (e: any) {
    list.value = []
    message.value = e?.message || '未找到可替代的型号'
  }
  searched.value = true
}
useHead({ title: '替代料号查询 - 电子元器件之家' })
</script>

<style scoped>
.rep-form { display: flex; gap: 10px; max-width: 560px; }
.rep-form input { flex: 1; height: 42px; padding: 0 14px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.tip { margin-top: 10px; font-size: 12px; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; }
</style>
