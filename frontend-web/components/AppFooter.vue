<template>
  <!-- 右侧浮动工具栏（登录用户） -->
  <div v-if="loggedIn" class="fot-right">
    <li class="mega-menu">
      <NuxtLink to="/poster">
        <span class="layui-badge"><font id="postercount">{{ posterCount }}</font></span>
        <i class="fas fa-image"></i>
        <span class="kol">海报</span>
      </NuxtLink>
    </li>
    <li class="mega-menu">
      <NuxtLink to="/cart?type=2">
        <span class="layui-badge" v-show="type2Cart > 0"><font id="cartType2Count">{{ type2Cart }}</font></span>
        <i class="fas fa-file-alt"></i>
        <span class="kol">信息单</span>
      </NuxtLink>
    </li>
  </div>

  <!-- 快捷服务侧栏 -->
  <div class="right-sidebar" :class="{ show: sidebarOpen }">
    <div class="rs-header">
      <h3 style="color:#fff">快捷服务</h3>
      <div class="rs-close-btn" @click="sidebarOpen = false"><i class="layui-icon">&#x1006;</i></div>
    </div>
    <div class="rs-content">
      <div class="rs-item" id="customer-service">
        <a href="https://www.dzyjzj.com/addons/chat/index.index/index" target="_blank">
          <div class="rs-icon"><i class="fas fa-headset"></i></div>
        </a>
        <a href="https://www.dzyjzj.com/addons/chat/index.index/index" target="_blank">
          <div class="rs-info">
            <div class="rs-title">在线客服</div>
            <div class="rs-desc">点击开始在线咨询</div>
          </div>
        </a>
      </div>

      <template v-for="c in cus" :key="c.id">
        <div v-if="Number(c.type) === 1" class="rs-item">
          <div class="rs-icon"><i class="fas fa-headset"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">点击开始在线咨询</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 2" class="rs-item kfkf" @click="openQr(c)">
          <div class="rs-icon" style="background-color:#07C160"><i class="fab fa-weixin"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">扫码添加微信</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 3" class="rs-item kfkf" @click="openQr(c)">
          <div class="rs-icon" style="background-color:#12b7f5"><i class="fab fa-qq"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">点击联系QQ客服</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 4" class="rs-item">
          <div class="rs-icon" style="background-color:#e74c3c"><i class="fas fa-phone-alt"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">{{ c.url }}</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 5" class="rs-item">
          <div class="rs-icon" style="background-color:#9b59b6"><i class="fas fa-envelope"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">{{ c.url }}</div>
          </div>
        </div>
      </template>
    </div>
    <div class="rs-footer">
      <div class="rs-worktime">工作时间: 周一至周六 8:00-18:00</div>
    </div>
  </div>

  <div class="rs-toggle-btn" :class="{ notoole: !loggedIn }" @click="sidebarOpen = !sidebarOpen">
    <i class="fas fa-comments"></i><br v-if="loggedIn" />
    <span>{{ loggedIn ? '客服' : '客服服务' }}</span>
  </div>

  <!-- 二维码弹层 -->
  <div v-for="c in qrList" :key="'qr' + c.id" class="qrcode-popup" :style="{ display: qrShow === c.id ? 'block' : 'none' }">
    <div class="close-btn" @click="qrShow = 0"><i class="fas fa-times"></i></div>
    <h4>{{ Number(c.type) === 2 ? '微信客服' : 'QQ客服' }}</h4>
    <img :src="c.img" :alt="c.name" />
    <p>{{ Number(c.type) === 2 ? '扫码添加微信客服' : '扫码添加QQ客服' }}</p>
    <p v-if="Number(c.type) === 3 && c.url">或直接添加QQ: {{ c.url }}</p>
  </div>

  <div class="clear"></div>

  <!-- ================= Dark Prestige Footer ================= -->
  <footer class="dk-foot">
    <!-- 服务保障带 -->
    <div class="dk-foot__band">
      <div class="container dk-band">
        <span v-for="s in promises" :key="s.text" class="dk-band__item">
          <span class="dk-band__ico" v-html="s.icon"></span>
          <em class="dk-band__text">{{ s.text }}</em>
        </span>
      </div>
    </div>

    <!-- 核心内容区 -->
    <div class="container dk-foot__main">
      <div class="dk-foot__grid">
        <!-- 一：品牌与联系 -->
        <div class="dk-brand">
          <NuxtLink to="/" class="dk-brand__logo" aria-label="电子元器件之家">
            <img :src="img('logo.png')" alt="电子元器件之家" />
          </NuxtLink>
          <p class="dk-brand__slogan">全球连接器现货极速交付</p>

          <a class="dk-brand__tel" :href="telLink">{{ telText }}</a>
          <p class="dk-brand__telcap">全国服务热线</p>

          <ul class="dk-brand__meta">
            <li>
              <span class="dk-brand__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              </span>
              <span class="dk-brand__label">工作时间</span>
              <span class="dk-brand__val">周一至周六 8:30-18:00</span>
            </li>
            <li>
              <span class="dk-brand__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="m3.6 6.6 8.4 6.2 8.4-6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              </span>
              <span class="dk-brand__label">邮箱</span>
              <a class="dk-brand__val dk-brand__val--link" :href="`mailto:${emailText}`">{{ emailText }}</a>
            </li>
            <li>
              <span class="dk-brand__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
              </span>
              <span class="dk-brand__label">地址</span>
              <span class="dk-brand__val">{{ addressText }}</span>
            </li>
          </ul>
        </div>

        <!-- 二 / 三：购物指南 等（数据驱动） -->
        <nav v-for="ft in footColumns" :key="ft.id" class="dk-links">
          <h3 class="dk-links__title">{{ ft.name }}</h3>
          <ul class="dk-links__list">
            <li v-for="fts in ft.list" :key="fts.id">
              <NuxtLink :to="`/article/${fts.id}`" :title="fts.title" target="_blank">{{ fts.title }}</NuxtLink>
            </li>
          </ul>
        </nav>

        <!-- 四：二维码 -->
        <div class="dk-qr">
          <div class="dk-qr__box">
            <img v-if="qrPic" :src="qrPic" :alt="qrName || '专属客服二维码'" loading="lazy" @error="onQrError" />
            <span v-else class="dk-qr__ph">暂无二维码</span>
            <span v-if="qrPic" class="dk-qr__wechat" aria-hidden="true">
              <svg viewBox="0 0 32 32">
                <path
                  fill="currentColor"
                  d="M12.4 5C7.2 5 3 8.4 3 12.6c0 2.4 1.4 4.5 3.6 5.9l-.9 2.7 3.1-1.6c.9.3 1.9.4 2.9.4h.6a6.6 6.6 0 0 1-.2-1.6c0-3.8 3.7-6.9 8.3-6.9h.6C20.3 8 16.7 5 12.4 5Zm-3.1 4.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm6.2 0a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"
                />
                <path
                  fill="currentColor"
                  d="M29 19.1c0-3.5-3.5-6.3-7.8-6.3s-7.8 2.8-7.8 6.3 3.5 6.3 7.8 6.3c.9 0 1.7-.1 2.5-.3l2.6 1.4-.7-2.3c1.9-1.2 3.4-3 3.4-5.1Zm-10.4-1a.9.9 0 1 1 0-1.9.9.9 0 0 1 0 1.9Zm5.2 0a.9.9 0 1 1 0-1.9.9.9 0 0 1 0 1.9Z"
                />
              </svg>
            </span>
          </div>
          <p class="dk-qr__tip">扫码添加专属客服</p>
          <p class="dk-qr__sub">一对一选型 · 现货报价</p>
        </div>
      </div>
    </div>

    <!-- 版权与资质 -->
    <div class="dk-foot__bottom">
      <div class="container">
        <div v-if="links.length" class="dk-friend">
          <span class="dk-friend__label">友情链接</span>
          <a
            v-for="l in links"
            :key="l.id"
            :href="l.url"
            :target="Number(l.target) === 1 ? '_blank' : '_self'"
            rel="noopener"
          >{{ l.name }}</a>
        </div>

        <div class="dk-legal">
          <p class="dk-legal__copy">
            <span>Copyright &copy; {{ year }} {{ conf.website_title || '电子元器件之家' }}</span>
            <a v-if="conf.icp_no" href="http://beian.miit.gov.cn" target="_blank" rel="noopener">{{ conf.icp_no }}</a>
          </p>
          <div class="dk-cert">
            <img
              v-for="n in ['1.png', '2.png', '3.png', '4.png']"
              :key="n"
              :src="img(n)"
              alt="资质认证"
              loading="lazy"
              @error="onCertError"
            />
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const { loggedIn, user } = useAuth()
const { config, cus, links, footlist, adv, conf, load } = useSite()

