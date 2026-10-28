<template>
  <div class="coupon-page" style="background: #f9f9f9">
    <div class="coupon-slider">
      <div class="title">
        <img :src="img('coupon-title.png')" alt="领券中心" />
      </div>
      <div class="title-menu" style="display: none">
        <div class="menu-item" :class="{ active: couponType === 0 }" @click="detail(0)">
          <span>全部</span>
        </div>
        <div class="menu-item" :class="{ active: couponType === 1 }" @click="detail(1)">
          <span>平台券</span>
        </div>
        <div class="menu-item" :class="{ active: couponType === 2 }" style="display: none" @click="detail(2)">
          <span>商户券</span>
        </div>
      </div>
    </div>

    <div class="coupon-list">
      <div v-for="vo in list" :key="vo.id" class="stamp stamp02">
        <div class="par">
          <template v-if="vo.type == 1">
            <sub class="sign">￥</sub>
            <span>{{ vo.amount }}</span>
          </template>
          <template v-else>
            <span>{{ discountText(vo.discount) }}折</span>
          </template>
          <p style="margin-top: 10px">
            {{ vo.is_threshold == 1 ? `满${vo.threshold_amount}元可用` : '无门槛' }}
          </p>
          <div v-if="vo.validity_type == 2" class="date" style="width: 140px; font-size: 12.5px; margin-top: -14px; color: #fff">
            <br />有效期:领取后{{ vo.receive_useful_day }}日内有效<br />
          </div>
          <div v-else class="date" style="width: 200px; font-size: 12.5px; margin-top: 5px; color: #fff">
            有效期:{{ vo.start_time }}至{{ vo.end_time }}
          </div>
        </div>
        <div class="copy">
          <div style="font-size: 24.5px" class="line1">
            {{ vo.name }}
          </div>
          <div v-if="vo.received == 0" class="btn" @click="receive(vo.id)">立即领取</div>
          <div v-else class="btn" style="background: #E4E7ED; color: #606266">已领取</div>
        </div>
        <i></i>
        <div class="ribbon-wrapper-1">
          <div class="ribbon-1">{{ vo.coupon_type == 1 ? '平台' : '商家' }}</div>
        </div>
      </div>
      <div v-for="n in emptyCount" :key="`empty-${n}`" class="empty"></div>
      <div v-if="!list.length" class="coupon-empty">
        <i class="layui-icon">&#xe65c;</i>
        <p>暂无可领取的优惠券</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('coupon', 'coupon_center')
useHead({ title: '领券中心 - 电子元器件之家' })

const route = useRoute()
const router = useRouter()
const { loggedIn } = useAuth()

const img = (n: string) => `/statics/home/default/image/${n}`
const couponType = computed(() => Number(route.query.coupon_type || 0))

const { data, refresh } = await useAsyncData('coupon-index', async () => {
  try {
    return await apiGet<any>('/api/webCoupon/index', { coupon_type: couponType.value })
  } catch {
    return []
  }
})
const list = computed<any[]>(() => (Array.isArray(data.value) ? data.value : data.value?.list || []))
const emptyCount = computed(() => (5 - (list.value.length % 5)) % 5)

function discountText(d: any) {
  return String(Number(d || 0) * 10).replace(/\.0$/, '')
}

function detail(type: number) {
  router.push({ query: type ? { coupon_type: type } : {} })
}

async function receive(couponId: number) {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  try {
    await apiPost('/addons/coupon/api.userCoupon/receive', { id: couponId })
    alert('领取成功')
    await refresh()
  } catch (e: any) {
    if (e?.code === 403) {
      await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
      return
    }
    alert(e?.message || '领取失败')
  }
}

watch(couponType, () => {
  refresh()
})
</script>

<style scoped>
/* 列表为空时不要撑出大片空白 */
.coupon-list {
  min-height: 0;
}
.coupon-empty {
  width: 100%;
  padding: 70px 0 90px;
  text-align: center;
  color: var(--c-label);
}
.coupon-empty i {
  font-size: 54.5px;
  color: var(--c-line);
}
.coupon-empty p {
  margin-top: 12px;
  font-size: 15.5px;
}

/* 平板：券列表允许换行，避免横向溢出 */
@media (max-width: 980px) {
  .coupon-list {
    flex-wrap: wrap;
    justify-content: center;
  }
  .stamp {
    max-width: 100%;
  }
}
/* 窄屏：标题图自适应，卡片与文案字号收小 */
@media (max-width: 760px) {
  .coupon-slider .title img {
    max-width: 100%;
    height: auto;
  }
  .coupon-list {
    padding-left: 12px;
    padding-right: 12px;
  }
  .stamp .copy .line1 {
    font-size: 18.5px;
  }
  .coupon-empty {
    padding: 48px 0 60px;
  }
}
/* 手机：进一步收窄留白与字号 */
@media (max-width: 480px) {
  .coupon-list {
    padding-left: 8px;
    padding-right: 8px;
  }
  .stamp {
    margin-left: auto;
    margin-right: auto;
  }
  .coupon-empty i {
    font-size: 42.5px;
  }
  /* 有效期文字带内联固定宽度，窄屏用 !important 覆盖以防溢出 */
  .stamp .date {
    width: auto !important;
    max-width: 100%;
  }
}
</style>
