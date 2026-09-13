<template>
  <div class="supply-detail">
    <section v-if="info" class="section head">
      <div class="gallery"><img :src="firstImage(info.pics)" :alt="info.title" /></div>
      <div class="info">
        <h1>{{ info.title }}</h1>
        <div class="price-box">
          <span class="price">¥{{ info.price }}</span>
          <span class="muted">数量 {{ info.num }}</span>
        </div>
        <div class="meta muted">
          <span v-if="info.province">{{ info.province }} {{ info.city }}</span>
          <span>· {{ (info.ctime || '').slice(0, 10) }}</span>
        </div>
        <button class="btn btn-primary" @click="showQuote = true">立即询价</button>
      </div>
    </section>

    <section v-if="showQuote" class="section quote">
      <h2 class="section-title">询价</h2>
      <div class="form">
        <input v-model.number="form.quantity" type="number" placeholder="采购数量" />
        <input v-model="form.contact_name" type="text" placeholder="联系人" />
        <input v-model="form.contact_phone" type="text" placeholder="联系电话" />
        <textarea v-model="form.requirements" rows="3" placeholder="需求说明（可选）" />
        <button class="btn btn-primary" @click="submitQuote">提交询价</button>
      </div>
    </section>

    <section class="section">
      <h2 class="section-title">供货详情</h2>
      <div class="content" v-html="info?.content || info?.miaoshu || ''" />
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.params.id))
const { data } = await useAsyncData(`supply-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webSupply/info', { id: id.value })
  } catch {
    return {}
  }
})
const info = computed(() => data.value?.info)
useHead(() => ({ title: `${info.value?.title || '供货详情'} - 电子元器件之家` }))

const showQuote = ref(false)
const form = reactive({ quantity: 1, contact_name: '', contact_phone: '', requirements: '' })

async function submitQuote() {
  if (!form.contact_phone) {
    alert('请填写联系电话')
    return
  }
  try {
    const r: any = await apiPost('/api/webSupply/quickQuote', { product_id: id.value, ...form })
    alert(r?.msg || '询价已提交')
    showQuote.value = false
  } catch (e: any) {
    alert(e?.message || '提交失败')
  }
}
</script>

<style scoped>
.head { display: grid; grid-template-columns: 380px 1fr; gap: 24px; }
.gallery img { width: 100%; border: 1px solid var(--border); border-radius: var(--radius); }
.info h1 { margin: 0 0 14px; font-size: 22px; }
.price-box { display: flex; align-items: baseline; gap: 14px; background: #fff7f8; padding: 14px; border-radius: var(--radius); }
.price-box .price { font-size: 28px; }
.meta { margin: 12px 0; }
.form { display: flex; flex-direction: column; gap: 12px; max-width: 480px; }
.form input, .form textarea { padding: 10px 12px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; font-family: inherit; }
.content { line-height: 1.9; }
.content :deep(img) { max-width: 100%; }
@media (max-width: 768px) { .head { grid-template-columns: 1fr; } }
</style>
