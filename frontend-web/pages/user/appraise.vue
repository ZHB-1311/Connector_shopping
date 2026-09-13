<template>
  <div class="panel">
    <h2 class="blk-title">商品评价</h2>
    <div class="form">
      <div class="field">
        <label>描述相符</label>
        <select v-model.number="form.desc_match"><option :value="5">5分</option><option :value="4">4分</option><option :value="3">3分</option><option :value="2">2分</option><option :value="1">1分</option></select>
      </div>
      <div class="field">
        <label>服务态度</label>
        <select v-model.number="form.seller_service"><option :value="5">5分</option><option :value="4">4分</option><option :value="3">3分</option><option :value="2">2分</option><option :value="1">1分</option></select>
      </div>
      <div class="field">
        <label>物流服务</label>
        <select v-model.number="form.express_service"><option :value="5">5分</option><option :value="4">4分</option><option :value="3">3分</option><option :value="2">2分</option><option :value="1">1分</option></select>
      </div>
      <div class="field"><label>评价内容</label><textarea v-model="form.content" rows="4" /></div>
      <button class="btn btn-primary" @click="submit">提交评价</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const form = reactive({ order_id: Number(route.query.order_id || 0), order_detail_id: Number(route.query.order_detail_id || 0), type: 1, desc_match: 5, seller_service: 5, express_service: 5, content: '', pictures: [] })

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

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.form { max-width: 520px; }
.field { margin-bottom: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field select, .field textarea { width: 100%; padding: 9px 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; font-family: inherit; }
</style>
