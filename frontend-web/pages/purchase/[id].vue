<template>
  <div class="procurement-system">
    <div class="path-navigation">
      <NuxtLink to="/">首页</NuxtLink>
      > 求购信息
    </div>

    <div class="layout-container">
      <div class="main-section">
        <div class="content-box">
          <input id="end_time" type="hidden" value="29">
          <div class="box-header">
            <h2>
              <span class="box-title secret">{{ info?.title }}</span>
              <em class="new-tag" style="display: none"></em>
            </h2>
            <p class="box-meta">报价截止日期：{{ info?.ctime }} <span class="view-count" data-prompt="lookMan"></span></p>
            <div class="notice-bar">
              <template v-if="info?.date">
                <template v-if="Number(info?.status) === 2">
                  <p class="note">已成交</p>
                  <p><a href="javascript:;" class="cta-button-1">禁止报价</a></p>
                </template>
                <template v-else>
                  <p class="note-v">距离报价结束还剩<span v-html="info?.date"></span></p>
                  <p v-if="Number(info?.uid) > 0">
                    <NuxtLink :to="loginUrl" class="cta-button">登录后报价</NuxtLink>
                  </p>
                </template>
              </template>
              <template v-else>
                <p class="note">报价已结束</p>
                <p><a href="javascript:;" class="cta-button-1">禁止报价</a></p>
              </template>
            </div>
          </div>

          <div class="content-section">
            <div class="section-heading"><span>询价意向</span></div>
            <div class="table-wrapper">
              <table v-if="Number(info?.uid) > 0" class="info-table">
                <thead>
                  <tr>
                    <th>询价物品</th>
                    <th>采购总量</th>
                    <th>目标单价（元）</th>
                    <th>所属行业</th>
                    <th>其他备注</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(p, i) in products" :key="i">
                    <td><div class="text-ellipsis secret">{{ p.productname }}</div></td>
                    <td>{{ p.buynum }}</td>
                    <td>{{ Number(p.unitprice) === 0 ? '面议' : p.unitprice }}</td>
                    <td>
                      <div class="text-ellipsis">
                        <NuxtLink :to="`/cate/${p.cid}`" class="text-link" data-scode="53408" target="_blank">{{ p.cname }}</NuxtLink>
                      </div>
                    </td>
                    <td>{{ p.remarks || '--' }}</td>
                  </tr>
                </tbody>
              </table>
              <div v-else class="infocont" v-html="info?.content"></div>
            </div>

            <div class="content-section">
              <div class="section-heading"><span>采购要求</span></div>
              <div class="requirements-container">
                <table class="requirements-wrapper">
                  <tr>
                    <td class="field-label">收货地：</td>
                    <td>{{ info?.province }}&nbsp;{{ info?.city }}</td>
                  </tr>
                  <tr>
                    <td class="field-label">采购类型：</td>
                    <td>{{ Number(info?.type) === 1 ? '全新' : '二手' }}</td>
                  </tr>
                  <tr>
                    <td class="field-label">发票要求：</td>
                    <td>{{ fapiaoText }}</td>
                  </tr>
                  <tr>
                    <td class="field-label">补充说明：</td>
                    <td class="secret"><div class="text-content">{{ info?.note || '--' }}</div></td>
                  </tr>
                </table>
              </div>
            </div>

            <div class="contact-notice">
              <p class="contact-message">请主动联系我，联系时请说明是在"<span>电子元器件之家</span>"看到的，谢谢！</p>
              <div id="SOHUCS" :sid="String(info?.id || '')"></div>
            </div>
          </div>
        </div>

        <div class="disclaimer-box">
          <ul class="disclaimer-list">
            <li><span>免责声明：</span><p>以上所展示的信息由采购商自行提供，内容的真实性、准确性和合法性由发布此信息的采购商负责，电子元器件之家对此不承担任何保证责任。</p></li>
            <li><span>友情提醒：</span><p>我们建议您在跟采购商发生任何交易之前，务必先确认该商家的资质，若是大批量采购需先签署正规合同。请谨慎交易，谨防欺诈行为。</p></li>
          </ul>
        </div>
      </div>

      <div class="aside-section">
        <div class="profile-box">
          <div class="profile-header">
            <div class="supplier-name">
              <span class="anonymous-label">匿名采购</span>
            </div>
            <div class="detail-list">
              <ul>
                <li class="detail-item">
                  <span class="detail-key">采购商：</span>
                  <span>{{ info?.name }}**</span>
                </li>
                <li class="detail-item">
                  <span class="detail-key">电话：</span>
                  <span>{{ info?.tel }}</span>
                </li>
                <li class="detail-item">
                  <span class="detail-key">IP属地：</span>
                  <span>******</span>
                </li>
              </ul>
            </div>
            <a href="javascript:;" class="view-button">查看联系方式</a>
          </div>
        </div>

        <div class="related-procurement">
          <ul class="related-tabs">
            <li class="active">相关采购</li>
          </ul>
          <div class="related-content">
            <ul class="related-list">
              <li v-for="p in related" :key="p.id" class="text-ellipsis secret">
                <NuxtLink :to="`/purchase/${p.id}`" target="_blank" data-scode="53409">{{ p.title }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('purchase')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const loginUrl = computed(() => `/login?redirect=${encodeURIComponent(`/purchase/${id.value}`)}`)

const { data } = await useAsyncData(`purchase-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webPurchase/info', { id: id.value })
  } catch {
    return {}
  }
})

const info = computed(() => data.value?.info)
const products = computed<any[]>(() => {
  const p = info.value?.product
  if (!p) return []
  if (Array.isArray(p)) return p
  try {
    return JSON.parse(p)
  } catch {
    return []
  }
})
const related = computed<any[]>(() => Object.values(data.value?.lists || {}) as any[])
const fapiaoText = computed(() => {
  const f = Number(info.value?.fapiao)
  if (f === 1) return '增值税专用发票'
  if (f === 2) return '增值税普通发票'
  return '不需要发票'
})

useHead(() => ({ title: `${info.value?.title || '求购详情'} - 电子元器件之家` }))
</script>