const year = new Date().getFullYear()
const sidebarOpen = ref(false)
const qrShow = ref(0)
const img = (n: string) => `/statics/home/default/image/${n}`

const qrList = computed(() => cus.value.filter((c: any) => [2, 3].includes(Number(c.type))))
const posterCount = computed(() => Number(user.value?.poster_count || 0))
const type2Cart = computed(() => Number(config.value?.type2Cart || 0))

function openQr(c: any) {
  qrShow.value = c.id
}

/* ---------- Dark Prestige Footer ---------- */
const promises = [
  {
    text: '品种齐全，购物轻松',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
  },
  {
    text: '多仓直发，极速配送',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 7.5h10v8h-10z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12.5 10.5h4l3 3v2h-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
  },
  {
    text: '正品行货，精致服务',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    text: '天天低价，畅选无忧',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3H4.6a1.6 1.6 0 0 0-1.6 1.6V11l9.4 9.4a1.6 1.6 0 0 0 2.3 0l6.5-6.5a1.6 1.6 0 0 0 0-2.3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7.6" cy="7.6" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
  }
]

// 页脚帮助栏目：最多 4 栏（购物指南 / 支付方式 / 售后服务 / 关于我们）
const footColumns = computed(() => (footlist.value || []).slice(0, 4))

const telText = computed(() => String(conf.value?.tel || '').trim())
const telLink = computed(() => `tel:${telText.value.replace(/[^\d+]/g, '')}`)
const emailText = computed(() => String(conf.value?.email || '').trim())
const addressText = computed(() => String(conf.value?.address || '').trim())

