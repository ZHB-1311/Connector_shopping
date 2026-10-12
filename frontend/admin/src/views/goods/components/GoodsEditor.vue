<template>
  <el-dialog :model-value="modelValue" :title="mode === 'edit' ? '编辑商品' : '新增商品'" width="1120px"
    top="4vh" destroy-on-close @update:model-value="(v) => emit('update:modelValue', v)">
    <el-form ref="formRef" v-loading="loading" :model="form" label-width="110px" :rules="rules">
      <!-- 顶部锚点导航：点击滚动到对应分区，滚动时高亮当前分区 -->
      <div class="ed-nav">
        <button v-for="s in sections" :key="s.name" type="button" class="ed-nav__item"
          :class="{ active: activeSec === s.name }" @click="scrollTo(s.name)">{{ s.label }}</button>
      </div>
      <!-- 所有信息在一页内平铺展示，仅此容器内滚动 -->
      <div ref="bodyRef" class="ed-body" @scroll.passive="onScroll">
        <!-- 基础信息 -->
        <section ref="secBase" class="ed-sec">
          <div class="ed-sec__title">基础信息</div>
          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item label="商品类型">
                <el-select v-model="form.type" style="width:100%">
                  <el-option label="实物" :value="1" />
                  <el-option label="虚拟" :value="2" />
                  <el-option label="卡密" :value="3" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商品名" prop="name"><el-input v-model="form.name" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="副标题"><el-input v-model="form.sub_name" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="SKU"><el-input v-model="form.sku" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="料号(盖楼码)"><el-input v-model="form.glm" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="原厂SKU"><el-input v-model="form.osku" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="商品编号"><el-input v-model="form.spu" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="品牌">
                <el-select v-model="form.brand_id" filterable clearable style="width:100%">
                  <el-option v-for="b in base.brands" :key="b.id" :label="b.name" :value="b.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="单位"><el-input v-model="form.unit" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="品牌属地">
                <el-select v-model="form.shudi" style="width:100%">
                  <el-option label="国际" :value="1" />
                  <el-option label="中国大陆" :value="2" />
                  <el-option label="中国台湾" :value="3" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="所属商户"><el-input-number v-model="form.seller_id" :controls="false" :min="0" style="width:100%" /></el-form-item>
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
              <el-form-item label="浏览量"><el-input-number v-model="form.views" :controls="false" :min="0" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="起订量"><el-input-number v-model="form.moq" :controls="false" :min="0" style="width:100%" /></el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="生产起订量"><el-input-number v-model="form.scmoq" :controls="false" :min="0" style="width:100%" /></el-form-item>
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
              <el-form-item label="是否真实品牌">
                <el-select v-model="form.isbrand" style="width:100%">
                  <el-option label="是" :value="1" />
                  <el-option label="否" :value="0" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否现款">
                <el-select v-model="form.isxian" style="width:100%">
                  <el-option label="是" :value="1" />
                  <el-option label="否" :value="0" />
                </el-select>
              </el-form-item>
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
                <FileListUploader v-model="form.img3dlist" :accept="ATTACH_ACCEPT" tip="上传图片/工程图" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="视频地址"><el-input v-model="form.video_src" /></el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="替代料号">
                <el-input v-model="form.rsku" type="textarea" :rows="3" placeholder="每行一个替代料号" />
              </el-form-item>
            </el-col>
          </el-row>
        </section>

        <!-- 规格 -->
        <section ref="secSpec" class="ed-sec">
          <div class="ed-sec__title">规格</div>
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
        </section>

        <!-- 参数 -->
        <section ref="secAttr" class="ed-sec">
          <div class="ed-sec__title">参数</div>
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
        </section>

        <!-- 图片/附件 -->
        <section ref="secFiles" class="ed-sec">
          <div class="ed-sec__title">图片/附件</div>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item label="产品logo图片"><FileUploader v-model="form.logoimg" tip="上传图片" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="2D图"><FileUploader v-model="form.img2d" :accept="ATTACH_ACCEPT" tip="上传文件" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="3D图"><FileUploader v-model="form.img3d" :accept="ATTACH_ACCEPT" tip="上传文件" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="完整SGS图"><FileUploader v-model="form.sgsimg" :accept="ATTACH_ACCEPT" tip="上传文件" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="完整承诺图"><FileUploader v-model="form.comimg" :accept="ATTACH_ACCEPT" tip="上传文件" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="PDF工程图"><FileUploader v-model="form.epdf" accept=".pdf" tip="上传PDF" /></el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="PDF产品图"><FileUploader v-model="form.ppdf" accept=".pdf" tip="上传PDF" /></el-form-item>
            </el-col>
          </el-row>
        </section>

        <!-- 价格 -->
        <section ref="secPrice" class="ed-sec">
          <div class="ed-sec__title">价格</div>
          <el-form-item label="批量价格">
            <div>
              <el-table :data="form.listprice" size="small" border style="width:520px">
                <el-table-column prop="num" label="数量" width="100" />
                <el-table-column label="价格" width="160">
                  <template #default="{ row }">
                    <el-input v-model="row.price" size="small" />
                  </template>
                </el-table-column>
              </el-table>
              <el-button link type="primary" style="margin-top:6px" @click="recalcListprice">按售价/最高价重算</el-button>
            </div>
          </el-form-item>
          <el-form-item label="多PIN位管理">
            <div style="width:100%">
              <el-table :data="form.pin" size="small" border>
                <el-table-column label="名称" width="120">
                  <template #default="{ row }"><el-input v-model="row.name" size="small" /></template>
                </el-table-column>
                <el-table-column label="编号" width="180">
                  <template #default="{ row }"><el-input v-model="row.no" size="small" /></template>
                </el-table-column>
                <el-table-column v-for="(t, ti) in pinTiers" :key="ti" :label="t">
                  <template #default="{ row }">
                    <el-input v-model="row.attr[ti].price" size="small" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="70">
                  <template #default="{ $index }">
                    <el-button link type="danger" @click="form.pin.splice($index, 1)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
              <el-button link type="primary" style="margin-top:6px" @click="addPin">+ 添加PIN</el-button>
            </div>
          </el-form-item>
        </section>

        <!-- 详情 -->
        <section ref="secDetail" class="ed-sec">
          <div class="ed-sec__title">详情</div>
          <el-form-item label="商品详情">
            <el-input v-model="form.content" type="textarea" :rows="16"
              placeholder="支持 HTML 内容" />
          </el-form-item>
        </section>

        <!-- 物流 -->
        <section ref="secExpress" class="ed-sec">
          <div class="ed-sec__title">物流</div>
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
        </section>

        <!-- 其他 -->
        <section ref="secOther" class="ed-sec">
          <div class="ed-sec__title">其他</div>
          <el-row :gutter="16">
            <el-col v-for="f in flagFields" :key="f.key" :span="12">
              <el-form-item :label="f.label">
                <el-select v-model="form[f.key]" style="width:100%">
                  <el-option label="是" :value="1" />
                  <el-option label="否" :value="2" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col v-for="f in zeroFlagFields" :key="f.key" :span="12">
              <el-form-item :label="f.label">
                <el-select v-model="form[f.key]" style="width:100%">
                  <el-option label="是" :value="1" />
                  <el-option label="否" :value="0" />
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
        </section>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { toFormBody } from '@/utils/formBody'
