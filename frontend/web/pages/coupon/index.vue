<template>
  <div class="coupon-page">
    <!-- 面包屑条：白底下边框，与会员中心等频道页统一 -->
    <div class="crumb-bar">
      <div class="container crumb-in">
        <NuxtLink to="/">首页</NuxtLink>
        <span class="crumb-sep">&gt;</span>
        <span class="crumb-cur">领券中心</span>
      </div>
    </div>

    <div class="container coupon-body">
      <!-- 页头卡：品牌蓝竖条 + 标题/副标题，右侧展示可领张数 -->
      <div class="page-head">
        <div>
          <h1 class="ph-ttl">领券中心</h1>
          <p class="ph-sub">先领券再下单，结算时自动抵扣</p>
        </div>
        <p v-if="list.length" class="ph-count">
          共 <b>{{ list.length }}</b> 张可领
        </p>
      </div>

      <!-- 券列表：一行 3 张的券票卡，窄屏自动降列 -->
      <div v-if="list.length" class="coupon-grid">
        <div
          v-for="vo in list"
          :key="vo.id"
          class="ticket"
          :class="{ 'is-done': vo.received == 1 }"
        >
          <!-- 左侧面额区：红色渐变券面，满减券显 ¥金额、折扣券显 N折 -->
          <div class="ticket-left">
            <div class="tl-val">
              <template v-if="vo.type == 1">
                <sub class="tl-sign">¥</sub><span class="tl-num">{{ formatAmount(vo.amount) }}</span>
              </template>
              <template v-else>
                <span class="tl-num">{{ discountText(vo.discount) }}</span><span class="tl-unit">折</span>
              </template>
            </div>
            <!-- 门槛行：满 X 元可用 / 无门槛；金额走 formatAmount 去掉 10.00 这类尾零 -->
            <p class="tl-threshold">{{ vo.is_threshold == 1 ? `满${formatAmount(vo.threshold_amount)}元可用` : '无门槛' }}</p>
            <!-- 每人限领多张时才提示，限领 1 张属于默认规则不必占位 -->
            <p v-if="vo.max_receive_num > 1" class="tl-limit">每人限领 {{ vo.max_receive_num }} 张</p>
          </div>

          <!-- 右侧信息区：券名 / 有效期 / 领取按钮 -->
          <div class="ticket-right">
            <p class="tr-name">{{ vo.name }}</p>
            <!-- 有效期：相对天数券与固定日期券两种口径 -->
            <p class="tr-validity">
              <template v-if="vo.validity_type == 2">领取后 {{ vo.receive_useful_day }} 日内有效</template>
              <template v-else>{{ vo.start_time }} 至 {{ vo.end_time }}</template>
            </p>
            <!-- 已领取的券按钮灰禁置灰；未领取的可点击领取 -->
            <button
              v-if="vo.received == 0"
              class="tr-btn"
              type="button"
              @click="receive(vo.id)"
            >立即领取</button>
            <button v-else class="tr-btn is-disabled" type="button" disabled>已领取</button>
          </div>
        </div>
      </div>

      <!-- 空状态：接口无券或全部不可领时兜底展示 -->
      <div v-else class="coupon-empty">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v2.6a2.4 2.4 0 0 0 0 3.8v2.6a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-2.6a2.4 2.4 0 0 0 0-3.8V7.5Z" />
          <path d="M12 6.4v11.2" stroke-dasharray="2 2.4" />
        </svg>
        <p>暂无可领取的优惠券</p>
      </div>
    </div>

    <!-- 轻提示：领取成功/失败的页面内气泡，替代原 alert -->
    <Transition name="toast-fade">
      <div v-if="toast.show" class="toast">{{ toast.msg }}</div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
// 页面不再加载旧主题 CSS（coupon_center.css 红波点卡已废弃），样式全部由本文件 scoped 提供
useHead({ title: '领券中心 - 电子元器件之家' })

// 取当前路由对象：读 query 筛选参数，并在跳登录时把当前地址带回
const route = useRoute()
// 取登录态（内部读 cookie token），未登录点领取要引导去登录页
const { loggedIn } = useAuth()
// 轻提示显隐与文案：show 控制气泡渲染，msg 是提示文字
const toast = reactive({ show: false, msg: '' })
// 定时器句柄放在响应式对象外：纯内部状态，变化不需要触发视图更新
let toastTimer: ReturnType<typeof setTimeout> | null = null

// 从路由 query 取券类型筛选（0=全部；后端目前只下发平台券，参数保留作占位兼容）
const couponType = computed(() => Number(route.query.coupon_type || 0))

// 首屏服务端请求可领券列表；接口异常时降级为空数组走空态，避免整页报错
const { data, refresh } = await useAsyncData('coupon-index', async () => {
  try {
    // 调公开接口 /api/webCoupon/index，带上 coupon_type 筛选
    return await apiGet<any>('/api/webCoupon/index', { coupon_type: couponType.value })
  } catch {
    // 接口挂了也不能白屏：返回空列表，页面展示空状态
    return []
  }
})

