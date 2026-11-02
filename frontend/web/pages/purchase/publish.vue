<template>
  <div class="pp-page">
    <div class="pp-bar">
      <div class="container pp-bar__in">
        <NuxtLink to="/">首页</NuxtLink>
        <span>&gt;</span>
        <NuxtLink to="/market">供应求购</NuxtLink>
        <span>&gt;</span>
        <NuxtLink to="/purchase">求购需求</NuxtLink>
        <span>&gt;</span>
        <span class="pp-bar__cur">{{ isEdit ? '编辑需求' : '发布需求' }}</span>
      </div>
    </div>

    <div class="container pp-wrap">
      <header class="pp-hero">
        <h1 class="pp-hero__ttl">{{ isEdit ? '编辑求购需求' : '发布求购需求' }}</h1>
        <p class="pp-hero__sub">发布后立即公开，游客可浏览。买卖双方通过公开联系方式直接联系，平台不提供在线报价。</p>
      </header>

      <form class="pp-form" @submit.prevent="submit">
        <section class="pp-sec">
          <h2 class="pp-sec__ttl">需求信息</h2>

          <label class="pp-row">
            <span class="pp-label"><i>*</i>需求标题</span>
            <input v-model.trim="form.title" class="pp-input" maxlength="80" placeholder="例：求购 0603 贴片电阻 10K 1%" />
          </label>
          <label class="pp-row">
            <span class="pp-label"><i>*</i>商品名称</span>
            <input v-model.trim="form.product_name" class="pp-input" maxlength="100" placeholder="具体商品名称" />
          </label>
          <div class="pp-row">
            <span class="pp-label"><i>*</i>商品分类</span>
            <select v-model="form.cate_id" class="pp-input">
              <option value="">请选择分类</option>
              <option v-for="c in cateOptions" :key="c.id" :value="String(c.id)">{{ c.label }}</option>
            </select>
          </div>
          <div class="pp-row pp-row--2">
            <label class="pp-field">
              <span class="pp-label"><i>*</i>成色要求</span>
              <select v-model.number="form.condition_require" class="pp-input">
                <option :value="3">不限</option>
                <option :value="1">全新</option>
                <option :value="2">二手</option>
              </select>
            </label>
            <label class="pp-field">
              <span class="pp-label"><i>*</i>数量单位</span>
              <select v-model="form.unit" class="pp-input">
                <option v-for="u in units" :key="u" :value="u">{{ u }}</option>
              </select>
            </label>
          </div>

          <div class="pp-row">
            <span class="pp-label"><i>*</i>料号明细</span>
            <div class="pp-items">
              <div class="pp-item pp-item--hd">
                <span>型号 / 料号</span><span>数量</span><span>品牌</span><span>备注</span><span></span>
              </div>
              <div v-for="(it, i) in form.items" :key="i" class="pp-item">
                <input v-model.trim="it.model" class="pp-input" maxlength="100" :placeholder="`第 ${i + 1} 条型号 / 料号`" />
                <input v-model.number="it.qty" class="pp-input" type="number" min="1" max="999999999" placeholder="数量" />
                <input v-model.trim="it.brand" class="pp-input" maxlength="50" placeholder="选填" />
                <input v-model.trim="it.remark" class="pp-input" maxlength="200" placeholder="选填" />
                <button type="button" class="pp-item__del" title="删除该条" :disabled="form.items.length <= 1" @click.prevent="removeItem(i)">×</button>
              </div>
              <div class="pp-items__ft">
                <button type="button" class="pp-btn is-ghost" :disabled="form.items.length >= 20" @click.prevent="addItem">＋ 添加一行</button>
                <button type="button" class="pp-btn is-ghost" :disabled="form.items.length >= 20" @click.prevent="openPaste">批量粘贴</button>
                <span class="pp-items__tip">最多 20 条，同一单不能有重复型号</span>
              </div>
            </div>
          </div>
          <div class="pp-row pp-row--2">
            <label class="pp-field">
              <span class="pp-label">预算下限</span>
              <input v-model="form.budget_min" class="pp-input" type="number" min="0" placeholder="选填" />
            </label>
            <label class="pp-field">
              <span class="pp-label">预算上限</span>
              <input v-model="form.budget_max" class="pp-input" type="number" min="0" placeholder="选填" />
            </label>
          </div>
          <label class="pp-row">
            <span class="pp-label">需求描述</span>
            <textarea v-model="form.description" class="pp-input pp-textarea" maxlength="2000" placeholder="补充规格、交期、发票等要求（≤2000 字）"></textarea>
          </label>
          <div class="pp-row">
            <span class="pp-label">参考图片</span>
            <div class="pp-upload">
              <label v-for="(img, i) in form.pics" :key="img" class="pp-upload__item">
                <img :src="img" alt="参考图" />
                <button type="button" class="pp-upload__del" @click.prevent="removePic(i)">×</button>
              </label>
              <label v-if="form.pics.length < 6" class="pp-upload__add">
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden @change="onPick" />
                <span>{{ uploading ? '上传中…' : '＋ 上传' }}</span>
              </label>
            </div>
          </div>
          <div class="pp-row">
            <span class="pp-label">技术资料</span>
            <div class="pp-files">
              <div v-for="(f, i) in form.tech_files" :key="i" class="pp-file">
                <span class="pp-file__type">PDF</span>
                <a :href="f.url" target="_blank" rel="noopener">{{ f.name }}</a>
                <button type="button" @click="form.tech_files.splice(i, 1)">删除</button>
              </div>
              <label v-if="form.tech_files.length < 5" class="pp-btn is-ghost pp-file__add">
                <input type="file" accept="application/pdf,.pdf" hidden @change="onPickPdf" />
                {{ uploadingPdf ? '上传中…' : '＋ 上传 PDF（≤20MB）' }}
              </label>
            </div>
          </div>
        </section>

        <section class="pp-sec">
          <h2 class="pp-sec__ttl">联系方式 <small>至少勾选一项公开；未公开项仅你与管理员可见</small></h2>
          <label class="pp-row">
            <span class="pp-label"><i>*</i>联系人</span>
            <input v-model.trim="form.name" class="pp-input" maxlength="20" placeholder="1–20 字" />
          </label>
          <div class="pp-row">
            <span class="pp-label"><i>*</i>联系方式</span>
            <div class="pp-contacts">
              <label class="pp-contact">
                <input v-model="contactOn.phone" type="checkbox" />
                <span>电话</span>
                <input v-model.trim="contactVal.phone" class="pp-input" :disabled="!contactOn.phone" placeholder="手机号 / 带区号座机" />
                <label class="pp-contact__pub"><input v-model="contactPublic.phone" type="checkbox" :disabled="!contactOn.phone" />公开</label>
              </label>
              <label class="pp-contact">
                <input v-model="contactOn.wechat" type="checkbox" />
                <span>微信</span>
                <input v-model.trim="contactVal.wechat" class="pp-input" :disabled="!contactOn.wechat" placeholder="微信号" />
                <label class="pp-contact__pub"><input v-model="contactPublic.wechat" type="checkbox" :disabled="!contactOn.wechat" />公开</label>
              </label>
              <label class="pp-contact">
                <input v-model="contactOn.qq" type="checkbox" />
                <span>QQ</span>
                <input v-model.trim="contactVal.qq" class="pp-input" :disabled="!contactOn.qq" placeholder="QQ 号" />
                <label class="pp-contact__pub"><input v-model="contactPublic.qq" type="checkbox" :disabled="!contactOn.qq" />公开</label>
              </label>
              <label class="pp-contact">
                <input v-model="contactOn.email" type="checkbox" />
                <span>邮箱</span>
                <input v-model.trim="contactVal.email" class="pp-input" :disabled="!contactOn.email" placeholder="邮箱地址" />
                <label class="pp-contact__pub"><input v-model="contactPublic.email" type="checkbox" :disabled="!contactOn.email" />公开</label>
              </label>
            </div>
          </div>
        </section>

        <p v-if="errMsg" class="pp-err">{{ errMsg }}</p>

        <div v-if="pasteOpen" class="pp-mask" @click.self="pasteOpen = false">
          <div class="pp-dialog">
            <h3 class="pp-dialog__ttl">批量粘贴料号</h3>
            <p class="pp-dialog__tip">每行一条，格式「型号 数量」。可从 Excel 直接复制两列（Tab 分隔），也支持空格、逗号、顿号。示例：<br />34898-0503 50000</p>
            <textarea v-model="pasteText" class="pp-dialog__ta" placeholder="34898-0503 50000&#10;987651-1806 50000"></textarea>
            <p v-if="pasteErr" class="pp-dialog__err">{{ pasteErr }}</p>
            <div class="pp-dialog__ft">
              <button type="button" class="pp-btn is-ghost" @click.prevent="pasteOpen = false">取消</button>
              <button type="button" class="pp-btn" @click.prevent="applyPaste">解析并追加</button>
            </div>
          </div>
        </div>
        <div class="pp-actions">
          <NuxtLink class="pp-btn is-ghost" to="/user/market/purchase">取消</NuxtLink>
          <button class="pp-btn" type="submit" :disabled="saving">{{ saving ? '提交中…' : (isEdit ? '保存修改' : '发布需求') }}</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { apiGet, apiPost } from '~/composables/useApi'

