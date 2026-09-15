<template>
  <div class="poster-page">
    <!-- 大图预览 -->
    <el-dialog v-model="previewVisible" title="海报预览" width="72%" top="4vh" append-to-body>
      <div class="preview-holder" v-html="previewHtml"></div>
    </el-dialog>

    <!-- 价格编辑 -->
    <el-dialog v-model="priceDialog" title="编辑产品价格" width="420px" append-to-body>
      <el-form label-width="80px">
        <el-form-item label="产品名称">{{ editProduct.name }}</el-form-item>
        <el-form-item label="SKU">{{ editProduct.sku }}</el-form-item>
        <el-form-item label="价格">
          <el-input-number v-model="editProduct.price" :min="0" :precision="2" :step="0.01" controls-position="right" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="priceDialog = false">取消</el-button>
        <el-button type="primary" @click="savePriceEdit">确认</el-button>
      </template>
    </el-dialog>

    <el-row :gutter="16">
      <el-col :span="15">
        <el-card shadow="never" class="config-card">
          <el-tabs v-model="activeTab">
            <el-tab-pane label="产品选择" name="products">
              <el-form label-width="86px" label-position="left">
                <el-form-item label="一级分类">
                  <el-select v-model="categoryL1" placeholder="请选择一级分类" clearable style="width: 100%" @change="onCategoryL1">
                    <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
                  </el-select>
                </el-form-item>
                <el-form-item v-if="subCategories.length" label="子分类">
                  <el-select v-model="categoryL2" placeholder="（当前一级分类）" clearable style="width: 100%" @change="handleCategoryChange">
                    <el-option v-for="c in subCategories" :key="c.id" :label="c.name" :value="c.id" />
                  </el-select>
                </el-form-item>
                <el-form-item label="按供应商">
                  <el-select v-model="sellerId" placeholder="请选择供应商" clearable filterable style="width: 100%" @change="handleSellerChange">
                    <el-option v-for="s in seller" :key="s.id" :label="s.name" :value="s.id" />
                  </el-select>
                </el-form-item>
                <el-form-item label="每页数量">
                  <el-input-number v-model="pageSize" :min="1" :max="200" controls-position="right" />
                  <el-button style="margin-left: 10px" @click="fetchAllProducts()">获取所有产品</el-button>
                </el-form-item>
                <el-form-item label="标题">
                  <el-input v-model="cuname" placeholder="默认「海报产品」" style="width: 260px" />
                </el-form-item>
                <el-form-item label="价格显示">
                  <el-radio-group v-model="price">
                    <el-radio-button :value="1">不显示</el-radio-button>
                    <el-radio-button :value="3">模式一</el-radio-button>
                    <el-radio-button :value="2">模式二</el-radio-button>
                  </el-radio-group>
                </el-form-item>
              </el-form>

              <div v-if="categoryProducts.length" class="product-panel">
                <div class="panel-head">
                  <span>选择产品</span>
                  <span class="sub">已选 {{ selectedProducts.length }}</span>
                </div>
                <div class="product-grid">
                  <div
                    v-for="p in currentPageProducts"
                    :key="p.id"
                    class="product-card"
                    :class="{ selected: isProductSelected(p) }"
                    @click="toggleProductSelection(p)"
                  >
                    <div class="product-image"><img :src="p.image || ''" :alt="p.name" /></div>
                    <div class="product-name">{{ p.name }}</div>
                    <div class="product-sku">SKU: {{ p.sku }}</div>
                    <div v-if="price !== 1" class="product-price">
                      <span>￥{{ p.price || 0 }}</span>
                      <a class="edit-link" @click.stop="openPriceEditor(p)">编辑</a>
                    </div>
                    <i class="remove" @click.stop="removeSelectedProduct1(p)">×</i>
                  </div>
                </div>
                <div class="pager">
                  <el-button size="small" :disabled="currentPage <= 1" @click="handlePageChange(currentPage - 1)">上一页</el-button>
                  <span>{{ currentPage }} / {{ Math.max(1, Math.ceil(totalProducts / pageSize)) }}</span>
                  <el-button size="small" :disabled="currentPage >= Math.ceil(totalProducts / pageSize)" @click="handlePageChange(currentPage + 1)">下一页</el-button>
                </div>
              </div>

              <div class="panel">
                <div class="panel-head">批量操作</div>
                <div class="actions">
                  <el-button size="small" @click="addAllVisibleProducts">添加本页全部</el-button>
                  <el-button size="small" @click="addAllCategoryProducts">添加分类全部</el-button>
                  <el-button size="small" @click="addAllCategoryProducts1">全部合并叠层</el-button>
                  <el-button v-if="sellerId" size="small" @click="addAllSellerProducts">添加供应商全部</el-button>
                  <el-button size="small" type="danger" plain @click="clearSelected">清空已选</el-button>
                </div>
              </div>

              <div class="panel">
                <div class="panel-head">
                  <span>已选产品</span>
                  <span class="sub">共 {{ selectedProducts.length }} 个 · 可拖动排序</span>
                </div>
                <div class="sku-search">
                  <el-input v-model="skuSearchTerm" placeholder="输入 SKU 定位产品..." style="width: 240px" @keyup.enter="locateProductBySku" />
                  <el-button size="small" @click="locateProductBySku">定位</el-button>
                </div>
                <div ref="selectedListEl" class="selected-list">
                  <div v-for="(p, index) in selectedProducts" :key="p.id + '-' + index" class="selected-item" :data-id="p.id">
                    <span class="handle">⠿</span>
                    <div class="item-info">
                      <div class="product-name">{{ p.name }}</div>
                      <div class="product-sku">SKU: {{ p.sku }}</div>
                      <div v-if="price !== 1" class="product-price">
                        <span>￥{{ p.price || 0 }}</span>
                        <a class="edit-link" @click="openPriceEditor(p, index)">编辑</a>
                      </div>
                    </div>
                    <span class="remove" @click="removeSelectedProduct(index, p.id)">×</span>
                  </div>
                  <div v-if="!selectedProducts.length" class="empty">还没有选择产品</div>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="画布与模板" name="basic">
              <el-form label-width="96px" label-position="left">
                <el-divider content-position="left">画布尺寸</el-divider>
                <el-form-item label="宽度">
                  <el-slider v-model="form.posterWidth" :min="600" :max="2480" :step="50" style="width: 60%" />
                  <el-input-number v-model="form.posterWidth" :min="600" :max="2480" :step="50" controls-position="right" />
                </el-form-item>
                <el-form-item label="高度">
                  <el-slider v-model="form.posterHeight" :min="800" :max="3588" :step="50" style="width: 60%" />
                  <el-input-number v-model="form.posterHeight" :min="800" :max="3588" :step="50" controls-position="right" />
                </el-form-item>

                <el-divider content-position="left">海报模板</el-divider>
                <el-form-item label="模板">
                  <div class="styles">
                    <div
                      v-for="s in styles"
                      :key="s.value"
                      class="style-item"
                      :class="{ on: form.style === s.value }"
                      :style="{ background: s.preview }"
                      @click="form.style = s.value"
                    >
                      <span>{{ s.label }}</span>
                    </div>
                  </div>
                </el-form-item>

                <el-divider content-position="left">文案</el-divider>
                <el-form-item label="主标题">
                  <el-input v-model="form.name" placeholder="输入海报标题" />
                </el-form-item>
                <el-form-item label="副标题">
                  <el-input v-model="form.subtitle" placeholder="输入副标题" />
                </el-form-item>

                <el-divider content-position="left">字体大小</el-divider>
                <el-form-item label="主标题">
                  <el-slider v-model="form.titleFontSize" :min="12" :max="72" :step="2" style="width: 60%" />
                  <b class="val">{{ form.titleFontSize }}</b>
                </el-form-item>
                <el-form-item label="副标题">
                  <el-slider v-model="form.subtitleFontSize" :min="10" :max="48" :step="2" style="width: 60%" />
                  <b class="val">{{ form.subtitleFontSize }}</b>
                </el-form-item>
                <el-form-item label="头部联系">
                  <el-slider v-model="form.lianxisize" :min="10" :max="48" :step="2" style="width: 60%" />
                  <b class="val">{{ form.lianxisize }}</b>
                </el-form-item>
                <el-form-item label="底部信息">
                  <el-slider v-model="form.footerFontSize" :min="8" :max="36" :step="2" style="width: 60%" />
                  <b class="val">{{ form.footerFontSize }}</b>
                </el-form-item>
                <el-form-item label="料号">
                  <el-slider v-model="form.skuFontSize" :min="14" :max="30" :step="1" style="width: 60%" />
                  <b class="val">{{ form.skuFontSize }}</b>
                </el-form-item>
                <el-form-item label="产品名">
                  <el-slider v-model="form.nameFontSize" :min="14" :max="30" :step="1" style="width: 60%" />
                  <b class="val">{{ form.nameFontSize }}</b>
                </el-form-item>

                <el-divider content-position="left">版式与产品区</el-divider>
                <el-form-item label="头部高度">
                  <el-slider v-model="form.topHeight" :min="100" :max="580" :step="10" style="width: 60%" />
                  <b class="val">{{ form.topHeight }}</b>
                </el-form-item>
                <el-form-item label="内容高度">
                  <el-slider v-model="form.contentHeight" :min="500" :max="2988" :step="10" style="width: 60%" />
                  <b class="val">{{ form.contentHeight }}</b>
                </el-form-item>
                <el-form-item label="底部高度">
                  <el-slider v-model="form.bottomHeight" :min="100" :max="640" :step="10" style="width: 60%" />
                  <b class="val">{{ form.bottomHeight }}</b>
                </el-form-item>
                <el-form-item label="每行产品">
                  <el-slider v-model="form.columns" :min="2" :max="7" :step="1" style="width: 60%" />
                  <b class="val">{{ form.columns }}</b>
                </el-form-item>
                <el-form-item label="产品间距">
                  <el-slider v-model="form.gap" :min="5" :max="60" :step="5" style="width: 60%" />
                  <b class="val">{{ form.gap }}</b>
                </el-form-item>
                <el-form-item label="产品高度">
                  <el-slider v-model="form.productHeight" :min="100" :max="900" :step="10" style="width: 60%" />
                  <b class="val">{{ form.productHeight }}</b>
                </el-form-item>
                <el-form-item label="图片高度">
                  <el-slider v-model="form.imageHeight" :min="50" :max="1400" :step="10" style="width: 60%" />
                  <b class="val">{{ form.imageHeight }}</b>
                </el-form-item>

                <el-divider content-position="left">底部与二维码</el-divider>
                <el-form-item label="底部信息">
                  <el-input v-model="form.footer" type="textarea" :rows="3" placeholder="输入底部联系信息" />
                </el-form-item>
                <el-form-item label="公司地址">
                  <el-input v-model="form.address" placeholder="公司地址" />
                </el-form-item>
                <el-form-item label="联系电话">
                  <el-input v-model="form.phone" placeholder="联系电话" style="width: 200px" />
                  <el-input v-model="form.mobile" placeholder="手机" style="width: 200px; margin-left: 10px" />
                  <el-input v-model="form.email" placeholder="邮箱" style="width: 200px; margin-left: 10px" />
                </el-form-item>
                <el-form-item label="二维码">
                  <el-upload :show-file-list="false" accept="image/*" :http-request="onQrUpload">
                    <el-button>选择图片</el-button>
                  </el-upload>
                  <el-button v-if="form.qrCode" style="margin-left: 10px" @click="form.qrCode = ''">清除</el-button>
                  <img v-if="form.qrCode" :src="form.qrCode" class="qr-preview" />
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>

      <el-col :span="9">
        <el-card shadow="never" class="preview-card">
          <template #header>
            <div class="preview-head">
              <span>海报预览</span>
              <span class="sub">第 {{ currentPosterPage }} / {{ totalPosterPages }} 页 · {{ currentPosterProducts.length }} 个产品</span>
            </div>
          </template>

          <div class="stage" :style="{ width: stageW + 'px', height: stageH + 'px' }">
            <div
              class="mini-poster"
              :class="form.style"
              :style="{
                transform: 'scale(' + miniScale + ')',
                transformOrigin: 'top left',
                width: form.posterWidth + 'px',
                height: form.posterHeight + 'px',
                position: 'absolute',
                top: 0,
                left: 0
              }"
            >
              <PosterCanvas
                :form="form"
                :groups="currentPosterGroups"
                :price="price"
                :cuname="cuname"
                :header-background="headerBackground"
                :header-text-color="headerTextColor"
                :header-text-shadow="headerTextShadow"
                :header-divider-color="headerDividerColor"
                :footer-background="footerBackground"
                :footer-text-color="footerTextColor"
                :footer-divider-color="footerDividerColor"
                :get-glm-number="getGlmNumber"
              />
            </div>
          </div>

          <div v-if="totalPosterPages > 1" class="pager">
            <el-button size="small" :disabled="currentPosterPage <= 1" @click="handlePosterPageChange(currentPosterPage - 1)">上一页</el-button>
            <span>{{ currentPosterPage }} / {{ totalPosterPages }}</span>
            <el-button size="small" :disabled="currentPosterPage >= totalPosterPages" @click="handlePosterPageChange(currentPosterPage + 1)">下一页</el-button>
          </div>

          <div class="toolbar">
            <el-button type="primary" style="width: 100%" :loading="loading" @click="downloadCurrentPoster">
              {{ loading ? '生成中...' : '下载当前页' }}
            </el-button>
            <div class="toolbar-row">
              <el-button @click="view">大图预览</el-button>
              <el-button type="success" :loading="batchLoading" @click="generateAllPosters">
                {{ batchLoading ? '生成中...' : '批量生成' }}
              </el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 隐藏的真实尺寸海报（导出用） -->
    <div class="poster-export">
      <div ref="posterEl" class="poster" :class="form.style" :style="{ width: form.posterWidth + 'px', height: form.posterHeight + 'px' }">
        <PosterCanvas
          :form="form"
          :groups="currentPosterGroups"
          :price="price"
          :cuname="cuname"
          :header-background="headerBackground"
          :header-text-color="headerTextColor"
          :header-text-shadow="headerTextShadow"
          :header-divider-color="headerDividerColor"
          :footer-background="footerBackground"
          :footer-text-color="footerTextColor"
          :footer-divider-color="footerDividerColor"
          :get-glm-number="getGlmNumber"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { pickList } from '@/utils/list'
