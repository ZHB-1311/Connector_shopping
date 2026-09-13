<template>
  <div class="panel">
    <div class="head">
      <h2 class="blk-title">收货地址</h2>
      <button class="btn btn-primary" @click="openForm()">新增地址</button>
    </div>

    <div v-if="list.length" class="addr-list">
      <div v-for="a in list" :key="a.id" class="addr">
        <div class="info">
          <div class="name">{{ a.real_name }} <span class="muted">{{ a.phone }}</span>
            <span v-if="a.is_default == 1" class="tag">默认</span>
          </div>
          <div class="muted">{{ a.province }} {{ a.city }} {{ a.county }} {{ a.detail }}</div>
        </div>
        <div class="ops">
          <a href="javascript:;" @click="setDefault(a)">设为默认</a>
          <a href="javascript:;" @click="openForm(a)">编辑</a>
          <a href="javascript:;" class="del" @click="del(a)">删除</a>
        </div>
      </div>
    </div>
    <div v-else class="empty">还没有收货地址</div>

    <div v-if="form.show" class="modal">
      <div class="dialog">
        <h3>{{ form.id ? '编辑地址' : '新增地址' }}</h3>
        <div class="field"><label>收货人</label><input v-model="form.real_name" type="text" /></div>
        <div class="field"><label>手机号</label><input v-model="form.phone" type="text" /></div>
        <div class="field row">
          <input v-model="form.province" type="text" placeholder="省" />
          <input v-model="form.city" type="text" placeholder="市" />
          <input v-model="form.county" type="text" placeholder="区/县" />
        </div>
        <div class="field"><label>详细地址</label><input v-model="form.detail" type="text" /></div>
        <div class="field"><label><input v-model="form.is_default" type="checkbox" :true-value="1" :false-value="0" /> 设为默认</label></div>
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
const form = reactive<any>({ show: false, id: 0, real_name: '', phone: '', province: '', city: '', county: '', detail: '', is_default: 0 })

async function load() {
  try {
    const d = await apiGet<any>('/api/address/getUserAddress')
    list.value = Array.isArray(d) ? d : d?.list || []
  } catch {
    list.value = []
  }
}
function openForm(a?: any) {
  Object.assign(form, a ? { ...a, show: true } : { show: true, id: 0, real_name: '', phone: '', province: '', city: '', county: '', detail: '', is_default: 0 })
}
async function save() {
  try {
    const url = form.id ? '/api/address/edit' : '/api/address/add'
    await apiPost(url, { ...form })
    form.show = false
    await load()
  } catch (e: any) {
    alert(e?.message || '保存失败')
  }
}
async function del(a: any) {
  if (!confirm('确认删除该地址？')) return
  try {
    await apiGet('/api/address/del', { id: a.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
async function setDefault(a: any) {
  try {
    await apiGet('/api/address/setDefault', { id: a.id })
    await load()
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
useHead({ title: '收货地址 - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.blk-title { margin: 0; font-size: 16px; }
.addr { display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--border); border-radius: var(--radius); padding: 14px; margin-bottom: 12px; }
.addr .name { font-weight: 600; margin-bottom: 4px; }
.tag { font-size: 12px; color: #fff; background: var(--primary); border-radius: 3px; padding: 1px 6px; margin-left: 6px; }
.ops { display: flex; gap: 14px; font-size: 13px; }
.ops .del { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
.modal { position: fixed; inset: 0; background: rgba(0, 0, 0, .4); display: flex; align-items: center; justify-content: center; z-index: 50; }
.dialog { background: #fff; border-radius: var(--radius); padding: 22px; width: 460px; }
.dialog h3 { margin: 0 0 16px; }
.field { margin-bottom: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input { width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.field.row { display: flex; gap: 8px; }
.dialog-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
</style>
