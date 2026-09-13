<template>
  <div v-if="refund" class="content_detail">
    <h4 style="color: #757575; font-weight: 600; font-size: 20px">退款进度</h4>
    <div class="actions" style="float: right">
      <div class="status-btn-box">
        <NuxtLink to="/user/afterOrder" class="btn-small btn-line-gray" style="margin-left: 10px; margin-top: 0">返回</NuxtLink>
      </div>
    </div>

    <ul class="goods-list" style="margin-top: 20px">
      <li v-if="refund.order_detail">
        <div class="figure figure-thumb">
          <NuxtLink :to="`/goods/${refund.order_detail.goods_id || 0}`" target="_blank">
            <img
              :src="firstImage(refund.order_detail.logo || refund.order_detail.slider_image || refund.order_detail.image)"
              width="80"
              height="80"
              :alt="refund.order_detail.goods_name || refund.order_detail.name"
            />
          </NuxtLink>
        </div>
        <div class="order_text">
          <p class="name" style="margin: 0">
            <NuxtLink :to="`/goods/${refund.order_detail.goods_id || 0}`" target="_blank" class="order_info">
              {{ refund.order_detail.goods_name || refund.order_detail.name }}
              {{ refund.order_detail.rule ? refund.order_detail.rule : '' }}
            </NuxtLink>
          </p>
          <p class="price" style="color: #e9332d">
            {{ refund.order_detail.price }}元 × {{ refund.order_detail.cart_num || refund.order_detail.num }}
          </p>
        </div>
      </li>
    </ul>

    <div class="order-progress" style="margin-top: 20px; margin-bottom: 0">
      <ol class="progress-list clearfix">
        <li class="step step-done step-first" style="flex: 0 276px">
          <div class="order_progress"><span class="text">{{ refund.refund_type == 2 ? '1、申请退货退款' : '1、申请仅退款' }}</span></div>
        </li>
        <li class="step" :class="{ 'step-done': (refund.step || 0) >= 2 }" style="flex: 0 276px">
          <div class="order_progress"><span class="text">2、平台审核</span></div>
        </li>
        <li v-if="refund.refund_type == 2" class="step" :class="{ 'step-done': (refund.step || 0) >= 3 }" style="flex: 0 276px">
          <div class="order_progress"><span class="text">3、用户退货</span></div>
        </li>
        <li v-if="refund.refund_type == 2" class="step" :class="{ 'step-done': (refund.step || 0) >= 4 }" style="flex: 0 276px">
          <div class="order_progress"><span class="text">4、平台审核</span></div>
        </li>
        <li class="step step-last" :class="{ 'step-done': (refund.step || 0) >= (refund.refund_type == 2 ? 5 : 3) }" style="flex: 0 276px">
          <div class="order_progress"><span class="text">{{ refund.refund_type == 2 ? '5、退款完毕' : '3、退款完毕' }}</span></div>
        </li>
      </ol>
    </div>

    <div v-if="refund.step == 3 && refund.refund_type == 2" class="am-alert">
      管理员已确认，请尽快完成退货！
      <button type="button" class="layui-btn layui-btn-primary layui-border-red layui-btn-sm" @click="showExpress = true">
        立即退货
      </button>
    </div>

    <div style="width: 920px">
      <table class="layui-table">
        <thead>
          <tr><th colspan="2">申请信息</th></tr>
        </thead>
        <tbody>
          <tr v-if="refund.status == 4">
            <td style="width: 100px">申请状态</td>
            <td style="color: #ff5722">主动取消</td>
          </tr>
          <tr>
            <td style="width: 100px">申请原因</td>
            <td>{{ refund.apply_refund_reason || refund.reason }}</td>
          </tr>
          <tr>
            <td style="width: 100px">退款凭证</td>
            <td>
              <img v-for="(img, i) in refundImg" :key="i" :src="img" width="80px" height="80px" />
            </td>
          </tr>
          <tr>
            <td style="width: 100px">退货数量</td>
            <td>{{ refund.refund_num }}</td>
          </tr>
          <tr>
            <td style="width: 120px">申请退款金额</td>
            <td style="color: #ff5722">￥{{ refund.refund_price }}</td>
          </tr>
          <tr>
            <td style="width: 120px">实际退款金额</td>
            <td style="color: #ff5722">￥{{ refund.refunded_price }}</td>
          </tr>
          <tr>
            <td style="width: 100px">退款说明</td>
            <td>{{ refund.remark }}</td>
          </tr>
          <tr>
            <td style="width: 100px">申请时间</td>
            <td>{{ refund.create_time }}</td>
          </tr>
          <tr>
            <td style="width: 100px">处理时间</td>
            <td>{{ refund.refunded_time || '' }}</td>
          </tr>
          <tr v-if="refund.unrefund_reason">
            <td style="width: 100px">拒绝原因</td>
            <td>{{ refund.unrefund_reason }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div style="display: flex; gap: 10px; margin-top: 14px">
      <button v-if="refund.status === 1" class="btn-small btn-line-gray" @click="cancel">撤销申请</button>
      <button v-if="refund.status === 1" class="btn-small btn-line-gray" @click="showExpress = true">填写退货物流</button>
    </div>

    <div v-if="showExpress" style="padding: 10px; border: 1px solid #e2e2e2; margin-top: 14px">
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 100px">快递名称</label>
        <div class="layui-input-block" style="margin-left: 100px">
          <input v-model="expressName" type="text" placeholder="快递名称" class="layui-input" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 100px">快递单号</label>
        <div class="layui-input-block" style="margin-left: 100px">
          <input v-model="expressNo" type="text" placeholder="快递单号" class="layui-input" />
        </div>
      </div>
      <div class="layui-form-item">
        <div class="layui-input-block">
          <button class="layui-btn layui-btn-normal" @click="submitExpress">立即提交</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`refund-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/orderRefund/getDetail', { refund_id: id.value })
  } catch {
    return {}
  }
})
const refund = computed(() => data.value)
const refundImg = computed<string[]>(() => {
  const v = refund.value?.refund_img
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v) {
    try {
      return JSON.parse(v)
    } catch {
      return [v]
    }
  }
  return []
})
useHead({ title: '退款详情 - 电子元器件之家' })

const showExpress = ref(false)
const expressName = ref('')
const expressNo = ref('')

async function cancel() {
  if (!confirm('确认撤销退款申请？')) return
  try {
    await apiGet('/api/orderRefund/cancelRefund', { id: id.value })
    location.reload()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function submitExpress() {
  try {
    await apiPost('/api/orderRefund/refundExpress', {
      id: id.value,
      refund_express_name: expressName.value,
      refund_express: expressNo.value
    })
    location.reload()
  } catch (e: any) {
    alert(e?.message || '提交失败')
  }
}
</script>
