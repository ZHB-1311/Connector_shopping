<template>
  <div class="content_detail">
    <div class="cgd">供应列表</div>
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
        <tr v-for="s in list" :key="s.id">
          <td>
            <NuxtLink :to="`/supply/${s.id}`" target="_blank">{{ s.title }}</NuxtLink>
          </td>
          <td>{{ s.creat_time || (s.ctime || '').slice(0, 10) }}</td>
          <td>
            <template v-if="s.status == 1">审核通过</template>
            <template v-else-if="s.status == 2">已成交</template>
            <template v-else-if="s.status == 3"><span style="color: #ff0000">审核未通过</span></template>
            <template v-else>待审核</template>
          </td>
          <td style="text-align: right">
            <NuxtLink class="layui-btn layui-btn-normal" :to="`/user/supply/edit?id=${s.id}`">编辑</NuxtLink>
            <a class="layui-btn layui-btn-primary delsupply" href="javascript:;" :data-id="s.id" @click="del(s)">删除</a>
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