definePageMeta({ middleware: 'auth' })

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => Number(route.query.id || 0) > 0)
const editId = computed(() => Number(route.query.id || 0))

const form = reactive<any>({
  title: '',
  product_name: '',
  cate_id: '',
  condition_require: 3,
  unit: '个',
  budget_min: '',
  budget_max: '',
  description: '',
  pics: [] as string[],
  tech_files: [] as any[],
  name: '',
  items: [{ model: '', qty: 1, brand: '', remark: '' }] as any[]
})
const units = ['颗', '个', '片', '盘', '卷', '盒', '包', '管', '托', '批']
const contactOn = reactive({ phone: true, wechat: false, qq: false, email: false })
const contactVal = reactive({ phone: '', wechat: '', qq: '', email: '' })
const contactPublic = reactive({ phone: true, wechat: true, qq: true, email: true })
const cateOptions = ref<any[]>([])
const saving = ref(false)
const uploading = ref(false)
const uploadingPdf = ref(false)
const errMsg = ref('')
const pasteOpen = ref(false)
const pasteText = ref('')
const pasteErr = ref('')

// addItem：点「添加一行」时追加一条空明细；到 20 条上限后按钮本身会禁用
function addItem() {
  if (form.items.length >= 20) return
  form.items.push({ model: '', qty: 1, brand: '', remark: '' })
}

