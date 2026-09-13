<template>
  <div class="panel">
    <h2 class="blk-title">{{ id ? '编辑求购' : '发布求购' }}</h2>
    <div class="form">
      <div class="field"><label>求购标题</label><input v-model="form.title" type="text" placeholder="如：求购 NANO SIM 卡座" /></div>
      <div class="field"><label>联系电话</label><input v-model="form.tel" type="text" /></div>
      <div class="field"><label>联系人</label><input v-model="form.name" type="text" /></div>

      <h3 class="sub">产品明细</h3>
      <div v-for="(p, i) in form.product" :key="i" class="prod-row">
        <input v-model="p.productname" type="text" placeholder="产品名称" />
        <input v-model="p.brand" type="text" placeholder="品牌" />
        <input v-model.number="p.buynum" type="number" placeholder="数量" />
        <input v-model="p.remark" type="text" placeholder="备注" />
        <button class="btn del" type="button" @click="removeRow(i)">删除</button>
      </div>
      <button class="btn" type="button" @click="addRow">+ 添加产品</button>

      <div class="field"><label>补充说明</label><textarea v-model="form.content" rows="4" /></div>
      <div class="actions">
        <NuxtLink to="/user/purchase" class="btn">返回</NuxtLink>
        <button class="btn btn-primary" @click="save">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const id = computed(() => Number(route.query.id || 0))
const form = reactive<any>({
  title: '', tel: '', name: '', content: '',
  product: [{ productname: '', brand: '', buynum: 1, cid: 0, remark: '' }]
})

function addRow() {
  form.product.push({ productname: '', brand: '', buynum: 1, cid: 0, remark: '' })
}
function removeRow(i: number) {
  form.product.splice(i, 1)
}

async function load() {
  if (!id.value) return
  try {
    const d = await apiGet<any>('/api/webPurchase/myEdit', { id: id.value })
    const info = d.info || d
    Object.assign(form, {
      title: info.title,
      tel: info.tel,
      name: info.name,
      content: info.content,
      product: (() => {
        try {
          return typeof info.product === 'string' ? JSON.parse(info.product) : info.product
        } catch {
          return [{ productname: '', brand: '', buynum: 1, cid: 0, remark: '' }]
        }
      })()
    })
  } catch {
    /* ignore */
  }
}
async function save() {
  try {
    if (id.value) (form as any).id = id.value
    await apiPost('/api/webPurchase/mySave', { ...form })
    alert('保存成功')
    await navigateTo('/user/purchase')
  } catch (e: any) {
    alert(e?.message || '保存失败')
  }
}
useHead({ title: '发布求购 - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.form { max-width: 760px; }
.field { margin-bottom: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input, .field textarea { width: 100%; padding: 9px 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; font-family: inherit; }
.sub { font-size: 14px; margin: 18px 0 10px; }
.prod-row { display: grid; grid-template-columns: 2fr 1fr 1fr 1.5fr auto; gap: 8px; margin-bottom: 8px; }
.prod-row input { padding: 8px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.prod-row .del { color: var(--primary); }
.actions { margin-top: 20px; display: flex; gap: 10px; }
</style>
