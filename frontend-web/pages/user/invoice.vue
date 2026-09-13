<template>
  <div class="panel">
    <div class="head">
      <h2 class="blk-title">发票管理</h2>
      <button class="btn btn-primary" @click="openForm()">新增发票</button>
    </div>
    <div v-if="list.length" class="inv-list">
      <div v-for="i in list" :key="i.id" class="inv">
        <div>
          <div class="title">{{ i.title }}</div>
          <div class="muted">{{ i.tax_no || '' }} · {{ i.type == 2 ? '增值税专用发票' : '普通发票' }}</div>
        </div>
        <div class="ops">
          <a href="javascript:;" @click="openForm(i)">编辑</a>
          <a href="javascript:;" class="del" @click="del(i)">删除</a>
        </div>
      </div>
    </div>
    <div v-else class="empty">暂无发票信息</div>

    <div v-if="form.show" class="modal">
      <div class="dialog">
        <h3>{{ form.id ? '编辑发票' : '新增发票' }}</h3>
        <div class="field"><label>发票类型</label>
          <select v-model.number="form.type"><option :value="1">普通发票</option><option :value="2">增值税专用发票</option></select>
        </div>
        <div class="field"><label>抬头</label><input v-model="form.title" type="text" /></div>
        <div class="field"><label>税号</label><input v-model="form.tax_no" type="text" /></div>
        <div class="field"><label>内容</label><input v-model="form.content" type="text" placeholder="如：明细" /></div>
        <div class="dialog-actions">
          <button class="btn" @click="form.show = false">取消</button>
          <button class="btn btn-primary" @click="save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const list = ref<any[]>([])
const form = reactive<any>({ show: false, id: 0, type: 1, title: '', tax_no: '', content: '' })

async function load() {
  try {
    const d = await apiGet<any>('/api/webUser/invoiceList')
    list.value = Array.isArray(d) ? d : d?.list || []
  } catch {
    list.value = []
  }
}
function openForm(i?: any) {
  Object.assign(form, i ? { ...i, show: true } : { show: true, id: 0, type: 1, title: '', tax_no: '', content: '' })
}
async function save() {
  try {
    await apiPost('/api/webUser/invoiceSave', { ...form })
    form.show = false
    await load()
  } catch (e: any) {
    alert(e?.message || '保存失败')
  }
}
async function del(i: any) {
  if (!confirm('确认删除？')) return
  try {
    await apiGet('/api/webUser/invoiceDel', { id: i.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
useHead({ title: '发票管理 - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.blk-title { margin: 0; font-size: 16px; }
.inv { display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--border); border-radius: var(--radius); padding: 14px; margin-bottom: 12px; }
.inv .title { font-weight: 600; margin-bottom: 4px; }
.ops { display: flex; gap: 14px; font-size: 13px; }
.ops .del { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
.modal { position: fixed; inset: 0; background: rgba(0, 0, 0, .4); display: flex; align-items: center; justify-content: center; z-index: 50; }
.dialog { background: #fff; border-radius: var(--radius); padding: 22px; width: 440px; }
.dialog h3 { margin: 0 0 16px; }
.field { margin-bottom: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input, .field select { width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.dialog-actions { display: flex; justify-content: flex-end; gap: 10px; }
</style>