// removeItem：点明细行右侧 × 时删除该条；只剩一行时按钮禁用，保证至少有一行可填
function removeItem(i: number) {
  if (form.items.length <= 1) return
  form.items.splice(i, 1)
}

// openPaste：点「批量粘贴」时打开弹窗并清空上次内容
function openPaste() {
  pasteText.value = ''
  pasteErr.value = ''
  pasteOpen.value = true
}

// applyPaste：点「解析并追加」时把每行拆成「型号 + 数量」追加到明细表；
// 型号已存在的跳过，超出 20 条的截断，首行是空白占位时先替换掉
function applyPaste() {
  pasteErr.value = ''
  const lines = String(pasteText.value || '').split(/\r?\n/)
  const exist = new Set(
    form.items
      .map((it: any) => String(it.model || '').trim().toLowerCase())
      .filter(Boolean)
  )
  const added: any[] = []
  let skipped = 0
  for (const line of lines) {
    const raw = line.trim()
    if (!raw) continue
    const parts = raw.split(/[\t,，;；\s]+/).filter(Boolean)
    if (!parts.length) continue
    const model = parts[0].replace(/^"|"$/g, '').trim()
    let qty = 0
    for (let i = 1; i < parts.length; i++) {
      const n = Number(String(parts[i]).replace(/[^\d.]/g, ''))
      if (n > 0) {
        qty = Math.floor(n)
        break
      }
    }
    if (!model || qty < 1) continue
    const key = model.toLowerCase()
    if (exist.has(key)) {
      skipped++
      continue
    }
    exist.add(key)
    added.push({ model, qty, brand: '', remark: '' })
  }
  if (!added.length) {
    pasteErr.value = skipped ? '这些型号已在明细里了' : '没有识别到「型号 + 数量」，请检查每行格式'
    return
  }
  const room = 20 - form.items.length
  if (room <= 0) {
    pasteErr.value = '已达 20 条上限'
    return
  }
  const take = added.slice(0, room)
  if (form.items.length === 1 && !String(form.items[0].model || '').trim()) {
    form.items.splice(0, 1)
  }
  form.items.push(...take)
  pasteOpen.value = false
}

