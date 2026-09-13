<template>
  <div class="content_detail">
    <div class="address-list">
      <div
        v-for="a in list"
        :key="a.id"
        class="address-item"
        :class="{ active: a.is_default == 1 }"
        :data-id="a.id"
      >
        <div class="address-info">
          <div class="name">{{ a.real_name }}<span style="color: rgb(176, 176, 176)"></span></div>
          <div class="tel">{{ a.phone }}</div>
          <div class="address-con">
            <span>{{ a.province }}</span><span>{{ a.city }}</span><span>{{ a.county }}</span>
            <span class="info">{{ a.detail }}</span>
          </div>
          <div class="address-action show-action">
            <span @click="setDefault(a)">设为默认</span>
            <span @click="openForm(a)"><i class="layui-icon layui-icon-edit"></i></span>
            <span @click="del(a)"><i class="layui-icon layui-icon-delete"></i></span>
          </div>
        </div>
      </div>
      <div class="address-item" @click="openForm()">
        <div class="add-desc">
          <span style="font-size: 20px">+</span>
          <span>添加新地址</span>
        </div>
      </div>
    </div>

    <div v-if="form.show" class="layui-form" style="padding: 20px; border: 1px solid #e2e2e2; margin-top: 16px">
      <h3>{{ form.id ? '编辑地址' : '新增地址' }}</h3>
      <div class="layui-form-item">
        <label class="layui-form-label">收货人</label>
        <div class="layui-input-block"><input v-model="form.real_name" type="text" class="layui-input" /></div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">手机号</label>
        <div class="layui-input-block"><input v-model="form.phone" type="text" class="layui-input" /></div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">所在地区</label>
        <div class="layui-input-block" style="display: flex; gap: 8px">
          <input v-model="form.province" type="text" class="layui-input" placeholder="省" />
          <input v-model="form.city" type="text" class="layui-input" placeholder="市" />
          <input v-model="form.county" type="text" class="layui-input" placeholder="区/县" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">详细地址</label>
        <div class="layui-input-block"><input v-model="form.detail" type="text" class="layui-input" /></div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">设为默认</label>
        <div class="layui-input-block">
          <input v-model="form.is_default" type="checkbox" :true-value="1" :false-value="0" />
        </div>
      </div>
      <div class="layui-form-item">
        <div class="layui-input-block">
          <button class="layui-btn" @click="save">保存</button>
          <button type="button" class="layui-btn layui-btn-primary" @click="form.show = false">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const list = ref<any[]>([])
const form = reactive<any>({
  show: false,
  id: 0,
  real_name: '',
  phone: '',
  province: '',
  city: '',
  county: '',
  detail: '',
  is_default: 0
})

async function load() {
  try {
    const d = await apiGet<any>('/api/address/getUserAddress')
    list.value = Array.isArray(d) ? d : d?.list || []
  } catch {
    list.value = []
  }
}
function openForm(a?: any) {
  Object.assign(
    form,
    a ? { ...a, show: true } : { show: true, id: 0, real_name: '', phone: '', province: '', city: '', county: '', detail: '', is_default: 0 }
  )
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
