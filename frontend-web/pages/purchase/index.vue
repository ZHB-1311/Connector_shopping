<template>
  <div class="purchase-listing-container">
    <div class="listing-header">
      <div class="category-filter">
        <div class="filter-section">
          <div class="filter-title">分类</div>
          <ul class="filter-options">
            <li style="display: none"><NuxtLink to="/supply" title="全部">全部</NuxtLink></li>
            <li v-for="c in clist" :key="c.id">
              <NuxtLink :to="`/purchase?cid=${c.id}`" :title="c.name">{{ c.name }}</NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="view-tabs">
      <div class="view-tab" :class="{ active: view === 'card-view' }" data-view="card-view" @click="view = 'card-view'">卡片视图</div>
      <div class="view-tab" :class="{ active: view === 'list-view' }" data-view="list-view" @click="view = 'list-view'">列表视图</div>
      <a id="open-modal1" href="javascript:;" style="display: none" @click="showPublish = true">免费发布信息</a>
    </div>

    <ul v-show="view === 'card-view'" class="purchase-items-list card-view">
      <li v-for="p in list" :key="p.id" class="purchase-item">
        <div class="item-buyer-info">
          <p>
            <span class="buyer-type anonymous">匿名采购</span>
            {{ p.name }}**
          </p>
          <p class="delivery-location">
            收货地：{{ p.province || '--' }} {{ p.city || '--' }}
          </p>
        </div>

        <div class="item-details">
          <div class="item-header">
            <h3 class="item-title">
              <NuxtLink :to="`/purchase/${p.id}`" target="_blank" :title="p.title" data-scode="53305">{{ p.title }}</NuxtLink>
            </h3>
          </div>
          <p class="quantity">采购总量：{{ p.num }}(件)</p>
          <p class="target-price">目标单价：面议</p>
        </div>

        <div class="item-actions">
          <span class="post-date">发布时间：{{ fmtDate(p.creat_time) }}</span>
          <template v-if="p.date && Number(p.status) === 1">
            <p class="time-ving">距离报价结束还有<span v-html="p.date"></span></p>
            <p>
              <NuxtLink :to="`/purchase/${p.id}`" target="_blank" class="quote-button" data-scode="53306">立即报价</NuxtLink>
            </p>
          </template>
          <p v-else class="time-remaining ccc">报价已结束</p>
        </div>
      </li>
    </ul>

    <!-- 列表视图 -->
    <ul v-show="view === 'list-view'" class="procurement-list list-view">
      <li v-for="p in list" :key="p.id" class="procurement-item">
        <div class="buyer-info">
          <p>
            <span class="buyer-tag anonymous">匿名采购</span>
            {{ p.name }}**
          </p>
          <p class="delivery-info">
            收货地：{{ p.province || '--' }} {{ p.city || '--' }}
          </p>
        </div>

        <div class="item-info">
          <div class="item-header">
            <h3 class="item-name">
              <NuxtLink :to="`/purchase/${p.id}`" target="_blank" :title="p.title" data-scode="53305">{{ p.title }}</NuxtLink>
            </h3>
            <span class="post-time">发布时间：{{ p.ctime }}</span>
          </div>
          <p class="item-quantity">采购总量：{{ p.num }}(件)</p>
          <p class="item-price">目标单价：面议</p>
        </div>

        <div class="item-actions">
          <template v-if="p.date && Number(p.status) === 1">
            <p class="time-ving countdown">距离报价结束还有<span v-html="p.date"></span></p>
            <p>
              <NuxtLink :to="`/purchase/${p.id}`" target="_blank" class="quote-button" data-scode="53306">立即报价</NuxtLink>
            </p>
          </template>
          <p v-else class="time-remaining countdown ccc">报价已结束</p>
        </div>
      </li>
    </ul>

    <div class="pagination-container">
      <ul class="pagination">
        <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
        <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
        <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
      </ul>
    </div>
  </div>

  <!-- 弹窗内容（垂直居中） -->
  <div id="modal" class="modal-overlay" :style="{ display: showPublish ? 'block' : 'none' }">
    <div class="modal-content">
      <span class="modal-close" @click="showPublish = false">&times;</span>
      <h3 style="text-align: center; margin-bottom: 20px;">发布需求信息</h3>
      <form autocomplete="off" @submit.prevent="submitPublish">
        <dl class="llj">
          <label class="lbl">需求标题</label>
          <input v-model.trim="form.title" class="llinp" type="text" name="title" required>
        </dl>
        <dl class="llj">
          <label class="lbl">需求内容</label>
          <textarea v-model.trim="form.details" class="loi" name="details" required></textarea>
        </dl>
        <dl class="llj">
          <label class="lbl">需求分类</label>
          <select v-model="form.parent_id" class="sle2" name="parent_id" required>
            <option value="">请选择...</option>
            <option v-for="c in clist" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </dl>
        <dl class="llj">
          <label class="lbl">手机号<span style="color:red">（保密）</span></label>
          <input v-model.trim="form.mobile" class="llinp" type="text" name="mobile" maxlength="11" placeholder="对外保密" required>
        </dl>
        <dl class="llj">
          <button type="submit" class="sub1">提交审核</button>
        </dl>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('purchase')
const route = useRoute()
const router = useRouter()
const cid = computed(() => Number(route.query.cid || 0))
const page = computed(() => Number(route.query.page || 1))
const list = ref<any[]>([])
const clist = ref<any[]>([])
const lastPage = ref(1)
const view = ref<'card-view' | 'list-view'>('card-view')
const showPublish = ref(false)
const form = reactive({ title: '', details: '', parent_id: '', mobile: '' })

const pageList = computed(() => {
  const last = lastPage.value || 1
  const cur = page.value
  let start = Math.max(1, cur - 3)
  const end = Math.min(last, start + 6)
  start = Math.max(1, end - 6)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

function fmtDate(ts: any) {
  const n = Number(ts)
  if (!n) return ''
  const d = new Date(n * 1000)
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

async function load() {
  try {
    const d = await apiGet<any>('/api/webPurchase/index', { cid: cid.value, page: page.value, limit: 20 })
    const p = d.list
    list.value = p?.data || p || []
    lastPage.value = p?.last_page || 1
    clist.value = d.clist || []
  } catch {
    list.value = []
  }
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
}

async function submitPublish() {
  try {
    const r: any = await apiPost('/api/webPurchase/fasesave', {
      title: form.title,
      details: form.details,
      parent_id: form.parent_id,
      category_id: form.parent_id,
      mobile: form.mobile
    })
    if (import.meta.client) alert(r?.msg || '提交成功，等待审核')
    showPublish.value = false
    form.title = ''
    form.details = ''
    form.parent_id = ''
    form.mobile = ''
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '提交失败')
  }
}

useHead({ title: '求购信息 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>