async function loadCates() {
  try {
    const list: any = await apiGet('/api/goodsCate/index')
    const rows = (Array.isArray(list) ? list : []).filter((c: any) => Number(c.market_enabled ?? 1) === 1 && Number(c.status) === 1)
    const children: Record<number, any[]> = {}
    for (const c of rows) {
      const pid = Number(c.pid || 0)
      ;(children[pid] ||= []).push(c)
    }
    const out: any[] = []
    const walk = (pid: number, depth: number) => {
      for (const c of children[pid] || []) {
        const kids = children[Number(c.id)] || []
        if (!kids.length) out.push({ id: c.id, label: '　'.repeat(depth) + c.name })
        else walk(Number(c.id), depth + 1)
      }
    }
    walk(0, 0)
    cateOptions.value = out
  } catch {
    cateOptions.value = []
  }
}

async function loadEdit() {
  if (!editId.value) return
  try {
    const d: any = await apiGet('/api/webPurchase/myEdit', { id: editId.value })
    Object.assign(form, {
      title: d.title || '',
      product_name: d.product_name || '',
      cate_id: String(d.cate_id || ''),
      condition_require: Number(d.condition_require || 3),
      unit: d.unit || '个',
      budget_min: d.budget_min != null ? String(d.budget_min) : '',
      budget_max: d.budget_max != null ? String(d.budget_max) : '',
      description: d.description || '',
      pics: Array.isArray(d.pics) ? d.pics : [],
      tech_files: Array.isArray(d.tech_files) ? d.tech_files : [],
      name: d.contact_name || ''
    })
    // 老数据只有一条料号时也能正常回显
    const editItems = Array.isArray(d.items) ? d.items : []
    form.items = editItems.length
      ? editItems.map((it: any) => ({
          model: String(it.model || ''),
          qty: Number(it.qty) || 1,
          brand: String(it.brand || ''),
          remark: String(it.remark || '')
        }))
      : [{ model: '', qty: 1, brand: '', remark: '' }]
    const contacts = Array.isArray(d.contacts) ? d.contacts : []
    for (const c of contacts) {
      if (Number(c.type) === 1) { contactOn.phone = true; contactVal.phone = c.value; contactPublic.phone = Number(c.is_public) === 1 }
      if (Number(c.type) === 2) { contactOn.wechat = true; contactVal.wechat = c.value; contactPublic.wechat = Number(c.is_public) === 1 }
      if (Number(c.type) === 3) { contactOn.qq = true; contactVal.qq = c.value; contactPublic.qq = Number(c.is_public) === 1 }
      if (Number(c.type) === 4) { contactOn.email = true; contactVal.email = c.value; contactPublic.email = Number(c.is_public) === 1 }
    }
  } catch (e: any) {
    errMsg.value = e?.message || '加载失败'
  }
}

