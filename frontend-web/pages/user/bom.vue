<template>
  <div class="panel">
    <h2 class="blk-title">我的BOM</h2>
    <table class="tbl">
      <thead><tr><th>BOM编号</th><th>名称</th><th>上传时间</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="b in list" :key="b.id">
          <td>{{ b.bh }}</td>
          <td>{{ b.name || b.oname || '-' }}</td>
          <td>{{ b.create_time || '-' }}</td>
          <td class="ops">
            <NuxtLink :to="`/bom?bom=${b.bh}`">查看</NuxtLink>
            <a href="javascript:;" class="del" @click="del(b)">删除</a>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="!list.length" class="empty">暂无BOM记录</div>
  </div>
</template>

<script setup lang="ts">
const list = ref<any[]>([])

async function load() {
  try {
    const d = await apiGet<any>('/api/webBom/myList')
    const p = d.list || d
    list.value = p?.data || (Array.isArray(p) ? p : [])
  } catch {
    list.value = []
  }
}
async function del(b: any) {
  if (!confirm('确认删除？')) return
  try {
    await apiGet('/api/webBom/myDel', { id: b.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
useHead({ title: '我的BOM - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.ops { display: flex; gap: 12px; }
.ops .del { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
</style>
