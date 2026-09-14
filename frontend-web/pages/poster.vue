<template>
  <div class="container box-height goods_cate">
    <!-- 大图预览弹窗 -->
    <div class="preview-modal" :class="{ active: modalActive }" @click.self="closePreview">
      <div class="preview-modal-content">
        <div class="preview-modal-header">
          <div class="preview-modal-title">海报预览</div>
          <button class="preview-modal-close" @click="closePreview">&times;</button>
        </div>
        <div class="preview-modal-body">
          <div class="preview-modal-poster" v-html="modalHtml"></div>
        </div>
      </div>
    </div>

    <div class="container">
      <!-- 价格编辑弹窗 -->
      <div v-if="priceEditDialogVisible" class="pmask" @click.self="priceEditDialogVisible = false">
        <div class="pdialog">
          <div class="pdialog-title">编辑产品价格</div>
          <div class="pdialog-body">
            <div class="prow"><label>产品名称</label><span>{{ currentEditProduct.name }}</span></div>
            <div class="prow"><label>SKU</label><span>{{ currentEditProduct.sku }}</span></div>
            <div class="prow"><label>价格</label><input v-model.number="currentEditProduct.price" type="number" min="0" step="0.01" class="pinput" /></div>
          </div>
          <div class="pdialog-footer">
            <button class="layui-btn layui-btn-primary" @click="priceEditDialogVisible = false">取消</button>
            <button class="layui-btn" @click="savePriceEdit">确认</button>
          </div>
        </div>
      </div>

      <div class="header">
        <i class="layui-icon layui-icon-template"></i>
        <span>智能海报生成器</span>
      </div>

      <div class="main-content">
        <div class="config-panel">
          <div class="p-tabs">
            <div class="p-tab" :class="{ on: activeTab === 'basic' }" @click="activeTab = 'basic'">基本配置</div>
            <div class="p-tab" :class="{ on: activeTab === 'products' }" @click="activeTab = 'products'">产品选择</div>
          </div>

          <!-- 基本配置 -->
          <div v-show="activeTab === 'basic'" class="p-pane">
            <div class="poster-size-controls">
              <div class="size-control-group">
                <label>海报宽度</label>
                <input v-model.number="form.posterWidth" type="range" min="600" max="2480" step="50" class="prange" />
                <input v-model.number="form.posterWidth" type="number" class="pnum" />
                <span class="size-unit">px</span>
              </div>
              <div class="size-control-group">
                <label>海报高度</label>
                <input v-model.number="form.posterHeight" type="range" min="800" max="3588" step="50" class="prange" />
                <input v-model.number="form.posterHeight" type="number" class="pnum" />
                <span class="size-unit">px</span>
              </div>
            </div>

            <div class="pfield">
              <label>海报样式</label>
              <div class="style-preview">
                <div
                  v-for="s in styles"
                  :key="s.value"
                  class="style-option"
                  :class="{ active: form.style === s.value }"
                  :style="{ background: s.preview }"
                  @click="form.style = s.value"
                >
                  <div class="style-label">{{ s.label }}</div>
                </div>
              </div>
            </div>

            <div class="pfield"><label>海报标题</label><input v-model="form.name" type="text" class="pinput" placeholder="输入海报标题" /></div>
            <div class="pfield"><label>副标题</label><input v-model="form.subtitle" type="text" class="pinput" placeholder="输入副标题" /></div>

            <div class="pfield"><label>主标题字体大小</label><input v-model.number="form.titleFontSize" type="range" min="12" max="72" step="2" class="prange" /><span class="pval">{{ form.titleFontSize }}</span></div>
            <div class="pfield"><label>副标题字体大小</label><input v-model.number="form.subtitleFontSize" type="range" min="10" max="48" step="2" class="prange" /><span class="pval">{{ form.subtitleFontSize }}</span></div>
            <div class="pfield"><label>头部联系方式字体大小</label><input v-model.number="form.lianxisize" type="range" min="10" max="48" step="2" class="prange" /><span class="pval">{{ form.lianxisize }}</span></div>
            <div class="pfield"><label>底部信息字体大小</label><input v-model.number="form.footerFontSize" type="range" min="8" max="36" step="2" class="prange" /><span class="pval">{{ form.footerFontSize }}</span></div>
            <div class="pfield"><label>海报头部高度</label><input v-model.number="form.topHeight" type="range" min="100" max="580" step="10" class="prange" /><span class="pval">{{ form.topHeight }}</span></div>
            <div class="pfield"><label>产品区域高度</label><input v-model.number="form.contentHeight" type="range" min="500" max="2988" step="10" class="prange" /><span class="pval">{{ form.contentHeight }}</span></div>
            <div class="pfield"><label>海报底部高度</label><input v-model.number="form.bottomHeight" type="range" min="100" max="640" step="10" class="prange" /><span class="pval">{{ form.bottomHeight }}</span></div>
            <div class="pfield"><label>每行产品数</label><input v-model.number="form.columns" type="range" min="2" max="7" step="1" class="prange" /><span class="pval">{{ form.columns }}</span></div>
            <div class="pfield"><label>产品间距</label><input v-model.number="form.gap" type="range" min="5" max="60" step="5" class="prange" /><span class="pval">{{ form.gap }}</span></div>
            <div class="pfield"><label>产品高度</label><input v-model.number="form.productHeight" type="range" min="100" max="900" step="10" class="prange" /><span class="pval">{{ form.productHeight }}</span></div>
            <div class="pfield"><label>图片高度</label><input v-model.number="form.imageHeight" type="range" min="50" max="1400" step="10" class="prange" /><span class="pval">{{ form.imageHeight }}</span></div>
            <div class="pfield"><label>料号字体大小</label><input v-model.number="form.skuFontSize" type="range" min="14" max="30" step="1" class="prange" /><span class="pval">{{ form.skuFontSize }}</span></div>
            <div class="pfield"><label>产品名字体大小</label><input v-model.number="form.nameFontSize" type="range" min="14" max="30" step="1" class="prange" /><span class="pval">{{ form.nameFontSize }}</span></div>

            <div class="pfield pfield-col"><label>底部信息</label><textarea v-model="form.footer" rows="3" class="ptextarea" placeholder="输入底部联系信息"></textarea></div>

            <div class="pfield"><label>二维码图片</label><input type="file" accept="image/*" @change="onQrUpload" /><button v-if="form.qrCode" class="layui-btn layui-btn-primary layui-btn-sm" @click="form.qrCode = ''">清除</button></div>
            <img v-if="form.qrCode" :src="form.qrCode" style="width: 120px; margin: 6px 0 0 90px" />
          </div>

          <!-- 产品选择 -->
          <div v-show="activeTab === 'products'" class="p-pane">
            <div class="pfield">
              <label>商品分类</label>
              <select v-model="categoryL1" class="pinput" @change="onCategoryL1">
                <option :value="0">请选择一级分类</option>
                <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div v-if="subCategories.length" class="pfield">
              <label>子分类</label>
              <select v-model="categoryL2" class="pinput" @change="handleCategoryChange">
                <option :value="0">（当前一级分类）</option>
                <option v-for="c in subCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>

            <div class="pfield">
              <label>按供应商</label>
              <select v-model="sellerId" class="pinput" @change="handleSellerChange">
                <option :value="0">请选择供应商</option>
                <option v-for="s in seller" :key="s.id" :value="s.id">{{ s.name }}</option>
              </select>
            </div>

            <div class="pfield">
              <label>每页产品数</label>
              <input v-model.number="pageSize" type="number" min="1" max="100" class="pnum" />
              <button class="layui-btn layui-btn-sm" style="margin-left: 10px" @click="fetchAllProducts()">获取所有产品</button>
            </div>

            <div class="pfield"><label>标题</label><input v-model="cuname" type="text" class="pinput" placeholder="输入标题默认为海报产品" /></div>

            <div class="pfield">
              <label>价格显示模式</label>
              <div class="pradios">
                <label><input v-model.number="price" type="radio" :value="1" /> 不显示</label>
                <label><input v-model.number="price" type="radio" :value="3" /> 模式一</label>
                <label><input v-model.number="price" type="radio" :value="2" /> 模式二</label>
              </div>
            </div>

            <div v-if="categoryProducts.length > 0" class="product-selector">
              <div class="product-selector-title">
                <span>选择产品 ({{ selectedProducts.length }} 已选)</span>
              </div>
              <div class="pagination">
                <button class="layui-btn layui-btn-primary layui-btn-sm" :disabled="currentPage <= 1" @click="handlePageChange(currentPage - 1)">上一页</button>
                <span class="pager">{{ currentPage }} / {{ Math.max(1, Math.ceil(totalProducts / pageSize)) }}</span>
                <button class="layui-btn layui-btn-primary layui-btn-sm" :disabled="currentPage >= Math.ceil(totalProducts / pageSize)" @click="handlePageChange(currentPage + 1)">下一页</button>
              </div>

              <div class="product-grid">
                <div
                  v-for="product in currentPageProducts"
                  :key="product.id"
                  class="product-card"
                  :class="{ selected: isProductSelected(product) }"
                  @click="toggleProductSelection(product)"
                >
                  <div class="product-image">
                    <img :src="product.image || ''" :alt="product.name" />
                  </div>
                  <div class="product-info">
                    <div class="product-name">{{ product.name }}</div>
                    <div class="product-sku">SKU: {{ product.sku }}</div>
                    <div v-if="price != 1" class="product-price">
                      <span>价格: {{ product.price || 0 }}元</span>
                      <span class="price-edit-btn" @click.stop="openPriceEditor(product)">编辑</span>
                    </div>
                  </div>
                  <div class="remove-btn" @click.stop="removeSelectedProduct1(product)">×</div>
                </div>
              </div>
            </div>

            <div class="batch-controls">
              <button class="layui-btn layui-btn-sm" @click="addAllVisibleProducts">添加本页全部</button>
              <button class="layui-btn layui-btn-sm" @click="addAllCategoryProducts">添加分类全部</button>
              <button class="layui-btn layui-btn-sm" @click="addAllCategoryProducts1">全部合并叠层</button>
              <button v-if="sellerId" class="layui-btn layui-btn-sm" @click="addAllSellerProducts">添加供应商全部</button>
              <button class="layui-btn layui-btn-danger layui-btn-sm" @click="clearSelected">清空已选</button>
            </div>

            <div class="selected-products">
              <div class="selected-title">
                <span>已选择的产品 ({{ selectedProducts.length }}) - 可拖动排序</span>
                <div class="sku-search-box">
                  <input v-model="skuSearchTerm" type="text" class="pinput" placeholder="输入SKU定位产品..." @keyup.enter="locateProductBySku" />
                  <button class="layui-btn layui-btn-sm" style="margin-left: 8px" @click="locateProductBySku">定位</button>
                </div>
              </div>
              <div ref="selectedList" class="selected-list">
                <div
                  v-for="(product, index) in selectedProducts"
                  :key="product.id + '-' + index"
                  class="selected-item"
                  :data-id="product.id"
                >
                  <div class="item-handle">☰</div>
                  <div class="item-info">
                    <div class="product-name">{{ product.name }}</div>
                    <div class="product-sku">SKU: {{ product.sku }}</div>
                    <div v-if="price != 1" class="product-price">
                      <span>价格: {{ product.price || 0 }}元</span>
                      <span class="price-edit-btn" @click="openPriceEditor(product, index)">编辑</span>
                    </div>
                  </div>
                  <div class="remove-btn" @click="removeSelectedProduct(index, product.id)">×</div>
                </div>
              </div>
            </div>

            <div class="pfield" style="margin-top: 20px">
              <label>已保存的产品</label>
              <button class="layui-btn layui-btn-sm" @click="fetchSavedProducts">获取已保存产品</button>
              <button class="layui-btn layui-btn-danger layui-btn-sm" @click="clearSavedProducts">清空已保存</button>
            </div>
          </div>
        </div>

        <div class="preview-panel">
          <h3 class="preview-title"><span>海报预览</span></h3>

          <div class="mini-preview">
            <div
              class="mini-preview-container"
              style="width: 620px; height: 900px; border: 2px solid #ddd; background: #fff; overflow: hidden; position: relative"
            >
              <div
                class="mini-poster"
                :class="form.style"
                :style="{
                  transform: 'scale(' + 620 / form.posterWidth + ')',
                  transformOrigin: 'top left',
                  width: form.posterWidth + 'px',
                  height: form.posterHeight + 'px',
                  position: 'absolute',
                  top: 0,
                  left: 0
                }"
              >
                <PosterBody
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

          <div class="preview-container">
            <div ref="posterEl" class="poster" :class="form.style" :style="{ width: form.posterWidth + 'px', height: form.posterHeight + 'px' }">
              <PosterBody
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

          <div v-if="totalPosterPages > 1" class="poster-pagination">
            <div class="pagination-info">
              第 {{ currentPosterPage }} 页 / 共 {{ totalPosterPages }} 页 ({{ currentPosterProducts.length }} 个产品)
            </div>
            <div class="pagination">
              <button class="layui-btn layui-btn-primary layui-btn-sm" :disabled="currentPosterPage <= 1" @click="handlePosterPageChange(currentPosterPage - 1)">上一页</button>
              <span class="pager">{{ currentPosterPage }} / {{ totalPosterPages }}</span>
              <button class="layui-btn layui-btn-primary layui-btn-sm" :disabled="currentPosterPage >= totalPosterPages" @click="handlePosterPageChange(currentPosterPage + 1)">下一页</button>
            </div>
          </div>

          <div class="controls">
            <button class="layui-btn layui-btn-danger" :disabled="loading" @click="downloadCurrentPoster">{{ loading ? '生成中...' : '下载当前页' }}</button>
            <button class="layui-btn layui-btn-danger" @click="view">大图预览</button>
            <button class="layui-btn layui-btn-danger" :disabled="batchGenerateLoading" @click="generateAllPosters">{{ batchGenerateLoading ? '生成中...' : '批量生成所有页' }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('poster')
useHead({ title: '海报生成页面 - 电子元器件之家' })

const activeTab = ref('products')
const loading = ref(false)
const batchGenerateLoading = ref(false)
const posterEl = ref<HTMLElement | null>(null)
const selectedList = ref<HTMLElement | null>(null)

const categories = ref<any[]>([])
const categoryL1 = ref<number>(0)
const categoryL2 = ref<number>(0)
const seller = ref<any[]>([])
const sellerId = ref<number>(0)

const currentPage = ref(1)
const pageSize = ref(72)
const price = ref(1)
const cuname = ref('海报产品')
const totalProducts = ref(0)

const allCategoryProducts = ref<any[]>([])
const categoryProducts = ref<any[]>([])
const selectedProducts = ref<any[]>([])
const savedProducts = ref<any[]>([])

const currentPosterPage = ref(1)
const skuSearchTerm = ref('')

const priceEditDialogVisible = ref(false)
const currentEditProduct = ref<any>({})
const currentEditIndex = ref(-1)

const modalActive = ref(false)
const modalHtml = ref('')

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
  footer: '公司地址：深圳市宝安区西乡街道水库路111号星宏科技园A栋 | 电话：0755-27575531  | 邮箱：twhoau@163.com',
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
  { value: 'style9', label: '模板一', preview: 'linear-gradient(135deg, rgb(255 125 0) 0%, rgb(201 143 26) 100%)' },
  { value: 'style0', label: '模板二', preview: 'linear-gradient(135deg, rgb(111 188 255) 0%, #1a6fc9 100%)' },
  { value: 'style2', label: '供应商模板', preview: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%)' }
])