// 统一列表来源：接口可能直接给数组，也可能包在 { list } 里，两种都兼容
const list = computed<any[]>(() => (Array.isArray(data.value) ? data.value : data.value?.list || []))

// formatAmount：把后端金额「10.00」规整成「10」，去掉无意义的尾零
function formatAmount(a: any) {
  // 转数字会自动丢掉尾零（10.00 → 10，10.50 → 10.5）
  return String(Number(a || 0))
}

// discountText：把后端折扣值（如 0.95）换算成可读数字（9.5），模板里再拼「折」字
function discountText(d: any) {
  // 折扣存储为 0.95 这类小数，乘 10 得到常见的 9.5 折写法
  const n = String(Number(d || 0) * 10)
  // 整数折扣去掉多余的 .0 尾巴（10.0 → 10）
  return n.replace(/\.0$/, '')
}

// showToast：页面内轻提示；谁触发：领取成功/失败时调用，2 秒后自动消失
function showToast(msg: string) {
  // 上一个提示还没消失时先清掉它的定时器，避免新提示被旧定时器提前关掉
  if (toastTimer) clearTimeout(toastTimer)
  // 写入文案并显示气泡
  toast.msg = msg
  toast.show = true
  // 2 秒后自动隐藏，给足阅读时间又不挡后续操作
  toastTimer = setTimeout(() => { toast.show = false }, 2000)
}

// receive：点「立即领取」领取该券；未登录先跳登录页并带回跳地址，成功后刷新列表让按钮变「已领取」
async function receive(couponId: number) {
  // 未登录（或本地登录态丢失）都引导去登录，登录后回到当前页继续领
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return
  }
  try {
    // 调领取接口，body 只需券 id；库存/限领校验都在接口内部完成
    await apiPost('/addons/coupon/api.userCoupon/receive', { id: couponId })
    // 领取成功给页面内轻提示（替代原来的 alert）
    showToast('领取成功')
    // 重新拉列表，让该券按钮变灰「已领取」
    await refresh()
  } catch (e: any) {
    // 403 表示服务端会话已失效，同样走登录跳转
    if (e?.code === 403) {
      await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
      return
    }
    // 其它失败（券领完/超过限领数等）把后端 msg 原样提示出来
    showToast(e?.message || '领取失败')
  }
}

// 监听 query 变化：站内若带 coupon_type 参数跳转进来，据此刷新列表
watch(couponType, () => {
  refresh()
})
</script>

<style scoped>
/* ===== 面包屑条：白底 40px，下边框分隔，与会员中心页一致 ===== */
.crumb-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.crumb-in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: var(--fs-xs);
}
.crumb-in a {
  color: var(--c-label);
  transition: var(--ease);
}
.crumb-in a:hover {
  color: var(--c-accent);
}
.crumb-cur {
  color: var(--c-ink);
}

/* ===== 主体容器：上下留白，压住页面底色 ===== */
.coupon-body {
  padding: 20px 0 46px;
}

/* ===== 页头卡：标题竖条 + 副标题 + 右侧可领张数 ===== */
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: var(--c-card);
  border-radius: var(--r-md);
  box-shadow: var(--sh-soft);
  padding: 20px 26px;
  margin-bottom: 20px;
}
.ph-ttl {
  position: relative;
  padding-left: 14px;
  font-size: var(--fs-lg);
  font-weight: 700;
  color: var(--c-ink);
  line-height: 1.2;
}
.ph-ttl::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 22px;
  border-radius: 2px;
  background: var(--c-accent);
}
.ph-sub {
  margin-top: 7px;
  padding-left: 14px;
  color: var(--c-muted);
  font-size: var(--fs-xs);
}
.ph-count {
  flex-shrink: 0;
  color: var(--c-muted);
  font-size: var(--fs-xs);
}
.ph-count b {
  color: var(--c-accent);
  font-size: var(--fs-md);
  font-weight: 700;
}

/* ===== 券列表网格：一行 3 张，窄屏降列 ===== */
.coupon-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
@media (max-width: 1180px) {
  .coupon-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 720px) {
  .coupon-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}

/* ===== 券票卡：白卡两段式，左红面额区 + 虚线中缝 + 右信息区 ===== */
.ticket {
  position: relative;
  display: flex;
  min-height: 138px;
  background: var(--c-card);
  border-radius: var(--r-md);
  box-shadow: var(--sh-soft);
  transition: var(--ease);
}
.ticket:hover {
  transform: translateY(-3px);
  box-shadow: var(--sh-hover);
}
/* 中缝上下两个圆缺口：与页面底色同色（--c-bg），盖在卡片上下边缘形成「撕裂咬口」；
   横向位置对准右侧信息区 ::before 画的虚线（红区220px + 空隙8px + 线宽中心1px - 半圆7px = 222px） */
.ticket::before,
.ticket::after {
  content: '';
  position: absolute;
  left: 222px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--c-bg);
  z-index: 2;
}
.ticket::before {
  top: -7px;
}
.ticket::after {
  bottom: -7px;
}