import ImageUploader from '@/components/ImageUploader.vue'
import FileUploader from '@/components/FileUploader.vue'
import FileListUploader from '@/components/FileListUploader.vue'

// 「图片/附件」类字段可上传的类型，与后端 app/admin/config/images.php 的 ext ∪ files 白名单保持一致
const ATTACH_ACCEPT = 'image/*,.pdf,.dwg,.dxf,.igs,.iges,.stp,.step,.stl,.obj,.3mf,.x_t,.sldprt,.sldasm,'
  + '.zip,.rar,.7z,.doc,.docx,.xls,.xlsx'

// 商品新增/编辑编辑器：基础信息 / 规格 / 参数 / 图片附件 / 价格 / 详情 / 物流 / 其他。
// 对接 /admin/goods/add|edit（GET 取参数、POST 提交）与 /admin/goodsRule/edit。
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  row: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'saved'])

// 单页平铺：顶部锚点导航 + 内容区滚动定位
const sections = [
  { name: 'base', label: '基础信息' },
  { name: 'spec', label: '规格' },
  { name: 'attr', label: '参数' },
  { name: 'files', label: '图片/附件' },
  { name: 'price', label: '价格' },
  { name: 'detail', label: '详情' },
  { name: 'express', label: '物流' },
  { name: 'other', label: '其他' }
]
const activeSec = ref('base')
const bodyRef = ref()
const secBase = ref(); const secSpec = ref(); const secAttr = ref(); const secFiles = ref()
const secPrice = ref(); const secDetail = ref(); const secExpress = ref(); const secOther = ref()
const secRefs = { base: secBase, spec: secSpec, attr: secAttr, files: secFiles, price: secPrice, detail: secDetail, express: secExpress, other: secOther }