import PosterCanvas from './PosterCanvas.vue'

const activeTab = ref('products')
const loading = ref(false)
const batchLoading = ref(false)
const posterEl = ref(null)
const selectedListEl = ref(null)

const jid = ref('')
const journals = ref([])

const categories = ref([])
const categoryL1 = ref('')
const categoryL2 = ref('')
const seller = ref([])
const sellerId = ref('')

const currentPage = ref(1)
const pageSize = ref(72)
const price = ref(1)
const cuname = ref('海报产品')
const totalProducts = ref(0)

const allCategoryProducts = ref([])
const categoryProducts = ref([])
const selectedProducts = ref([])

const currentPosterPage = ref(1)
const skuSearchTerm = ref('')

const priceDialog = ref(false)
const editProduct = ref({})
const editIndex = ref(-1)

const previewVisible = ref(false)
const previewHtml = ref('')

const STAGE_W = 430
const STAGE_H = 560

const form = reactive({
  style: 'style9',
  name: '深圳市华宇创精密电子有限公司',
  subtitle: '专注电子连接器二十年，用心做好每一款产品 欢迎代理商|生产工厂|同行来电合作',
  columns: 6,
  gap: 18,
  productHeight: 324,
  imageHeight: 300,
  posterWidth: 2480,
  posterHeight: 3588,
  topHeight: 426,
  contentHeight: 2988,
  bottomHeight: 300,
  footer: '公司地址：深圳市宝安区西乡街道水库路111号星宏科技园A栋 | 电话：0755-27575531 | 邮箱：twhoau@163.com',
  titleFontSize: 72,
  skuFontSize: 16,
  nameFontSize: 14,
  subtitleFontSize: 48,
  lianxisize: 40,
  footerFontSize: 32,
  qrCode: '',
  phone: '',
  email: '',
  website: '',
  mobile: '',
  address: ''
})

