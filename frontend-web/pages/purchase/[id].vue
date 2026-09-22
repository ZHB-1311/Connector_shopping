<template>
  <div v-if="!info" class="detail-empty">
    <div class="detail-empty__box">
      <p>该求购信息不存在或已删除</p>
      <NuxtLink to="/purchase">返回求购列表</NuxtLink>
    </div>
  </div>
  <div v-else class="procurement-system">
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
                  <p v-if="!loggedIn">
                    <NuxtLink :to="loginUrl" class="cta-button">登录后报价</NuxtLink>
                  </p>
                  <p v-else>
                    <a href="javascript:;" class="cta-button" @click="openQuote">在线报价</a>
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

        <div v-if="related.length" class="related-procurement">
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

  <!-- 在线报价 -->
  <div v-if="quoteOpen" style="position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 9999; overflow: auto;">
    <div style="width: 920px; max-width: 94vw; margin: 40px auto; background: #fff; border-radius: 6px; padding: 20px;">
      <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eee; padding-bottom: 10px;">
        <h3 style="margin: 0; font-size: 18px;">在线报价单</h3>
        <a href="javascript:;" style="font-size: 20px; color: #999;" @click="quoteOpen = false">&times;</a>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0;">
        <label class="qf-row"><span>报价单号</span><input v-model="quoteForm.quotation_no" readonly /></label>
        <label class="qf-row"><span>供应商名称</span><input v-model="quoteForm.supplier_name" /></label>
        <label class="qf-row"><span>联系人</span><input v-model="quoteForm.supplier_contact" /></label>
        <label class="qf-row"><span>联系电话</span><input v-model="quoteForm.supplier_phone" /></label>
        <label class="qf-row"><span>邮箱</span><input v-model="quoteForm.supplier_email" /></label>
        <label class="qf-row"><span>付款方式</span><input v-model="quoteForm.payment_terms" /></label>
        <label class="qf-row"><span>含税</span>
          <select v-model.number="quoteForm.tax"><option :value="1">含税</option><option :value="0">不含税</option></select>
        </label>
        <label class="qf-row"><span>含运费</span>
          <select v-model.number="quoteForm.freight"><option :value="1">含运费</option><option :value="0">不含运费</option></select>
        </label>
        <label class="qf-row"><span>有效期至</span><input v-model="quoteForm.valid_until" type="date" /></label>
        <label class="qf-row"><span>交货天数</span><input v-model.number="quoteForm.delivery_days" type="number" min="0" /></label>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <thead>
          <tr style="background: #f7f7f7;">
            <th style="border: 1px solid #eee; padding: 6px;">产品名称</th>
            <th style="border: 1px solid #eee; padding: 6px; width: 130px;">分类</th>
            <th style="border: 1px solid #eee; padding: 6px; width: 70px;">单位</th>
            <th style="border: 1px solid #eee; padding: 6px; width: 80px;">数量</th>
            <th style="border: 1px solid #eee; padding: 6px; width: 100px;">单价</th>
            <th style="border: 1px solid #eee; padding: 6px; width: 100px;">金额</th>
            <th style="border: 1px solid #eee; padding: 6px; width: 40px;"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(l, i) in quoteLines" :key="i">
            <td style="border: 1px solid #eee; padding: 4px;"><input v-model="l.product_name" style="width: 100%; border: 0;" /></td>
            <td style="border: 1px solid #eee; padding: 4px;"><input v-model="l.category_name" style="width: 100%; border: 0;" /></td>
            <td style="border: 1px solid #eee; padding: 4px;"><input v-model="l.unit" style="width: 100%; border: 0;" /></td>
            <td style="border: 1px solid #eee; padding: 4px;"><input v-model.number="l.quantity" type="number" min="1" style="width: 100%; border: 0;" /></td>
            <td style="border: 1px solid #eee; padding: 4px;"><input v-model.number="l.unit_price" type="number" min="0" step="0.01" style="width: 100%; border: 0;" /></td>
            <td style="border: 1px solid #eee; padding: 4px; text-align: right;">￥{{ (Number(l.quantity || 0) * Number(l.unit_price || 0)).toFixed(2) }}</td>
            <td style="border: 1px solid #eee; padding: 4px; text-align: center;">
              <a href="javascript:;" style="color: #e93323;" @click="quoteLines.splice(i, 1)">删</a>
            </td>
          </tr>
        </tbody>
      </table>
      <div style="margin-top: 8px;">
        <a href="javascript:;" class="cta-button" style="font-size: 13px;" @click="addLine">+ 新增明细</a>
        <span style="float: right; font-size: 15px;">合计：<b style="color: #e93323;">￥{{ quoteTotal }}</b></span>
      </div>

      <label class="qf-row" style="margin-top: 12px;"><span>备注</span><textarea v-model="quoteForm.remarks" rows="2" /></label>

      <p v-if="quoteMsg" style="color: #e93323; margin-top: 8px;">{{ quoteMsg }}</p>

      <div style="text-align: right; margin-top: 16px;">
        <button class="cta-button" :disabled="submitting" @click="submitQuote">{{ submitting ? '提交中...' : '提交报价单' }}</button>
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

