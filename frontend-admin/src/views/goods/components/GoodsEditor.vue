<template>
  <el-dialog :model-value="modelValue" :title="mode === 'edit' ? '编辑商品' : '新增商品'" width="900px"
    top="5vh" destroy-on-close @update:model-value="(v) => emit('update:modelValue', v)">
    <el-form ref="formRef" v-loading="loading" :model="form" label-width="96px" :rules="rules">
      <el-tabs v-model="tab">
        <!-- 基础信息 -->
        <el-tab-pane label="基础信息" name="base">
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="商品名" prop="name"><el-input v-model="form.name" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="副标题"><el-input v-model="form.sub_name" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="SKU"><el-input v-model="form.sku" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="料号"><el-input v-model="form.glm" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="原厂SKU"><el-input v-model="form.osku" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="品牌">
                <el-select v-model="form.brand_id" filterable clearable style="width:100%">
                  <el-option v-for="b in base.brands" :key="b.id" :label="b.name" :value="b.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="所属分类" prop="cate_path">
                <el-cascader v-model="form.cate_path" :options="base.cate" :props="cascaderProps"
                  style="width:100%" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="售价"><el-input-number v-model="form.price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="历史最高价"><el-input-number v-model="form.highest_price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="成本价"><el-input-number v-model="form.cost_price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="原价"><el-input-number v-model="form.original_price" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="库存"><el-input-number v-model="form.stock" :controls="false" :min="0" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="销量"><el-input-number v-model="form.sales" :controls="false" :min="0" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="起订量"><el-input-number v-model="form.moq" :controls="false" :min="0" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="重量(kg)"><el-input-number v-model="form.weight" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="体积"><el-input-number v-model="form.volume" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="折扣率"><el-input-number v-model="form.zhekou" :controls="false" :min="0" :precision="2" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="包装方式"><el-input v-model="form.bzfs" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="材质"><el-input v-model="form.caizhi" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="包装数量"><el-input v-model="form.bzs" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="包装单位"><el-input v-model="form.bzdw" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="所属商户"><el-input-number v-model="form.seller_id" :controls="false" :min="0" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="状态">
                <el-select v-model="form.is_show" style="width:100%">
                  <el-option label="上架" :value="1" />
                  <el-option label="下架" :value="2" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="商品图">
                <ImageUploader v-model="form.slider_image" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="3D图集">
                <ImageUploader v-model="form.img3dlist" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="视频地址"><el-input v-model="form.video_src" /></el-form-item>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 规格 -->
        <el-tab-pane label="规格" name="spec">
          <el-form-item label="规格模板">
            <el-select v-model="form.gid" filterable clearable style="width:320px" @change="onGidChange">
              <el-option v-for="r in base.rule" :key="r.id" :label="r.name || ('模板#' + r.id)" :value="r.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="规格值">
            <el-select v-model="selectedRuleIds" multiple filterable clearable style="width:100%"
              placeholder="选择规格值">
              <el-option v-for="v in ruleValueOptions" :key="v.id" :label="v.name" :value="v.id" />
            </el-select>
          </el-form-item>
          <el-alert v-if="!form.gid" type="info" :closable="false" title="未选择规格模板" />
        </el-tab-pane>

        <!-- 参数 -->
        <el-tab-pane label="参数" name="attr">
          <el-form-item label="参数模板">
            <el-select v-model="form.attr_tpl_id" filterable clearable style="width:320px" @change="onAttrTplChange">
              <el-option v-for="a in base.attr" :key="a.id" :label="a.name" :value="a.id" />
            </el-select>
          </el-form-item>
          <div v-for="(row, i) in attrRows" :key="i" class="attr-row">
            <el-input v-model="row.name" placeholder="参数名" style="width:220px" />
            <el-input v-model="row.value" placeholder="参数值" style="width:320px" />
            <el-button link type="danger" @click="attrRows.splice(i, 1)">删除</el-button>
          </div>
          <el-button link type="primary" @click="attrRows.push({ name: '', value: '' })">+ 添加参数</el-button>
        </el-tab-pane>

        <!-- 详情 -->
        <el-tab-pane label="详情" name="detail">
          <el-form-item label="商品详情">
            <el-input v-model="form.content" type="textarea" :rows="16"
              placeholder="支持 HTML 内容" />
          </el-form-item>
        </el-tab-pane>

        <!-- 物流 -->
        <el-tab-pane label="物流" name="express">
          <el-form-item label="运费">
            <el-radio-group v-model="form.freight">
              <el-radio :value="0">包邮</el-radio>
              <el-radio :value="1">自定义</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item v-if="Number(form.freight) === 1" label="邮费">
            <el-input-number v-model="form.postage" :controls="false" :min="0" :precision="2" style="width:200px" />
          </el-form-item>
          <el-form-item label="运费模板">
            <el-select v-model="form.shipping_tpl_id" clearable style="width:320px">
              <el-option v-for="t in base.tpl" :key="t.id" :label="t.name" :value="t.id" />
            </el-select>
          </el-form-item>
        </el-tab-pane>

        <!-- 其他 -->
        <el-tab-pane label="其他" name="other">
          <el-row :gutter="16">
            <el-col v-for="f in yesNoFields" :key="f.key" :span="12">
              <el-form-item :label="f.label">
                <el-select v-model="form[f.key]" style="width:100%">
                  <el-option label="是" :value="1" />
                  <el-option label="否" :value="2" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="用户标签">
                <el-select v-model="form.label_id" clearable style="width:100%">
                  <el-option v-for="l in base.label" :key="l.value" :label="l.name" :value="l.value" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24"><el-form-item label="SEO标题"><el-input v-model="form.seo_title" /></el-form-item></el-col>
            <el-col :span="24"><el-form-item label="SEO关键词"><el-input v-model="form.seo_keywords" /></el-form-item></el-col>
            <el-col :span="24"><el-form-item label="SEO描述"><el-input v-model="form.seo_desc" type="textarea" :rows="3" /></el-form-item></el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { toFormBody } from '@/utils/formBody'