const styles = ref([
  { value: 'style9', label: '模板一', preview: 'linear-gradient(135deg, #ff7d00 0%, #c98f1a 100%)' },
  { value: 'style0', label: '模板二', preview: 'linear-gradient(135deg, #6fbcff 0%, #1a6fc9 100%)' },
  { value: 'style2', label: '供应商模板', preview: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%)' }
])

function toast(msg, type = 'success') {
  ElMessage({ message: msg, type })
}

/* ---------- 预览缩放 ---------- */
const miniScale = computed(() => Math.min(STAGE_W / form.posterWidth, STAGE_H / form.posterHeight))
const stageW = computed(() => Math.round(form.posterWidth * miniScale.value))
const stageH = computed(() => Math.round(form.posterHeight * miniScale.value))

/* ---------- 分类 / 供应商 ---------- */
const subCategories = computed(() => {
  const c = categories.value.find((x) => x.id === categoryL1.value)
  return c?.children || []
})

function onCategoryL1() {
  categoryL2.value = ''
  handleCategoryChange()
}

async function fetchCategories() {
  try {
    const res = await request.get('/index/index/cate')
    categories.value = res || []
  } catch (e) {
    toast('获取分类失败', 'error')
  }
}

async function fetchSellers() {
  try {
    const res = await request.get('/index/index/sellerlist')
    seller.value = res || []
  } catch (e) {
    toast('获取供应商列表失败', 'error')
  }
}

