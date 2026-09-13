<template>
  <div class="panel">
    <div class="head">
      <h2 class="blk-title">供货管理</h2>
      <NuxtLink to="/user/supply/edit" class="btn btn-primary">发布供货</NuxtLink>
    </div>
    <table class="tbl">
      <thead><tr><th>标题</th><th>价格</th><th>状态</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="s in list" :key="s.id">
          <td><NuxtLink :to="`/supply/${s.id}`">{{ s.title }}</NuxtLink></td>
          <td>¥{{ s.price }}</td>
          <td>{{ statusText(s.status) }}</td>
          <td class="ops">
            <NuxtLink :to="`/user/supply/edit?id=${s.id}`">编辑</NuxtLink>
            <a href="javascript:;" class="del" @click="del(s)">删除</a>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="!list.length" class="empty">暂无供货信息</div>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)

function statusText(s: number) {
  return { 0: '待审核', 1: '已上架', 2: '已下架' }[s] || s
}
async function load() {
  try {
    const d = await apiGet<any>('/api/webSupply/myList', { page: page.value, limit: 10 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
async function del(s: any) {
  if (!confirm('确认删除该供货？')) return
  try {
    await apiGet('/api/webSupply/myDel', { id: s.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '供货管理 - 电子元器件之家' })
await load()
watch(page, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.blk-title { margin: 0; font-size: 16px; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.ops { display: flex; gap: 12px; }
.ops .del { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
</style>
