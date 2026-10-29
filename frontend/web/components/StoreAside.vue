<template>
  <aside class="sa">
    <!-- 诚信档案 -->
    <section class="sa-card">
      <h2 class="sa-card__hd">诚信档案</h2>

      <div class="sa-shop">
        <span class="sa-shop__logo">
          <img v-if="logo && !logoFail" :src="logo" :alt="info?.name" @error="logoFail = true" />
          <span v-else class="sa-shop__ph">{{ (info?.name || '?').slice(0, 1) }}</span>
        </span>
        <div class="sa-shop__txt">
          <h3 class="sa-shop__name" :title="info?.name">{{ info?.name || '—' }}</h3>
          <span class="sa-shop__type">{{ shopType }}</span>
        </div>
      </div>

      <div class="sa-score">
        <div class="sa-score__item">
          <b class="num">{{ fmtScore(info?.score) }}</b>
          <span>综合评分</span>
        </div>
        <div class="sa-score__item">
          <b class="num">{{ fmtScore(info?.desc_match) }}</b>
          <span>描述相符</span>
        </div>
        <div class="sa-score__item">
          <b class="num">{{ fmtScore(info?.seller_service) }}</b>
          <span>服务态度</span>
        </div>
        <div class="sa-score__item">
          <b class="num">{{ fmtScore(info?.express_service) }}</b>
          <span>物流服务</span>
        </div>
      </div>

      <dl class="sa-meta">
        <div class="sa-meta__row">
          <dt>认证模式</dt>
          <dd>
            <span class="sa-verify">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
              {{ isCompany ? '已核验企业营业执照' : '已实名认证' }}
            </span>
          </dd>
        </div>
        <div class="sa-meta__row">
          <dt>关注</dt>
          <dd><span class="num">{{ info?.follow_num || 0 }}</span> 人关注 · 浏览 <span class="num">{{ info?.view || 0 }}</span></dd>
        </div>
        <div v-if="info?.create_time" class="sa-meta__row">
          <dt>入驻时间</dt>
          <dd class="num">{{ String(info.create_time).slice(0, 10) }}</dd>
        </div>
        <div v-if="info?.ys" class="sa-meta__row">
          <dt>主营范围</dt>
          <dd>{{ info.ys }}</dd>
        </div>
        <div class="sa-meta__row">
          <dt>所在地</dt>
          <dd>{{ info?.address || '—' }}</dd>
        </div>
      </dl>
    </section>

    <!-- 产品分类 -->
    <section v-if="clist.length" class="sa-card">
      <h2 class="sa-card__hd">产品分类</h2>
      <ul class="sa-cate">
        <li v-for="c in clist" :key="c.cate_id" class="sa-cate__item">
          <NuxtLink class="sa-cate__link" :to="`/store/${id}/product?cate_id=${c.cate_id}`">
            <span class="sa-cate__name" :title="c.name">{{ c.name }}</span>
            <span class="sa-cate__num num">{{ c.num }}</span>
          </NuxtLink>
          <ul v-if="c.children && c.children.length" class="sa-cate__sub">
            <li v-for="s in c.children" :key="s.cate_id">
              <NuxtLink :to="`/store/${id}/product?cate_id=${s.cate_id}`">
                <span class="sa-cate__name" :title="s.name">{{ s.name }}</span>
                <span class="sa-cate__num num">{{ s.num }}</span>
              </NuxtLink>
            </li>
          </ul>
        </li>
      </ul>
      <NuxtLink class="sa-cate__all" :to="`/store/${id}/product`">查看全部产品</NuxtLink>
    </section>

    <!-- 我们的优势 -->
    <section class="sa-card">
      <h2 class="sa-card__hd">我们的优势</h2>
      <ul class="sa-feat">
        <li v-for="f in features" :key="f.t" class="sa-feat__item">
          <span class="sa-feat__ico" v-html="f.icon"></span>
          <div class="sa-feat__txt">
            <h3>{{ f.t }}</h3>
            <p>{{ f.d }}</p>
          </div>
        </li>
      </ul>
    </section>

    <!-- 联系我们 -->
    <section class="sa-card">
      <h2 class="sa-card__hd">联系我们</h2>
      <ul class="sa-contact">
        <li v-if="info?.contacts">
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M5 20c.9-3.6 3.7-5.6 7-5.6s6.1 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg></span>
          <span class="sa-contact__k">联系人</span>
          <span class="sa-contact__v">{{ info.contacts }}</span>
        </li>
        <li v-if="phone">
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4h3l1.6 4-2 1.4a12 12 0 0 0 6.5 6.5l1.4-2 4 1.6v3a1.5 1.5 0 0 1-1.6 1.5C11.6 19.4 4.6 12.4 4 6.6A1.5 1.5 0 0 1 5.5 4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /></svg></span>
          <span class="sa-contact__k">电话</span>
          <a class="sa-contact__v" :href="`tel:${phone}`">{{ phone }}</a>
        </li>
        <li v-if="info?.qq">
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3.3 0 5.6 2.3 5.6 5.6 0 1.4.3 2 .9 3 .7 1.2 1.3 2.1 1.3 3.3 0 1.2-.7 1.8-1.6 1.8-.7 0-1.2-.3-1.6-.8-.4 1.1-1.4 2-2.6 2.4l.6 1.2h-5.2l.6-1.2c-1.2-.4-2.2-1.3-2.6-2.4-.4.5-.9.8-1.6.8-.9 0-1.6-.6-1.6-1.8 0-1.2.6-2.1 1.3-3.3.6-1 .9-1.6.9-3 0-3.3 2.3-5.6 5.6-5.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg></span>
          <span class="sa-contact__k">QQ</span>
          <span class="sa-contact__v num">{{ info.qq }}</span>
        </li>
        <li v-if="info?.email">
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="m3.6 6.6 8.4 6.2 8.4-6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg></span>
          <span class="sa-contact__k">邮箱</span>
          <a class="sa-contact__v" :href="`mailto:${info.email}`">{{ info.email }}</a>
        </li>
        <li v-if="info?.web">
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M3.6 12h16.8M12 3.6c2.2 2.4 3.3 5.2 3.3 8.4s-1.1 6-3.3 8.4c-2.2-2.4-3.3-5.2-3.3-8.4s1.1-6 3.3-8.4Z" fill="none" stroke="currentColor" stroke-width="1.5" /></svg></span>
          <span class="sa-contact__k">官网</span>
          <a class="sa-contact__v" :href="webUrl" target="_blank" rel="noopener nofollow">{{ info.web }}</a>
        </li>
        <li>
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7" /></svg></span>
          <span class="sa-contact__k">地址</span>
          <span class="sa-contact__v">{{ info?.address || '—' }}</span>
        </li>
        <li>
          <span class="sa-contact__ico"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg></span>
          <span class="sa-contact__k">工作时间</span>
          <span class="sa-contact__v">周一至周六 8:30-18:00</span>
        </li>
      </ul>
    </section>
  </aside>