async function onPick(ev: Event) {
  const input = ev.target as HTMLInputElement
  const files = Array.from(input.files || [])
  if (!files.length) return
  uploading.value = true
  try {
    for (const file of files) {
      if (form.pics.length >= 6) break
      if (file.size > 5 * 1024 * 1024) {
        errMsg.value = '单张图片不能超过 5MB'
        continue
      }
      const fd = new FormData()
      fd.append('file', file)
      const res: any = await $fetch('/api/common/uploadFile', { method: 'POST', body: fd })
      if (res?.code === 0 && res?.data?.url) {
        form.pics.push(res.data.url)
      } else {
        errMsg.value = res?.msg || '上传失败'
      }
    }
  } catch {
    errMsg.value = '上传失败，请稍后重试'
  } finally {
    uploading.value = false
    input.value = ''
  }
}

function removePic(i: number) {
  form.pics.splice(i, 1)
}

async function onPickPdf(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') {
    errMsg.value = '技术资料仅支持 PDF'
    input.value = ''
    return
  }
  if (file.size > 20 * 1024 * 1024) {
    errMsg.value = '单个 PDF 不能超过 20MB'
    input.value = ''
    return
  }
  uploadingPdf.value = true
  errMsg.value = ''
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res: any = await $fetch('/api/common/uploadFile', { method: 'POST', body: fd })
    if (res?.code === 0 && res?.data?.url) {
      form.tech_files.push({ url: res.data.url, name: file.name, type: 'PDF' })
    } else {
      errMsg.value = res?.msg || '上传失败'
    }
  } catch {
    errMsg.value = '上传失败，请稍后重试'
  } finally {
    uploadingPdf.value = false
    input.value = ''
  }
}

function validate(): boolean {
  if (form.title.trim().length < 2) return (errMsg.value = '需求标题需 2–80 字'), false
  if (form.product_name.trim().length < 2) return (errMsg.value = '商品名称需 2–100 字'), false
  if (!form.cate_id) return (errMsg.value = '请选择商品分类'), false
  const rows = form.items.filter((it: any) => String(it.model || '').trim())
  if (!rows.length) return (errMsg.value = '请至少填写一条料号明细'), false
  const seen = new Set<string>()
  for (let i = 0; i < rows.length; i++) {
    const model = String(rows[i].model).trim()
    if (!Number(rows[i].qty) || Number(rows[i].qty) < 1) {
      return (errMsg.value = `第 ${i + 1} 条（${model}）请填写数量`), false
    }
    const key = model.toLowerCase()
    if (seen.has(key)) return (errMsg.value = `型号 ${model} 重复，请合并后再提交`), false
    seen.add(key)
  }
  if (form.budget_min !== '' && form.budget_max !== '' && Number(form.budget_min) > Number(form.budget_max)) {
    return (errMsg.value = '预算下限不能大于上限'), false
  }
  if (!form.name.trim()) return (errMsg.value = '请填写联系人姓名'), false
  const contacts = buildContacts()
  if (!contacts.length) return (errMsg.value = '请至少填写一种联系方式'), false
  if (!contacts.some((c) => c.is_public === 1)) return (errMsg.value = '至少需要一个公开联系方式'), false
  return true
}

function buildContacts() {
  const out: any[] = []
  const map: any = { phone: 1, wechat: 2, qq: 3, email: 4 }
  for (const [k, t] of Object.entries(map)) {
    const v = String((contactVal as any)[k] || '').trim()
    if ((contactOn as any)[k] && v) out.push({ type: t, value: v, is_public: (contactPublic as any)[k] ? 1 : 0 })
  }
  return out
}

