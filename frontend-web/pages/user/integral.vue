<template>
  <div class="content_detail">
    <div class="layui-form layui-row layui-col-space16">
      <div class="layui-col-md12" style="text-align: right; margin-top: 10px">
        我的积分:
        <span style="color: #e93323; font-weight: bold; font-size: 18px" id="money">{{ user?.integral ?? 0 }}</span>
      </div>
    </div>
    <table class="layui-table" style="margin-top: 10px">
      <thead>
        <tr>
          <th>时间</th>
          <th>类型</th>
          <th>积分</th>
          <th>说明</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in list" :key="r.id">
          <td>{{ r.create_time }}</td>
          <td>{{ r.type_txt || r.type }}</td>
          <td :style="{ color: Number(r.integral ?? r.num) >= 0 ? '#16b777' : '#e93323' }">{{ r.integral ?? r.num }}</td>
          <td>{{ r.remark || r.desc || '-' }}</td>
        </tr>
        <tr v-if="!list.length">
          <td colspan="4"><div class="no-res">暂无积分记录</div></td>
        </tr>
      </tbody>
    </table>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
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
