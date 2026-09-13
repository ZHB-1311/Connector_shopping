<template>
  <div class="panel">
    <h2 class="blk-title">{{ id ? '编辑供货' : '发布供货' }}</h2>
    <div class="form">
      <div class="field"><label>供货标题</label><input v-model="form.title" type="text" /></div>
      <div class="field row">
        <div><label>价格</label><input v-model="form.price" type="text" /></div>
        <div><label>数量</label><input v-model="form.num" type="text" /></div>
      </div>
      <div class="field row">
        <div>
          <label>一级分类</label>
          <select v-model.number="form.cateid" @change="form.category_id = 0">
            <option :value="0">请选择</option>
            <option v-for="c in topCates" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div>
          <label>二级分类</label>
          <select v-model.number="form.category_id">
            <option :value="0">请选择</option>
            <option v-for="c in childrenOf(form.cateid)" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>
      <div class="field"><label>联系电话</label><input v-model="form.tel" type="text" /></div>
      <div class="field"><label>详细说明</label><textarea v-model="form.content" rows="5" /></div>
      <div class="actions">
        <NuxtLink to="/user/supply" class="btn">返回</NuxtLink>
        <button class="btn btn-primary" @click="save">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { topCates, childrenOf, load: loadSite } = useSite()
const id = computed(() => Number(route.query.id || 0))
const form = reactive<any>({ title: '', price: '', num: '', cateid: 0, category_id: 0, tel: '', content: '' })

async function load() {
  await loadSite()
  if (!id.value) return
  try {
    const d = await apiGet<any>('/api/webSupply/myEdit', { id: id.value })
    const info = d.info || d
    Object.assign(form, {
      title: info.title,
      price: info.price,
      num: info.num,
      tel: info.tel,
      content: info.content,
      cateid: Array.isArray(info.cid) ? info.cid[0] : Number(info.cate_id || 0),
      category_id: Array.isArray(info.cid) ? info.cid[1] : 0
    })
  } catch {
    /* ignore */
  }
}
async function save() {
  try {
    if (id.value) (form as any).id = id.value
    await apiPost('/api/webSupply/mySave', { ...form })
    alert('保存成功')
    await navigateTo('/user/supply')
  } catch (e: any) {
    alert(e?.message || '保存失败')
  }
}
useHead({ title: '发布供货 - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.form { max-width: 720px; }
.field { margin-bottom: 14px; }
.field.row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input, .field select, .field textarea { width: 100%; padding: 9px 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; font-family: inherit; }
.actions { margin-top: 20px; display: flex; gap: 10px; }
</style>