async function submit() {
  errMsg.value = ''
  if (!validate()) return
  saving.value = true
  try {
    const body: any = {
      title: form.title,
      product_name: form.product_name,
      cate_id: form.cate_id,
      condition_require: form.condition_require,
      unit: form.unit,
      budget_min: form.budget_min === '' ? null : form.budget_min,
      budget_max: form.budget_max === '' ? null : form.budget_max,
      note: form.description,
      content: form.description,
      pics: form.pics,
      tech_files: form.tech_files,
      name: form.name,
      contacts: buildContacts(),
      items: form.items
        .filter((it: any) => String(it.model || '').trim())
        .map((it: any) => ({
          model: String(it.model).trim(),
          qty: Number(it.qty) || 1,
          brand: String(it.brand || '').trim(),
          remark: String(it.remark || '').trim()
        }))
    }
    if (isEdit.value) body.id = editId.value
    const d: any = await apiPost('/api/webPurchase/save', body)
    if (import.meta.client) alert(isEdit.value ? '保存成功' : '发布成功')
    await navigateTo(d?.id ? `/purchase/${d.id}` : '/user/market/purchase')
  } catch (e: any) {
    errMsg.value = e?.message || '提交失败'
  } finally {
    saving.value = false
  }
}

useHead({
  title: `${isEdit.value ? '编辑求购' : '发布求购'} - 供应求购 | 电子元器件之家`,
  meta: [{ name: 'robots', content: 'noindex,follow' }]
})

await loadCates()
await loadEdit()
</script>

<style scoped>
.pp-page {
  padding-bottom: 44px;
  background: var(--c-bg);
}
.pp-bar {
  background: var(--c-card);
  border-bottom: 1px solid var(--c-line);
}
.pp-bar__in {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  color: var(--c-label);
  font-size: 13px;
}
.pp-bar__in a {
  color: var(--c-label);
  text-decoration: none;
}
.pp-bar__in a:hover {
  color: var(--c-accent);
}
.pp-bar__cur {
  color: var(--c-muted);
}
.pp-wrap {
  padding-top: 16px;
}
.pp-hero {
  margin-bottom: 16px;
  padding: 20px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pp-hero__ttl {
  margin: 0 0 6px;
  color: var(--c-ink);
  font-size: 22.5px;
  font-weight: 800;
}
.pp-hero__sub {
  margin: 0;
  color: var(--c-muted);
  font-size: 13.5px;
}
.pp-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pp-sec {
  padding: 20px 24px 24px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-soft);
}
.pp-sec__ttl {
  margin: 0 0 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--c-line-2);
  color: var(--c-ink);
  font-size: 15.5px;
  font-weight: 700;
}
.pp-sec__ttl small {
  margin-left: 8px;
  color: var(--c-label);
  font-size: 12.5px;
  font-weight: 400;
}
.pp-row {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 14px;
}
.pp-row--2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.pp-row--2 .pp-field {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}
.pp-label {
  flex: 0 0 88px;
  padding-top: 9px;
  color: var(--c-muted);
  font-size: 13.5px;
  text-align: right;
}
.pp-label i {
  color: var(--c-hot);
  font-style: normal;
}
.pp-input {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  height: 38px;
  padding: 0 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-ink);
  font-family: inherit;
  font-size: 14px;
  outline: none;
}
.pp-input:focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(10, 111, 214, 0.1);
}
.pp-input:disabled {
  background: var(--c-bg);
  color: var(--c-label);
}
.pp-textarea {
  height: auto;
  min-height: 110px;
  padding: 10px 12px;
  line-height: 1.7;
  resize: vertical;
}
.pp-upload {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.pp-upload__item {
  position: relative;
  width: 84px;
  height: 84px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  overflow: hidden;
}
.pp-upload__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pp-upload__del {
  position: absolute;
  top: 2px;
  right: 4px;
  border: 0;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  font-size: 14.5px;
  line-height: 18px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  cursor: pointer;
}
.pp-upload__add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 84px;
  height: 84px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-sm);
  color: var(--c-label);
  font-size: 12.5px;
  cursor: pointer;
}
.pp-upload__add:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.pp-contacts {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1 1 auto;
}
.pp-contact {
  display: flex;
  align-items: center;
  gap: 10px;
}
.pp-contact > span {
  flex: 0 0 42px;
  color: var(--c-muted);
  font-size: 13.5px;
}
.pp-err {
  margin: 0;
  padding: 10px 14px;
  border: 1px solid var(--c-hot);
  border-radius: var(--r-sm);
  background: rgba(231, 76, 60, 0.06);
  color: var(--c-hot);
  font-size: 13.5px;
}
.pp-actions {
  display: flex;
  justify-content: center;
  gap: 14px;
}
.pp-btn {
  min-width: 150px;
  height: 42px;
  padding: 0 26px;
  border: 0;
  border-radius: var(--r-sm);
  background: var(--c-accent);
  color: #fff;
  font-family: inherit;
  font-size: 14.5px;
  font-weight: 600;
  line-height: 42px;
  text-align: center;
  text-decoration: none;
  cursor: pointer;
}
.pp-btn:hover {
  background: var(--c-accent-dark);
}
.pp-btn.is-ghost {
  border: 1px solid var(--c-line);
  background: transparent;
  color: var(--c-muted);
}
.pp-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
@media (max-width: 760px) {
  .pp-row,
  .pp-row--2,
  .pp-row--2 .pp-field {
    flex-direction: column;
    gap: 6px;
  }
  .pp-row--2 {
    grid-template-columns: 1fr;
  }
  .pp-label {
    padding-top: 0;
    text-align: left;
  }
}
.pp-row--3 {
  display: flex;
  gap: 12px;
}
.pp-row--3 .pp-field {
  flex: 1;
}
.pp-files {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.pp-file {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
}
.pp-file__type {
  background: var(--c-hot-soft);
  color: var(--c-hot);
  border-radius: var(--r-xs);
  padding: 1px 7px;
  font-size: 12.5px;
}
.pp-file a {
  color: var(--c-accent-dark);
}
.pp-file button {
  border: 0;
  background: none;
  color: var(--c-hot);
  cursor: pointer;
  font-size: 12.5px;
}
.pp-file__add {
  width: fit-content;
  cursor: pointer;
}
.pp-contact__pub {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--c-accent-dark);
  white-space: nowrap;
  font-size: 12.5px;
}
.pp-items {
  flex: 1 1 auto;
  min-width: 0;
}
.pp-item {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 104px minmax(0, 1fr) minmax(0, 1.3fr) 34px;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}
.pp-item--hd {
  margin-bottom: 6px;
  color: var(--c-muted);
  font-size: 12.5px;
}
.pp-item--hd span {
  padding-left: 2px;
}
.pp-item__del {
  height: 38px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}
