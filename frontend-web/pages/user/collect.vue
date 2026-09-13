<template>
  <div class="main-content">
    <div class="content">
      <div class="page-header">
        <div class="top-nav">
          <div class="left-title">我的收藏</div>
          <div class="user-actions">
            <NuxtLink to="/user/note">
              <div class="notification"><i class="fas fa-bell"></i><span class="notification-badge">0</span></div>
            </NuxtLink>
            <div class="user-dropdown">
              <img :src="avatar" alt="用户头像" class="user-avatar" />
              <span>{{ nickname }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="member-container">
        <div class="sidebar">
          <div v-if="list.length" class="favorites-list">
            <div v-for="c in list" :key="c.id" class="favorite-item">
              <div class="item-img">
                <img :src="firstImage(c.goods_pic || c.image)" :alt="c.goods_name || c.name" />
              </div>
              <div class="item-info">
                <div class="item-title">{{ c.goods_name || c.name }}</div>
                <div class="item-actions">
                  <NuxtLink :to="`/goods/${c.goods_id}`" target="_blank">
                    <button class="btn btn-buy">立即购买</button>
                  </NuxtLink>
                  <button class="btn btn-remove" :data-id="c.id" @click="remove(c)">取消收藏</button>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="no-favorites">
            <i class="icon-heart-empty">❤</i>
            您还没有收藏任何商品
          </div>
        </div>
      </div>

      <Pagination :page="page" :last-page="lastPage" @change="go" />
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const router = useRouter()
const { user } = useAuth()
const avatar = computed(() => user.value?.avatar || '/statics/home/default/image/avatar.jpeg')
const nickname = computed(() => user.value?.nickname || user.value?.phone || '会员')
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const lastPage = ref(1)

async function load() {
  try {
    const d = await apiGet<any>('/api/userCollect/myCollect', { page: page.value, limit: 20 })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
async function remove(c: any) {
  try {
    await apiGet('/api/userCollect/remove', { id: c.id })
    list.value = list.value.filter((x) => x.id !== c.id)
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
function go(p: number) {
  router.push({ query: { page: p } })
}
useHead({ title: '我的收藏 - 电子元器件之家' })
await load()
watch(page, load)
</script>
