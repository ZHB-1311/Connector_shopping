<template>
  <div class="user_container">
    <div class="user_content">
      <div class="flat-sidebar">
        <div class="sidebar-brand">
          <NuxtLink to="/user">
            <i class="fas fa-home"></i> 会员首页
          </NuxtLink>
        </div>

        <nav class="sidebar-nav">
          <div v-for="(sec, si) in menu" :key="si" class="nav-section">
            <div class="section-title">
              <span>{{ sec.title }}</span>
            </div>
            <div class="nav-links">
              <NuxtLink
                v-for="item in sec.links"
                :key="item.to + item.label"
                :to="item.to"
                class="nav-item"
                :class="{ active: isActive(item.to) }"
              >
                <div class="item-content">
                  <span class="item-text">{{ item.label }}</span>
                </div>
              </NuxtLink>
            </div>
          </div>
        </nav>
      </div>

      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
definePageMeta({ middleware: 'auth' })
const route = useRoute()
const { fetchUser } = useAuth()

const menu = [
  {
    title: '我的订单',
    links: [
      { to: '/user/order', label: '我的订单' },
      { to: '/user/integral', label: '积分订单' },
      { to: '/user/afterOrder', label: '订单售后' },
      { to: '/user/balance', label: '我的余额' }
    ]
  },
  {
    title: '个人中心',
    links: [
      { to: '/user/coupon', label: '优惠券' },
      { to: '/user/integral', label: '我的积分' },
      { to: '/user/note', label: '消息中心' },
      { to: '/user/bom', label: '历史BOM' },
      { to: '/user/collect', label: '我的收藏' },
      { to: '/user/personal', label: '个人资料' },
      { to: '/user/address', label: '我的地址' },
      { to: '/user/personal', label: '密码修改' },
      { to: '/user/invoice', label: '开票资料' }
    ]
  },
  {
    title: '商户中心',
    links: [
      { to: '/user/personal', label: '账户密码' },
      { to: '/user/apply', label: '入驻申请' },
      { to: '/user/apply', label: '认证信息' }
    ]
  },
  {
    title: '报价中心',
    links: [
      { to: '/user/purchase', label: '发出的报价单' },
      { to: '/user/purchase', label: '收到的报价单' }
    ]
  },
  {
    title: '求购中心',
    links: [
      { to: '/user/purchase', label: '求购信息列表' },
      { to: '/user/purchase/edit', label: '发布求购信息' }
    ]
  },
  {
    title: '供应中心',
    links: [
      { to: '/user/supply', label: '供应信息列表' },
      { to: '/user/supply/edit', label: '发布供应信息' }
    ]
  }
]

function isActive(to: string) {
  return route.path === to || route.path.startsWith(to + '/')
}

await fetchUser()
</script>