function scrollTo(name) {
  const el = secRefs[name]?.value
  if (!el || !bodyRef.value) return
  activeSec.value = name
  bodyRef.value.scrollTo({ top: Math.max(0, el.offsetTop - 6), behavior: 'smooth' })
}

function onScroll() {
  const box = bodyRef.value
  if (!box) return
  const top = box.scrollTop
  let cur = sections[0].name
  for (const s of sections) {
    const el = secRefs[s.name]?.value
    if (el && el.offsetTop - 12 <= top) cur = s.name
  }
  activeSec.value = cur
}

const loading = ref(false)
const saving = ref(false)
const mode = ref('add')
const formRef = ref()
const base = reactive({ rule: [], cate: [], brands: [], attr: [], label: [], tpl: [], price1: 1, price100: 1, price1000: 1, price10000: 1 })
const ruleDetail = ref(null)
const ruleDetail1 = ref(null)
const attrRows = ref([])

const cascaderProps = { value: 'id', label: 'name', children: 'children', multiple: true, checkStrictly: true, emitPath: true }
const tiers = [['10+', 10], ['100+', 100], ['1000+', 1000], ['10000+', 10000]]
const pinTiers = tiers.map(([num]) => num)

const form = reactive({
  id: null, type: 1,
  name: '', sub_name: '', sku: '', osku: '', glm: '', spu: '', brand_id: '',
  cate_path: [], unit: 'PCS', shudi: 1,
  price: 0, highest_price: 0, cost_price: 0, original_price: 0,
  stock: 0, sales: 0, views: 0, moq: 0, scmoq: 0, weight: 0, volume: 0, zhekou: 1,
  bzs: '', bzdw: '', bzfs: '', caizhi: '',
  video_src: '', is_show: 1, seller_id: 0, rsku: '',
  isbrand: 0, isxian: 0,
  slider_image: [], img3dlist: [],
  logoimg: '', epdf: '', ppdf: '', img2d: '', img3d: '', sgsimg: '', comimg: '',
  gid: 0, content: '',
  freight: 0, postage: 0, shipping_tpl_id: '',
  seo_title: '', seo_keywords: '', seo_desc: '',
  is_hot: 2, is_recommend: 2, is_new: 2, is_free: 0, is_discount: 0, label_id: '',
  attr_tpl_id: '',
  listprice: [], pin: []
})

const rules = {
  name: [{ required: true, message: '请输入商品名', trigger: 'blur' }],
  cate_path: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const flagFields = [
  { key: 'is_hot', label: '热门' },
  { key: 'is_recommend', label: '推荐' },
  { key: 'is_new', label: '新品' }
]
const zeroFlagFields = [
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

function parseRsku(v) {
  if (!v) return ''
  return String(v).replace(/^\|/, '').replace(/\|$/, '').split('|').join('\n')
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
    id: info.id, type: Number(info.type || 1),
    name: info.name || '', sub_name: info.sub_name || '', sku: info.sku || '',
    osku: info.osku || '', glm: info.glm || '', spu: info.spu || '', brand_id: info.brand_id || '',
    cate_path: [], unit: info.unit || 'PCS', shudi: Number(info.shudi || 1),
    price: Number(info.price || 0), highest_price: Number(info.highest_price || 0),
    cost_price: Number(info.cost_price || 0), original_price: Number(info.original_price || 0),
    stock: Number(info.stock || 0), sales: Number(info.sales || 0), views: Number(info.views || 0),
    moq: Number(info.moq || 0), scmoq: Number(info.scmoq || 0),
    weight: Number(info.weight || 0), volume: Number(info.volume || 0), zhekou: Number(info.zhekou || 1),
    bzs: info.bzs || '', bzdw: info.bzdw || '', bzfs: info.bzfs || '', caizhi: info.caizhi || '',
    video_src: info.video_src || '', is_show: Number(info.is_show || 2), seller_id: Number(info.seller_id || 0),
    rsku: parseRsku(info.rsku),
    isbrand: Number(info.isbrand || 0), isxian: Number(info.isxian || 0),
    slider_image: jsonParse(info.slider_image, []), img3dlist: jsonParse(info.img3dlist, []),
    logoimg: info.logoimg || '', epdf: info.epdf || '', ppdf: info.ppdf || '',
    img2d: info.img2d || '', img3d: info.img3d || '', sgsimg: info.sgsimg || '', comimg: info.comimg || '',
    gid: Number(info.gid || 0), content: '',
    freight: Number(info.freight || 0), postage: Number(info.postage || 0),
    shipping_tpl_id: info.shipping_tpl_id || '',
    seo_title: info.seo_title || '', seo_keywords: info.seo_keywords || '', seo_desc: info.seo_desc || '',
    is_hot: Number(info.is_hot ?? 2), is_recommend: Number(info.is_recommend ?? 2),
    is_new: Number(info.is_new ?? 2), is_free: Number(info.is_free || 0),
    is_discount: Number(info.is_discount || 0), label_id: info.label_id || '',
    attr_tpl_id: '',
    listprice: jsonParse(info.listprice, []),
    pin: jsonParse(info.pin, [])
  })
  if (!form.listprice.length) form.listprice = defaultListprice()
  form.pin = form.pin.map((p) => ({
    name: p.name ?? '', no: p.no ?? '',
    attr: tiers.map(([num], i) => ({ num, price: String((p.attr || [])[i]?.price ?? '') }))
  }))
}