import ImageUploader from '@/components/ImageUploader.vue'

// 商品新增/编辑编辑器：基础信息 / 规格 / 参数 / 详情 / 物流 / 其他。
// 对接 /admin/goods/add|edit（GET 取参数、POST 提交）与 /admin/goodsRule/edit。
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  row: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])

const tab = ref('base')
const loading = ref(false)
const saving = ref(false)
const mode = ref('add')
const formRef = ref()
const base = reactive({ rule: [], cate: [], brands: [], attr: [], label: [], tpl: [], price1: 1, price100: 1, price1000: 1, price10000: 1 })
const ruleDetail = ref(null)
const ruleDetail1 = ref(null)
const attrRows = ref([])

const cascaderProps = { value: 'id', label: 'name', children: 'children', multiple: true, checkStrictly: true, emitPath: true }

const form = reactive({
  id: null, type: 1,
  name: '', sub_name: '', sku: '', osku: '', glm: '', brand_id: '',
  cate_path: [],
  price: 0, highest_price: 0, cost_price: 0, original_price: 0,
  stock: 0, sales: 0, moq: 0, weight: 0, volume: 0, zhekou: 1,
  bzs: '', bzdw: '', bzfs: '', caizhi: '',
  video_src: '', is_show: 1, seller_id: 0,
  slider_image: [], img3dlist: [],
  gid: 0, content: '',
  freight: 0, postage: 0, shipping_tpl_id: '',
  seo_title: '', seo_keywords: '', seo_desc: '',
  is_hot: 2, is_recommend: 2, is_new: 2, is_free: 2, is_discount: 2, label_id: '',
  attr_tpl_id: ''
})