function currentCategoryId() {
  return categoryL2.value || categoryL1.value || 0
}

function handleCategoryChange() {
  currentPage.value = 1
  fetchProductsByCategory()
}

async function fetchProductsByCategory() {
  const id = currentCategoryId()
  if (!id) {
    categoryProducts.value = []
    totalProducts.value = 0
    return
  }
  try {
    const res = await request.get('/index/index/product', { params: { id, page: currentPage.value, limit: pageSize.value } })
    categoryProducts.value = res || []
    totalProducts.value = categoryProducts.value.length
  } catch (e) {
    toast('获取产品失败', 'error')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

async function fetchAllProducts(type) {
  const id = currentCategoryId()
  if (!id) return
  try {
    const res = await request.get('/index/index/product', { params: { id, limit: 1000, type } })
    allCategoryProducts.value = res || []
    categoryProducts.value = [...allCategoryProducts.value]
    totalProducts.value = categoryProducts.value.length
  } catch (e) {
    toast('获取产品失败', 'error')
    allCategoryProducts.value = []
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

async function fetchSellerProductsByPage(page) {
  if (!sellerId.value) return
  try {
    const res = await request.get('/index/index/sellerProducts', { params: { id: sellerId.value, page, limit: pageSize.value } })
    categoryProducts.value = res || []
    totalProducts.value = categoryProducts.value.length
  } catch (e) {
    toast('获取供应商产品失败', 'error')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

function handlePageChange(page) {
  if (page < 1) return
  currentPage.value = page
  if (sellerId.value) fetchSellerProductsByPage(page)
}

async function handleSellerChange() {
  if (!sellerId.value) {
    categoryProducts.value = []
    totalProducts.value = 0
    form.name = '深圳市华宇创精密电子有限公司'
    form.style = 'style9'
    return
  }
  currentPage.value = 1
  try {
    const info = await request.get('/index/index/getSellerInfo', { params: { id: sellerId.value } })
    const s = info || {}
    const res = await request.get('/index/index/sellerProducts', { params: { id: sellerId.value, page: 1, limit: pageSize.value } })
    categoryProducts.value = res || []
    totalProducts.value = categoryProducts.value.length
    if (s.name) form.name = s.name
    if (s.phone) form.phone = s.phone
    if (s.email) form.email = s.email
    if (s.website) form.website = s.website
    if (s.address) form.address = s.address
    form.subtitle = `${s.name || '供应商'}产品目录 - 欢迎代理商|生产工厂|同行来电合作`
    form.style = 'style2'
    toast(`已切换到供应商: ${form.name}`)
  } catch (e) {
    toast('获取供应商信息失败', 'error')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

/* ---------- 已选产品 ---------- */
const currentPageProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return categoryProducts.value.slice(start, start + pageSize.value)
})

function isProductSelected(product) {
  return selectedProducts.value.some((p) => p.id === product.id)
}

function toggleProductSelection(product) {
  const idx = selectedProducts.value.findIndex((p) => p.id === product.id)
  if (idx >= 0) selectedProducts.value.splice(idx, 1)
  else selectedProducts.value.push({ ...product })
}

function removeSelectedProduct1(product) {
  const i = selectedProducts.value.findIndex((p) => p.id === product.id)
  if (i >= 0) selectedProducts.value.splice(i, 1)
  const j = categoryProducts.value.findIndex((p) => p.id === product.id)
  if (j >= 0) categoryProducts.value.splice(j, 1)
}

function addAllVisibleProducts() {
  currentPageProducts.value.forEach((p) => {
    if (!selectedProducts.value.some((x) => x.id === p.id)) selectedProducts.value.push({ ...p })
  })
  toast(`已添加${currentPageProducts.value.length}个产品`)
}

function addAllCategoryProducts() {
  if (!currentCategoryId()) {
    toast('请先选择商品分类', 'warning')
    return
  }
  const add = () => {
    allCategoryProducts.value.forEach((p) => {
      if (!selectedProducts.value.some((x) => x.id === p.id)) selectedProducts.value.push({ ...p })
    })
    toast(`已添加${allCategoryProducts.value.length}个产品`)
  }
  if (allCategoryProducts.value.length === 0) fetchAllProducts().then(add)
  else add()
}

function addAllCategoryProducts1() {
  if (!currentCategoryId()) {
    toast('请先选择商品分类', 'warning')
    return
  }
  fetchAllProducts().then(() => {
    allCategoryProducts.value.forEach((p) => {
      if (!selectedProducts.value.some((x) => x.id === p.id)) selectedProducts.value.push({ ...p })
    })
    const merged = []
    const seen = new Map()
    selectedProducts.value.forEach((p) => {
      const glm = (p.glm || '').toString()
      if (glm === '') {
        merged.push(p)
        return
      }
      if (!seen.has(glm)) {
        seen.set(glm, p)
        merged.push(p)
      } else {
        const cur = seen.get(glm)
        if (p.id < cur.id) {
          const idx = merged.indexOf(cur)
          if (idx >= 0) merged[idx] = p
          seen.set(glm, p)
        }
      }
    })
    selectedProducts.value = merged
    currentPosterPage.value = 1
    toast('已添加' + allCategoryProducts.value.length + '个产品，合并叠层完成')
  })
}

async function addAllSellerProducts() {
  if (!sellerId.value) {
    toast('请先选择供应商', 'warning')
    return
  }
  try {
    const res = await request.get('/index/index/sellerAllProducts', { params: { id: sellerId.value, limit: 1000 } })
    const list = res || []
    let added = 0
    list.forEach((p) => {
      if (!selectedProducts.value.some((x) => x.id === p.id)) {
        selectedProducts.value.push({ ...p })
        added++
      }
    })
    toast(`已添加${added}个供应商产品`)
  } catch (e) {
    toast('获取供应商产品失败', 'error')
  }
}

async function removeSelectedProduct(index, id) {
  selectedProducts.value.splice(index, 1)
  try {
    await request.get('/index/index/removeProduct', { params: { id } })
  } catch (e) {
    /* ignore */
  }
}

function clearSelected() {
  selectedProducts.value = []
  currentPosterPage.value = 1
}

/* ---------- 价格编辑 ---------- */
function openPriceEditor(product, index = -1) {
  editProduct.value = { ...product }
  editIndex.value = index
  priceDialog.value = true
}

function savePriceEdit() {
  if (editIndex.value >= 0) {
    selectedProducts.value[editIndex.value].price = editProduct.value.price
  }
  const inCate = categoryProducts.value.find((p) => p.id === editProduct.value.id)
  if (inCate) inCate.price = editProduct.value.price
  const inSel = selectedProducts.value.find((p) => p.id === editProduct.value.id)
  if (inSel) inSel.price = editProduct.value.price
  toast('价格更新成功')
  priceDialog.value = false
}

/* ---------- SKU 定位 ---------- */
function locateProductBySku() {
  const term = skuSearchTerm.value.trim()
  if (!term) {
    toast('请输入SKU进行搜索', 'warning')
    return
  }
  const index = selectedProducts.value.findIndex((p) => p.sku && p.sku.includes(term))
  if (index === -1) {
    toast(`未找到包含 "${term}" 的产品`, 'warning')
    return
  }
  nextTick(() => {
    const list = selectedListEl.value
    const item = list?.querySelector(`.selected-item[data-id="${selectedProducts.value[index].id}"]`)
    if (item && list) {
      item.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
      item.classList.add('highlighted')
      setTimeout(() => item.classList.remove('highlighted'), 3000)
      toast(`已定位到第 ${index + 1} 个产品`)
    }
  })
}

/* ---------- 分组 / 分页 ---------- */
const groupedProducts = computed(() => {
  if (!selectedProducts.value || selectedProducts.value.length === 0) return []
  const groups = {}
  selectedProducts.value.forEach((product) => {
    const key = product.cate_id + (product.is_main_category ? '_main' : '')
    if (!groups[key]) {
      groups[key] = { cate_name: product.cate_name, products: [], is_main_category: !!product.is_main_category, product_count: 0 }
    }
    groups[key].products.push(product)
    groups[key].product_count++
  })
  return Object.values(groups).sort((a, b) => {
    if (!a.is_main_category && b.is_main_category) return 1
    if (a.is_main_category && !b.is_main_category) return -1
    return b.product_count - a.product_count
  })
})

const productsPerPosterPage = computed(() => {
  const columns = form.columns
  const rowHeight = form.productHeight + form.gap
  const availableHeight = form.contentHeight - 60
  const rows = Math.max(1, Math.floor(availableHeight / rowHeight))
  return columns * rows
})

const totalPosterPages = computed(() => {
  const columns = form.columns
  if (selectedProducts.value.length === 0) return 1
  const perPage = productsPerPosterPage.value
  const threshold = Math.floor(perPage * 1)
  let totalPages = 0
  let currentPageCount = 0
  let currentPageGroups = []
  let currentPageGroupCount = 0

  const processGroup = (group) => {
    let remaining = [...group.products]
    while (remaining.length > 0) {
      if (currentPageGroupCount >= 3) {
        totalPages++
        currentPageCount = 0
        currentPageGroups = []
        currentPageGroupCount = 0
        continue
      }
      const capacity = perPage - currentPageCount
      if (capacity <= 0) {
        totalPages++
        currentPageCount = 0
        currentPageGroups = []
        currentPageGroupCount = 0
        continue
      }
      let takeCount = Math.min(capacity, remaining.length)
      if (currentPageCount > 0 && currentPageCount + takeCount > threshold && remaining.length > takeCount) {
        const remainingInRow = columns - (currentPageCount % columns)
        if (remainingInRow < columns && takeCount > remainingInRow) takeCount = remainingInRow
      }
      if (takeCount > 0 && !currentPageGroups.includes(group.cate_name)) {
        currentPageGroupCount++
        currentPageGroups.push(group.cate_name)
      }
      currentPageCount += takeCount
      remaining = remaining.slice(takeCount)
      if (remaining.length === 0) break
      if (currentPageCount >= perPage || (currentPageCount >= threshold && remaining.length > 0)) {
        totalPages++
        currentPageCount = 0
        currentPageGroups = []
        currentPageGroupCount = 0
      }
    }
  }

  for (const group of groupedProducts.value) processGroup(group)
  if (currentPageCount > 0) totalPages++
  return Math.max(1, totalPages)
})

const currentPosterGroups = computed(() => {
  if (groupedProducts.value.length === 0) return []
  const perPage = productsPerPosterPage.value
  const threshold = Math.floor(perPage * 1)
  const columns = form.columns
  const maxGroupsPerPage = 3

  if (selectedProducts.value.length <= perPage && groupedProducts.value.length <= maxGroupsPerPage) {
    return groupedProducts.value.map((g) => ({ cate_name: g.cate_name, products: g.products }))
  }

  const allPages = []
  let pageGroups = []
  let pageProductCount = 0
  let pageGroupCount = 0

  for (const group of groupedProducts.value) {
    let remaining = [...group.products]
    while (remaining.length > 0) {
      if (pageGroupCount >= maxGroupsPerPage) {
        allPages.push([...pageGroups])
        pageGroups = []
        pageProductCount = 0
        pageGroupCount = 0
      }
      if (pageProductCount >= perPage) {
        allPages.push([...pageGroups])
        pageGroups = []
        pageProductCount = 0
        pageGroupCount = 0
      }
      const remainingCapacity = perPage - pageProductCount
      if (pageProductCount >= threshold && pageProductCount > 0) {
        allPages.push([...pageGroups])
        pageGroups = []
        pageProductCount = 0
        pageGroupCount = 0
        continue
      }
      let takeCount = Math.min(remainingCapacity, remaining.length)
      if (pageProductCount > 0) {
        const pos = pageProductCount % columns
        if (pos > 0) {
          const remainingInRow = columns - pos
          if (remainingCapacity <= remainingInRow) {
            allPages.push([...pageGroups])
            pageGroups = []
            pageProductCount = 0
            pageGroupCount = 0
            continue
          }
          takeCount = Math.min(takeCount, remainingCapacity - remainingInRow)
        }
      }
      if (takeCount === 0) {
        allPages.push([...pageGroups])
        pageGroups = []
        pageProductCount = 0
        pageGroupCount = 0
        continue
      }
      const forPage = remaining.slice(0, takeCount)
      const isNew = !pageGroups.some((g) => g.cate_name === group.cate_name)
      if (isNew) {
        pageGroupCount++
        pageGroups.push({ cate_name: group.cate_name, products: forPage })
      } else {
        const existing = pageGroups.find((g) => g.cate_name === group.cate_name)
        if (existing) existing.products.push(...forPage)
      }
      pageProductCount += forPage.length
      remaining = remaining.slice(takeCount)
      if (remaining.length === 0) break
      if (pageProductCount >= threshold && remaining.length > 0) {
        allPages.push([...pageGroups])
        pageGroups = []
        pageProductCount = 0
        pageGroupCount = 0
      }
    }
  }
  if (pageGroups.length > 0) allPages.push(pageGroups)
  if (allPages.length === 0) allPages.push([])
  const idx = Math.min(currentPosterPage.value - 1, allPages.length - 1)
  return allPages[idx] || []
})

const currentPosterProducts = computed(() => currentPosterGroups.value.flatMap((g) => g.products))

const glmGroupedProducts = computed(() => {
  if (!selectedProducts.value || selectedProducts.value.length === 0) return []
  const groups = {}
  selectedProducts.value.forEach((product) => {
    const glm = product.glm || ''
    if (glm === '') {
      groups[`empty_glm_${product.id}`] = { glm: '', products: [product], count: 1 }
    } else {
      if (!groups[glm]) groups[glm] = { glm, products: [], count: 0 }
      groups[glm].products.push(product)
      groups[glm].count++
    }
  })
  return Object.values(groups)
})

const glmNumberMap = computed(() => {
  const map = {}
  let groupIndex = 1
  glmGroupedProducts.value.forEach((group) => {
    if (group.products.length === 1) map[group.products[0].id] = `${groupIndex}`
    else group.products.forEach((p, i) => (map[p.id] = `${groupIndex}-${i + 1}`))
    groupIndex++
  })
  return map
})

function getGlmNumber(id) {
  return glmNumberMap.value[id] || '0-0'
}

function handlePosterPageChange(page) {
  currentPosterPage.value = Math.max(1, Math.min(page, totalPosterPages.value))
}

/* ---------- 配色 ---------- */
const headerBackground = computed(() => {
  switch (form.style) {
    case 'style0':
      return '#1c4b83'
    case 'style1':
      return 'linear-gradient(135deg, #0f4c81 0%, #1a6fc9 100%)'
    case 'style2':
      return '#ffffff'
    default:
      return '#0f4c81'
  }
})
const headerTextColor = computed(() => (form.style === 'style1' ? '#fff' : '#333'))
const headerTextShadow = computed(() => (form.style === 'style1' ? '2px 2px 4px rgba(0,0,0,0.3)' : 'none'))
const headerDividerColor = computed(() => (form.style === 'style1' ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.1)'))
const footerBackground = computed(() => {
  switch (form.style) {
    case 'style1':
      return 'rgba(0,0,0,0.8)'
    case 'style2':
      return '#ffffff'
    default:
      return 'rgba(0,0,0,0.8)'
  }
})
const footerTextColor = computed(() => (form.style === 'style1' ? '#fff' : '#333'))
const footerDividerColor = computed(() => (form.style === 'style1' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.1)'))

/* ---------- 二维码上传 ---------- */
async function onQrUpload(opt) {
  const fd = new FormData()
  fd.append('file', opt.file)
  try {
    const res = await request.post('/api/common/uploadFile', fd)
    const url = res?.url
    if (url) form.qrCode = url
    else toast('上传失败', 'error')
  } catch (e) {
    toast('上传失败', 'error')
  }
}

/* ---------- 大图预览 ---------- */
function view() {
  const el = document.querySelector('.poster-export .poster')
  if (!el) return
  previewHtml.value = el.outerHTML
  previewVisible.value = true
}

/* ---------- 导出 ---------- */
async function waitImages(root) {
  const imgs = Array.from(root.querySelectorAll('img'))
  await Promise.all(
    imgs.map((img) => {
      if (img.complete) return Promise.resolve()
      return new Promise((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true })
        img.addEventListener('error', () => resolve(), { once: true })
      })
    })
  )
}

async function downloadCurrentPoster() {
  if (currentPosterProducts.value.length === 0) {
    toast('当前页没有产品', 'warning')
    return
  }
  if (!posterEl.value) return
  loading.value = true
  try {
    const { default: html2canvas } = await import('html2canvas')
    await waitImages(posterEl.value)
    await new Promise((r) => setTimeout(r, 300))
    const canvas = await html2canvas(posterEl.value, { scale: 1, logging: false, useCORS: true, backgroundColor: null })
    const link = document.createElement('a')
    link.download = `${form.name || 'poster'}_${currentPosterPage.value}.jpg`
    link.href = canvas.toDataURL('image/jpeg', 0.95)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast('海报下载成功')
  } catch (err) {
    toast('海报生成失败: ' + (err?.message || err), 'error')
  } finally {
    loading.value = false
  }
}

async function generateAllPosters() {
  if (selectedProducts.value.length === 0) {
    toast('请至少选择一个产品', 'warning')
    return
  }
  if (!posterEl.value) return
  batchLoading.value = true
  try {
    const { default: html2canvas } = await import('html2canvas')
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const folder = zip.folder('posters')
    const original = currentPosterPage.value
    for (let page = 1; page <= totalPosterPages.value; page++) {
      currentPosterPage.value = page
      await nextTick()
      await waitImages(posterEl.value)
      await new Promise((r) => setTimeout(r, 150))
      const canvas = await html2canvas(posterEl.value, { scale: 1, logging: false, useCORS: true, backgroundColor: null })
      const data = canvas.toDataURL('image/jpeg', 0.9).split(',')[1]
      folder.file(`${form.name || 'poster'}_${page}.jpg`, data, { base64: true })
    }
    currentPosterPage.value = original
    const content = await zip.generateAsync({ type: 'blob' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(content)
    link.download = `${form.name || 'posters'}.zip`
    link.click()
    toast(`成功生成${totalPosterPages.value}页海报`)
  } catch (err) {
    toast('生成Zip失败: ' + (err?.message || err), 'error')
  } finally {
    batchLoading.value = false
  }
}

/* ---------- 拖拽排序 ---------- */
let sortable = null

async function initSortable() {
  if (!selectedListEl.value) return
  const { default: Sortable } = await import('sortablejs')
  if (sortable) sortable.destroy()
  sortable = new Sortable(selectedListEl.value, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    handle: '.handle',
    onEnd: (evt) => {
      const item = selectedProducts.value[evt.oldIndex]
      selectedProducts.value.splice(evt.oldIndex, 1)
      selectedProducts.value.splice(evt.newIndex, 0, item)
    }
  })
}

watch(
  selectedProducts,
  () => {
    currentPosterPage.value = 1
    nextTick(() => initSortable())
  },
  { deep: true }
)

watch(totalPosterPages, (n) => {
  if (currentPosterPage.value > n) currentPosterPage.value = Math.max(1, n)
})

watch(activeTab, (v) => {
  if (v === 'products') nextTick(() => initSortable())
})

onMounted(async () => {
  fetchCategories()
  fetchSellers()
  try {
    const res = await request.get('/admin/journal/index', { params: { page: 1, limit: 200 } })
    journals.value = pickList(res)
  } catch (e) {
    /* ignore */
  }
  setTimeout(() => initSortable(), 500)
})

onBeforeUnmount(() => {
  if (sortable) sortable.destroy()
})
</script>

<style scoped>
.poster-page {
  padding: 4px;
}
.bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.bar-title {
  font-size: 16px;
  font-weight: 600;
}
.config-card :deep(.el-card__body),
.preview-card :deep(.el-card__body) {
  padding: 16px;
}
.panel {
  margin-top: 18px;
  border-top: 1px solid #ebeef5;
  padding-top: 14px;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 10px;
}
.panel-head .sub {
  font-size: 12px;
  font-weight: 400;
  color: #909399;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.actions .el-button + .el-button {
  margin-left: 0;
}
.product-panel {
  margin-top: 18px;
  border-top: 1px solid #ebeef5;
  padding-top: 14px;
}
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  max-height: 340px;
  overflow-y: auto;
  padding: 2px;
}
.product-card {
  position: relative;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  padding: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.product-card:hover {
  border-color: #409eff;
}
.product-card.selected {
  border-color: #67c23a;
  background: #f0f9eb;
}
.product-image {
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 6px;
}
.product-image img {
  max-width: 100%;
  max-height: 100%;
}
.product-name {
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.product-sku {
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.product-price {
  font-size: 12px;
  color: #e4393c;
  display: flex;
  align-items: center;
  gap: 6px;
}
.edit-link {
  color: #409eff;
  cursor: pointer;
  font-size: 12px;
}
.edit-link:hover {
  color: #67c23a;
}
.remove {
  position: absolute;
  top: 2px;
  right: 6px;
  color: #f56c6c;
  cursor: pointer;
  font-size: 16px;
  font-style: normal;
  line-height: 1;
}
.pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
  font-size: 13px;
  color: #606266;
}
.sku-search {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}
.selected-list {
  min-height: 120px;
  max-height: 280px;
  overflow-y: auto;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  padding: 8px;
}
.selected-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  margin-bottom: 8px;
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}
.selected-item .handle {
  cursor: move;
  color: #c0c4cc;
  font-size: 16px;
}
.selected-item .item-info {
  flex: 1;
  min-width: 0;
}
.selected-item .remove {
  position: static;
  margin-left: auto;
}
.selected-item.highlighted {
  background: #ecf5ff;
  border-color: #409eff;
}
.selected-list .empty {
  text-align: center;
  color: #c0c4cc;
  padding: 30px 0;
  font-size: 13px;
}
.sortable-ghost {
  opacity: 0.5;
  background: #c8ebfb;
}
.styles {
  display: flex;
  gap: 10px;
}
.style-item {
  width: 120px;
  height: 56px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 6px;
  border: 2px solid transparent;
}
.style-item span {
  color: #fff;
  font-size: 12px;
  background: rgba(0, 0, 0, 0.28);
  padding: 1px 8px;
  border-radius: 999px;
}
.style-item.on {
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.25);
}
.val {
  margin-left: 12px;
  color: #409eff;
  font-size: 13px;
  min-width: 34px;
  display: inline-block;
}
.qr-preview {
  width: 60px;
  height: 60px;
  margin-left: 12px;
  border: 1px solid #ebeef5;
  vertical-align: middle;
}
.preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
}
.preview-head .sub {
  font-size: 12px;
  font-weight: 400;
  color: #909399;
}
.stage {
  position: relative;
  margin: 0 auto;
  overflow: hidden;
  background: #f5f7fa;
  border-radius: 6px;
}
.mini-poster {
  overflow: hidden;
}
.toolbar {
  margin-top: 14px;
}
.toolbar-row {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.toolbar-row .el-button {
  flex: 1;
  margin-left: 0;
}
.preview-holder {
  display: flex;
  justify-content: center;
  overflow: auto;
}
/* 隐藏的真实尺寸海报容器（供 html2canvas 导出） */
.poster-export {
  position: absolute;
  left: 0;
  top: 0;
  width: 1px;
  height: 1px;
  overflow: hidden;
  pointer-events: none;
}
.poster {
  position: relative;
  margin: 0 auto;
  overflow: hidden;
  box-sizing: border-box;
  background: #fff;
}
.mini-poster.style0,
.poster.style0 {
  background: #1c4b83;
  color: #fff;
}
.mini-poster.style9,
.poster.style9 {
  background: #fff;
}
.mini-poster.style2,
.poster.style2 {
  background: #fff;
  color: #333;
}
</style>