function defaultListprice() {
  return tiers.map(([num, number]) => ({ num, number, price: '0' }))
}

async function open() {
  loading.value = true
  mode.value = props.row ? 'edit' : 'add'
  activeSec.value = 'base'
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
      fillForm({ is_show: 1, unit: 'PCS', shudi: 1 })
    }
  } catch (e) { /* ignore */ } finally {
    loading.value = false
    nextTick(() => { if (bodyRef.value) bodyRef.value.scrollTop = 0 })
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

function recalcListprice() {
  form.listprice = ladder()
}

function addPin() {
  form.pin.push({ name: '', no: '', attr: tiers.map(([num]) => ({ num, price: '' })) })
}

async function submit() {
  try { await formRef.value.validate() } catch (e) { return }
  saving.value = true
  try {
    const payload = {
      type: form.type,
      name: form.name, sub_name: form.sub_name, sku: form.sku, osku: form.osku, glm: form.glm, spu: form.spu,
      brand_id: form.brand_id || 0,
      cate_id: form.cate_path,
      unit: form.unit, shudi: form.shudi,
      price: form.price, highest_price: form.highest_price,
      cost_price: form.cost_price, original_price: form.original_price,
      stock: form.stock, sales: form.sales, views: form.views, moq: form.moq, scmoq: form.scmoq,
      weight: form.weight, volume: form.volume, zhekou: form.zhekou,
      bzs: form.bzs, bzdw: form.bzdw, bzfs: form.bzfs, caizhi: form.caizhi,
      video_src: form.video_src, is_show: form.is_show, seller_id: form.seller_id,
      rsku: form.rsku,
      isbrand: form.isbrand, isxian: form.isxian,
      slider_image: form.slider_image, img3dlist: form.img3dlist,
      logoimg: form.logoimg, epdf: form.epdf, ppdf: form.ppdf,
      img2d: form.img2d, img3d: form.img3d, sgsimg: form.sgsimg, comimg: form.comimg,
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
      listprice: form.listprice,
      pin: form.pin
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

/* 顶部锚点导航 */
.ed-nav {
  position: sticky; top: 0; z-index: 2;
  display: flex; flex-wrap: wrap; gap: 6px;
  padding: 6px 0 10px; margin-bottom: 6px;
  background: #fff; border-bottom: 1px solid #ebeef5;
}
.ed-nav__item {
  border: 1px solid #dcdfe6; background: #fff; color: #606266;
  border-radius: 4px; padding: 5px 12px; font-size: 13px; cursor: pointer;
  transition: all .15s;
}
.ed-nav__item:hover { color: var(--el-color-primary); border-color: var(--el-color-primary); }
.ed-nav__item.active { background: var(--el-color-primary); border-color: var(--el-color-primary); color: #fff; }

/* 单页滚动容器 */
.ed-body { position: relative; max-height: 66vh; overflow-y: auto; padding-right: 10px; }
.ed-sec { padding-bottom: 8px; border-bottom: 1px dashed #ebeef5; margin-bottom: 14px; }
.ed-sec:last-child { border-bottom: 0; margin-bottom: 0; }
.ed-sec__title {
  font-size: 14px; font-weight: 600; color: #303133;
  margin: 4px 0 12px; padding-left: 8px; border-left: 3px solid var(--el-color-primary);
}
</style>