const rules = {
  name: [{ required: true, message: '请输入商品名', trigger: 'blur' }],
  cate_path: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const yesNoFields = [
  { key: 'is_hot', label: '热门' },
  { key: 'is_recommend', label: '推荐' },
  { key: 'is_new', label: '新品' },
  { key: 'is_free', label: '免运费' },
  { key: 'is_discount', label: '参与折扣' }
]

const ruleValueOptions = computed(() => {
  const out = []
  for (const detail of [ruleDetail.value, ruleDetail1.value]) {
    for (const it of (detail?.items || [])) {
      for (const v of (it.values || [])) out.push({ id: v.id, name: `${it.title}: ${v.value}` })
    }
  }
  // 兜底：已选值若不在模板项里（如子类模板/历史数据），用其自带名称补一个选项
  for (const r of selectedRules.value) {
    if (r.id && !out.some((o) => o.id === r.id)) out.push({ id: r.id, name: r.name || String(r.id) })
  }
  return out
})

const selectedRuleIds = computed({
  get: () => selectedRules.value.map((r) => r.id),
  set: (ids) => {
    selectedRules.value = (ids || []).map((id) => {
      const opt = ruleValueOptions.value.find((o) => o.id === id)
      return { id, name: opt ? opt.name : '' }
    })
  }
})
const selectedRules = ref([])

function jsonParse(v, fallback) {
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v) {
    try { const p = JSON.parse(v); return p ?? fallback } catch (e) { return fallback }
  }
  return fallback
}

async function loadBase() {
  const res = mode.value === 'edit'
    ? await request.get('/admin/goods/edit', { params: { id: props.row?.id } })
    : await request.get('/admin/goods/add')
  Object.assign(base, {
    rule: res.rule || [], cate: res.cate || [], brands: res.brands || [],
    attr: res.attr || [], label: res.label || [], tpl: res.tpl || [],
    price1: res.price1 ?? 1, price100: res.price100 ?? 1,
    price1000: res.price1000 ?? 1, price10000: res.price10000 ?? 1
  })
  return res
}

function fillForm(info) {
  Object.assign(form, {
    id: info.id, type: 1,
    name: info.name || '', sub_name: info.sub_name || '', sku: info.sku || '',
    osku: info.osku || '', glm: info.glm || '', brand_id: info.brand_id || '',
    cate_path: [],
    price: Number(info.price || 0), highest_price: Number(info.highest_price || 0),
    cost_price: Number(info.cost_price || 0), original_price: Number(info.original_price || 0),
    stock: Number(info.stock || 0), sales: Number(info.sales || 0), moq: Number(info.moq || 0),
    weight: Number(info.weight || 0), volume: Number(info.volume || 0), zhekou: Number(info.zhekou || 1),
    bzs: info.bzs || '', bzdw: info.bzdw || '', bzfs: info.bzfs || '', caizhi: info.caizhi || '',
    video_src: info.video_src || '', is_show: Number(info.is_show || 2), seller_id: Number(info.seller_id || 0),
    slider_image: jsonParse(info.slider_image, []), img3dlist: jsonParse(info.img3dlist, []),
    gid: Number(info.gid || 0), content: '',
    freight: Number(info.freight || 0), postage: Number(info.postage || 0),
    shipping_tpl_id: info.shipping_tpl_id || '',
    seo_title: info.seo_title || '', seo_keywords: info.seo_keywords || '', seo_desc: info.seo_desc || '',
    is_hot: Number(info.is_hot || 2), is_recommend: Number(info.is_recommend || 2),
    is_new: Number(info.is_new || 2), is_free: Number(info.is_free || 2),
    is_discount: Number(info.is_discount || 2), label_id: info.label_id || '',
    attr_tpl_id: ''
  })
}

async function open() {
  loading.value = true
  mode.value = props.row ? 'edit' : 'add'
  tab.value = 'base'
  selectedRules.value = []
  attrRows.value = []
  ruleDetail.value = null
  ruleDetail1.value = null
  try {
    const res = await loadBase()
    if (mode.value === 'edit') {
      const info = res.info || {}
      fillForm(info)
      form.cate_path = res.goods_cate || []
      form.content = res.content?.content || ''
      attrRows.value = (res.attrData || []).map((r) => ({ name: r.name, value: r.value }))
      selectedRules.value = (res.ids || []).map((r) => ({ id: r.id, name: r.name }))
      ruleDetail.value = res.ruleData?.items ? res.ruleData : null
      ruleDetail1.value = res.ruleData1?.items ? res.ruleData1 : null
      if (!ruleDetail.value && form.gid) await fetchRuleDetail(form.gid)
    } else {
      fillForm({ is_show: 1 })
    }
  } catch (e) { /* ignore */ } finally {
    loading.value = false
  }
}

