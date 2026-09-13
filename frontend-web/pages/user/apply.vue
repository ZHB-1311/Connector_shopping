<template>
  <div class="content_detail">
    <template v-if="applyLog">
      <div class="apply-div" style="margin-top: 10px">
        <div class="item-name">商户名</div>
        <div class="item-content">{{ applyLog.seller_name }}</div>
      </div>
      <div class="apply-div">
        <div class="item-name">联系人名</div>
        <div class="item-content">{{ applyLog.contacts }}</div>
      </div>
      <div class="apply-div">
        <div class="item-name">手机号</div>
        <div class="item-content">{{ applyLog.phone }}</div>
      </div>
      <div class="apply-div">
        <div class="item-name">经营类型</div>
        <div class="item-content">{{ applyLog.type?.name || applyLog.supplier_type_name }}</div>
      </div>
      <div class="apply-div">
        <div class="item-name">经营类目</div>
        <div class="item-content">{{ applyLog.cate_name }}</div>
      </div>
      <div class="apply-div">
        <div class="item-name">店铺类型</div>
        <div class="item-content">{{ applyLog.apply_name }}</div>
      </div>
      <div v-if="applyLog.apply_type == 2" class="apply-div">
        <div class="item-name">营业执照</div>
        <div class="item-content">
          <img :src="applyLog.business_pic" style="width: 40px; height: 40px; cursor: pointer" />
        </div>
      </div>
      <div class="apply-div">
        <div class="item-name">审核状态</div>
        <div
          class="item-content"
          :style="{ color: applyLog.status == 2 ? '#16b777' : applyLog.status == 3 ? '#ff5722' : '' }"
        >
          {{ applyLog.status_text }}
        </div>
      </div>
      <div class="apply-div">
        <div class="item-name">审核意见</div>
        <div class="item-content">{{ applyLog.remark }}</div>
      </div>
      <div class="apply-div">
        <div class="item-name">申请时间</div>
        <div class="item-content">{{ applyLog.create_time }}</div>
      </div>
    </template>

    <div v-else class="layui-form" style="padding: 20px; border: 1px solid #e2e2e2">
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">商户名称</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model="form.seller_name" type="text" class="layui-input" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">联系人</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model="form.contacts" type="text" class="layui-input" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">联系电话</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model="form.phone" type="text" class="layui-input" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">经营类目</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <select v-model.number="form.cate_id">
            <option :value="0">请选择</option>
            <option v-for="c in cates" :key="c.value" :value="c.value">{{ c.text }}</option>
          </select>
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">供应商类型</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <select v-model.number="form.supplier_type">
            <option :value="0">请选择</option>
            <option v-for="t in types" :key="t.value" :value="t.value">{{ t.text }}</option>
          </select>
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">入驻类型</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model.number="form.apply_type" type="radio" :value="1" title="个人" />
          <input v-model.number="form.apply_type" type="radio" :value="2" title="企业" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">营业执照/资质</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model="form.business_pic" type="text" class="layui-input" placeholder="企业填写图片地址" />
        </div>
      </div>
      <div class="layui-form-item">
        <div class="layui-input-block" style="margin-left: 110px">
          <button type="button" class="layui-btn layui-btn-normal" @click="submit">提交申请</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user', 'join')
const cates = ref<any[]>([])
const types = ref<any[]>([])
const applyLog = ref<any>(null)
const form = reactive({
  seller_name: '',
  contacts: '',
  phone: '',
  cate_id: 0,
  supplier_type: 0,
  apply_type: 2,
  business_pic: ''
})

async function load() {
  try {
    const d = await apiGet<any>('/api/user/sellerData')
    cates.value = d.cate || []
    types.value = d.type || []
  } catch {
    /* ignore */
  }
  try {
    applyLog.value = await apiGet<any>('/api/user/applyLog')
  } catch {
    applyLog.value = null
  }
}
async function submit() {
  try {
    await apiPost('/api/user/apply', { ...form })
    alert('申请已提交，请等待审核')
    await load()
  } catch (e: any) {
    alert(e?.message || '提交失败')
  }
}
useHead({ title: '商家入驻 - 电子元器件之家' })
await load()
</script>
