<template>
  <!-- ================= 首屏：分类 + Bento 主视觉 + 用户/公告/转化 ================= -->
  <section class="ix-hero">
    <div class="container ix-hero__grid">
      <!-- 左：商品分类导航 -->
      <nav class="ix-cats">
        <div class="ix-cats__head">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          <h2>全部分类</h2>
        </div>

        <ul class="ix-cats__list">
          <li
            v-for="vo in cateTop"
            :key="vo.id"
            class="ix-cats__item"
            :class="{ 'is-open': activeCate === vo.id }"
            @mouseenter="openCate(vo.id)"
            @mouseleave="closeCate"
          >
            <NuxtLink class="ix-cats__link" :to="`/cate/${vo.id}`">
              <span class="ix-cats__icon" v-html="cateIcon(vo.name)"></span>
              <span class="ix-cats__name">{{ vo.name }}</span>
              <span class="ix-cats__tag num">{{ Number(vo.amount || 0) }}</span>
            </NuxtLink>

            <div v-if="vo.children && vo.children.length" class="ix-cats__menu">
              <div class="ix-cats__menuhead">
                <NuxtLink :to="`/cate/${vo.id}`">{{ vo.name }}</NuxtLink>
                <span class="ix-cats__menucount">{{ Number(vo.amount || 0) }} 款现货</span>
              </div>
              <ul class="ix-cats__sub">
                <li v-for="v in vo.children" :key="v.id">
                  <NuxtLink :to="`/cate/${v.id}`">{{ v.name }}</NuxtLink>
                </li>
              </ul>
            </div>
          </li>
        </ul>

        <div v-if="cateRest.length" class="ix-cats__more">
          <NuxtLink class="ix-cats__morelink" to="/cate/cates">
            <span>查看更多分类</span>
            <span class="ix-cats__morecount num">+{{ cateRest.length }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>
          <div class="ix-cats__all">
            <NuxtLink v-for="v in cateRest" :key="v.id" :to="`/cate/${v.id}`" class="ix-cats__allitem">
              <span class="ix-cats__icon" v-html="cateIcon(v.name)"></span>
              <span class="ix-cats__name">{{ v.name }}</span>
              <span class="ix-cats__tag num">{{ Number(v.amount || 0) }}</span>
            </NuxtLink>
          </div>
        </div>
      </nav>

      <!-- 中：Bento 便当盒主视觉 -->
      <div class="ix-bento">
        <!-- 主 Banner：抽象电路网格 + 大字号 Slogan -->
        <div class="ix-banner">
          <div class="ix-banner__art" aria-hidden="true">
            <svg viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice">
              <defs>
                <linearGradient id="ixb-trace" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#38bdf8" stop-opacity=".55" />
                  <stop offset="60%" stop-color="#38bdf8" stop-opacity=".12" />
                  <stop offset="100%" stop-color="#a78bfa" stop-opacity=".35" />
                </linearGradient>
                <radialGradient id="ixb-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#0ea5e9" stop-opacity=".55" />
                  <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0" />
                </radialGradient>
              </defs>
              <g stroke="url(#ixb-trace)" fill="none" stroke-width="1.6" stroke-linecap="round">
                <path d="M120 60h180l70 70h230" />
                <path d="M120 140h120l60 60h300l60-60h180" />
                <path d="M120 300h200l80-80h300" />
                <path d="M120 420h160l90 70h340l90-70h160" />
                <path d="M980 60v120l-70 70v130" />
                <path d="M1080 120v160l-80 80v140" />
                <path d="M120 500h260" />
                <path d="M760 480h320" />
              </g>
              <g fill="#38bdf8">
                <circle cx="120" cy="60" r="4" /><circle cx="600" cy="130" r="4" /><circle cx="120" cy="300" r="4" />
                <circle cx="980" cy="60" r="4" /><circle cx="1080" cy="120" r="4" /><circle cx="380" cy="500" r="4" />
              </g>
              <g stroke="url(#ixb-trace)" fill="none" stroke-width="1.4">
                <rect x="600" y="90" width="90" height="80" rx="8" />
                <rect x="470" y="380" width="120" height="90" rx="8" />
                <rect x="820" y="330" width="80" height="80" rx="8" />
              </g>
              <circle cx="960" cy="180" r="260" fill="url(#ixb-glow)" />
            </svg>
          </div>

          <div class="ix-banner__body">
            <span class="ix-banner__eyebrow">CONNECTOR · IN STOCK · 现货直发</span>
            <h1 class="ix-banner__title">全球连接器<br />现货极速交付</h1>
            <p class="ix-banner__desc">2000+ 型号现货库存 · 原厂正品保障 · 当日下单当日发 · 支持 BOM 一键配单</p>

            <div class="ix-banner__cta">
              <NuxtLink class="ix-btn ix-btn--primary" to="/cate/cates">
                立即选型
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </NuxtLink>
              <NuxtLink class="ix-btn ix-btn--ghost" to="/bom">上传 BOM 配单</NuxtLink>
            </div>

            <div class="ix-banner__stats">
              <div class="ix-stat"><b class="num">2000<sup>+</sup></b><span>现货型号</span></div>
              <div class="ix-stat"><b class="num">45<sup>+</sup></b><span>合作品牌</span></div>
              <div class="ix-stat"><b class="num">24<sup>h</sup></b><span>极速发货</span></div>
            </div>
          </div>

          <div v-if="flash.length" class="ix-banner__acts">
            <a
              v-for="f in flash.slice(0, 3)"
              :key="f.id"
              class="ix-act"
              :href="f.target_url || 'javascript:;'"
              target="_blank"
              :title="f.name"
            >
              <span class="ix-act__dot" />
              {{ f.name }}
            </a>
          </div>
        </div>

        <!-- 右侧辅助卡片 -->
        <div class="ix-aside">
          <NuxtLink v-if="hotPick" class="ix-pick" :to="`/goods/${hotPick.id}`">
            <span class="ix-pick__label">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /></svg>
              今日爆款
            </span>
            <span class="ix-pick__media">
              <img v-if="hotPick.pic && !pickImgFailed" :src="hotPick.pic" :alt="hotPick.name" loading="lazy" @error="onPickImgError" />
              <svg v-else viewBox="0 0 100 100" aria-hidden="true"><rect x="14" y="22" width="72" height="56" rx="8" fill="none" stroke="#cbd5e1" stroke-width="2" /><circle cx="37" cy="43" r="6" fill="none" stroke="#cbd5e1" stroke-width="2" /><path d="M20 70l18-18 12 12 11-11 19 19" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round" /></svg>
            </span>
            <span class="ix-pick__name" :title="hotPick.name">{{ hotPick.name }}</span>
            <span class="ix-pick__sku sku">{{ hotPick.sku }}</span>
            <span class="ix-pick__foot">
              <span class="ix-pick__price num">
                <template v-if="Number(hotPick.price) > 0"><i>￥</i>{{ hotPick.price }}</template>
                <template v-else>面议</template>
              </span>
              <span class="ix-pick__go">查看</span>
            </span>
          </NuxtLink>

          <div class="ix-trust">
            <span class="ix-trust__ico">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
            </span>
            <span class="ix-trust__txt">
              <b>原厂正品保障</b>
              <em>假一赔十 · 全程可溯源</em>
            </span>
          </div>
        </div>
      </div>

      <!-- 右：用户工作台 + 公告走马灯 + 转化入口 -->
      <aside class="ix-side">
        <div class="ix-user">
          <div class="ix-user__top">
            <span class="ix-user__avatar">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.6" r="3.7" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M4.8 20c.6-3.6 3.7-5.6 7.2-5.6s6.6 2 7.2 5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
            </span>
            <span class="ix-user__info">
              <b>{{ loggedIn ? (user?.nickname || user?.name) : '您好，欢迎回来' }}</b>
              <em>{{ loggedIn ? '会员中心已就绪' : '登录后享专属价格与配单' }}</em>
            </span>
          </div>
          <div class="ix-user__acts">
            <template v-if="loggedIn">
              <NuxtLink class="ix-ghost is-solid" to="/user">用户中心</NuxtLink>
              <a class="ix-ghost" href="javascript:;" @click="logout('/')">退出</a>
            </template>
            <template v-else>
              <NuxtLink class="ix-ghost is-solid" to="/login">登录</NuxtLink>
              <NuxtLink class="ix-ghost" to="/register">注册</NuxtLink>
            </template>
          </div>
        </div>

        <ul class="ix-quick">
          <li v-for="q in quickLinks" :key="q.to">
            <NuxtLink :to="q.to">
              <span class="ix-quick__ico" v-html="q.icon"></span>
              <span class="ix-quick__txt">{{ q.text }}</span>
            </NuxtLink>
          </li>
        </ul>

        <div class="ix-notice">
          <div class="ix-notice__head">
            <span class="ix-notice__label">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5A1.5 1.5 0 0 0 5.5 16H7l4.5 3.5v-15L7 8H5.5A1.5 1.5 0 0 0 4 9.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><path d="M15.5 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
              公告
            </span>
            <NuxtLink class="ix-notice__more" to="/article">MORE<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg></NuxtLink>
          </div>
          <div class="ix-notice__view">
            <ul
              class="ix-notice__track"
              :class="{ 'is-roll': noticeList.length > 1 }"
              :style="{ animationDuration: `${Math.max(12, noticeList.length * 4)}s` }"
            >
              <li v-for="(n, i) in noticeLoop" :key="`${n.id}-${i}`">
                <NuxtLink :to="`/article/${n.id}`" rel="nofollow" :title="n.title">{{ n.title }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>

        <div class="ix-cta">
          <NuxtLink class="ix-cta__card is-buyer" :to="loggedIn ? '/user/purchase' : '/login'">
            <span class="ix-cta__ico">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="20" r="1.5" fill="currentColor" /><circle cx="17.5" cy="20" r="1.5" fill="currentColor" /></svg>
            </span>
            <span class="ix-cta__txt">
              <b>我是采购商</b>
              <em>发布需求，快速比价</em>
            </span>
            <svg class="ix-cta__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>

          <NuxtLink class="ix-cta__card is-seller" target="_blank" :to="loggedIn ? '/user/supply' : '/login'">
            <span class="ix-cta__ico">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 20 8v8l-8 4.5L4 16V8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><path d="M4 8l8 4.5L20 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><path d="M12 12.5V20" fill="none" stroke="currentColor" stroke-width="1.7" /></svg>
            </span>
            <span class="ix-cta__txt">
              <b>我是供应商</b>
              <em>入驻平台，直达采购方</em>
            </span>
            <svg class="ix-cta__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>
        </div>
      </aside>
    </div>
  </section>
  <div class="clear"></div>

  <!-- 爆款推荐 -->
  <section class="hot-rec">
    <div class="container">
      <header class="hot-rec__head">
        <h2 class="hot-rec__title">爆款推荐</h2>
        <div class="hot-rec__tools">
          <div class="hot-rec__tabs">
            <button
              v-for="a in cArray"
              :key="a.cid"
              class="hot-tab"
              :class="{ 'is-active': activeCid === a.cid }"
              type="button"
              @click="activeCid = a.cid"
            >{{ a.name }}</button>
          </div>
          <div class="hot-rec__sort">
            <label for="hot-sort">排序</label>
            <select id="hot-sort" v-model="hotSort">
              <option value="default">默认</option>
              <option value="sales-desc">销量优先</option>
              <option value="price-asc">价格从低到高</option>
              <option value="price-desc">价格从高到低</option>
            </select>
          </div>
        </div>
      </header>

      <div v-if="hotList.length" class="hot-grid">
        <div v-for="l in hotList" :key="l.id" class="hot-card">
          <span v-if="hotBadge(l)" class="hot-card__badge" :class="`is-${hotBadge(l) === '热销' ? 'hot' : 'stock'}`">{{ hotBadge(l) }}</span>

          <NuxtLink class="hot-card__media" :to="`/goods/${l.id}`" :title="l.name">
            <img v-if="l.pic" :src="l.pic" :alt="l.name" loading="lazy" @error="onHotImgError">
            <svg v-else class="hot-card__ph" viewBox="0 0 100 100" aria-hidden="true">
              <rect x="12" y="20" width="76" height="60" rx="8" fill="none" stroke="#cbd5e1" stroke-width="2" />
              <circle cx="36" cy="42" r="7" fill="none" stroke="#cbd5e1" stroke-width="2" />
              <path d="M18 72l20-20 14 14 12-12 20 20" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linejoin="round" />
            </svg>
          </NuxtLink>

          <div class="hot-card__body">
            <NuxtLink class="hot-card__name" :to="`/goods/${l.id}`" :title="l.name">{{ l.name }}</NuxtLink>
            <p class="hot-card__sku sku">{{ l.sku }}</p>
          </div>

          <div class="hot-card__foot">
            <span class="hot-card__price num">
              <template v-if="Number(l.price) > 0"><i>￥</i>{{ l.price }}</template>
              <template v-else>面议</template>
            </span>
            <NuxtLink class="hot-card__add" :to="`/goods/${l.id}`" :aria-label="`查看 ${l.name}`">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="10" cy="20" r="1.6" fill="currentColor" />
                <circle cx="17.5" cy="20" r="1.6" fill="currentColor" />
              </svg>
            </NuxtLink>
          </div>

          <div class="hot-card__ghost">
            <NuxtLink class="hot-ghost is-primary" :to="`/goods/${l.id}`">查看详情</NuxtLink>
            <NuxtLink class="hot-ghost" :to="`/goods/${l.id}`">查看规格书</NuxtLink>
          </div>
        </div>
      </div>
      <div v-else class="hot-grid">
        <div v-for="n in 5" :key="n" class="hot-card is-skeleton">
          <div class="skeleton hot-card__media"></div>
          <div class="hot-card__body">
            <div class="skeleton" style="height:16px;width:80%"></div>
            <div class="skeleton" style="height:12px;width:50%;margin-top:8px"></div>
          </div>
        </div>
      </div>

      <div class="hot-rec__more">
        <NuxtLink class="hot-more-btn" to="/cate/1">查看更多</NuxtLink>
      </div>
    </div>
  </section>
  <div class="clear"></div>


  <!-- 热门采购 / 热门供应 -->
  <div class="index-supply">
    <div class="container">
      <div class="index-pur">
        <div class="title">
          热门采购
          <NuxtLink class="menu-a-1" target="_blank" :to="loggedIn ? '/user/purchase' : '/login'">我要发布</NuxtLink>
        </div>
        <div class="hot-ul-container">
          <ul class="hot-ul scroll-list">
            <li v-for="(p, k) in purlist" :key="p.id" :class="{ last: (k + 1) % 2 === 0 }">
              <h3 class="hot-name"><NuxtLink :to="`/purchase/${p.id}`" class="max-name text-e" :title="p.title">{{ p.title }}</NuxtLink> <i></i></h3>
              <p class="hot-request text-e">
                <span class="f2">数量：{{ p.num }}</span>
                <span class="f1">结束时间：{{ p.ctime }}</span>
              </p>
              <p class="hot-company text-e">
                <NuxtLink :to="`/purchase/${p.id}`" class="max-text c-888">报价</NuxtLink>
              </p>
            </li>
          </ul>
        </div>
        <div class="clear"></div>
        <NuxtLink class="more" to="/purchase">查看更多</NuxtLink>
      </div>
      <div class="index-pur mrt0">
        <div class="title">
          热门供应
          <NuxtLink class="menu-a-1" :to="loggedIn ? '/user/supply' : '/login'">我要发布</NuxtLink>
        </div>
        <div class="hot-ul-container">
          <ul class="hot-ul scroll-list">
            <li v-for="(p, k) in suplist" :key="p.id" :class="{ last: (k + 1) % 2 === 0 }">
              <h3 class="hot-name"><NuxtLink :to="`/supply/${p.id}`" class="max-name text-e" :title="p.title">{{ p.title }}</NuxtLink> <i></i></h3>
              <p class="hot-request text-e">
                <span class="f2">数量：{{ p.num }}</span>
                <span class="f1 supplyprice"><template v-if="Number(p.price) > 0">￥{{ p.price }}</template><template v-else>面议</template></span>
              </p>
              <p class="hot-company text-e">
                <NuxtLink :to="`/supply/${p.id}`" class="max-text c-8889">查看</NuxtLink>
              </p>
            </li>
          </ul>
        </div>
        <div class="clear"></div>
        <NuxtLink class="more" to="/supply">查看更多</NuxtLink>
      </div>
    </div>
  </div>
  <div class="clear"></div>

  <!-- 最新成交 / 品牌商 / 最新入驻会员 -->
  <div class="index-price-list">
    <div class="container">
      <div class="title">
        <div class="index-header one-header"><h2><b>最新成交</b> 真实 | 诚信 | 可靠</h2></div>
        <div class="index-header two-header"><h2><b>品牌商</b> <NuxtLink class="menu-a-1" target="_blank" to="/user/apply">成为商家</NuxtLink></h2></div>
        <div class="index-header three-header"><h2><b>最新入驻会员</b> <NuxtLink class="menu-a-1" target="_blank" to="/register">成为会员</NuxtLink></h2></div>
      </div>
      <div class="toptitle one-header"><span class="toptime">时间</span><span class="topkehu">客户</span><span class="topsku">料号</span><span class="topnum">数量</span><span class="topprice">金额</span></div>
      <div class="toptitle two-header"><span class="topsname">品牌商名称</span></div>
      <div class="toptitle three-header mrt0"><span class="topuname">会员账号</span><span class="topnick">会员昵称</span></div>
      <div class="product-box">
        <div class="list-txt">
          <ul class="i-price-list">
            <li v-for="(b, k) in recent" :key="k">
              <a href="javascript:;">
                <span class="ptime">{{ b.time }}</span>
                <span class="pkehu">{{ b.tel }}</span>
                <span class="psku">{{ b.sku }}</span>
                <span class="pnum">{{ b.num }}/PCS</span>
                <span class="pprice">¥{{ b.price }}</span>
              </a>
            </li>
          </ul>
        </div>
        <div class="list-txt1">
          <ul class="i-seller-list">
            <li v-for="b in storelist" :key="b.id"><a href="javascript:;"><span class="sname">{{ b.name }}</span></a></li>
          </ul>
        </div>
        <div class="list-txt2">
          <ul class="i-brand-list">
            <li v-for="b in brandlist" :key="b.id">
              <a href="javascript:;"><span class="uname">{{ b.name }}</span><span class="nickname">{{ b.nickname }}</span></a>
            </li>
          </ul>
        </div>
      </div>
      <div class="clear"></div>
    </div>
  </div>
  <div class="clear"></div>

  <template v-if="adv[4] && Number(adv[4].status) === 1">
    <a :href="adv[4].target_url || 'javascript:;'" target="_blank" :title="adv[4].name">
      <img style="margin:30px auto 0 auto" :src="adv[4].pic_url" :alt="adv[4].name" />
    </a>
  </template>
  <div class="clear"></div>

  <!-- 热门品牌 / 合作伙伴：无限流光轨道 -->
  <section
    class="brand-flow"
    id="index6"
    :style="{ '--gx': glow.x + '%', '--gy': glow.y + '%' }"
    @mousemove="onBrandMove"
  >
    <div class="brand-flow__glow" aria-hidden="true">
      <span class="brand-flow__blob is-a" :style="blobA" />
      <span class="brand-flow__blob is-b" :style="blobB" />
    </div>
    <div class="container brand-flow__inner">
      <header class="brand-flow__head">
        <div class="brand-flow__tabs">
          <button
            class="brand-flow__tab"
            :class="{ 'is-active': brandFocus === 1 }"
            type="button"
            @click="brandFocus = 1"
          >热门品牌</button>
          <button
            class="brand-flow__tab"
            :class="{ 'is-active': brandFocus === 2 }"
            type="button"
            @click="brandFocus = 2"
          >合作伙伴</button>
        </div>
        <NuxtLink class="brand-flow__more" to="/brand">
          MORE
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </header>

      <div v-if="hotbrand.length" class="brand-row" :class="{ 'is-dim': brandFocus !== 1 }">
        <div class="brand-track">
          <a
            v-for="(b, i) in marqueeA"
            :key="`ba${i}`"
            class="brand-badge"
            :href="b.url || 'javascript:;'"
            target="_blank"
            rel="noopener"
            :title="b.name"
            :style="{ '--brand': brandColor(b.name) }"
          >
            <img :src="b.pic" :alt="b.name" loading="lazy" @error="onBrandImgError">
          </a>
        </div>
      </div>

      <div v-if="huoban.length" class="brand-row brand-row--reverse" :class="{ 'is-dim': brandFocus !== 2 }">
        <div class="brand-track">
          <a
            v-for="(b, i) in marqueeB"
            :key="`bb${i}`"
            class="brand-badge"
            :href="b.url || 'javascript:;'"
            target="_blank"
            rel="noopener"
            :title="b.name"
            :style="{ '--brand': brandColor(b.name) }"
          >
            <img :src="b.pic" :alt="b.name" loading="lazy" @error="onBrandImgError">
          </a>
        </div>
      </div>
    </div>
  </section>
  <div class="clear"></div>


  <!-- 行业新闻：杂志头版 -->
  <section class="news-mag" id="index7">
    <div class="container">
      <header class="news-mag__head">
        <h2 class="news-mag__title">行业新闻</h2>
        <NuxtLink class="news-mag__more" to="/article">
          MORE
          <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
            <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </NuxtLink>
      </header>

      <div v-if="newsHero" class="news-mag__grid">
        <NuxtLink class="news-hero" :to="`/article/${newsHero.id}`">
          <div class="news-hero__media">
            <img :src="newsHero.img || noPic" :alt="newsHero.title" @error="onNewsImgError">
            <span class="news-hero__tag">头条</span>
          </div>
          <div class="news-hero__shade">
            <h3 class="news-hero__title">{{ newsHero.title }}</h3>
            <p class="news-hero__desc">{{ newsHero.desc }}</p>
            <div class="news-hero__meta">
              <span class="news-hero__cate">{{ newsHero.cate_name || '行业新闻' }}</span>
              <time class="news-hero__time">{{ fmtDate(newsHero.create_time) }}</time>
              <span class="news-hero__src">来源：电子元器件之家</span>
            </div>
          </div>
        </NuxtLink>

        <ul class="news-side">
          <li v-for="n in newsSide" :key="n.id" class="news-side__item">
            <NuxtLink class="news-side__link" :to="`/article/${n.id}`">
              <span class="news-side__thumb">
                <img :src="n.img || noPic" :alt="n.title" loading="lazy" @error="onNewsImgError">
              </span>
              <span class="news-side__title" :title="n.title">{{ n.title }}</span>
              <span class="news-side__cate">{{ n.cate_name || '行业新闻' }}</span>
              <time class="news-side__time">{{ fmtDate(n.create_time) }}</time>
            </NuxtLink>
          </li>
        </ul>
      </div>
      <div v-else class="news-mag__empty">暂无新闻</div>
    </div>
  </section>
  <div class="clear"></div>

</template>

<script setup lang="ts">
usePageCss('index')
useHead({ title: '电子元器件之家 - 连接器现货供应平台' })

const { loggedIn, user, logout } = useAuth()
const { load } = useSite()

const { data } = await useAsyncData('home', async () => {
  try {
    return await apiGet<any>('/api/home/index')
  } catch {
    return {}
  }
})

const img = (n: string) => `/statics/home/default/image/${n}`

const cateAll = computed(() =>
  (data.value?.cate || []).filter(
    (c: any) => String(c?.name || '').trim() && !/默认分类/.test(String(c.name))
  )
)
/* 首屏只平铺 8-10 个核心分类，其余收进「查看更多分类」 */
const cateTop = computed(() => cateAll.value.slice(0, 10))
const cateRest = computed(() => cateAll.value.slice(10))

/* 分类线性图标：按关键词匹配，未命中用通用芯片图标 */
const ICON_CHIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_USB = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="13" height="6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 10.5h3.4A1.6 1.6 0 0 1 21 12.1v.8a1.6 1.6 0 0 1-1.6 1.6H16" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.4 9V7.2M10 9V7.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_CARD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 6h4.8v4H9.6z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M9 13.6h1.6M13.4 13.6H15M9 16.6h1.6M13.4 16.6H15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_DISPLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6.5" width="19" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 10v3M10 10v3M14 10v3M17 10v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_NET = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8V5.4M12 8V5.4M16 8V5.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9 12.6h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_CABLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 7h6.8a3.5 3.5 0 0 1 0 7H9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="4.6" width="3.6" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="5.6" y="11.6" width="3.6" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M15.5 10.5H20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_AUDIO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13.2v-1.2a7 7 0 0 1 14 0v1.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="17" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="9.6" width="16" height="4.8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 9.6V5.6M11 9.6V5.6M14.5 9.6V5.6M18 9.6V5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8 14.4v4M12 14.4v4M16 14.4v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_DSUB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 8.6h15.6A1.6 1.6 0 0 1 21.4 10.2v3.6a1.6 1.6 0 0 1-1.6 1.6H4.2a1.6 1.6 0 0 1-1.6-1.6v-3.6A1.6 1.6 0 0 1 4.2 8.6Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7.4" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="16.6" cy="12" r="1.1" fill="currentColor"/></svg>'
const ICON_POWER = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2v4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="12" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const ICON_BATTERY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.6" y="7" width="17" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M21.4 10.6v2.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M6.4 10.4v3.2M9.8 10.4v3.2M13.2 10.4v3.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_SWITCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="18" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15.4" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
const ICON_HDD = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.6" cy="15" r="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 9h9M6 12h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const ICON_RF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-8.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6 9.6a7 7 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M8.7 12.1a4.5 4.5 0 0 1 6.6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="14.4" r="1.4" fill="currentColor"/></svg>'

const CATE_ICON_RULES: [RegExp, string][] = [
  [/TYPE\s*-?\s*C|USB|MICRO|MINI|LIGHTNING|雷电/i, ICON_USB],
  [/卡座|SIM|TF|SD|记忆|卡槽/i, ICON_CARD],
  [/HDMI|高清|VGA|DVI|DISPLAY|DP|视频/i, ICON_DISPLAY],
  [/网络|网口|RJ45|水晶|LAN/i, ICON_NET],
  [/FPC|FFC|排线|线束|线材|连接线|CABLE/i, ICON_CABLE],
  [/耳机|音频|AUDIO|JACK|3\.5/i, ICON_AUDIO],
  [/wafer|排针|排母|针座|PIN|插针/i, ICON_PIN],
  [/D-?SUB|DSUB|DB\d|航空/i, ICON_DSUB],
  [/DC|电源|POWER/i, ICON_POWER],
  [/BAT|电池|纽扣/i, ICON_BATTERY],
  [/开关|按键|轻触|拨动/i, ICON_SWITCH],
  [/SATA|硬盘|硬盘座/i, ICON_HDD],
  [/SMA|BNC|射频|天线|RF|同轴/i, ICON_RF]
]
function cateIcon(name: string): string {
  const s = String(name || '')
  for (const [re, icon] of CATE_ICON_RULES) if (re.test(s)) return icon
  return ICON_CHIP
}

const flash = computed(() => data.value?.flash || [])
const adv = computed(() => data.value?.adv || [])
const news = computed(() => data.value?.news || [])
const purlist = computed(() => data.value?.purlist || [])
const suplist = computed(() => data.value?.suplist || [])
const storelist = computed(() => (data.value?.storelist || []).filter((b: any) => String(b?.name || '').trim()))
const brandlist = computed(() => (data.value?.brandlist || []).filter((b: any) => String(b?.name || '').trim()))
const recent = computed(() => data.value?.array || [])
const hotbrand = computed(() => (data.value?.hotbrand || []).filter((b: any) => String(b?.name || '').trim()))
const huoban = computed(() => (data.value?.huoban || []).filter((b: any) => String(b?.name || '').trim()))
const companyNews = computed(() => data.value?.companyNews || [])

/* ---------- 首屏右侧：快捷入口 / 公告走马灯 ---------- */
const quickLinks = [
  {
    to: '/user/order',
    text: '我的订单',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 3.5h6v3H9z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  {
    to: '/seckill',
    text: '超值折扣',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3H4.6A1.6 1.6 0 0 0 3 4.6V11l9.4 9.4a1.6 1.6 0 0 0 2.3 0l6.5-6.5a1.6 1.6 0 0 0 0-2.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="7.6" cy="7.6" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
  },
  {
    to: '/coupon',
    text: '优惠券',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5V6.5h18v2a2.5 2.5 0 0 0 0 5v2H3v-2a2.5 2.5 0 0 0 0-5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 8v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2.4" stroke-linecap="round"/></svg>'
  },
  {
    to: '/purchase',
    text: '意向客户',
    icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.6" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.4 19.4c.5-3.2 2.9-5 5.6-5s5.1 1.8 5.6 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M16.4 6.4a3.2 3.2 0 0 1 0 6.4M18 19.4c-.2-1.6-.7-2.9-1.5-3.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  }
]

const noticeList = computed<any[]>(() =>
  (news.value || []).filter((n: any) => String(n?.title || '').trim())
)
/* 走马灯：列表复制一份即可无缝循环 */
const noticeLoop = computed<any[]>(() =>
  noticeList.value.length > 1 ? [...noticeList.value, ...noticeList.value] : noticeList.value
)

/* ---------- 热门品牌 / 合作伙伴：无限流光轨道 ---------- */
const noPic = '/statics/home/default/image/no-pic.jpg'

const brandFocus = ref(1)
// 双向无缝滚动：列表复制一份，轨道位移 50% 即可无缝衔接
const marqueeA = computed(() => [...hotbrand.value, ...hotbrand.value])
const marqueeB = computed(() => [...huoban.value, ...huoban.value])

// 品牌主色映射表（命中即用品牌色发光，未命中用名称哈希取色）
const BRAND_COLORS: Record<string, string> = {
  '3M': '#ff0000',
  LEMO: '#0057b8',
  AMPHENOL: '#e4002b',
  MOLEX: '#00a3e0',
  TE: '#f97316',
  JAE: '#005bac',
  HIROSE: '#e60012',
  JST: '#003d7c',
  'HUBER+SUHNER': '#e30613',
  PHOENIXCONTACT: '#009999',
  WAGO: '#f4a300',
  WEIDMULLER: '#e2001a',
  BELDEN: '#e4002b',
  ITT: '#0033a0',
  SMK: '#e60012',
  YAMAICHI: '#0068b7',
  GLENAIR: '#1b3a6b',
  CARLISLE: '#c8102e',
  'I-PEX': '#e60012',
  FUJIKURA: '#005bac',
  HOSIDEN: '#00447c',
  LOTES: '#0a5da6',
  LEAR: '#0f2a5c',
  DELPHI: '#005eb8',
  BIZLINK: '#0067b1',
  BEL: '#c8102e',
  COMMSCOPE: '#005eb8',
  '京瓷': '#da0f1e',
  '康普': '#005eb8',
  '中航光电': '#005bac',
  '得润电子': '#005bac',
  '华硕': '#00539b',
  '富士康': '#0066b3',
  '广达电子': '#005bac',
  '同洲': '#1e5aa8',
  '康冠': '#c8102e',
  '航盛': '#0067b1',
  '富士通': '#e60012',
  '海尔': '#0053a0',
  'GOSPELL': '#c8102e',
  '小霸王': '#d0202f',
  'TELTONIKA': '#0054a6',
  '视源股份': '#005bac',
  '光宝科技': '#0067b1',
  '新大陆集团': '#005bac',
  'TCL': '#e60012',
  '海信': '#00843d',
  '美的': '#00a0e9'
}
function brandColor(name: string): string {
  const key = String(name || '').trim().toUpperCase().replace(/\s+/g, '')
  if (BRAND_COLORS[key]) return BRAND_COLORS[key]
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360
  return `hsl(${h} 82% 56%)`
}
function onBrandImgError(e: Event) {
  const el = e.target as HTMLImageElement
  el.style.visibility = 'hidden'
}

const glow = reactive({ x: 50, y: 50 })
function onBrandMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  glow.x = Math.round(((e.clientX - r.left) / r.width) * 100)
  glow.y = Math.round(((e.clientY - r.top) / r.height) * 100)
}
const blobA = computed(() => ({
  transform: `translate3d(${(glow.x - 50) * 0.7}px, ${(glow.y - 50) * 0.5}px, 0)`
}))
const blobB = computed(() => ({
  transform: `translate3d(${(50 - glow.x) * 0.6}px, ${(50 - glow.y) * 0.55}px, 0)`
}))

/* ---------- 行业新闻：杂志头版 ---------- */
const newsHero = computed<any>(() => companyNews.value[0] || null)
const newsSide = computed<any[]>(() => companyNews.value.slice(1, 6))
function fmtDate(v: any): string {
  const s = String(v || '')
  return s.length >= 10 ? s.slice(5, 10) : s
}
function onNewsImgError(e: Event) {
  const el = e.target as HTMLImageElement
  if (el.dataset.fallback) {
    el.style.visibility = 'hidden'
    return
  }
  el.dataset.fallback = '1'
  el.src = noPic
}

const cArray = computed(() => {
  const arr = data.value?.c_array
  if (!arr) return []
  return Object.values(arr).filter((b: any) => b?.glist?.length)
})
const activeCid = ref<number>(0)

const activeCate = ref<number | null>(null)
let cateCloseTimer: ReturnType<typeof setTimeout> | null = null
function openCate(id: number) {
  if (cateCloseTimer) { clearTimeout(cateCloseTimer); cateCloseTimer = null }
  activeCate.value = id
}
function closeCate() {
  if (cateCloseTimer) clearTimeout(cateCloseTimer)
  cateCloseTimer = setTimeout(() => { activeCate.value = null }, 150)
}

watch(cArray, (v) => {
  if (v.length && !activeCid.value) activeCid.value = v[0].cid
}, { immediate: true })

/* ---------- 爆款推荐：分类 / 排序 / 卡片 ---------- */
type HotSort = 'default' | 'sales-desc' | 'price-asc' | 'price-desc'
const hotSort = ref<HotSort>('default')

const activeHotGroup = computed<any>(() =>
  cArray.value.find((a: any) => a.cid === activeCid.value) || cArray.value[0]
)

/* 首屏「今日爆款」：优先取有报价的商品（推荐位常缺价格），退化到首个有名称的商品 */
const hotPick = computed<any>(() => {
  const cands: any[] = []
  if (Array.isArray(data.value?.recommend)) cands.push(...data.value.recommend)
  if (Array.isArray(data.value?.pcList)) cands.push(...data.value.pcList)
  for (const g of cArray.value) if (Array.isArray(g?.glist)) cands.push(...g.glist)
  const priced = cands.find((c) => Number(c?.price) > 0)
  if (priced) return priced
  return cands.find((c) => String(c?.name || '').trim()) || null
})
const pickImgFailed = ref(false)
watch(hotPick, () => {
  pickImgFailed.value = false
})
function onPickImgError() {
  pickImgFailed.value = true
}

const hotList = computed<any[]>(() => {
  const list = [...(activeHotGroup.value?.glist || [])]
  const priceOf = (v: any) => {
    const n = Number(v)
    return Number.isFinite(n) && n > 0 ? n : null
  }
  switch (hotSort.value) {
    case 'sales-desc':
      return list.sort((a, b) => Number(b.sales || 0) - Number(a.sales || 0))
    case 'price-asc':
      return list.sort((a, b) => (priceOf(a.price) ?? Infinity) - (priceOf(b.price) ?? Infinity))
    case 'price-desc':
      return list.sort((a, b) => {
        const av = priceOf(a.price)
        const bv = priceOf(b.price)
        if (av === null) return 1
        if (bv === null) return -1
        return bv - av
      })
    default:
      return list
  }
})

function hotBadge(l: any): string {
  const sales = Number(l.sales || 0)
  if (sales >= 5000) return '热销'
  if (sales > 0) return '现货'
  return ''
}
function onHotImgError(e: Event) {
  const img = e.target as HTMLImageElement
  img.style.display = 'none'
}


onMounted(() => {
  load()
})
</script>

<style scoped>
/* ================= 首屏：分类 + Bento 主视觉 + 用户/公告/转化 ================= */
.ix-hero {
  margin-top: 20px;
}
.ix-hero__grid {
  display: grid;
  grid-template-columns: 264px minmax(0, 1fr) 300px;
  gap: 16px;
  align-items: stretch;
}

/* ---------- 左：商品分类导航 ---------- */
.ix-cats {
  position: relative;
  z-index: 30;
  display: flex;
  flex-direction: column;
  border-radius: var(--r-md, 16px);
  background: #fff;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
}
.ix-cats__head {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 18px;
  border-radius: var(--r-md, 16px) var(--r-md, 16px) 0 0;
  background: linear-gradient(135deg, #1e293b, #0f172a);
  color: #fff;
}
.ix-cats__head svg {
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
}
.ix-cats__head h2 {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.ix-cats__list {
  flex: 1 1 auto;
  margin: 0;
  padding: 6px 8px;
  list-style: none;
}
.ix-cats__item {
  position: relative;
}
.ix-cats__link {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  padding: 0 10px;
  border-radius: 10px;
  color: var(--hd-text, #334155);
  font-size: 13.5px;
  text-decoration: none;
  transition: background 0.2s ease, color 0.2s ease;
}
.ix-cats__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 18px;
  height: 18px;
  color: #94a3b8;
  transition: color 0.2s ease;
}
.ix-cats__icon svg {
  width: 100%;
  height: 100%;
  display: block;
}
.ix-cats__name {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ix-cats__tag {
  flex: 0 0 auto;
  padding: 1px 8px;
  border-radius: 999px;
  background: #f1f5f9;
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.65;
  transition: background 0.2s ease, color 0.2s ease;
}
.ix-cats__item.is-open .ix-cats__link,
.ix-cats__link:hover {
  background: #f2f8ff;
  color: var(--c-accent, #0094e8);
  font-weight: 600;
}
.ix-cats__item.is-open .ix-cats__icon,
.ix-cats__link:hover .ix-cats__icon {
  color: var(--c-accent, #0094e8);
}
.ix-cats__item.is-open .ix-cats__tag,
.ix-cats__link:hover .ix-cats__tag {
  background: #dcefff;
  color: var(--c-accent, #0094e8);
}

/* 二级菜单：向右平滑滑出 */
.ix-cats__menu {
  position: absolute;
  top: -6px;
  left: calc(100% + 8px);
  z-index: 60;
  width: 620px;
  padding: 18px 20px 20px;
  border: 1px solid var(--c-line, #eef2f7);
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.14);
  opacity: 0;
  visibility: hidden;
  transform: translateX(-12px);
  transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 0.61, 0.36, 1), visibility 0.24s;
}
.ix-cats__item.is-open .ix-cats__menu {
  opacity: 1;
  visibility: visible;
  transform: translateX(0);
}
.ix-cats__menuhead {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
}
.ix-cats__menuhead a {
  color: var(--c-ink, #0f172a);
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
}
.ix-cats__menuhead a:hover {
  color: var(--c-accent, #0094e8);
}
.ix-cats__menucount {
  color: #94a3b8;
  font-size: 12px;
}
.ix-cats__sub {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.ix-cats__sub a {
  display: block;
  padding: 7px 10px;
  border-radius: 8px;
  color: #475569;
  font-size: 13px;
  text-decoration: none;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: background 0.18s ease, color 0.18s ease;
}
.ix-cats__sub a:hover {
  background: #f2f8ff;
  color: var(--c-accent, #0094e8);
}

/* 查看更多分类 */
.ix-cats__more {
  position: relative;
  margin: 4px 8px 8px;
}
.ix-cats__morelink {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 12px;
  border-radius: 10px;
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
  text-decoration: none;
  transition: background 0.2s ease, color 0.2s ease;
}
.ix-cats__morelink > span:first-child {
  flex: 1 1 auto;
}
.ix-cats__morecount {
  padding: 1px 8px;
  border-radius: 999px;
  background: #e2e8f0;
  color: #64748b;
  font-size: 11px;
  line-height: 1.65;
}
.ix-cats__morelink svg {
  width: 15px;
  height: 15px;
  transition: transform 0.2s ease;
}
.ix-cats__morelink:hover {
  background: #eef7ff;
  color: var(--c-accent, #0094e8);
}
.ix-cats__morelink:hover svg {
  transform: translateX(3px);
}
.ix-cats__all {
  position: absolute;
  bottom: 0;
  left: calc(100% + 8px);
  z-index: 60;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 10px;
  width: 560px;
  padding: 14px 16px;
  border: 1px solid var(--c-line, #eef2f7);
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.14);
  opacity: 0;
  visibility: hidden;
  transform: translateX(-12px);
  transition: opacity 0.24s ease, transform 0.24s cubic-bezier(0.22, 0.61, 0.36, 1), visibility 0.24s;
}
.ix-cats__more:hover .ix-cats__all {
  opacity: 1;
  visibility: visible;
  transform: translateX(0);
}
.ix-cats__allitem {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 8px;
  color: #475569;
  font-size: 13px;
  text-decoration: none;
  transition: background 0.18s ease, color 0.18s ease;
}
.ix-cats__allitem .ix-cats__icon {
  width: 16px;
  height: 16px;
}
.ix-cats__allitem .ix-cats__name {
  flex: 1 1 auto;
}
.ix-cats__allitem:hover {
  background: #f2f8ff;
  color: var(--c-accent, #0094e8);
}
.ix-cats__allitem:hover .ix-cats__icon {
  color: var(--c-accent, #0094e8);
}

/* ---------- 中：Bento 便当盒 ---------- */
.ix-bento {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 16px;
}
.ix-banner {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 528px;
  padding: 40px 44px;
  border-radius: var(--r-md, 16px);
  background: linear-gradient(135deg, #0b1220 0%, #0f172a 46%, #14203a 100%);
  color: #fff;
  overflow: hidden;
  isolation: isolate;
}
.ix-banner__art {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.ix-banner__art svg {
  display: block;
  width: 100%;
  height: 100%;
}
.ix-banner__art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    rgba(11, 18, 32, 0.97) 0%,
    rgba(11, 18, 32, 0.9) 40%,
    rgba(11, 18, 32, 0.52) 70%,
    rgba(11, 18, 32, 0.24) 100%
  );
}
.ix-banner__body {
  position: relative;
  z-index: 2;
  max-width: 520px;
}
.ix-banner__eyebrow {
  display: inline-block;
  padding: 5px 14px;
  border: 1px solid rgba(56, 189, 248, 0.42);
  border-radius: 999px;
  color: #7dd3fc;
  font-size: 11.5px;
  letter-spacing: 0.14em;
}
.ix-banner__title {
  margin: 18px 0 0;
  font-size: 46px;
  font-weight: 800;
  line-height: 1.16;
  letter-spacing: -0.02em;
  color: #fff;
}
.ix-banner__desc {
  margin: 16px 0 0;
  color: rgba(203, 213, 225, 0.88);
  font-size: 14px;
  line-height: 1.8;
}
.ix-banner__cta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 26px;
}
.ix-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 46px;
  padding: 0 26px;
  border-radius: 999px;
  font-size: 14.5px;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}
.ix-btn svg {
  width: 16px;
  height: 16px;
}
.ix-btn--primary {
  background: linear-gradient(135deg, #38bdf8, #0094e8);
  color: #fff;
  box-shadow: 0 12px 28px rgba(0, 148, 232, 0.38);
}
.ix-btn--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 34px rgba(0, 148, 232, 0.5);
}
.ix-btn--ghost {
  border: 1px solid rgba(226, 232, 240, 0.32);
  color: #e2e8f0;
}
.ix-btn--ghost:hover {
  background: rgba(226, 232, 240, 0.1);
  border-color: rgba(226, 232, 240, 0.55);
}
.ix-banner__stats {
  display: flex;
  gap: 34px;
  flex-wrap: wrap;
  margin-top: 34px;
}
.ix-stat b {
  display: block;
  color: #fff;
  font-size: 26px;
  font-weight: 800;
  line-height: 1.1;
}
.ix-stat b sup {
  font-size: 13px;
  color: #7dd3fc;
}
.ix-stat span {
  display: block;
  margin-top: 4px;
  color: rgba(148, 163, 184, 0.9);
  font-size: 12px;
}
.ix-banner__acts {
  position: absolute;
  right: 26px;
  bottom: 24px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.ix-act {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border: 1px solid rgba(226, 232, 240, 0.18);
  border-radius: 999px;
  background: rgba(248, 250, 252, 0.08);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: rgba(226, 232, 240, 0.86);
  font-size: 12.5px;
  text-decoration: none;
  transition: background 0.2s ease, color 0.2s ease;
}
.ix-act:hover {
  background: rgba(248, 250, 252, 0.16);
  color: #fff;
}
.ix-act__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #38bdf8;
  box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.22);
}

/* 辅助卡片 */
.ix-aside {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  gap: 16px;
}
.ix-pick {
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: var(--r-md, 16px);
  background: var(--c-card, #fff);
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  text-decoration: none;
  overflow: hidden;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ix-pick:hover {
  transform: translateY(-4px);
  box-shadow: var(--sh-hover, 0 18px 40px rgba(15, 23, 42, 0.12));
}
.ix-pick__label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  align-self: flex-start;
  padding: 3px 10px;
  border-radius: 999px;
  background: linear-gradient(135deg, rgba(245, 34, 45, 0.12), rgba(255, 122, 69, 0.12));
  color: var(--c-hot, #f5222d);
  font-size: 11.5px;
  font-weight: 700;
}
.ix-pick__label svg {
  width: 12px;
  height: 12px;
}
.ix-pick__media {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 96px;
  margin: 12px 0;
}
.ix-pick__media img {
  max-width: 100%;
  max-height: 132px;
  object-fit: contain;
}
.ix-pick__media svg {
  width: 58%;
  max-height: 132px;
}
.ix-pick__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
  color: var(--c-ink, #0f172a);
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.5;
}
.ix-pick__sku {
  margin: 6px 0 0;
  color: var(--c-muted, #64748b);
  font-size: 11.5px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ix-pick__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--c-line, #eef2f7);
}
.ix-pick__price {
  color: var(--c-price, #e65100);
  font-size: 20px;
  font-weight: 800;
  line-height: 1;
}
.ix-pick__price i {
  font-size: 12px;
  font-style: normal;
}
.ix-pick__go {
  color: #94a3b8;
  font-size: 12px;
}
.ix-trust {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--r-md, 16px);
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #fff;
  box-shadow: 0 12px 28px rgba(2, 132, 199, 0.28);
}
.ix-trust__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
}
.ix-trust__ico svg {
  width: 20px;
  height: 20px;
}
.ix-trust__txt {
  min-width: 0;
}
.ix-trust__txt b {
  display: block;
  font-size: 14.5px;
  font-weight: 700;
}
.ix-trust__txt em {
  display: block;
  margin-top: 3px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 12px;
  font-style: normal;
}

/* ---------- 右：用户工作台 / 公告 / 转化 ---------- */
.ix-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ix-user {
  padding: 18px;
  border-radius: var(--r-md, 16px);
  background: var(--c-card, #fff);
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
}
.ix-user__top {
  display: flex;
  align-items: center;
  gap: 12px;
}
.ix-user__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #e8f6ff;
  color: var(--c-accent, #0094e8);
}
.ix-user__avatar svg {
  width: 24px;
  height: 24px;
}
.ix-user__info {
  min-width: 0;
}
.ix-user__info b {
  display: block;
  color: var(--c-ink, #0f172a);
  font-size: 14px;
  font-weight: 700;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ix-user__info em {
  display: block;
  margin-top: 3px;
  color: #94a3b8;
  font-size: 11.5px;
  font-style: normal;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.ix-user__acts {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
.ix-ghost {
  flex: 1 1 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  border: 1px solid #cfe6f7;
  border-radius: 10px;
  background: transparent;
  color: var(--c-accent, #0094e8);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ix-ghost:hover {
  background: #f2f8ff;
  border-color: var(--c-accent, #0094e8);
}
.ix-ghost.is-solid {
  border-color: transparent;
  background: linear-gradient(135deg, #22b0f5, #0094e8);
  color: #fff;
  box-shadow: 0 8px 18px rgba(0, 148, 232, 0.28);
}
.ix-ghost.is-solid:hover {
  box-shadow: 0 10px 22px rgba(0, 148, 232, 0.4);
}

.ix-quick {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
  margin: 0;
  padding: 14px 8px;
  list-style: none;
  border-radius: var(--r-md, 16px);
  background: var(--c-card, #fff);
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
}
.ix-quick a {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  padding: 6px 2px;
  border-radius: 10px;
  color: #64748b;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ix-quick a:hover {
  background: #f2f8ff;
  color: var(--c-accent, #0094e8);
}
.ix-quick__ico {
  display: inline-flex;
  width: 22px;
  height: 22px;
}
.ix-quick__ico svg {
  width: 100%;
  height: 100%;
  display: block;
}
.ix-quick__txt {
  font-size: 11.5px;
  white-space: nowrap;
}

.ix-notice {
  padding: 14px 16px 16px;
  border-radius: var(--r-md, 16px);
  background: var(--c-card, #fff);
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
}
.ix-notice__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f1f5f9;
}
.ix-notice__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-ink, #0f172a);
  font-size: 13px;
  font-weight: 700;
}
.ix-notice__label svg {
  width: 15px;
  height: 15px;
  color: #94a3b8;
}
.ix-notice__more {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #94a3b8;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ix-notice__more svg {
  width: 13px;
  height: 13px;
}
.ix-notice__more:hover {
  gap: 7px;
  color: var(--c-accent, #0094e8);
}
.ix-notice__view {
  height: 72px;
  margin-top: 8px;
  overflow: hidden;
  mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 14%, #000 86%, transparent);
}
.ix-notice__track {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ix-notice__track.is-roll {
  animation-name: ix-notice-roll;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
.ix-notice__track li {
  height: 24px;
  line-height: 24px;
}
.ix-notice__track a {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: #64748b;
  font-size: 12.5px;
  text-decoration: none;
  transition: color 0.2s ease;
}
.ix-notice__track a:hover {
  color: var(--c-accent, #0094e8);
}
@keyframes ix-notice-roll {
  from { transform: translateY(0); }
  to { transform: translateY(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .ix-notice__track.is-roll { animation: none; }
}

.ix-cta {
  display: grid;
  gap: 12px;
  margin-top: auto;
}
.ix-cta__card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--r-md, 16px);
  color: #fff;
  text-decoration: none;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.ix-cta__card.is-buyer {
  background: linear-gradient(135deg, #22b0f5, #0069c0);
  box-shadow: 0 12px 26px rgba(0, 105, 192, 0.3);
}
.ix-cta__card.is-seller {
  background: linear-gradient(135deg, #1e293b, #0f172a);
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.28);
}
.ix-cta__card:hover {
  transform: translateY(-2px);
}
.ix-cta__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
}
.ix-cta__ico svg {
  width: 22px;
  height: 22px;
}
.ix-cta__txt {
  flex: 1 1 auto;
  min-width: 0;
}
.ix-cta__txt b {
  display: block;
  font-size: 14.5px;
  font-weight: 700;
}
.ix-cta__txt em {
  display: block;
  margin-top: 2px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 11.5px;
  font-style: normal;
}
.ix-cta__arrow {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  opacity: 0.7;
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.ix-cta__card:hover .ix-cta__arrow {
  transform: translateX(4px);
  opacity: 1;
}

/* ---------- 响应式 ---------- */
@media (max-width: 1500px) {
  .ix-hero__grid {
    grid-template-columns: 248px minmax(0, 1fr) 282px;
  }
  .ix-bento {
    grid-template-columns: minmax(0, 1fr) 272px;
  }
  .ix-banner {
    padding: 34px 32px;
  }
  .ix-banner__title {
    font-size: 40px;
  }
}
@media (max-width: 1280px) {
  .ix-hero__grid {
    grid-template-columns: 240px minmax(0, 1fr);
  }
  .ix-side {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
  .ix-notice,
  .ix-quick {
    grid-column: 1 / -1;
  }
  .ix-cta {
    grid-column: 1 / -1;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 0;
  }
}
@media (max-width: 980px) {
  .ix-hero__grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .ix-cats__menu,
  .ix-cats__all {
    display: none;
  }
  .ix-cats__list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ix-bento {
    grid-template-columns: minmax(0, 1fr);
  }
  .ix-banner {
    min-height: 400px;
    padding: 30px 24px;
  }
  .ix-banner__title {
    font-size: 32px;
  }
  .ix-banner__acts {
    position: static;
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 22px;
  }
  .ix-side {
    grid-template-columns: minmax(0, 1fr);
  }
  .ix-cta {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 560px) {
  .ix-cats__list {
    grid-template-columns: minmax(0, 1fr);
  }
  .ix-banner__title {
    font-size: 27px;
  }
  .ix-banner__stats {
    gap: 22px;
  }
}

/* ================= 爆款推荐（item 7 / 8 设计语言） ================= */
.hot-rec {
  background: var(--c-bg, #f8fafc);
  padding: 36px 0 40px;
  margin-top: 28px;
}

.hot-rec__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.hot-rec__title {
  position: relative;
  margin: 0;
  padding-left: 14px;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--c-ink, #0f172a);
}
.hot-rec__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 22px;
  border-radius: 4px;
  background: var(--c-accent, #0094e8);
}
.hot-rec__tools {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.hot-rec__tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.hot-tab {
  border: 0;
  cursor: pointer;
  padding: 8px 18px;
  border-radius: 999px;
  background: #fff;
  color: var(--c-muted, #64748b);
  font-size: 14px;
  font-family: inherit;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-tab:hover {
  color: var(--c-accent, #0094e8);
  transform: translateY(-1px);
}
.hot-tab.is-active {
  background: var(--c-accent, #0094e8);
  color: #fff;
  box-shadow: 0 8px 20px rgba(0, 148, 232, 0.28);
}
.hot-rec__sort {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--c-muted, #64748b);
}
.hot-rec__sort select {
  height: 38px;
  padding: 0 14px;
  border: 0;
  border-radius: 10px;
  background: #fff;
  color: var(--c-ink, #0f172a);
  font-size: 14px;
  font-family: inherit;
  cursor: pointer;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-rec__sort select:focus {
  outline: 2px solid var(--c-accent, #0094e8);
  outline-offset: 1px;
}

.hot-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 20px;
}
@media (max-width: 1500px) {
  .hot-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 1100px) {
  .hot-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 760px) {
  .hot-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 480px) {
  .hot-grid { grid-template-columns: 1fr; }
}

.hot-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: var(--r-md, 16px);
  background: var(--c-card, #fff);
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
  overflow: hidden;
}
.hot-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--sh-hover, 0 18px 40px rgba(15, 23, 42, 0.12));
}

.hot-card__badge {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  backdrop-filter: blur(4px);
}
.hot-card__badge.is-hot {
  background: linear-gradient(135deg, rgba(245, 34, 45, 0.92), rgba(255, 122, 69, 0.8));
}
.hot-card__badge.is-stock {
  background: linear-gradient(135deg, rgba(24, 144, 255, 0.92), rgba(0, 148, 232, 0.78));
}

.hot-card__media {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  margin-bottom: 14px;
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
}
.hot-card__media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-card:hover .hot-card__media img {
  transform: scale(1.05);
}
.hot-card__ph {
  width: 62%;
  height: 62%;
}

.hot-card__body {
  flex: 1 1 auto;
  min-height: 0;
}
.hot-card__name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 44px;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--c-ink, #0f172a);
  text-decoration: none;
}
.hot-card__name:hover {
  color: var(--c-accent, #0094e8);
}
.hot-card__sku {
  margin: 8px 0 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12.5px;
  letter-spacing: 0.01em;
  color: var(--c-muted, #64748b);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hot-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--c-line, #eef2f7);
}
.hot-card__price {
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
  color: var(--c-price, #e65100);
}
.hot-card__price i {
  margin-right: 1px;
  font-size: 14px;
  font-style: normal;
}
.hot-card__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--c-price-soft, #fff4ec);
  color: var(--c-price, #e65100);
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-card__add:hover {
  background: var(--c-price, #e65100);
  color: #fff;
}

.hot-card__ghost {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 8px;
  padding: 12px;
  background: linear-gradient(to top, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.86));
  backdrop-filter: blur(6px);
  transform: translateY(110%);
  opacity: 0;
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-card:hover .hot-card__ghost {
  transform: translateY(0);
  opacity: 1;
}
.hot-ghost {
  flex: 1 1 0;
  padding: 8px 10px;
  border: 1px solid var(--c-accent, #0094e8);
  border-radius: 10px;
  background: transparent;
  color: var(--c-accent, #0094e8);
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-ghost:hover {
  background: var(--c-accent-soft, #e6f7ff);
}
.hot-ghost.is-primary {
  background: var(--c-accent, #0094e8);
  border-color: var(--c-accent, #0094e8);
  color: #fff;
}
.hot-ghost.is-primary:hover {
  background: #0082cc;
}

.hot-rec__more {
  display: flex;
  justify-content: center;
  margin-top: 28px;
}
.hot-more-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 160px;
  height: 44px;
  padding: 0 28px;
  border-radius: 999px;
  background: #fff;
  color: var(--c-accent, #0094e8);
  font-weight: 600;
  text-decoration: none;
  box-shadow: var(--sh-card, 0 4px 24px rgba(15, 23, 42, 0.04));
  transition: var(--ease, all 0.2s ease-in-out);
}
.hot-more-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--sh-hover, 0 18px 40px rgba(15, 23, 42, 0.12));
  color: #0082cc;
}

.hot-card.is-skeleton {
  pointer-events: none;
}

/* ================= 热门品牌 / 合作伙伴：无限流光轨道 ================= */
.brand-flow {
  position: relative;
  margin-top: 28px;
  padding: 44px 0 48px;
  overflow: hidden;
  background: #0f172a;
  isolation: isolate;
}
/* 微弱网格线 */
.brand-flow::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.07) 1px, transparent 1px);
  background-size: 56px 56px;
  mask-image: radial-gradient(120% 100% at 50% 0%, #000 30%, transparent 100%);
  -webkit-mask-image: radial-gradient(120% 100% at 50% 0%, #000 30%, transparent 100%);
  pointer-events: none;
}
/* 背景光晕（跟随鼠标偏移） */
.brand-flow__glow {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.brand-flow__blob {
  position: absolute;
  width: 560px;
  height: 560px;
  border-radius: 50%;
  filter: blur(96px);
  opacity: 0.5;
  transition: transform 0.6s cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: transform;
}
.brand-flow__blob.is-a {
  top: -180px;
  left: 4%;
  background: radial-gradient(circle, rgba(0, 148, 232, 0.85), transparent 68%);
}
.brand-flow__blob.is-b {
  right: 2%;
  bottom: -240px;
  background: radial-gradient(circle, rgba(124, 58, 237, 0.7), transparent 68%);
}
.brand-flow__inner {
  position: relative;
  z-index: 1;
}

.brand-flow__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 30px;
}
.brand-flow__tabs {
  display: flex;
  align-items: baseline;
  gap: 28px;
}
.brand-flow__tab {
  padding: 0 0 6px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: none;
  color: rgba(226, 232, 240, 0.5);
  font-family: inherit;
  font-size: 32px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}
.brand-flow__tab:hover {
  color: rgba(226, 232, 240, 0.85);
}
.brand-flow__tab.is-active {
  color: #fff;
  border-bottom-color: #0094e8;
}
.brand-flow__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-bottom: 8px;
  color: rgba(203, 213, 225, 0.8);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-decoration: none;
  transition: color 0.2s ease, gap 0.2s ease;
}
.brand-flow__more:hover {
  gap: 10px;
  color: #fff;
}

.brand-row {
  position: relative;
  overflow: hidden;
  padding: 6px 0;
  mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, #000 10%, #000 90%, transparent);
  transition: opacity 0.3s ease, filter 0.3s ease;
}
.brand-row + .brand-row {
  margin-top: 18px;
}
.brand-row.is-dim {
  opacity: 0.5;
}
.brand-row.is-dim:hover {
  opacity: 1;
}
.brand-track {
  display: flex;
  width: max-content;
  animation: brand-flow-left 48s linear infinite;
}
.brand-row--reverse .brand-track {
  animation-name: brand-flow-right;
  animation-duration: 56s;
}
/* 悬停暂停整条轨道 */
.brand-row:hover .brand-track {
  animation-play-state: paused;
}
@keyframes brand-flow-left {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
@keyframes brand-flow-right {
  from { transform: translate3d(-50%, 0, 0); }
  to { transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .brand-track { animation: none; }
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  height: 68px;
  min-width: 132px;
  margin-right: 16px;
  padding: 0 26px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 8px 22px rgba(2, 6, 23, 0.35);
  text-decoration: none;
  transition: transform 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease, filter 0.25s ease;
  will-change: transform;
}
.brand-badge img {
  display: block;
  max-width: 120px;
  height: 36px;
  object-fit: contain;
}
/* 徽章只呈现 Logo（字标本身即品牌名），品牌名通过 title/alt 提供 */
.brand-badge:hover {
  transform: scale(1.09);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--brand, #0094e8) 78%, transparent),
    0 16px 40px color-mix(in srgb, var(--brand, #0094e8) 62%, transparent);
}
/* 聚焦效应：悬停某徽章时，同轨道其它徽章变暗模糊 */
.brand-row:has(.brand-badge:hover) .brand-badge:not(:hover) {
  opacity: 0.3;
  filter: blur(2px);
}

/* ================= 行业新闻：杂志头版 ================= */
.news-mag {
  margin-top: 28px;
  padding: 40px 0 48px;
  background: #f8fafc;
}
.news-mag__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}
.news-mag__title {
  position: relative;
  margin: 0;
  padding-left: 14px;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--c-ink, #0f172a);
}
.news-mag__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 22px;
  border-radius: 4px;
  background: var(--c-accent, #0094e8);
}
.news-mag__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-muted, #64748b);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.news-mag__more:hover {
  gap: 10px;
  color: var(--c-accent, #0094e8);
}
.news-mag__grid {
  display: grid;
  grid-template-columns: minmax(0, 40%) minmax(0, 1fr);
  gap: 24px;
}
@media (max-width: 900px) {
  .news-mag__grid { grid-template-columns: 1fr; }
}
.news-mag__empty {
  padding: 60px 0;
  text-align: center;
  color: #9aa4ad;
}

/* 头条：16:9 大图 + 底部深色渐变遮罩 */
.news-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: var(--r-md, 16px);
  background: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
  overflow: hidden;
  text-decoration: none;
}
.news-hero__media {
  position: relative;
  flex: 1 1 auto;
  min-height: 260px;
  aspect-ratio: 4 / 3;
  background: #e2e8f0;
  overflow: hidden;
}
.news-hero__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}
.news-hero:hover .news-hero__media img {
  transform: scale(1.04);
}
.news-hero__tag {
  position: absolute;
  top: 16px;
  left: 16px;
  z-index: 2;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #f5222d, #ff7a45);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  box-shadow: 0 6px 16px rgba(245, 34, 45, 0.4);
}
.news-hero__shade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 120px 24px 22px;
  background: linear-gradient(
    to top,
    rgba(2, 6, 23, 0.98) 0%,
    rgba(2, 6, 23, 0.96) 55%,
    rgba(2, 6, 23, 0.82) 78%,
    rgba(2, 6, 23, 0.34) 94%,
    transparent 100%
  );
  color: #fff;
}
.news-hero__title {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  font-size: 21px;
  font-weight: 800;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: #fff;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.65);
}
.news-hero:hover .news-hero__title {
  color: #9fd8ff;
}
.news-hero__desc {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 10px 0 0;
  color: rgba(226, 232, 240, 0.86);
  font-size: 13.5px;
  line-height: 1.65;
}
.news-hero__meta {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 14px;
  color: rgba(203, 213, 225, 0.9);
  font-size: 12.5px;
}
.news-hero__cate {
  padding: 2px 10px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  font-weight: 600;
}

/* 右侧列表 */
.news-side {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 6px 20px;
  list-style: none;
  border-radius: var(--r-md, 16px);
  background: #fff;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
}
.news-side__item + .news-side__item {
  border-top: 1px solid #f2f3f5;
}
.news-side__link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 0;
  text-decoration: none;
}
.news-side__thumb {
  flex: 0 0 auto;
  width: 60px;
  height: 60px;
  border-radius: 10px;
  background: #f1f5f9;
  overflow: hidden;
}
.news-side__thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
}
.news-side__link:hover .news-side__thumb img {
  transform: scale(1.12);
}
.news-side__title {
  flex: 1 1 auto;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  color: var(--c-ink, #0f172a);
  font-size: 15px;
  font-weight: 600;
  transition: var(--ease, all 0.2s ease-in-out);
}
.news-side__link:hover .news-side__title {
  color: var(--c-accent, #0094e8);
}
.news-side__cate {
  flex: 0 0 auto;
  padding: 2px 10px;
  border-radius: 999px;
  background: #eef7ff;
  color: #0094e8;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.news-side__time {
  flex: 0 0 auto;
  width: 44px;
  text-align: right;
  color: #86909c;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
</style>