async function fetchRuleDetail(gid) {
  if (!gid) { ruleDetail.value = null; return }
  try {
    const res = await request.get('/admin/goodsRule/edit', { params: { id: gid } })
    ruleDetail.value = res && res.items ? res : null
  } catch (e) { ruleDetail.value = null }
}

function onGidChange(gid) {
  selectedRules.value = []
  ruleDetail1.value = null
  fetchRuleDetail(gid)
}

function onAttrTplChange(id) {
  const tpl = (base.attr || []).find((a) => a.id === id)
  const val = tpl?.value || {}
  const items = val.item || []
  const values = val.value || []
  attrRows.value = items.map((n, i) => ({ name: n, value: values[i] ?? '' }))
}

function ladder() {
  const tiers = [['10+', 10], ['100+', 100], ['1000+', 1000], ['10000+', 10000]]
  const p = Number(form.price) || 0
  const h = Number(form.highest_price) || 0
  if (h > 0) {
    const bp = Math.round((h / 2.2) * 100) / 100
    const e = bp > 0.5 ? 2 : 3
    const mult = [2.5, 2.4, 2.3]
    return tiers.map(([num, n], i) => ({
      num, number: n,
      price: i === 3 ? String(h) : String(Number((bp * mult[i]).toFixed(e)))
    }))
  }
  const mult = [base.price1, base.price100, base.price1000, base.price10000]
  return tiers.map(([num, n], i) => ({ num, number: n, price: String(Number((p * (mult[i] ?? 1)).toFixed(3))) }))
}

async function submit() {
  try { await formRef.value.validate() } catch (e) { return }
  saving.value = true
  try {
    const payload = {
      type: 1,
      name: form.name, sub_name: form.sub_name, sku: form.sku, osku: form.osku, glm: form.glm,
      brand_id: form.brand_id || 0,
      cate_id: form.cate_path,
      price: form.price, highest_price: form.highest_price,
      cost_price: form.cost_price, original_price: form.original_price,
      stock: form.stock, sales: form.sales, moq: form.moq,
      weight: form.weight, volume: form.volume, zhekou: form.zhekou,
      bzs: form.bzs, bzdw: form.bzdw, bzfs: form.bzfs, caizhi: form.caizhi,
      video_src: form.video_src, is_show: form.is_show, seller_id: form.seller_id,
      slider_image: form.slider_image, img3dlist: form.img3dlist,
      gid: form.gid || 0,
      rule_ids: selectedRules.value.length ? selectedRules.value : [{ id: '', name: '' }],
      content: form.content,
      freight: form.freight, postage: form.postage, shipping_tpl_id: form.shipping_tpl_id || 0,
      seo_title: form.seo_title, seo_keywords: form.seo_keywords, seo_desc: form.seo_desc,
      is_hot: form.is_hot, is_recommend: form.is_recommend, is_new: form.is_new,
      is_free: form.is_free, is_discount: form.is_discount, label_id: form.label_id,
      attr_tpl_id: form.attr_tpl_id || '',
      attr_item: attrRows.value.map((r) => r.name),
      attr_value: attrRows.value.map((r) => r.value),
      listprice: ladder()
    }
    const url = mode.value === 'edit' ? '/admin/goods/edit' : '/admin/goods/add'
    if (mode.value === 'edit') payload.id = form.id
    await request.post(url, toFormBody(payload))
    ElMessage.success(mode.value === 'edit' ? '保存成功' : '新增成功')
    emit('update:modelValue', false)
    emit('saved')
  } catch (e) { /* 拦截器已提示 */ } finally {
    saving.value = false
  }
}

watch(() => props.modelValue, (v) => { if (v) open() })
</script>

<style scoped>
.attr-row { display: flex; gap: 8px; align-items: center; margin-bottom: 8px; }
</style>
