<template>
  <div class="content_detail uc-stack">
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">{{ id ? '编辑求购' : '发布求购' }}</h1>
        <p class="uc-head__sub">填写采购产品与联系方式，审核通过后展示给供应商</p>
      </div>
      <div class="uc-head__acts">
        <NuxtLink class="u-btn" to="/user/purchase">返回列表</NuxtLink>
      </div>
    </section>

    <form class="uc-stack pe-form" @submit.prevent="save">
      <!-- 标题 -->
      <section class="uc-card">
        <header class="uc-card__hd"><h2>求购标题</h2></header>
        <div class="uc-card__bd">
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>标题</label>
            <div class="uc-field__body">
              <input v-model="form.title" class="uc-input" type="text" autocomplete="off" placeholder="请输入采购的主要内容" />
            </div>
          </div>
        </div>
      </section>

      <!-- 采购产品 -->
      <section class="uc-card">
        <header class="uc-card__hd">
          <h2>采购产品</h2>
          <button class="u-btn" type="button" @click="addRow">添加产品</button>
        </header>
        <div class="uc-card__bd">
          <div v-for="(p, i) in form.product" :key="i" class="pe-prod">
            <div class="pe-prod__hd">
              <span class="pe-prod__no uc-num">产品 {{ i + 1 }}</span>
              <button v-if="form.product.length > 1" class="pe-prod__del" type="button" @click="removeRow(i)">移除</button>
            </div>
            <div class="pe-prod__grid">
              <label class="pe-f">
                <span class="pe-f__label"><i class="uc-req">*</i>产品名称</span>
                <input v-model="p.productname" class="uc-input" type="text" placeholder="请输入产品名称" />
              </label>
              <label class="pe-f">
                <span class="pe-f__label">品牌 / 所属行业</span>
                <input v-model="p.brand" class="uc-input" type="text" placeholder="请输入品牌" />
              </label>
              <label class="pe-f">
                <span class="pe-f__label"><i class="uc-req">*</i>采购量</span>
                <input v-model.number="p.buynum" class="uc-input" type="text" placeholder="请输入采购数量" />
              </label>
              <label class="pe-f">
                <span class="pe-f__label">单位</span>
                <input class="uc-input" type="text" placeholder="如：个 / 盘 / 卷" />
              </label>
              <label class="pe-f">
                <span class="pe-f__label">目标单价(元)</span>
                <input class="uc-input" type="text" placeholder="0 为面议" />
              </label>
              <label class="pe-f pe-f--full">
                <span class="pe-f__label">其他备注</span>
                <textarea v-model="p.remark" class="uc-textarea" rows="2" placeholder="封装、替代型号、交期等要求"></textarea>
              </label>
            </div>
          </div>
        </div>
      </section>

      <!-- 采购需求 -->
      <section class="uc-card">
        <header class="uc-card__hd"><h2>采购需求</h2></header>
        <div class="uc-card__bd">
          <div class="uc-field">
            <label class="uc-field__label">补充说明</label>
            <div class="uc-field__body">
              <textarea v-model="form.content" class="uc-textarea" rows="5" placeholder="交期、付款方式、资质要求等"></textarea>
            </div>
          </div>
        </div>
      </section>

      <!-- 联系人 -->
      <section class="uc-card">
        <header class="uc-card__hd"><h2>联系人</h2></header>
        <div class="uc-card__bd">
          <div class="uc-form">
            <div class="uc-field">
              <label class="uc-field__label"><span class="uc-req">*</span>您的姓名</label>
              <div class="uc-field__body uc-field--sm">
                <input v-model="form.name" class="uc-input" type="text" autocomplete="off" placeholder="请输入姓名" />
              </div>
            </div>
            <div class="uc-field">
              <label class="uc-field__label"><span class="uc-req">*</span>联系电话</label>
              <div class="uc-field__body uc-field--sm">
                <input v-model="form.tel" class="uc-input" type="text" autocomplete="off" placeholder="请输入手机号" />
              </div>
            </div>
          </div>
        </div>
        <footer class="uc-card__ft">
          <NuxtLink class="u-btn" to="/user/purchase">取消</NuxtLink>
          <button class="u-btn is-primary" type="submit">立即提交</button>
        </footer>
      </section>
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
  if (!form.title) return alert('请填写采购标题')
  if (!form.name) return alert('请填写您的姓名')
  if (!form.tel) return alert('请填写联系电话')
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
.pe-form {
  gap: 16px;
}
.pe-prod {
  padding: 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-bg);
}
.pe-prod + .pe-prod {
  margin-top: 14px;
}
.pe-prod__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.pe-prod__no {
  color: var(--c-ink-2);
  font-size: 13px;
  font-weight: 700;
}
.pe-prod__del {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--c-label);
  font-family: inherit;
  font-size: 12.5px;
  cursor: pointer;
  transition: color 0.2s ease;
}
.pe-prod__del:hover {
  color: var(--c-hot);
}
.pe-prod__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.pe-f {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 0;
}
.pe-f--full {
  grid-column: 1 / -1;
}
.pe-f__label {
  color: var(--c-muted);
  font-size: 12.5px;
}
.pe-f__label .uc-req {
  margin-right: 3px;
  color: var(--c-hot);
  font-style: normal;
}

@media (max-width: 1100px) {
  .pe-prod__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
