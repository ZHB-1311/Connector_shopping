<template>
  <div class="panel">
    <h2 class="blk-title">我的积分</h2>
    <div class="balance-bar">
      <span>当前积分</span>
      <b class="price">{{ user?.integral ?? 0 }}</b>
    </div>
    <table class="tbl">
      <thead><tr><th>时间</th><th>类型</th><th>积分</th><th>说明</th></tr></thead>
      <tbody>
        <tr v-for="r in list" :key="r.id">
          <td>{{ r.create_time }}</td>
          <td>{{ r.type_txt || r.type }}</td>
          <td :class="Number(r.integral || r.num) >= 0 ? 'plus' : 'minus'">{{ r.integral ?? r.num }}</td>
          <td>{{ r.remark || r.desc || '-' }}</td>
        </tr>
      </tbody>
    </table>
    <div v-if="!list.length" class="empty">暂无积分记录</div>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { user, fetchUser } = useAuth()
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    await fetchUser()
    const d = await apiGet<any>('/api/webIntegral/myList', { page: page.value, limit: 20 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '我的积分 - 电子元器件之家' })
await load()
watch(page, load)
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 12px; font-size: 16px; }
.balance-bar { background: #fff7f8; border-radius: var(--radius); padding: 16px; display: flex; align-items: baseline; gap: 12px; margin-bottom: 16px; }
.balance-bar b { font-size: 26px; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
.plus { color: #1a9c5b; }
.minus { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
</style>
