<template>
  <div class="content_detail" style="padding: 20px 20px">
    <div class="cgd">供应单</div>
    <form class="layui-form" @submit.prevent="save">
      <blockquote class="layui-elem-quote menuP"><span class="xh">*</span> 供应标题</blockquote>
      <div class="layui-form-item">
        <input
          v-model="form.title"
          autocomplete="off"
          class="layui-input w50f"
          placeholder="请输入供应的主要内容"
          type="text"
          style="width: 800px"
        />
      </div>

      <blockquote class="layui-elem-quote menuP">供应产品</blockquote>
      <div class="layui-form-item">
        <label class="layui-form-label w160"><span class="xh">*</span> 产品分类</label>
        <div class="layui-input-block ml140">
          <div class="layui-input-inline" style="width: 200px">
            <select v-model.number="form.cateid" class="w160" @change="form.category_id = 0">
              <option :value="0">请选择</option>
              <option v-for="c in topCates" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="layui-input-inline" style="width: 200px">
            <select v-model.number="form.category_id">
              <option :value="0">请选择</option>
              <option v-for="c in childrenOf(form.cateid)" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="layui-form-item">
        <label class="layui-form-label w160"><span class="xh">*</span>单价(元)：</label>
        <input v-model="form.price" placeholder="填0则为面议" autocomplete="off" class="layui-input w120" type="text" />
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label w160"><span class="xh">*</span>供应数量：</label>
        <input v-model="form.num" autocomplete="off" class="layui-input w120" type="text" />
      </div>

      <blockquote class="layui-elem-quote menuP">联系人</blockquote>
      <div class="layui-form-item">
        <label class="layui-form-label w160"><span class="xh">*</span> 联系电话</label>
        <div class="layui-input-block ml160">
          <input v-model="form.tel" autocomplete="off" class="layui-input w160 left mr20" placeholder="手机号" type="text" />
        </div>
      </div>

      <div class="layui-form-item layui-form-text">
        <label class="layui-form-label w160">产品详情：</label>
        <div class="layui-input-block ml160">
          <textarea v-model="form.content" class="layui-textarea" style="height: 200px"></textarea>
        </div>
      </div>

      <div class="layui-form-item">
        <div class="layui-input-block">
          <button class="layui-btn" type="submit">立即提交</button>
          <button type="button" class="layui-btn layui-btn-primary" @click="navigateTo('/user/supply')">返回</button>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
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
