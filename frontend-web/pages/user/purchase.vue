<template>
  <div class="content_detail">
    <div class="cgd">采购列表</div>
    <table class="layui-table">
      <colgroup>
        <col width="60%" />
        <col width="20%" />
        <col width="20%" />
      </colgroup>
      <thead>
        <tr>
          <th>标题</th>
          <th>加入时间</th>
          <th>状态</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in list" :key="p.id">
          <td>
            <NuxtLink :to="`/purchase/${p.id}`" target="_blank">{{ p.title }}</NuxtLink>
          </td>
          <td>{{ p.creat_time || (p.ctime || '').slice(0, 10) }}</td>
          <td>
            <template v-if="p.status == 1">审核通过</template>
            <template v-else-if="p.status == 2">已成交</template>
            <template v-else-if="p.status == 3"><span style="color: #ff0000">审核未通过</span></template>
            <template v-else>待审核</template>
          </td>
          <td style="text-align: right">
            <NuxtLink class="layui-btn layui-btn-normal" :to="`/user/purchase/edit?id=${p.id}`">编辑</NuxtLink>
            <a class="layui-btn layui-btn-primary del" href="javascript:;" :data-id="p.id" @click="del(p)">删除</a>
          </td>
        </tr>
        <tr v-if="!list.length">
          <td colspan="4"><div class="no-res">暂无结果</div></td>
        </tr>
      </tbody>
    </table>
    <div class="pc-more-goods">
      <Pagination :page="page" :last-page="lastPage" @change="go" />
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)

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
