<template>
  <div class="integral-page">
    <div class="maxwindex"><img :src="img('int.png')" width="100%" /></div>
    <div class="container">
      <div class="page-header">
        <!-- 会员专享专区 -->
        <div class="vip-section">
          <!-- 积分和签到区域 -->
          <div class="int-box">
            <!-- 未登录积分状态 -->
            <div class="guest-points-display">
              <div class="imboxpng">
                <img :src="img('int1.png')" />
              </div>
              <div class="points-content">
                <div class="points-title">当前积分</div>
                <div class="points-value">{{ loggedIn ? integral : '******' }}</div>
                <span v-if="!loggedIn">登录后查看完整积分</span>
                <NuxtLink v-else to="/user/integral" style="z-index: 99; position: relative">查看记录</NuxtLink>
              </div>
            </div>

            <div class="guest-points-display1">
              <div class="imboxpng">
                <img :src="img('int2.png')" />
              </div>
              <div class="points-content">
                <div class="points-title">兑换记录</div>
                <NuxtLink v-if="loggedIn" to="/user/order" style="z-index: 99; position: relative">查看</NuxtLink>
                <span v-else>登录后查看完整积分</span>
              </div>
            </div>

            <!-- 签到区域 -->
            <div class="check-in-box">
              <div class="check-in-header">
                <div class="imboxpng" style="margin-top: 15px">
                  <img :src="img('int3.png')" />
                </div>
                <div class="check-in-title">每日签到</div>
                +10积分
              </div>

              <button
                class="check-in-btn"
                :class="!loggedIn || isq == 1 ? 'disabled' : 'qiandao'"
                style="z-index: 99; position: relative"
                :disabled="!loggedIn || isq == 1"
                @click="sign"
              >
                <i class="fas fa-sign-in-alt"></i>
                {{ !loggedIn ? '登录后签到' : isq == 1 ? '已签到' : '签到' }}
              </button>
            </div>

            <!-- 登录操作区域 -->
            <div v-if="!loggedIn" class="login-actions">
              <NuxtLink :to="`/login?redirect=${encodeURIComponent('/integral')}`">
                <button class="login-btn"><i class="fas fa-sign-in-alt"></i>立即登录</button>
              </NuxtLink>
              <NuxtLink :to="`/register?redirect=${encodeURIComponent('/integral')}`">
                <button class="register-btn">注册账号</button>
              </NuxtLink>
            </div>
            <div v-else class="login-actions1">
              <div class="userimg">
                <img :src="user?.avatar || img('avatar.jpeg')" alt="用户头像" class="user-avatar-lg" />
              </div>
              <div class="username">您好, {{ user?.nickname || user?.phone }}</div>
              <a href="javascript:;" class="out-log" @click="logout('/integral')">退出</a>
            </div>
          </div>
          <!-- 会员权益提示 -->
          <div class="vip-benefits">
            <i class="fas fa-crown"></i>
            登录享会员专属折扣
          </div>
        </div>
      </div>

      <!-- 筛选区域 -->
      <div class="filter-section">
        <div class="filter-header">
          <div>
            <h2 class="filter-title">商品筛选</h2>
          </div>

          <div class="sort-options">
            <span class="sort-label">排序方式：</span>
            <select class="sort-select" :value="order" @change="changeOrder">
              <option value="default">默认排序</option>
              <option value="asc">积分从低到高</option>
              <option value="desc">积分从高到低</option>
            </select>
          </div>
        </div>

        <!-- 分类筛选 -->
        <div class="filter-tags">
          <h3>商品分类:</h3>
          <div class="filter-tag" :class="{ active: cid == 0 }">
            <NuxtLink to="/integral">不限</NuxtLink>
          </div>
          <div v-for="c in clist" :key="c.value" class="filter-tag" :class="{ active: cid == c.value }">
            <NuxtLink :to="`/integral?cid=${c.value}`">{{ c.label }}</NuxtLink>
          </div>
        </div>

        <!-- 积分筛选 -->
        <div class="filter-tags">
          <h3>积分范围:</h3>
          <div class="filter-tag unkj" :class="{ active: intv == 0 }">
            <NuxtLink to="/integral">不限</NuxtLink>
          </div>
          <div class="filter-tag unkj" :class="{ active: intv == 1 }">
            <NuxtLink :to="`/integral?int=1`">0-5万</NuxtLink>
          </div>
          <div class="filter-tag unkj" :class="{ active: intv == 2 }">
            <NuxtLink :to="`/integral?int=2`">5万-10万</NuxtLink>
          </div>
          <div class="filter-tag unkj" :class="{ active: intv == 3 }">
            <NuxtLink :to="`/integral?int=3`">10万-20万</NuxtLink>
          </div>
          <div class="filter-tag unkj" :class="{ active: intv == 4 }">
            <NuxtLink :to="`/integral?int=4`">20万以上</NuxtLink>
          </div>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="products-grid">
        <div v-for="l in list" :key="l.id" class="product-card">
          <div class="product-badge hot">热卖</div>
          <div class="product-image-container">
            <img :src="l.image" alt="商品图片" class="product-image" />
          </div>
          <div class="product-info">
            <h3 class="product-name">{{ l.name }}</h3>
            <p class="product-desc">{{ l.sdesc }}</p>
            <div class="product-meta">
              <span class="product-stock" :class="{ 'in-stock': l.stock <= 10 }">
                {{ l.stock > 10 ? `仅剩${l.stock}件` : '库存充足' }}
              </span>
              <div class="product-points">{{ l.integral }} 积分</div>
            </div>
            <div class="product-footer">
              <button v-if="!loggedIn" class="exchange-btn disabled" disabled>
                <i class="layui-icon">&#xe657;</i>
                登陆兑换
              </button>
              <button v-else class="exchange-btn" @click="openExchange(l)">
                <i class="layui-icon">&#xe657;</i>
                立即兑换
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="pc-more-goods" style="width: 100%" v-html="pageHtml"></div>
    </div>

    <!-- 兑换弹窗 -->
    <div class="exchange-modal" :class="{ active: showModal }" id="exchangeModal">
      <div class="modal-content1">
        <div class="modal-header">
          <h3 class="modal-title">积分兑换</h3>
          <button class="close-modal" id="closeModal" @click="closeExchange">&times;</button>
        </div>
        <div class="modal-body">
          <!-- 商品信息 -->
          <div class="product-info-section">
            <img id="dataimg" :src="current?.image" alt="商品图片" class="product-image-modal" />
            <div class="product-details">
              <h4 class="product-name-modal" id="dataname">{{ current?.name }}</h4>
              <div class="product-points-modal"><span class="dataint">{{ current?.integral }}</span> 积分</div>
              <p class="product-desc-modal" id="datadesc">{{ current?.sdesc }}</p>
              <span class="product-stock-modal" id="datastock">
                {{ current && current.stock > 10 ? `仅剩${current.stock}件` : '库存充足' }}
              </span>
            </div>
          </div>

          <!-- 兑换步骤 -->
          <div class="exchange-steps">
            <div class="step-line"></div>
            <div class="step-progress" style="width: 33%"></div>

            <div class="step completed">
              <div class="step-number">1</div>
              <div class="step-title">选择商品</div>
            </div>

            <div class="step active">
              <div class="step-number">2</div>
              <div class="step-title">确认地址</div>
            </div>

            <div class="step">
              <div class="step-number">3</div>
              <div class="step-title">完成兑换</div>
            </div>
          </div>

          <!-- 地址选择 -->
          <div class="address-section">
            <h4 class="section-title">
              <i class="fas fa-map-marker-alt"></i>
              选择收货地址
            </h4>

            <div class="address-list">
              <div class="listbox">
                <div id="address-list">
                  <div
                    v-for="a in addresses"
                    :key="a.id"
                    class="address-item"
                    :class="{ selected: selectedAddress?.id === a.id }"
                    @click="selectedAddress = a"
                  >
                    <div class="address-name">姓名：{{ a.real_name }} 电话：{{ a.phone }}</div>
                    <div class="address-desc">
                      <span>{{ a.province }}</span><span>{{ a.city }}</span><span>{{ a.county }}</span>
                      <span class="info">{{ a.detail }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="clear"></div>
              <NuxtLink to="/user/address" class="add-address add-desc">
                <i class="fas fa-plus"></i>
                添加新地址
              </NuxtLink>
            </div>
          </div>

          <!-- 确认兑换 -->
          <div class="confirm-section">
            <div class="confirm-row">
              <span class="confirm-label">商品积分：</span>
              <span class="confirm-value confirm-points"><span class="dataint">{{ current?.integral }}</span> 积分</span>
            </div>

            <div class="confirm-balance">
              当前积分：<span id="datanint">{{ integral }}</span> 积分，
              <span id="datannint"></span>
            </div>

            <div class="confirm-actions">
              <button class="cancel-btn" id="cancelExchange" @click="closeExchange">取消</button>
              <input type="hidden" id="gid" value="0" />
              <button class="confirm-btn" id="confirmExchange" @click="exchange">确认兑换</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('integral')
useHead({ title: '积分商城 - 电子元器件之家' })

const route = useRoute()
const router = useRouter()
const { user, loggedIn, fetchUser, logout } = useAuth()

const img = (n: string) => `/statics/home/default/image/${n}`

const cid = computed(() => Number(route.query.cid || 0))
const intv = computed(() => Number(route.query.int || 0))
const order = computed(() => String(route.query.order || 'default'))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const pageHtml = ref('')
const isq = ref(0)
const integral = computed(() => user.value?.integral ?? 0)

const showModal = ref(false)
const current = ref<any>(null)
const addresses = ref<any[]>([])
const selectedAddress = ref<any>(null)

async function load() {
  try {
    const d = await apiGet<any>('/api/webIntegral/index', {
      cid: cid.value,
      int: intv.value,
      order: order.value,
      page: page.value
    })
    const p = d?.list
    list.value = p?.data || (Array.isArray(p) ? p : [])
    pageHtml.value = d?.page || ''
    clist.value = d?.clist || []
    isq.value = Number(d?.isq || 0)
  } catch {
    list.value = []
  }
}

function changeOrder(e: Event) {
  const val = (e.target as HTMLSelectElement).value
  const query: any = { ...route.query }
  if (val === 'default') delete query.order
  else query.order = val
  delete query.page
  router.push({ query })
}

async function sign() {
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent('/integral')}`)
  try {
    await apiPost('/api/webIntegral/sign')
    alert('签到成功')
    await fetchUser(true)
    await load()
  } catch (e: any) {
    alert(e?.message || '签到失败')
  }
}

async function openExchange(g: any) {
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent('/integral')}`)
  current.value = g
  selectedAddress.value = null
  showModal.value = true
  try {
    const d = await apiGet<any>('/api/address/getUserAddress')
    addresses.value = Array.isArray(d) ? d : d?.list || []
    selectedAddress.value = addresses.value.find((a: any) => a.is_default == 1) || addresses.value[0] || null
  } catch {
    addresses.value = []
  }
}

function closeExchange() {
  showModal.value = false
  current.value = null
}

async function exchange() {
  if (!current.value) return
  if (!selectedAddress.value) {
    alert('请选择收货地址')
    return
  }
  try {
    await apiPost('/api/webIntegral/exchange', {
      id: current.value.id,
      num: 1,
      aid: selectedAddress.value.id
    })
    alert('兑换成功')
    closeExchange()
    await fetchUser(true)
    await load()
  } catch (e: any) {
    alert(e?.message || '兑换失败')
  }
}

await load()
watch(() => route.query, load)
</script>