/* 左侧面额区：红色渐变券面（已领取时降为灰色系） */
.ticket-left {
  flex-shrink: 0;
  width: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 16px 12px;
  background: linear-gradient(135deg, var(--c-hot), var(--c-price));
  border-radius: var(--r-md) 0 0 var(--r-md);
  color: #fff;
  text-align: center;
}
/* 面额数字：桌面 29.5px，与 ¥ 符号/单位错落排布 */
.tl-val {
  display: flex;
  align-items: baseline;
  line-height: 1;
}
.tl-sign {
  font-size: var(--fs-md);
  font-weight: 600;
  margin-right: 3px;
  opacity: 0.92;
}
.tl-num {
  font-size: var(--fs-xl);
  font-weight: 700;
  font-family: var(--font-mono);
}
.tl-unit {
  font-size: var(--fs-sm);
  font-weight: 600;
  margin-left: 3px;
}
/* 门槛胶囊：半透明白底圆角，红面上白字可读 */
.tl-threshold {
  max-width: 100%;
  padding: 3px 12px;
  border-radius: var(--r-pill);
  background: rgba(255, 255, 255, 0.18);
  font-size: var(--fs-xs);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tl-limit {
  font-size: var(--fs-xs);
  opacity: 0.85;
}

/* 右侧信息区：与红面额区之间留出空隙，虚线撕裂线单独画（见 ::before） */
.ticket-right {
  position: relative;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 9px;
  padding: 16px 18px 16px 22px;
}
/* 虚线撕裂线：画在白区内、距红区 8px——紧贴渐变边会看不出撕裂感 */
.ticket-right::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 0;
  bottom: 0;
  border-left: 2px dashed var(--c-line);
}
.tr-name {
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--c-ink);
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.tr-validity {
  font-size: var(--fs-xs);
  color: var(--c-muted);
  font-family: var(--font-mono);
}
/* 领取按钮：全站规范的实心品牌蓝胶囊 */
.tr-btn {
  align-self: flex-start;
  height: 36px;
  padding: 0 26px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-accent);
  color: #fff;
  font-size: var(--fs-sm);
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease);
}
.tr-btn:hover {
  background: var(--c-accent-dark);
}
.tr-btn.is-disabled {
  background: var(--c-line-2);
  color: var(--c-label);
  cursor: not-allowed;
}

/* 已领取的券：面额区转灰、失去 hover 效果，整体视觉退后 */
.ticket.is-done .ticket-left {
  background: linear-gradient(135deg, var(--c-label), var(--c-muted));
}
.ticket.is-done:hover {
  transform: none;
  box-shadow: var(--sh-soft);
}
.ticket.is-done .tr-name {
  color: var(--c-muted);
}

/* ===== 空状态：白卡居中，票券线稿图标 ===== */
.coupon-empty {
  background: var(--c-card);
  border-radius: var(--r-md);
  box-shadow: var(--sh-soft);
  padding: 72px 0 78px;
  text-align: center;
}
.coupon-empty svg {
  width: 54px;
  height: 54px;
  fill: none;
  stroke: var(--c-line);
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.coupon-empty p {
  margin-top: 14px;
  color: var(--c-label);
  font-size: var(--fs-sm);
}

/* ===== 轻提示气泡：顶部居中深色胶囊，渐入渐出 ===== */
.toast {
  position: fixed;
  left: 50%;
  top: 18%;
  transform: translateX(-50%);
  z-index: 2000;
  padding: 11px 28px;
  border-radius: var(--r-pill);
  background: rgba(11, 31, 51, 0.88);
  color: #fff;
  font-size: var(--fs-sm);
  box-shadow: var(--sh-hover);
  white-space: nowrap;
}
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-8px);
}

/* ===== 窄屏适配：面额区收窄、字号降级、留白收紧 ===== */
@media (max-width: 760px) {
  .page-head {
    padding: 16px 18px;
  }
  .ticket-left {
    width: 168px;
    padding: 14px 10px;
  }
  /* 缺口圆点跟着面额区宽度移动：168 + 8 + 1 - 7 = 170px，始终咬在虚线上 */
  .ticket::before,
  .ticket::after {
    left: 170px;
  }
  .tl-num {
    font-size: var(--fs-lg);
  }
  .tl-sign {
    font-size: var(--fs-sm);
  }
  .ticket-right {
    padding: 14px 14px 14px 18px;
  }
  .tr-name {
    font-size: var(--fs-sm);
  }
  .tr-btn {
    height: 34px;
    padding: 0 22px;
    font-size: var(--fs-xs);
  }
}
@media (max-width: 480px) {
  .coupon-body {
    padding: 14px 0 36px;
  }
  /* 手机上券名放宽到 1 行截断，避免右列过窄换行挤压按钮 */
  .tr-name {
    -webkit-line-clamp: 1;
  }
  .toast {
    max-width: 86vw;
    white-space: normal;
    text-align: center;
    line-height: 1.4;
  }
}
</style>
