<template>
  <div class="content_detail uc-stack">
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">求购管理</h1>
        <p class="uc-head__sub">我发布的求购信息</p>
      </div>
      <div class="uc-head__acts">
        <span class="uc-cnt">{{ list.length }} 条</span>
        <NuxtLink class="u-btn is-primary" to="/user/purchase/edit">发布求购</NuxtLink>
      </div>
    </section>

    <section class="uc-card">
      <div class="uc-card__bd uc-card__bd--flush">
        <table v-if="list.length" class="uc-table">
          <thead>
            <tr>
              <th>标题</th>
              <th style="width: 170px">发布时间</th>
              <th style="width: 120px">状态</th>
              <th style="width: 150px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in list" :key="p.id">
              <td>
                <NuxtLink class="uc-link" :to="`/purchase/${p.id}`" target="_blank" :title="p.title">{{ p.title }}</NuxtLink>
              </td>
              <td class="uc-num uc-muted">{{ p.creat_time || (p.ctime || '').slice(0, 10) }}</td>
              <td><span class="uc-badge" :class="badgeOf(p.status)">{{ statusText(p.status) }}</span></td>
              <td class="uc-col-act">
                <NuxtLink class="u-btn" :to="`/user/purchase/edit?id=${p.id}`">编辑</NuxtLink>
                <button class="u-btn pu-del" type="button" @click="del(p)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div v-else class="uc-empty">
          <span class="uc-empty__ico">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
          </span>
          <p>暂无求购信息</p>
          <NuxtLink class="u-btn" to="/user/purchase/edit">发布第一条求购</NuxtLink>
        </div>
      </div>
      <footer v-if="lastPage > 1" class="uc-card__ft uc-pager">
        <Pagination :page="page" :last-page="lastPage" @change="go" />
      </footer>
    </section>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)

function statusText(s: any) {
  return { 1: '审核通过', 2: '已成交', 3: '审核未通过' }[Number(s)] || '待审核'
}
function badgeOf(s: any) {
  const v = Number(s)
  if (v === 1) return 'uc-badge--ok'
  if (v === 2) return 'uc-badge--info'
  if (v === 3) return 'uc-badge--hot'
  return 'uc-badge--wait'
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
.uc-link {
  color: var(--c-ink-2);
  font-weight: 500;
  text-decoration: none;
  transition: color 0.2s ease;
}
.uc-link:hover {
  color: var(--c-accent);
}
.pu-del:hover {
  border-color: var(--c-hot);
  color: var(--c-hot);
}

/* 响应式 */
@media (max-width: 980px) {
  /* 页头竖排，操作区左对齐 */
  .uc-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .uc-head__acts {
    width: 100%;
    flex-wrap: wrap;
    justify-content: flex-start;
  }
}
@media (max-width: 760px) {
  /* 收小页头内边距，表格横向滚动 */
  .uc-head {
    padding: 15px 16px;
  }
  .uc-card__bd--flush {
    overflow-x: auto;
  }
  .uc-table {
    min-width: 520px;
  }
}
</style>