// 微信客服二维码优先取客服配置里的微信项，退化到页脚广告位
const qrPic = computed(() => {
  const wx = (cus.value || []).find((c: any) => Number(c.type) === 2 && String(c.img || '').trim())
  if (wx) return wx.img
  const a = adv.value?.[5]
  return a && Number(a.status) === 1 ? a.pic_url : ''
})
const qrName = computed(() => {
  const wx = (cus.value || []).find((c: any) => Number(c.type) === 2 && String(c.img || '').trim())
  return wx?.name || ''
})

function onQrError(e: Event) {
  const el = e.target as HTMLImageElement
  el.style.visibility = 'hidden'
}
function onCertError(e: Event) {
  const el = e.target as HTMLImageElement
  el.style.visibility = 'hidden'
}

onMounted(() => load())
</script>

<style scoped>
/* ==================== Dark Prestige Footer ==================== */
.dk-foot {
  /* 复用全局深色区令牌，保证页脚与其它深色模块一致 */
  --dk-bg: var(--c-dark, #0f172a);
  --dk-line: var(--c-dark-line, rgba(148, 163, 184, 0.16));
  --dk-ink: var(--c-dark-ink, #e2e8f0);
  --dk-muted: var(--c-dark-muted, #94a3b8);
  --dk-dim: var(--c-dark-dim, #64748b);
  --dk-accent: var(--c-accent-light, #38bdf8);

  position: relative;
  margin-top: 40px;
  background: var(--dk-bg);
  color: var(--dk-ink);
  font-size: 13.5px;
  line-height: 1.7;
  isolation: isolate;
}
.dk-foot::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(60% 120% at 12% 0%, rgba(56, 189, 248, 0.1), transparent 70%),
    radial-gradient(50% 100% at 92% 100%, rgba(124, 58, 237, 0.1), transparent 70%);
  pointer-events: none;
}
.dk-foot a {
  color: inherit;
  text-decoration: none;
}
.dk-foot .container {
  position: relative;
  z-index: 1;
}

/* ---------- 服务保障带 ---------- */
.dk-foot__band {
  border-bottom: 1px solid var(--dk-line);
}
.dk-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding-top: 22px;
  padding-bottom: 22px;
}
.dk-band__item {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--dk-muted);
  transition: color 0.25s ease;
}
.dk-band__item:hover {
  color: var(--dk-ink);
}
.dk-band__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 26px;
  height: 26px;
}
.dk-band__ico svg {
  width: 100%;
  height: 100%;
  display: block;
}
.dk-band__text {
  font-style: normal;
  font-size: 13px;
  letter-spacing: 1px;
}

/* ---------- 核心内容区 ---------- */
.dk-foot__main {
  padding-top: 44px;
  padding-bottom: 36px;
}
.dk-foot__grid {
  display: grid;
  grid-template-columns: 320px repeat(4, minmax(0, 1fr)) 190px;
  gap: 32px;
}

/* 一：品牌与联系 */
.dk-brand__logo {
  display: inline-block;
}
/* Logo 原图为白底位图：反相后白底变黑融进深色背景，图形呈浅灰单色 */
.dk-brand__logo img {
  display: block;
  width: 208px;
  height: auto;
  filter: invert(1) grayscale(1) brightness(1.35) contrast(1.08);
  opacity: 0.95;
}
.dk-brand__slogan {
  margin: 12px 0 0;
  color: var(--dk-muted);
  font-size: 13px;
  letter-spacing: 0.04em;
}
.dk-brand__tel {
  display: inline-block;
  margin-top: 18px;
  color: #fff;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Courier New', monospace;
  font-size: 29px;
  font-weight: 700;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  line-height: 1.15;
  transition: color 0.25s ease;
}
.dk-brand__tel:hover {
  color: var(--dk-accent);
}
.dk-brand__telcap {
  margin: 6px 0 0;
  color: var(--dk-dim);
  font-size: 12px;
  letter-spacing: 0.12em;
}
.dk-brand__meta {
  margin: 22px 0 0;
  padding: 0;
  list-style: none;
}
.dk-brand__meta li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 9px;
  color: var(--dk-muted);
  font-size: 12.5px;
  line-height: 1.6;
}
.dk-brand__meta li:last-child {
  margin-bottom: 0;
}
.dk-brand__meta .dk-brand__ico {
  width: 15px;
  height: 15px;
  margin-top: 3px;
  color: var(--dk-dim);
}
.dk-brand__label {
  flex: 0 0 auto;
  color: var(--dk-dim);
}
.dk-brand__val {
  color: var(--dk-muted);
  word-break: break-all;
}
.dk-brand__val--link:hover {
  color: var(--dk-accent);
}

