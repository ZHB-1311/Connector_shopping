<template>
  <div class="uc">
    <aside class="uc-side">
      <div class="uc-user">
        <div class="avatar">
          <img v-if="user?.avatar" :src="user.avatar" alt="" />
          <span v-else>{{ (user?.nickname || 'U').slice(0, 1) }}</span>
        </div>
        <div class="uname">{{ user?.nickname || user?.name || '会员' }}</div>
      </div>
      <nav class="uc-menu">
        <NuxtLink v-for="m in menus" :key="m.to" :to="m.to" class="uc-link" active-class="on">
          {{ m.label }}
        </NuxtLink>
      </nav>
    </aside>
    <section class="uc-main">
      <NuxtPage />
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { user, fetchUser } = useAuth()

const menus = [
  { to: '/user', label: '个人中心' },
  { to: '/user/order', label: '我的订单' },
  { to: '/user/afterOrder', label: '退款/售后' },
  { to: '/user/collect', label: '我的收藏' },
  { to: '/user/coupon', label: '我的优惠券' },
  { to: '/user/integral', label: '我的积分' },
  { to: '/user/balance', label: '我的余额' },
  { to: '/user/address', label: '收货地址' },
  { to: '/user/invoice', label: '发票管理' },
  { to: '/user/purchase', label: '求购管理' },
  { to: '/user/supply', label: '供货管理' },
  { to: '/user/bom', label: '我的BOM' },
  { to: '/user/note', label: '我的消息' },
  { to: '/user/personal', label: '账号设置' }
]

await fetchUser()
</script>

<style scoped>
.uc { display: grid; grid-template-columns: 220px 1fr; gap: 16px; align-items: start; }
.uc-side { background: #fff; border-radius: var(--radius); overflow: hidden; }
.uc-user { padding: 20px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 12px; }
.avatar { width: 46px; height: 46px; border-radius: 50%; background: var(--primary); color: #fff; display: flex; align-items: center; justify-content: center; font-size: 18px; overflow: hidden; }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.uname { font-weight: 600; }
.uc-menu { display: flex; flex-direction: column; padding: 8px 0; }
.uc-link { padding: 11px 20px; color: var(--text-2); border-left: 3px solid transparent; }
.uc-link:hover { background: #fafafa; color: var(--primary); }
.uc-link.on { color: var(--primary); border-color: var(--primary); background: #fff7f8; font-weight: 600; }
.uc-main { min-height: 400px; }
@media (max-width: 768px) { .uc { grid-template-columns: 1fr; } }
</style>
