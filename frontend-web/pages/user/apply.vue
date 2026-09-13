<template>
  <div class="panel">
    <h2 class="blk-title">商家入驻</h2>

    <div v-if="applyLog" class="status-box">
      <div>申请状态：<b>{{ applyLog.status_text || '' }}</b></div>
      <div class="muted">商户名称：{{ applyLog.seller_name }} · 联系人：{{ applyLog.contacts }}</div>
    </div>

    <div v-else class="form">
      <div class="field"><label>商户名称</label><input v-model="form.seller_name" type="text" /></div>
      <div class="field row">
        <div><label>联系人</label><input v-model="form.contacts" type="text" /></div>
        <div><label>联系电话</label><input v-model="form.phone" type="text" /></div>
      </div>
      <div class="field row">
        <div>
          <label>经营类目</label>
          <select v-model.number="form.cate_id">
            <option :value="0">请选择</option>
            <option v-for="c in cates" :key="c.value" :value="c.value">{{ c.text }}</option>
          </select>
        </div>
        <div>
          <label>供应商类型</label>
          <select v-model.number="form.supplier_type">
            <option :value="0">请选择</option>
            <option v-for="t in types" :key="t.value" :value="t.value">{{ t.text }}</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label>入驻类型</label>
        <label class="radio"><input v-model.number="form.apply_type" type="radio" :value="1" /> 个人</label>
        <label class="radio"><input v-model.number="form.apply_type" type="radio" :value="2" /> 企业</label>
      </div>
      <div class="field"><label>营业执照/资质图片URL</label><input v-model="form.business_pic" type="text" placeholder="企业填写" /></div>
      <div class="actions">
        <button class="btn btn-primary" @click="submit">提交申请</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const cates = ref<any[]>([])
const types = ref<any[]>([])
const applyLog = ref<any>(null)
const form = reactive({ seller_name: '', contacts: '', phone: '', cate_id: 0, supplier_type: 0, apply_type: 2, business_pic: '' })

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

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.status-box { background: #fff7f8; border-radius: var(--radius); padding: 16px; }
.form { max-width: 640px; }
.field { margin-bottom: 14px; }
.field.row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input, .field select { width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.radio { display: inline-flex; align-items: center; gap: 4px; margin-right: 16px; }
.radio input { width: auto; height: auto; }
.actions { margin-top: 20px; }
</style>
