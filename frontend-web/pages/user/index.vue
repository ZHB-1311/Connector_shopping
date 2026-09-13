<template>
  <div class="main-content">
    <div class="content">
      <div class="page-header">
        <div class="top-nav">
          <div class="left-title">用户中心</div>
          <div class="user-actions">
            <div style="margin-right: 40px">
              <NuxtLink
                v-if="sellerId"
                target="_blank"
                class="layui-btn layui-btn-primary"
                :to="`/store/${sellerId}`"
                >店铺首页</NuxtLink
              >
              <a target="_blank" class="layui-btn layui-btn-primary" href="/merchant/#/login">商户后台</a>
            </div>
            <NuxtLink to="/user/note">
              <div class="notification">
                <i class="fas fa-bell"></i>
                <span class="notification-badge">{{ noread }}</span>
              </div>
            </NuxtLink>
            <div class="user-dropdown">
              <img :src="avatar" alt="用户头像" class="user-avatar" />
              <span>{{ nickname }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="user-card">
        <div class="user-basic">
          <img :src="avatar" alt="用户头像" class="user-avatar-lg" />
          <div>
            <h2 class="user-name">{{ nickname }}</h2>
            <p class="user-desc">{{ uleve }} | 注册时间: {{ info.create_time || '' }}</p>
            <div class="user-tags">
              <span class="tag tag-primary">{{ uleve }}用户</span>
              <span class="tag tag-success">{{ group }}</span>
            </div>
          </div>
        </div>

        <div class="user-info-grid">
          <div class="info-item">
            <div class="info-label">用户名</div>
            <div class="info-value">{{ info.nickname }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">手机号码</div>
            <div class="info-value">{{ info.phone }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">电子邮箱</div>
            <div class="info-value">{{ info.email }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">性别</div>
            <div class="info-value">{{ info.sex }}</div>
          </div>
          <div class="info-item">
            <div class="info-label">出生日期</div>
            <div class="info-value">{{ info.birthday }}</div>
          </div>
        </div>
      </div>

      <div class="function-cards">
        <NuxtLink to="/user/personal">
          <div class="function-card">
            <div class="card-icon card-icon-1"><i class="fas layui-icon">&#xe620;</i></div>
            <h3 class="card-title">安全设置</h3>
            <p class="card-desc">修改密码、绑定手机</p>
          </div>
        </NuxtLink>
        <NuxtLink to="/user/order">
          <div class="function-card">
            <div class="card-icon card-icon-2"><i class="fas fa-shopping-bag"></i></div>
            <h3 class="card-title">我的订单</h3>
            <p class="card-desc">查看所有订单、售后记录</p>
          </div>
        </NuxtLink>
        <NuxtLink to="/user/purchase">
          <div class="function-card">
            <div class="card-icon card-icon-3"><i class="fas fa-heart"></i></div>
            <h3 class="card-title">信息中心</h3>
            <p class="card-desc">报价单求购单等</p>
          </div>
        </NuxtLink>
        <NuxtLink to="/user/note">
          <div class="function-card">
            <div class="card-icon card-icon-4"><i class="fas fa-comment-alt"></i></div>
            <h3 class="card-title">消息中心</h3>
            <p class="card-desc">系统消息、私信、通知</p>
          </div>
        </NuxtLink>
      </div>

      <div class="activity-list">
        <h2 style="margin-bottom: 16px; font-size: 18px">浏览记录</h2>
        <div v-for="(l, i) in pvlist" :key="i" class="activity-item">
          <div class="activity-time">{{ l.create_time }}</div>
          <div class="activity-content">
            <p class="activity-desc">您浏览了商品 {{ l.name }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
useHead({ title: '个人中心 - 电子元器件之家' })
const { user, fetchUser } = useAuth()

const data = ref<any>(null)
try {
  data.value = await apiGet<any>('/api/user/index')
  if (data.value?.userInfo) user.value = data.value.userInfo
} catch {
  await fetchUser()
}

const info = computed<any>(() => data.value?.userInfo || user.value || {})
const nickname = computed(() => info.value.nickname || info.value.phone || '会员')
const avatar = computed(() => info.value.avatar || '/statics/home/default/image/avatar.jpeg')
const uleve = computed(() => data.value?.uleve || info.value.uleve || '普通')
const group = computed(() => data.value?.group || '普通会员')
const sellerId = computed(() => info.value.seller_id || 0)
const noread = computed(() => data.value?.noread ?? 0)
const pvlist = computed<any[]>(() => data.value?.pvlist || [])
</script>