</template>

<script setup lang="ts">
const props = defineProps<{
  id: number
  info?: any
  clist?: any[]
}>()

const logoFail = ref(false)

const logo = computed(() => String(props.info?.shop_logo || '').trim())
const isCompany = computed(() => Number(props.info?.type_id) === 2)
const shopType = computed(() => (isCompany.value ? '企业用户' : '个人用户'))
const phone = computed(() => String(props.info?.phone || props.info?.tel || '').trim())
const webUrl = computed(() => {
  const w = String(props.info?.web || '').trim()
  if (!w) return '#'
  return /^https?:\/\//i.test(w) ? w : `https://${w}`
})

function fmtScore(v: any) {
  const n = Number(v)
  return Number.isFinite(n) && n > 0 ? n.toFixed(1) : '—'
}

const features = [
  {
    t: '品质保证',
    d: '所有产品均通过 ISO9001 质量体系认证，严格把控生产流程',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  },
  {
    t: '专业制造',
    d: '20 年行业经验，拥有先进生产设备和专业技术团队',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 3.5v2.2M12 18.3v2.2M4.6 12H2.4M21.6 12h-2.2M6.8 6.8 5.2 5.2M18.8 18.8l-1.6-1.6M17.2 6.8l1.6-1.6M5.2 18.8l1.6-1.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  },
  {
    t: '快速交付',
    d: '常规产品 72 小时发货，紧急订单 24 小时加急处理',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 7.5h10v8h-10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12.5 10.5h4l3 3v2h-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
  },
  {
    t: '专业服务',
    d: '7×24 小时客服在线，一对一技术支持和售后服务',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 13v-1.2a7.5 7.5 0 0 1 15 0V13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="3" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="17.6" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M19.3 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  }
]
</script>