/* 二 / 三：链接栏 */
.dk-links__title {
  position: relative;
  margin: 0 0 16px;
  padding-bottom: 10px;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.dk-links__title::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 22px;
  height: 2px;
  border-radius: 2px;
  background: var(--dk-accent);
}
.dk-links__list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.dk-links__list li {
  line-height: 2.5;
}
.dk-links__list a {
  position: relative;
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  vertical-align: bottom;
  color: var(--dk-muted);
  font-size: 13px;
  transition: color 0.25s ease;
}
.dk-links__list a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 2px;
  width: 100%;
  height: 1px;
  background: var(--dk-accent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.dk-links__list a:hover {
  color: #fff;
}
.dk-links__list a:hover::after {
  transform: scaleX(1);
}

/* 四：二维码 */
.dk-qr {
  text-align: center;
}
.dk-qr__box {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 148px;
  height: 148px;
  padding: 10px;
  border: 1px solid rgba(226, 232, 240, 0.28);
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.06);
  backdrop-filter: blur(6px);
  transition: border-color 0.25s ease, background 0.25s ease;
}
.dk-qr__box:hover {
  border-color: rgba(226, 232, 240, 0.5);
  background: rgba(248, 250, 252, 0.1);
}
.dk-qr__box img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  object-fit: contain;
  background: #fff;
}
.dk-qr__ph {
  color: var(--dk-dim);
  font-size: 12px;
}
.dk-qr__wechat {
  position: absolute;
  right: -8px;
  bottom: -8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid var(--dk-bg);
  background: #07c160;
  color: #fff;
  box-shadow: 0 6px 16px rgba(7, 193, 96, 0.4);
}
.dk-qr__wechat svg {
  width: 19px;
  height: 19px;
  display: block;
}
.dk-qr__tip {
  margin: 14px 0 0;
  color: var(--dk-ink);
  font-size: 12.5px;
  font-weight: 600;
}
.dk-qr__sub {
  margin: 4px 0 0;
  color: var(--dk-dim);
  font-size: 11.5px;
}

/* ---------- 版权与资质 ---------- */
.dk-foot__bottom {
  border-top: 1px solid var(--dk-line);
  padding: 18px 0 22px;
}
.dk-friend {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.09);
}
.dk-friend__label {
  flex: 0 0 auto;
  color: var(--dk-dim);
  font-size: 11.5px;
}
.dk-friend a {
  color: var(--dk-dim);
  font-size: 11.5px;
  transition: color 0.25s ease;
}
.dk-friend a:hover {
  color: var(--dk-muted);
}

.dk-legal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  padding-top: 16px;
}
.dk-legal__copy {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin: 0;
  color: var(--dk-dim);
  font-size: 12.5px;
}
.dk-legal__copy a {
  color: var(--dk-dim);
  transition: color 0.25s ease;
}
.dk-legal__copy a:hover {
  color: var(--dk-muted);
}

/* 资质认证：原图为白底位图，反相后白底融进深色背景，图形呈浅灰线稿 */
.dk-cert {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}
.dk-cert img {
  display: block;
  height: 34px;
  width: auto;
  filter: invert(1) grayscale(1) brightness(1.15) contrast(1.05);
  opacity: 0.72;
  transition: opacity 0.25s ease;
}
.dk-cert img:hover {
  opacity: 1;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1400px) {
  .dk-foot__grid {
    grid-template-columns: 300px repeat(2, minmax(0, 1fr)) 170px;
    row-gap: 34px;
  }
  .dk-brand {
    grid-column: 1 / -1;
  }
}
@media (max-width: 900px) {
  .dk-foot__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dk-qr {
    grid-column: 1 / -1;
  }
  .dk-band {
    justify-content: flex-start;
    gap: 14px 28px;
  }
  .dk-legal {
    justify-content: flex-start;
  }
}
@media (max-width: 560px) {
  .dk-foot__grid {
    grid-template-columns: 1fr;
  }
  .dk-brand__tel {
    font-size: 25px;
  }
}
</style>
