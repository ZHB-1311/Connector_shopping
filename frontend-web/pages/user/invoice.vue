<template>
  <div class="content_detail user-invoice">
    <div class="content">
      <div class="layui-tab layui-tab-brief">
        <ul class="layui-tab-title">
          <li :class="{ 'layui-this': tab === 1 }" @click="tab = 1">增值税普通发票</li>
          <li :class="{ 'layui-this': tab === 2 }" @click="tab = 2">增值税专用发票</li>
        </ul>
        <div class="layui-tab-content">
          <div class="layui-tab-item layui-show">
            <div class="action-buttons">
              <button class="layui-btn layui-btn-normal" @click="openForm(tab)">
                <i class="layui-icon">&#xe654;</i> {{ tab === 1 ? '新增普通发票' : '新增专用发票' }}
              </button>
            </div>
            <table class="layui-table">
              <thead>
                <tr>
                  <th>发票抬头</th>
                  <th>税号</th>
                  <th>内容</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="i in filtered" :key="i.id">
                  <td>{{ i.title }}</td>
                  <td>{{ i.tax_no || '' }}</td>
                  <td>{{ i.content || '' }}</td>
                  <td>
                    <a class="layui-btn layui-btn-xs" @click="openForm(i.type, i)">编辑</a>
                    <a class="layui-btn layui-btn-danger layui-btn-xs" @click="del(i)">删除</a>
                  </td>
                </tr>
                <tr v-if="!filtered.length">
                  <td colspan="4"><div class="no-res">暂无发票信息</div></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div v-if="form.show" class="layui-form" style="padding: 20px; border: 1px solid #e2e2e2; margin-top: 16px">
      <h3>{{ form.id ? '编辑发票' : '新增发票' }}</h3>
      <div class="layui-form-item">
        <label class="layui-form-label">发票类型</label>
        <div class="layui-input-block">
          <input v-model.number="form.type" type="radio" :value="1" title="普通发票" />
          <input v-model.number="form.type" type="radio" :value="2" title="增值税专用发票" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">抬头</label>
        <div class="layui-input-block"><input v-model="form.title" type="text" class="layui-input" /></div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">税号</label>
        <div class="layui-input-block"><input v-model="form.tax_no" type="text" class="layui-input" /></div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label">内容</label>
        <div class="layui-input-block"><input v-model="form.content" type="text" placeholder="如：明细" class="layui-input" /></div>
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
const tab = ref(1)
const list = ref<any[]>([])
const form = reactive<any>({ show: false, id: 0, type: 1, title: '', tax_no: '', content: '' })

const filtered = computed(() => list.value.filter((i) => Number(i.type) === tab.value))

async function load() {
  try {
    const d = await apiGet<any>('/api/webUser/invoiceList')
    list.value = Array.isArray(d) ? d : d?.list || []
  } catch {
    list.value = []
  }
}
function openForm(type: number, i?: any) {
  Object.assign(
    form,
    i ? { ...i, show: true } : { show: true, id: 0, type, title: '', tax_no: '', content: '' }
  )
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
