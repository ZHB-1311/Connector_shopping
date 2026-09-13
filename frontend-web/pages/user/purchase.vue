<template>
  <div class="panel">
    <div class="head">
      <h2 class="blk-title">求购管理</h2>
      <NuxtLink to="/user/purchase/edit" class="btn btn-primary">发布求购</NuxtLink>
    </div>
    <table class="tbl">
      <thead><tr><th>标题</th><th>状态</th><th>发布时间</th><th>操作</th></tr></thead>
      <tbody>
        <tr v-for="p in list" :key="p.id">
          <td><NuxtLink :to="`/purchase/${p.id}`">{{ p.title }}</NuxtLink></td>
          <td>{{ statusText(p.status) }}</td>
          <td>{{ (p.ctime || '').slice(0, 10) }}</td>
          <td class="ops">
            <NuxtLink :to="`/user/purchase/edit?id=${p.id}`">编辑</NuxtLink>
            <a href="javascript:;" class="del" @click="del(p)">删除</a>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-if="!list.length" class="empty">暂无求购信息</div>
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
  return { 0: '待审核', 1: '进行中', 2: '已成交', 3: '已关闭' }[s] || s
}
async function load() {
  try {
    const d = await apiGet<any>('/api/webPurchase/myList', { page: page.value, limit: 10 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
async function del(p: any) {
  if (!confirm('确认删除该求购？')) return
  try {
    await apiGet('/api/webPurchase/myDel', { id: p.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '求购管理 - 电子元器件之家' })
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
