<template>
  <div class="panel">
    <div class="overview">
      <div class="ov-user">
        <div class="avatar">
          <img v-if="user?.avatar" :src="user.avatar" alt="" />
          <span v-else>{{ (user?.nickname || 'U').slice(0, 1) }}</span>
        </div>
        <div>
          <div class="ov-name">{{ user?.nickname || '会员' }}</div>
          <div class="muted">{{ user?.phone || '' }}</div>
        </div>
      </div>
      <div class="ov-stats">
        <div class="stat" v-for="s in stats" :key="s.label">
          <b>{{ s.value }}</b>
          <span>{{ s.label }}</span>
        </div>
      </div>
    </div>

    <h3 class="blk-title">我的订单</h3>
    <div class="order-bar">
      <NuxtLink v-for="o in orderBar" :key="o.label" :to="o.to" class="order-item">
        <b>{{ o.value }}</b>
        <span>{{ o.label }}</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: '个人中心 - 电子元器件之家' })
const { user, fetchUser } = useAuth()

const data = ref<any>(null)
try {
  data.value = await apiGet<any>('/api/user/index')
  if (data.value?.userInfo) user.value = data.value.userInfo
} catch {
  await fetchUser()
}

const stats = computed(() => [
  { label: '收藏商品', value: data.value?.userCollection ?? 0 },
  { label: '累计订单', value: data.value?.orderNum ?? 0 }
])

const orderBar = computed(() => {
  const b = data.value?.orderBar || {}
  return [
    { label: '待付款', value: b.unPaid ?? 0, to: '/user/order?status=0' },
    { label: '待发货', value: b.unExpress ?? 0, to: '/user/order?status=1' },
    { label: '待收货', value: b.unReceive ?? 0, to: '/user/order?status=2' },
    { label: '待评价', value: b.unAppraise ?? 0, to: '/user/order?status=3' },
    { label: '退款/售后', value: b.refund ?? 0, to: '/user/afterOrder' }
  ]
})
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 20px; }
.overview { display: flex; justify-content: space-between; align-items: center; background: linear-gradient(90deg, #fff3f5, #fff); border-radius: var(--radius); padding: 20px; }
.ov-user { display: flex; align-items: center; gap: 14px; }
.avatar { width: 56px; height: 56px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 22px; overflow: hidden; }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.ov-name { font-size: 18px; font-weight: 700; }
.ov-stats { display: flex; gap: 40px; }
.stat { text-align: center; }
.stat b { display: block; font-size: 22px; color: var(--primary); }
.stat span { color: var(--text-2); font-size: 13px; }
.blk-title { margin: 24px 0 12px; font-size: 16px; }
.order-bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
.order-item { border: 1px solid var(--border); border-radius: var(--radius); padding: 16px; text-align: center; }
.order-item b { display: block; font-size: 20px; color: var(--primary); }
.order-item span { color: var(--text-2); font-size: 13px; }
.order-item:hover { border-color: var(--primary); }
</style>
