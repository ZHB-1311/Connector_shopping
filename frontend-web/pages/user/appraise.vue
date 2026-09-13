<template>
  <div class="content_detail">
    <h4 style="color: #757575; font-weight: 600">商品评价</h4>
    <div class="actions" style="float: right; position: relative; top: -22px">
      <div class="status-btn-box">
        <NuxtLink to="/user" class="btn-small btn-line-gray" style="margin-left: 10px; margin-top: 0">返回</NuxtLink>
      </div>
    </div>
    <ul class="goods-list" style="margin-top: 10px">
      <li>
        <div class="figure figure-thumb">
          <NuxtLink :to="`/goods/${info.goods_id || 0}`" target="_blank">
            <img :src="firstImage(info.logo || info.slider_image || info.image)" width="80" height="80" :alt="info.goods_name || info.name" />
          </NuxtLink>
        </div>
        <div class="order_text">
          <p class="name" style="margin: 0">
            <NuxtLink :to="`/goods/${info.goods_id || 0}`" target="_blank" class="order_info">
              {{ info.goods_name || info.name }}{{ info.rule ? info.rule : '' }}
            </NuxtLink>
          </p>
          <p class="price" style="color: #e9332d">{{ info.price }}元 × {{ info.cart_num || info.num }}</p>
        </div>
      </li>
    </ul>

    <form class="layui-form" @submit.prevent="submit">
      <div class="layui-form-item">
        <label class="layui-form-label">评价</label>
        <div class="layui-input-block">
          <span class="iconfont icon-haoping" style="font-size: 16px; position: relative; top: 5px"></span>
          <input v-model.number="form.type" type="radio" name="type" :value="1" title="好评" />
          <span class="iconfont icon-chaping" style="font-size: 16px; position: relative; top: 5px"></span>
          <input v-model.number="form.type" type="radio" name="type" :value="2" title="中评" />
          <span class="iconfont icon-chaping" style="font-size: 16px; position: relative; top: 5px"></span>
          <input v-model.number="form.type" type="radio" name="type" :value="3" title="差评" />
        </div>
      </div>

      <div class="layui-form-item layui-form-text">
        <div style="display: flex; align-items: center">
          <label class="layui-form-label" style="width: 110px">描述相符</label>
          <div class="layui-input-block" style="margin-left: 10px">
            <select v-model.number="form.desc_match">
              <option v-for="n in 5" :key="n" :value="n">{{ n }}分</option>
            </select>
          </div>
        </div>
      </div>

      <div class="layui-form-item layui-form-text">
        <div style="display: flex; align-items: center">
          <label class="layui-form-label" style="width: 110px">商家服务</label>
          <div class="layui-input-block" style="margin-left: 10px">
            <select v-model.number="form.seller_service">
              <option v-for="n in 5" :key="n" :value="n">{{ n }}分</option>
            </select>
          </div>
        </div>
      </div>

      <div class="layui-form-item layui-form-text">
        <div style="display: flex; align-items: center">
          <label class="layui-form-label" style="width: 110px">物流服务</label>
          <div class="layui-input-block" style="margin-left: 10px">
            <select v-model.number="form.express_service">
              <option v-for="n in 5" :key="n" :value="n">{{ n }}分</option>
            </select>
          </div>
        </div>
      </div>

      <div class="layui-form-item layui-form-text">
        <label class="layui-form-label">内容</label>
        <div class="layui-input-block">
          <textarea v-model="form.content" placeholder="请输入内容" class="layui-textarea" style="height: 200px; width: 660px"></textarea>
        </div>
      </div>

      <div class="layui-form-item">
        <div class="layui-input-block">
          <button class="layui-btn" style="background: #e9332d" type="submit">立即提交</button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const form = reactive({
  order_id: Number(route.query.order_id || 0),
  order_detail_id: Number(route.query.order_detail_id || 0),
  type: 1,
  desc_match: 5,
  seller_service: 5,
  express_service: 5,
  content: '',
  pictures: [] as string[]
})

const info = ref<any>({})
try {
  const d: any = await apiGet('/api/userOrder/detail', { id: form.order_id })
  const goods = d?.goodsInfo || []
  info.value = goods.find((g: any) => Number(g.id) === form.order_detail_id) || goods[0] || {}
} catch {
  info.value = {}
}

async function submit() {
  try {
    await apiPost('/api/userOrder/appraise', { ...form })
    alert('评价成功')
    await navigateTo('/user/order')
  } catch (e: any) {
    alert(e?.message || '提交失败')
  }
}
useHead({ title: '商品评价 - 电子元器件之家' })
</script>