const { loggedIn } = useAuth()
const quoteOpen = ref(false)
const submitting = ref(false)
const quoteMsg = ref('')
const quoteForm = reactive({
  quotation_no: '',
  supplier_name: '',
  supplier_contact: '',
  supplier_phone: '',
  supplier_email: '',
  tax: 1,
  freight: 1,
  payment_terms: '',
  valid_until: '',
  delivery_days: 7,
  remarks: ''
})
const quoteLines = ref<any[]>([])

const quoteTotal = computed(() =>
  quoteLines.value.reduce((s, l) => s + Number(l.quantity || 0) * Number(l.unit_price || 0), 0).toFixed(2)
)

function addLine() {
  quoteLines.value.push({ product_name: '', category_name: '', unit: '个', quantity: 1, unit_price: 0, remarks: '' })
}

async function openQuote() {
  quoteMsg.value = ''
  if (!quoteLines.value.length) {
    for (const p of products.value) {
      quoteLines.value.push({
        product_name: p.productname || '',
        category_name: p.cname || '',
        unit: '个',
        quantity: Number(p.buynum) || 1,
        unit_price: Number(p.unitprice) || 0,
        remarks: p.remarks || ''
      })
    }
  }
  if (!quoteLines.value.length) addLine()
  if (!quoteForm.quotation_no) {
    try {
      const d: any = await apiGet('/api/webPurchase/buyquotation', { id: id.value })
      quoteForm.quotation_no = d?.quotationNo || ''
    } catch {
      /* ignore */
    }
  }
  quoteOpen.value = true
}

async function submitQuote() {
  quoteMsg.value = ''
  if (!quoteForm.supplier_name || !quoteForm.supplier_contact || !quoteForm.supplier_phone) {
    quoteMsg.value = '请填写供应商名称、联系人和联系电话'
    return
  }
  if (!quoteLines.value.length) {
    quoteMsg.value = '请至少添加一条产品明细'
    return
  }
  submitting.value = true
  try {
    await apiPost('/api/webPurchase/quotationSave', {
      ...quoteForm,
      qid: id.value,
      save: '',
      status: 1,
      products: quoteLines.value
    })
    quoteOpen.value = false
    if (import.meta.client) alert('报价单提交成功')
  } catch (e: any) {
    quoteMsg.value = e?.message || '提交失败'
  } finally {
    submitting.value = false
  }
}

useHead(() => ({ title: `${info.value?.title || '求购详情'} - 电子元器件之家` }))
</script>

<style scoped>
.detail-empty {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 12px;
}
.detail-empty__box {
  background: #fff;
  border-radius: var(--r-sm);
  padding: 80px 20px;
  text-align: center;
  color: #666;
}
.detail-empty__box p { margin: 0 0 16px; font-size: 16px; }
.detail-empty__box a {
  display: inline-block;
  padding: 8px 22px;
  background: var(--c-accent);
  color: #fff;
  border-radius: var(--r-xs);
}
.qf-row { display: flex; align-items: center; gap: 8px; }
.qf-row > span { width: 84px; color: #666; font-size: 13px; flex: none; }
.qf-row input,
.qf-row select,
.qf-row textarea {
  flex: 1;
  border: 1px solid var(--c-line);
  border-radius: var(--r-xs);
  padding: 6px 8px;
  font-size: 13px;
  box-sizing: border-box;
}

/* ---------- 响应式（窄屏适配，桌面端不变） ---------- */
@media (max-width: 980px) {
  /* 主内容与侧栏堆叠（平板即开始） */
  .layout-container { flex-direction: column; }
  .aside-section { width: 100%; }
  /* 询价表格外层允许横向滚动 */
  .table-wrapper { overflow-x: auto; }
  .info-table { min-width: 640px; }
}
@media (max-width: 760px) {
  /* 报价提示条可换行，内容区内边距收小 */
  .notice-bar { flex-wrap: wrap; gap: 10px; }
  .content-section,
  .box-header { padding: 14px; }
  .contact-notice,
  .disclaimer-box { margin: 14px; padding: 14px; }
  /* 采购要求表标签列不再固定宽度 */
  .field-label { width: auto; }
  /* 报价弹窗表单两列 grid 收为单列（内联样式需 !important 覆盖） */
  div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
}
@media (max-width: 480px) {
  .procurement-system { padding: 10px; }
  .box-title { font-size: 17px; }
  /* 报价表单字段标签换行到输入框上方 */
  .qf-row { flex-wrap: wrap; }
  .qf-row > span { width: 100%; }
  .detail-item { flex-wrap: wrap; }
}
</style>