<style scoped>
.sa {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.sa-card {
  padding: 18px 20px 20px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.sa-card__hd {
  position: relative;
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: 15.5px;
  font-weight: 700;
}
.sa-card__hd::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 26px;
  height: 2px;
  border-radius: 2px;
  background: var(--c-accent);
}

/* ---------- 店铺身份 ---------- */
.sa-shop {
  display: flex;
  align-items: center;
  gap: 12px;
}
.sa-shop__logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 56px;
  height: 56px;
  overflow: hidden;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.sa-shop__logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
.sa-shop__ph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--c-accent-soft), var(--c-blue-soft));
  color: var(--c-accent);
  font-size: 22.5px;
  font-weight: 700;
}
.sa-shop__txt {
  min-width: 0;
}
.sa-shop__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 15.5px;
  font-weight: 700;
  line-height: 1.4;
}
.sa-shop__type {
  display: inline-block;
  padding: 1px 9px;
  border-radius: var(--r-pill);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-size: 12px;
}

/* ---------- 评分 ---------- */
.sa-score {
  display: grid;
  /* 侧栏只有 240px，四列会把「综合评分」挤成竖排，改成两列两行 */
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 6px;
  margin: 16px 0 4px;
  padding: 12px 0;
  border-top: 1px dashed var(--c-line);
  border-bottom: 1px dashed var(--c-line);
}
.sa-score__item {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
}
.sa-score__item b {
  display: inline;
  color: var(--c-price);
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.2;
}
.sa-score__item span {
  color: var(--c-label);
  font-size: 12px;
}

/* ---------- 档案明细 ---------- */
.sa-meta {
  margin: 12px 0 0;
}
.sa-meta__row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 5px 0;
  font-size: 13px;
  line-height: 1.7;
}
.sa-meta__row dt {
  flex: 0 0 58px;
  color: var(--c-label);
}
.sa-meta__row dd {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: var(--c-muted);
  word-break: break-word;
}
.sa-verify {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--c-green);
}
.sa-verify svg {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
}

/* ---------- 产品分类 ---------- */
.sa-cate {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sa-cate__item + .sa-cate__item {
  margin-top: 2px;
}
.sa-cate__link,
.sa-cate__sub a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 13.5px;
  text-decoration: none;
  transition: var(--ease);
}
.sa-cate__link:hover,
.sa-cate__sub a:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.sa-cate__name {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.sa-cate__num {
  flex: 0 0 auto;
  color: var(--c-label);
  font-size: 12px;
}
.sa-cate__link:hover .sa-cate__num,
.sa-cate__sub a:hover .sa-cate__num {
  color: var(--c-accent);
}
.sa-cate__sub {
  margin: 0 0 2px;
  padding: 0 0 0 10px;
  list-style: none;
  border-left: 2px solid var(--c-line-2);
}
.sa-cate__sub a {
  padding: 5px 8px;
  font-size: 13px;
}
.sa-cate__all {
  display: block;
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--c-line-2);
  color: var(--c-accent);
  font-size: 13px;
  text-align: center;
  text-decoration: none;
}
.sa-cate__all:hover {
  color: var(--c-accent-dark);
}

/* ---------- 优势 ---------- */
.sa-feat {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sa-feat__item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.sa-feat__item + .sa-feat__item {
  margin-top: 14px;
}
.sa-feat__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 30px;
  height: 30px;
  border-radius: var(--r-sm);
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.sa-feat__ico :deep(svg) {
  width: 17px;
  height: 17px;
}
.sa-feat__txt h3 {
  margin: 0;
  color: var(--c-ink-2);
  font-size: 14px;
  font-weight: 600;
}
.sa-feat__txt p {
  margin: 3px 0 0;
  color: var(--c-label);
  font-size: 12.5px;
  line-height: 1.6;
}

/* ---------- 联系 ---------- */
.sa-contact {
  margin: 0;
  padding: 0;
  list-style: none;
}
.sa-contact li {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 0;
  font-size: 13px;
  line-height: 1.6;
}
.sa-contact__ico {
  display: inline-flex;
  flex: 0 0 auto;
  width: 15px;
  height: 15px;
  margin-top: 2px;
  color: var(--c-label);
}
.sa-contact__ico svg {
  width: 100%;
  height: 100%;
}
.sa-contact__k {
  flex: 0 0 48px;
  color: var(--c-label);
}
.sa-contact__v {
  flex: 1 1 auto;
  min-width: 0;
  color: var(--c-muted);
  word-break: break-word;
  text-decoration: none;
}
a.sa-contact__v:hover {
  color: var(--c-accent);
}

@media (max-width: 1000px) {
  .sa {
    gap: 14px;
  }
}
</style>
