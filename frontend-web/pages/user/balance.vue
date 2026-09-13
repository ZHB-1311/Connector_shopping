<template>
  <div class="content_detail">
    <div class="layui-form layui-row layui-col-space16">
      <div class="layui-col-md3">
        <select v-model.number="type">
          <option :value="0">全部</option>
          <option :value="1">消费</option>
          <option :value="2">充值</option>
        </select>
      </div>
      <div class="layui-col-md6">
        <button type="button" class="layui-btn layui-btn-danger" @click="search">
          <i class="layui-icon layui-icon-search"></i> 搜索
        </button>
        <button type="button" class="layui-btn layui-btn-primary" @click="showRecharge = !showRecharge">
          <i class="layui-icon layui-icon-rmb"></i> 充值
        </button>
      </div>
      <div class="layui-col-md3" style="text-align: center; margin-top: 10px">
        我的余额:
        <span style="color: #e93323; font-weight: bold; font-size: 18px" id="money">￥ {{ total.balance }}</span>
      </div>
    </div>

    <div v-if="showRecharge" class="layui-form" style="padding: 10px; border: 1px solid #e2e2e2; margin-bottom: 10px">
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">充值金额</label>
        <div class="layui-input-block">
          <input v-model.number="amount" type="number" placeholder="请输入" class="layui-input" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">支付方式</label>
        <div class="layui-input-block">
          <input v-model.number="payWay" type="radio" :value="1" title="微信" />
          <input v-model.number="payWay" type="radio" :value="2" title="支付宝" />
        </div>
      </div>
      <div class="layui-form-item">
        <div class="layui-input-block">
          <button type="button" class="layui-btn" @click="recharge">立即提交</button>
        </div>
      </div>
    </div>

    <table class="layui-table" style="margin-top: 10px">
      <thead>
        <tr>
          <th>时间</th>
          <th>类型</th>
          <th>金额</th>
          <th>说明</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in list" :key="r.id">
          <td>{{ r.create_time }}</td>
          <td>{{ r.type_txt || r.type }}</td>
          <td :style="{ color: Number(r.amount) >= 0 ? '#16b777' : '#e93323' }">¥{{ r.amount }}</td>
          <td>{{ r.remark || '-' }}</td>
        </tr>
        <tr v-if="!list.length">
          <td colspan="4"><div class="no-res">暂无余额记录</div></td>
        </tr>
      </tbody>
    </table>
    <Pagination :page="page" :last-page="lastPage" @change="go" />
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page || 1))
const type = ref(Number(route.query.type || 0))
const list = ref<any[]>([])
const lastPage = ref(1)
const total = reactive({ balance: 0, rechargeAmount: 0, spendAmount: 0 })
const showRecharge = ref(false)
const amount = ref(100)
const payWay = ref(1)

async function load() {
  try {
    const t = await apiGet<any>('/api/balanceLog/getTotalInfo')
    Object.assign(total, t || {})
    const d = await apiGet<any>('/api/balanceLog/index', {
      page: page.value,
      limit: 20,
      type: type.value || undefined
    })
    const p = d.list || d
    list.value = p?.data || []
    lastPage.value = p?.last_page || 1
  } catch {
    list.value = []
  }
}
function search() {
  router.push({ query: { type: type.value || undefined, page: undefined } })
}
async function recharge() {
  if (amount.value <= 0) return
  try {
    await apiPost('/api/balance/recharge', { amount: amount.value, pay_way: payWay.value })
    alert('充值订单已创建，请完成支付')
    showRecharge.value = false
  } catch (e: any) {
    alert(e?.message || '充值失败')
  }
}
function go(p: number) {
  router.push({ query: { ...route.query, page: p } })
}
useHead({ title: '我的余额 - 电子元器件之家' })
await load()
watch(() => route.query, load)
</script>
