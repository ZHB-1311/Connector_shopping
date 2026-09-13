<template>
  <div class="content_detail">
    <div class="cgd">采购单</div>
    <form class="layui-form" @submit.prevent="save">
      <blockquote class="layui-elem-quote menuP"><span class="xh">*</span> 采购标题</blockquote>
      <div class="layui-form-item">
        <input
          v-model="form.title"
          type="text"
          placeholder="请输入采购的主要内容"
          autocomplete="off"
          class="layui-input w50f"
        />
      </div>

      <blockquote class="layui-elem-quote menuP">采购产品</blockquote>
      <div class="products-info">
        <table class="offer-tb">
          <thead>
            <tr>
              <th></th>
              <th class="first-th" width="219"><span class="xh">*</span> 采购产品</th>
              <th width="196">所属行业</th>
              <th width="131"><span class="xh">*</span> 采购量</th>
              <th width="101">单位</th>
              <th width="131">目标单价(元)</th>
              <th width="176">其他备注</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in form.product" :key="i" class="ung">
              <td class="col0"><i class="remove" @click="removeRow(i)"></i></td>
              <td class="col1"><input v-model="p.productname" type="text" placeholder="产品名称" /></td>
              <td class="col2"><input v-model="p.brand" type="text" placeholder="品牌" /></td>
              <td class="col3"><input v-model.number="p.buynum" type="text" /></td>
              <td class="col4"><input type="text" /></td>
              <td class="col5"><input type="text" placeholder="0为面议" /></td>
              <td class="col6"><textarea v-model="p.remark"></textarea></td>
            </tr>
          </tbody>
        </table>
        <a class="add-product" href="javascript:;" @click="addRow">
          <i class="layui-icon" style="font-size: 30px; color: #1e9fff">&#xe61f;</i> 添加产品
        </a>
      </div>

      <blockquote class="layui-elem-quote menuP">采购需求</blockquote>
      <div class="layui-form-item layui-form-text">
        <label class="layui-form-label w160">补充说明</label>
        <div class="layui-input-block ml160">
          <textarea v-model="form.content" placeholder="请输入内容" class="layui-textarea"></textarea>
        </div>
      </div>

      <blockquote class="layui-elem-quote menuP">联系人</blockquote>
      <div class="layui-form-item">
        <label class="layui-form-label w160"><span class="xh">*</span> 您的姓名</label>
        <div class="layui-input-block ml160">
          <input v-model="form.name" type="text" placeholder="姓名" autocomplete="off" class="layui-input w120 left mr20" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label w160"><span class="xh">*</span> 联系电话</label>
        <div class="layui-input-block ml160">
          <input v-model="form.tel" type="text" placeholder="手机号" autocomplete="off" class="layui-input w160 left mr20" />
        </div>
      </div>

      <div class="layui-form-item">
        <div class="layui-input-block">
          <button class="layui-btn" type="submit">立即提交</button>
          <button type="button" class="layui-btn layui-btn-primary" @click="navigateTo('/user/purchase')">返回</button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const route = useRoute()
const id = computed(() => Number(route.query.id || 0))
const form = reactive<any>({
  title: '',
  tel: '',
  name: '',
  content: '',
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