.pp-item__del:hover:not(:disabled) {
  border-color: var(--c-hot);
  color: var(--c-hot);
}
.pp-item__del:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.pp-items__ft {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 10px;
}
.pp-items__tip {
  color: var(--c-label);
  font-size: 12.5px;
}
.pp-mask {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(17, 24, 39, 0.45);
}
.pp-dialog {
  width: min(560px, calc(100vw - 32px));
  padding: 20px 22px;
  border-radius: var(--r-md);
  background: var(--c-card);
  box-shadow: var(--sh-lg);
}
.pp-dialog__ttl {
  margin: 0 0 8px;
  font-size: 16px;
}
.pp-dialog__tip {
  margin: 0 0 10px;
  color: var(--c-muted);
  font-size: 12.5px;
  line-height: 1.7;
}
.pp-dialog__ta {
  width: 100%;
  height: 160px;
  padding: 10px 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.7;
  resize: vertical;
  outline: none;
}
.pp-dialog__ta:focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(10, 111, 214, 0.1);
}
.pp-dialog__ft {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 14px;
}
.pp-dialog__err {
  margin: 8px 0 0;
  color: var(--c-hot);
  font-size: 13px;
}
@media (max-width: 720px) {
  .pp-item {
    grid-template-columns: 1fr 1fr;
  }
  .pp-item--hd {
    display: none;
  }
}
</style>