function toast(msg: string) {
  const el = document.createElement('div')
  el.textContent = msg
  el.style.cssText =
    'position:fixed;left:50%;top:20%;transform:translateX(-50%);background:rgba(0,0,0,.75);color:#fff;padding:10px 18px;border-radius:4px;z-index:99999;font-size:14px;max-width:80%'
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 2000)
}

async function api(url: string, params?: Record<string, any>) {
  return await $fetch<any>(url, { params })
}

// ---------- 分类 / 供应商 ----------
const subCategories = computed(() => {
  const c = categories.value.find((x) => x.id === categoryL1.value)
  return c?.children || []
})

function onCategoryL1() {
  categoryL2.value = 0
  handleCategoryChange()
}

async function fetchCategories() {
  try {
    const res = await api('/index/index/cate')
    categories.value = res?.data || []
  } catch (e) {
    toast('获取分类失败')
  }
}

async function fetchSellers() {
  try {
    const res = await api('/index/index/sellerlist')
    seller.value = res?.data || []
  } catch (e) {
    toast('获取供应商列表失败')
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
    const res = await api('/index/index/product', { id, page: currentPage.value, limit: pageSize.value })
    categoryProducts.value = res?.data || []
    totalProducts.value = categoryProducts.value.length
  } catch (e) {
    toast('获取产品失败')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

async function fetchAllProducts(type?: any) {
  const id = currentCategoryId()
  if (!id) return
  try {
    const res = await api('/index/index/product', { id, limit: 1000, type })
    allCategoryProducts.value = res?.data || []
    categoryProducts.value = [...allCategoryProducts.value]
    totalProducts.value = categoryProducts.value.length
  } catch (e) {
    toast('获取产品失败')
    allCategoryProducts.value = []
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

async function fetchSellerProductsByPage(page: number) {
  if (!sellerId.value) return
  try {
    const res = await api('/index/index/sellerProducts', { id: sellerId.value, page, limit: pageSize.value })
    categoryProducts.value = res?.data || []
    totalProducts.value = categoryProducts.value.length
  } catch (e) {
    toast('获取供应商产品失败')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

function handlePageChange(page: number) {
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
    const info = await api('/index/index/getSellerInfo', { id: sellerId.value })
    const sellerInfo = info?.data || {}
    const res = await api('/index/index/sellerProducts', { id: sellerId.value, page: 1, limit: pageSize.value })
    categoryProducts.value = res?.data || []
    totalProducts.value = categoryProducts.value.length
    if (sellerInfo.name) form.name = sellerInfo.name
    if (sellerInfo.phone) form.phone = sellerInfo.phone
    if (sellerInfo.email) form.email = sellerInfo.email
    if (sellerInfo.website) form.website = sellerInfo.website
    if (sellerInfo.address) form.address = sellerInfo.address
    form.subtitle = `${sellerInfo.name || '供应商'}产品目录 - 欢迎代理商|生产工厂|同行来电合作`
    form.style = 'style2'
    toast(`已切换到供应商: ${form.name}`)
  } catch (e) {
    toast('获取供应商信息失败')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

// ---------- 已保存产品 ----------
async function fetchSavedProducts() {
  try {
    const res = await api('/index/index/savedProducts')
    savedProducts.value = res?.data || []
    selectedProducts.value = [...savedProducts.value]
    toast(`已加载 ${savedProducts.value.length} 个已保存产品`)
  } catch (e) {
    toast('获取已保存产品失败')
  }
}

async function clearSavedProducts() {
  if (!confirm('确定清空已保存的产品？')) return
  try {
    await api('/index/index/clearSavedProducts')
    savedProducts.value = []
    toast('已清空保存的产品')
  } catch (e) {
    toast('清空保存产品失败')
  }
}

// ---------- 已选产品 ----------
const currentPageProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return categoryProducts.value.slice(start, start + pageSize.value)
})

function isProductSelected(product: any) {
  return selectedProducts.value.some((p) => p.id === product.id)
}

function toggleProductSelection(product: any) {
  const idx = selectedProducts.value.findIndex((p) => p.id === product.id)
  if (idx >= 0) selectedProducts.value.splice(idx, 1)
  else selectedProducts.value.push({ ...product })
}

function removeSelectedProduct1(product: any) {
  const index = selectedProducts.value.findIndex((p) => p.id === product.id)
  if (index >= 0) selectedProducts.value.splice(index, 1)
  const idx1 = categoryProducts.value.findIndex((p) => p.id === product.id)
  if (idx1 >= 0) categoryProducts.value.splice(idx1, 1)
}

function addAllVisibleProducts() {
  currentPageProducts.value.forEach((product) => {
    if (!selectedProducts.value.some((p) => p.id === product.id)) selectedProducts.value.push({ ...product })
  })
  toast(`已添加${currentPageProducts.value.length}个产品`)
}

function addAllCategoryProducts() {
  if (!currentCategoryId()) {
    toast('请先选择商品分类')
    return
  }
  const add = () => {
    allCategoryProducts.value.forEach((product) => {
      if (!selectedProducts.value.some((p) => p.id === product.id)) selectedProducts.value.push({ ...product })
    })
    toast(`已添加${allCategoryProducts.value.length}个产品`)
  }
  if (allCategoryProducts.value.length === 0) fetchAllProducts().then(add)
  else add()
}

function addAllCategoryProducts1() {
  if (!currentCategoryId()) {
    toast('请先选择商品分类')
    return
  }
  fetchAllProducts().then(() => {
    allCategoryProducts.value.forEach((product) => {
      if (!selectedProducts.value.some((p) => p.id === product.id)) selectedProducts.value.push({ ...product })
    })
    const merged: any[] = []
    const seen = new Map<string, any>()
    selectedProducts.value.forEach((product) => {
      const glm = (product.glm || '').toString()
      if (glm === '') {
        merged.push(product)
        return
      }
      if (!seen.has(glm)) {
        seen.set(glm, product)
        merged.push(product)
      } else {
        const cur = seen.get(glm)!
        if (product.id < cur.id) {
          const idx = merged.indexOf(cur)
          if (idx >= 0) merged[idx] = product
          seen.set(glm, product)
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
    toast('请先选择供应商')
    return
  }
  try {
    const res = await api('/index/index/sellerAllProducts', { id: sellerId.value, limit: 1000 })
    const list = res?.data || []
    let added = 0
    list.forEach((product: any) => {
      if (!selectedProducts.value.some((p) => p.id === product.id)) {
        selectedProducts.value.push({ ...product })
        added++
      }
    })
    toast(`已添加${added}个供应商产品`)
  } catch (e) {
    toast('获取供应商产品失败')
  }
}

async function removeSelectedProduct(index: number, id: any) {
  selectedProducts.value.splice(index, 1)
  try {
    await api('/index/index/removeProduct', { id })
  } catch (e) {
    /* ignore */
  }
}

function clearSelected() {
  selectedProducts.value = []
  currentPosterPage.value = 1
}

// ---------- 价格编辑 ----------
function openPriceEditor(product: any, index = -1) {
  currentEditProduct.value = product
  currentEditIndex.value = index
  priceEditDialogVisible.value = true
}

function savePriceEdit() {
  if (currentEditIndex.value >= 0) {
    selectedProducts.value[currentEditIndex.value].price = currentEditProduct.value.price
  }
  const inCate = categoryProducts.value.find((p) => p.id === currentEditProduct.value.id)
  if (inCate) inCate.price = currentEditProduct.value.price
  toast('价格更新成功')
  priceEditDialogVisible.value = false
}

// ---------- SKU 定位 ----------
function locateProductBySku() {
  const term = skuSearchTerm.value.trim()
  if (!term) {
    toast('请输入SKU进行搜索')
    return
  }
  const index = selectedProducts.value.findIndex((p) => p.sku && p.sku.includes(term))
  if (index === -1) {
    toast(`未找到包含 "${term}" 的产品`)
    return
  }
  nextTick(() => {
    const list = document.querySelector('.selected-list')
    const item = list?.querySelector(`.selected-item[data-id="${selectedProducts.value[index].id}"]`)
    if (item && list) {
      item.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
      item.classList.add('highlighted')
      setTimeout(() => item.classList.remove('highlighted'), 3000)
      toast(`已定位到第 ${index + 1} 个产品`)
    }
  })
}

// ---------- 分组 / 分页 ----------
const groupedProducts = computed(() => {
  if (!selectedProducts.value || selectedProducts.value.length === 0) return []
  const groups: Record<string, any> = {}
  selectedProducts.value.forEach((product) => {
    const key = product.cate_id + (product.is_main_category ? '_main' : '')
    if (!groups[key]) groups[key] = { cate_name: product.cate_name, products: [], is_main_category: !!product.is_main_category, product_count: 0 }
    groups[key].products.push(product)
    groups[key].product_count++
  })
  return Object.values(groups).sort((a: any, b: any) => {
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
  let currentPageGroups: string[] = []
  let currentPageGroupCount = 0

  const processGroup = (group: any) => {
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
    return groupedProducts.value.map((g: any) => ({ cate_name: g.cate_name, products: g.products }))
  }

  const allPages: any[] = []
  let currentPageGroups: any[] = []
  let currentPageProductCount = 0
  let currentPageGroupCount = 0

  for (const group of groupedProducts.value as any[]) {
    let remaining = [...group.products]
    while (remaining.length > 0) {
      if (currentPageGroupCount >= maxGroupsPerPage) {
        allPages.push([...currentPageGroups])
        currentPageGroups = []
        currentPageProductCount = 0
        currentPageGroupCount = 0
      }
      if (currentPageProductCount >= perPage) {
        allPages.push([...currentPageGroups])
        currentPageGroups = []
        currentPageProductCount = 0
        currentPageGroupCount = 0
      }
      const remainingCapacity = perPage - currentPageProductCount
      if (currentPageProductCount >= threshold && currentPageProductCount > 0) {
        allPages.push([...currentPageGroups])
        currentPageGroups = []
        currentPageProductCount = 0
        currentPageGroupCount = 0
        continue
      }
      let takeCount = Math.min(remainingCapacity, remaining.length)
      if (currentPageProductCount > 0) {
        const pos = currentPageProductCount % columns
        if (pos > 0) {
          const remainingInRow = columns - pos
          if (remainingCapacity <= remainingInRow) {
            allPages.push([...currentPageGroups])
            currentPageGroups = []
            currentPageProductCount = 0
            currentPageGroupCount = 0
            continue
          }
          takeCount = Math.min(takeCount, remainingCapacity - remainingInRow)
        }
      }
      if (takeCount === 0) {
        allPages.push([...currentPageGroups])
        currentPageGroups = []
        currentPageProductCount = 0
        currentPageGroupCount = 0
        continue
      }
      const forPage = remaining.slice(0, takeCount)
      const isNew = !currentPageGroups.some((g) => g.cate_name === group.cate_name)
      if (isNew) {
        currentPageGroupCount++
        currentPageGroups.push({ cate_name: group.cate_name, products: forPage })
      } else {
        const existing = currentPageGroups.find((g) => g.cate_name === group.cate_name)
        if (existing) existing.products.push(...forPage)
      }
      currentPageProductCount += forPage.length
      remaining = remaining.slice(takeCount)
      if (remaining.length === 0) break
      if (currentPageProductCount >= threshold && remaining.length > 0) {
        allPages.push([...currentPageGroups])
        currentPageGroups = []
        currentPageProductCount = 0
        currentPageGroupCount = 0
      }
    }
  }
  if (currentPageGroups.length > 0) allPages.push(currentPageGroups)
  if (allPages.length === 0) allPages.push([])
  const idx = Math.min(currentPosterPage.value - 1, allPages.length - 1)
  return allPages[idx] || []
})

const currentPosterProducts = computed(() => currentPosterGroups.value.flatMap((g: any) => g.products))

const glmGroupedProducts = computed(() => {
  if (!selectedProducts.value || selectedProducts.value.length === 0) return []
  const groups: Record<string, any> = {}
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
  const map: Record<string, string> = {}
  let groupIndex = 1
  ;(glmGroupedProducts.value as any[]).forEach((group) => {
    if (group.products.length === 1) map[group.products[0].id] = `${groupIndex}`
    else group.products.forEach((p: any, i: number) => (map[p.id] = `${groupIndex}-${i + 1}`))
    groupIndex++
  })
  return map
})

function getGlmNumber(id: any) {
  return glmNumberMap.value[id] || '0-0'
}

function handlePosterPageChange(page: number) {
  const valid = Math.max(1, Math.min(page, totalPosterPages.value))
  currentPosterPage.value = valid
}

// ---------- 样式 ----------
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
const headerTextColor = computed(() => (['style1'].includes(form.style) ? '#fff' : '#333'))
const headerTextShadow = computed(() => (['style1'].includes(form.style) ? '2px 2px 4px rgba(0,0,0,0.3)' : 'none'))
const headerDividerColor = computed(() => (['style1'].includes(form.style) ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.1)'))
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
const footerTextColor = computed(() => (['style1'].includes(form.style) ? '#fff' : '#333'))
const footerDividerColor = computed(() => (['style1'].includes(form.style) ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.1)'))

// ---------- 二维码 ----------
async function onQrUpload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const fd = new FormData()
  fd.append('file', file)
  try {
    const res = await $fetch<any>('/api/common/uploadFile', { method: 'POST', body: fd })
    const url = res?.data?.url
    if (url) form.qrCode = url
    else toast(res?.msg || '上传失败')
  } catch (err) {
    toast('上传失败')
  }
}

// ---------- 大图预览 ----------
function view() {
  const el = document.querySelector('.preview-container .poster')
  if (!el) return
  modalHtml.value = el.outerHTML
  modalActive.value = true
}
function closePreview() {
  modalActive.value = false
}

// ---------- 导出 ----------
async function waitImages(root: HTMLElement) {
  const imgs = Array.from(root.querySelectorAll('img'))
  await Promise.all(
    imgs.map((img) => {
      if ((img as HTMLImageElement).complete) return Promise.resolve()
      return new Promise<void>((resolve) => {
        img.addEventListener('load', () => resolve(), { once: true })
        img.addEventListener('error', () => resolve(), { once: true })
      })
    })
  )
}

async function downloadCurrentPoster() {
  if (currentPosterProducts.value.length === 0) {
    toast('当前页没有产品')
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
  } catch (err: any) {
    toast('海报生成失败: ' + (err?.message || err))
  } finally {
    loading.value = false
  }
}

async function generateAllPosters() {
  if (selectedProducts.value.length === 0) {
    toast('请至少选择一个产品')
    return
  }
  if (!posterEl.value) return
  batchGenerateLoading.value = true
  try {
    const { default: html2canvas } = await import('html2canvas')
    const { default: JSZip } = await import('jszip')
    const zip = new JSZip()
    const folder = zip.folder('posters')!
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
  } catch (err: any) {
    toast('生成Zip失败: ' + (err?.message || err))
  } finally {
    batchGenerateLoading.value = false
  }
}

// ---------- 拖拽排序 ----------
let sortable: any = null
let previewSortable: any = null

async function initSortable() {
  if (!selectedList.value) return
  const { default: Sortable } = await import('sortablejs')
  if (sortable) sortable.destroy()
  sortable = new Sortable(selectedList.value, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    handle: '.item-handle',
    onEnd: (evt: any) => {
      const item = selectedProducts.value[evt.oldIndex]
      selectedProducts.value.splice(evt.oldIndex, 1)
      selectedProducts.value.splice(evt.newIndex, 0, item)
    }
  })
}

async function initPreviewSortable() {
  const content = document.querySelector('.preview-panel .content')
  if (!content) return
  const { default: Sortable } = await import('sortablejs')
  if (previewSortable) previewSortable.destroy()
  previewSortable = new Sortable(content, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    handle: '.plist',
    filter: '.cate-header',
    draggable: '.plist',
    onEnd: (evt: any) => {
      if (evt.oldIndex === evt.newIndex) return
      const pageBefore = currentPosterPage.value
      const els = Array.from(content.querySelectorAll('.plist'))
      const ids = els.map((el) => parseInt(el.getAttribute('data-id') || '0'))
      const perPage = productsPerPosterPage.value
      const start = (pageBefore - 1) * perPage
      const end = start + ids.length
      const all = [...selectedProducts.value]
      const original = all.slice(start, end)
      const reordered: any[] = []
      ids.forEach((id) => {
        const p = original.find((x) => x.id === id)
        if (p) reordered.push(p)
      })
      original.forEach((p) => {
        if (!reordered.find((x) => x.id === p.id)) reordered.push(p)
      })
      all.splice(start, reordered.length, ...reordered)
      selectedProducts.value = all
      currentPosterPage.value = pageBefore
      toast(`第${pageBefore}页产品顺序已更新`)
    }
  })
}

watch(
  selectedProducts,
  () => {
    currentPosterPage.value = 1
    nextTick(() => {
      initSortable()
      initPreviewSortable()
    })
  },
  { deep: true }
)

watch(totalPosterPages, (n) => {
  if (currentPosterPage.value > n) currentPosterPage.value = Math.max(1, n)
})

onMounted(async () => {
  fetchCategories()
  fetchSavedProducts()
  fetchSellers()
  setTimeout(() => {
    initSortable()
    initPreviewSortable()
  }, 500)
})
</script>

<style scoped>
.p-tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 16px;
}
.p-tab {
  padding: 10px 18px;
  cursor: pointer;
  color: #606266;
  border-bottom: 2px solid transparent;
}
.p-tab.on {
  color: #409eff;
  border-bottom-color: #409eff;
  font-weight: 600;
}
.p-pane {
  padding: 4px 2px 20px;
}
.pfield {
  display: flex;
  align-items: center;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.pfield > label {
  width: 130px;
  color: #606266;
  font-size: 13px;
  flex: none;
}
.pfield-col {
  align-items: flex-start;
}
.pinput,
.pnum,
.ptextarea {
  height: 34px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 13px;
  min-width: 180px;
  box-sizing: border-box;
}
.pnum {
  min-width: 90px;
  width: 90px;
}
.ptextarea {
  height: auto;
  padding: 8px;
  width: 420px;
  min-width: 420px;
}
.prange {
  width: 240px;
  margin-right: 10px;
}
.pval {
  color: #409eff;
  font-size: 13px;
  min-width: 40px;
}
.pradios {
  display: flex;
  gap: 18px;
  font-size: 13px;
  color: #606266;
}
.pradios label {
  display: flex;
  align-items: center;
  gap: 4px;
}
.sku-search-box {
  display: flex;
  align-items: center;
  margin-left: auto;
}
.pager {
  margin: 0 10px;
  font-size: 13px;
  color: #606266;
}
.pagination {
  align-items: center;
  gap: 6px;
}
.pmask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pdialog {
  background: #fff;
  border-radius: 6px;
  width: 420px;
  padding: 16px;
}
.pdialog-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 14px;
}
.prow {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  font-size: 13px;
}
.prow label {
  width: 90px;
  color: #606266;
}
.pdialog-footer {
  text-align: right;
  margin-top: 8px;
}
:deep(.selected-item.highlighted) {
  background: linear-gradient(135deg, rgba(255, 193, 7, 0.15), rgba(255, 193, 7, 0.3));
  border-left: 4px solid #e6a23c;
}
</style>
