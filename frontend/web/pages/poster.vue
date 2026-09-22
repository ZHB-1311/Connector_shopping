<template>
  <div class="ps-page">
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

    <!-- 价格编辑弹窗 -->
    <div v-if="priceEditDialogVisible" class="ps-mask" @click.self="priceEditDialogVisible = false">
      <div class="ps-dialog">
        <div class="ps-dialog-title">编辑产品价格</div>
        <div class="ps-dialog-body">
          <div class="ps-drow"><label>产品名称</label><span>{{ currentEditProduct.name }}</span></div>
          <div class="ps-drow"><label>SKU</label><span>{{ currentEditProduct.sku }}</span></div>
          <div class="ps-drow"><label>价格</label><input v-model.number="currentEditProduct.price" type="number" min="0" step="0.01" class="ps-input" /></div>
        </div>
        <div class="ps-dialog-footer">
          <button class="ps-btn" @click="priceEditDialogVisible = false">取消</button>
          <button class="ps-btn ps-btn-primary" @click="savePriceEdit">确认</button>
        </div>
      </div>
    </div>

    <div class="container ps-wrap">
      <!-- 顶部信息条 -->
      <div class="ps-head">
        <div class="ps-head-l">
          <h1>智能海报生成器</h1>
          <p>选择分类或供应商批量挑图，拖动排序后一键生成下载</p>
        </div>
        <div class="ps-head-r">
          <span class="ps-stat"><b>{{ selectedProducts.length }}</b> 已选产品</span>
          <span class="ps-stat"><b>{{ totalPosterPages }}</b> 海报页数</span>
        </div>
      </div>

      <div class="ps-layout">
        <!-- 左侧：配置 -->
        <aside class="ps-config">
          <div class="ps-tabs">
            <button type="button" class="ps-tab" :class="{ on: activeTab === 'basic' }" @click="activeTab = 'basic'">基本配置</button>
            <button type="button" class="ps-tab" :class="{ on: activeTab === 'products' }" @click="activeTab = 'products'">产品选择</button>
          </div>

          <div class="ps-panes">
            <!-- 基本配置 -->
            <div v-show="activeTab === 'basic'" class="ps-pane ps-pane-basic">
              <div class="ps-sec">
                <div class="ps-sec-title">画布尺寸</div>
                <div class="ps-row">
                  <label>宽度</label>
                  <input v-model.number="form.posterWidth" type="range" min="600" max="2480" step="50" class="ps-range" />
                  <input v-model.number="form.posterWidth" type="number" class="ps-num" />
                  <span class="ps-unit">px</span>
                </div>
                <div class="ps-row">
                  <label>高度</label>
                  <input v-model.number="form.posterHeight" type="range" min="800" max="3588" step="50" class="ps-range" />
                  <input v-model.number="form.posterHeight" type="number" class="ps-num" />
                  <span class="ps-unit">px</span>
                </div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">海报模板</div>
                <div class="ps-styles">
                  <div
                    v-for="s in styles"
                    :key="s.value"
                    class="ps-style"
                    :class="{ on: form.style === s.value }"
                    :style="{ background: s.preview }"
                    @click="form.style = s.value"
                  >
                    <span>{{ s.label }}</span>
                  </div>
                </div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">文案</div>
                <div class="ps-row"><label>主标题</label><input v-model="form.name" type="text" class="ps-input" placeholder="输入海报标题" /></div>
                <div class="ps-row"><label>副标题</label><input v-model="form.subtitle" type="text" class="ps-input" placeholder="输入副标题" /></div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">字体大小</div>
                <div class="ps-row"><label>主标题</label><input v-model.number="form.titleFontSize" type="range" min="12" max="72" step="2" class="ps-range" /><b class="ps-val">{{ form.titleFontSize }}</b></div>
                <div class="ps-row"><label>副标题</label><input v-model.number="form.subtitleFontSize" type="range" min="10" max="48" step="2" class="ps-range" /><b class="ps-val">{{ form.subtitleFontSize }}</b></div>
                <div class="ps-row"><label>头部联系</label><input v-model.number="form.lianxisize" type="range" min="10" max="48" step="2" class="ps-range" /><b class="ps-val">{{ form.lianxisize }}</b></div>
                <div class="ps-row"><label>底部信息</label><input v-model.number="form.footerFontSize" type="range" min="8" max="36" step="2" class="ps-range" /><b class="ps-val">{{ form.footerFontSize }}</b></div>
                <div class="ps-row"><label>料号</label><input v-model.number="form.skuFontSize" type="range" min="14" max="30" step="1" class="ps-range" /><b class="ps-val">{{ form.skuFontSize }}</b></div>
                <div class="ps-row"><label>产品名</label><input v-model.number="form.nameFontSize" type="range" min="14" max="30" step="1" class="ps-range" /><b class="ps-val">{{ form.nameFontSize }}</b></div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">版式与产品区</div>
                <div class="ps-row"><label>头部高度</label><input v-model.number="form.topHeight" type="range" min="100" max="580" step="10" class="ps-range" /><b class="ps-val">{{ form.topHeight }}</b></div>
                <div class="ps-row"><label>内容高度</label><input v-model.number="form.contentHeight" type="range" min="500" max="2988" step="10" class="ps-range" /><b class="ps-val">{{ form.contentHeight }}</b></div>
                <div class="ps-row"><label>底部高度</label><input v-model.number="form.bottomHeight" type="range" min="100" max="640" step="10" class="ps-range" /><b class="ps-val">{{ form.bottomHeight }}</b></div>
                <div class="ps-row"><label>每行产品</label><input v-model.number="form.columns" type="range" min="2" max="7" step="1" class="ps-range" /><b class="ps-val">{{ form.columns }}</b></div>
                <div class="ps-row"><label>产品间距</label><input v-model.number="form.gap" type="range" min="5" max="60" step="5" class="ps-range" /><b class="ps-val">{{ form.gap }}</b></div>
                <div class="ps-row"><label>产品高度</label><input v-model.number="form.productHeight" type="range" min="100" max="900" step="10" class="ps-range" /><b class="ps-val">{{ form.productHeight }}</b></div>
                <div class="ps-row"><label>图片高度</label><input v-model.number="form.imageHeight" type="range" min="50" max="1400" step="10" class="ps-range" /><b class="ps-val">{{ form.imageHeight }}</b></div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">底部与二维码</div>
                <div class="ps-row ps-row-col"><label>底部信息</label><textarea v-model="form.footer" rows="3" class="ps-textarea" placeholder="输入底部联系信息"></textarea></div>
                <div class="ps-row">
                  <label>二维码</label>
                  <label class="ps-file"><input type="file" accept="image/*" @change="onQrUpload" /><span>选择图片</span></label>
                  <button v-if="form.qrCode" class="ps-btn ps-btn-sm" @click="form.qrCode = ''">清除</button>
                  <img v-if="form.qrCode" :src="form.qrCode" class="ps-qr" />
                </div>
              </div>
            </div>

            <!-- 产品选择 -->
            <div v-show="activeTab === 'products'" class="ps-pane ps-pane-products">
              <div class="ps-sec">
                <div class="ps-sec-title">商品范围</div>
                <div class="ps-row">
                  <label>一级分类</label>
                  <select v-model="categoryL1" class="ps-input" @change="onCategoryL1">
                    <option :value="0">请选择一级分类</option>
                    <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
                  </select>
                </div>
                <div v-if="subCategories.length" class="ps-row">
                  <label>子分类</label>
                  <select v-model="categoryL2" class="ps-input" @change="handleCategoryChange">
                    <option :value="0">（当前一级分类）</option>
                    <option v-for="c in subCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
                  </select>
                </div>
                <div class="ps-row">
                  <label>按供应商</label>
                  <select v-model="sellerId" class="ps-input" @change="handleSellerChange">
                    <option :value="0">请选择供应商</option>
                    <option v-for="s in seller" :key="s.id" :value="s.id">{{ s.name }}</option>
                  </select>
                </div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">取数与价格</div>
                <div class="ps-row">
                  <label>每页数量</label>
                  <input v-model.number="pageSize" type="number" min="1" max="100" class="ps-num" />
                  <button class="ps-btn ps-btn-sm" @click="fetchAllProducts()">获取所有产品</button>
                </div>
                <div class="ps-row"><label>标题</label><input v-model="cuname" type="text" class="ps-input" placeholder="默认「海报产品」" /></div>
                <div class="ps-row">
                  <label>价格显示</label>
                  <div class="ps-pills">
                    <button type="button" class="ps-pill" :class="{ on: price === 1 }" @click="price = 1">不显示</button>
                    <button type="button" class="ps-pill" :class="{ on: price === 3 }" @click="price = 3">模式一</button>
                    <button type="button" class="ps-pill" :class="{ on: price === 2 }" @click="price = 2">模式二</button>
                  </div>
                </div>
              </div>

              <div v-if="categoryProducts.length > 0" class="ps-sec">
                <div class="ps-sec-title">
                  选择产品
                  <span class="ps-sec-sub">已选 {{ selectedProducts.length }}</span>
                </div>
                <div class="product-grid">
                  <div
                    v-for="product in currentPageProducts"
                    :key="product.id"
                    class="product-card"
                    :class="{ selected: isProductSelected(product) }"
                    @click="toggleProductSelection(product)"
                  >
                    <div class="product-image"><img :src="product.image || ''" :alt="product.name" /></div>
                    <div class="product-info">
                      <div class="product-name">{{ product.name }}</div>
                      <div class="product-sku">SKU: {{ product.sku }}</div>
                      <div v-if="price != 1" class="product-price">
                        <span>￥{{ product.price || 0 }}</span>
                        <span class="price-edit-btn" @click.stop="openPriceEditor(product)">编辑</span>
                      </div>
                    </div>
                    <div class="remove-btn" @click.stop="removeSelectedProduct1(product)">×</div>
                  </div>
                </div>
                <div class="ps-pager">
                  <button class="ps-btn ps-btn-sm" :disabled="currentPage <= 1" @click="handlePageChange(currentPage - 1)">上一页</button>
                  <span>{{ currentPage }} / {{ Math.max(1, Math.ceil(totalProducts / pageSize)) }}</span>
                  <button class="ps-btn ps-btn-sm" :disabled="currentPage >= Math.ceil(totalProducts / pageSize)" @click="handlePageChange(currentPage + 1)">下一页</button>
                </div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">批量操作</div>
                <div class="ps-actions">
                  <button class="ps-btn ps-btn-sm" @click="addAllVisibleProducts">添加本页全部</button>
                  <button class="ps-btn ps-btn-sm" @click="addAllCategoryProducts">添加分类全部</button>
                  <button class="ps-btn ps-btn-sm" @click="addAllCategoryProducts1">全部合并叠层</button>
                  <button v-if="sellerId" class="ps-btn ps-btn-sm" @click="addAllSellerProducts">添加供应商全部</button>
                  <button class="ps-btn ps-btn-sm ps-btn-danger" @click="clearSelected">清空已选</button>
                </div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">
                  已选产品
                  <span class="ps-sec-sub">共 {{ selectedProducts.length }} 个 · 可拖动排序</span>
                </div>
                <div class="ps-search">
                  <input v-model="skuSearchTerm" type="text" class="ps-input" placeholder="输入 SKU 定位产品..." @keyup.enter="locateProductBySku" />
                  <button class="ps-btn ps-btn-sm" @click="locateProductBySku">定位</button>
                </div>
                <div ref="selectedList" class="selected-list">
                  <div v-for="(product, index) in selectedProducts" :key="product.id + '-' + index" class="selected-item" :data-id="product.id">
                    <div class="item-handle"><i class="layui-icon layui-icon-shrink-right"></i></div>
                    <div class="item-info">
                      <div class="product-name">{{ product.name }}</div>
                      <div class="product-sku">SKU: {{ product.sku }}</div>
                      <div v-if="price != 1" class="product-price">
                        <span>￥{{ product.price || 0 }}</span>
                        <span class="price-edit-btn" @click="openPriceEditor(product, index)">编辑</span>
                      </div>
                    </div>
                    <div class="remove-btn" @click="removeSelectedProduct(index, product.id)">×</div>
                  </div>
                  <div v-if="!selectedProducts.length" class="ps-empty">还没有选择产品</div>
                </div>
              </div>

              <div class="ps-sec">
                <div class="ps-sec-title">已保存的产品</div>
                <div class="ps-actions">
                  <button class="ps-btn ps-btn-sm" @click="fetchSavedProducts">获取已保存产品</button>
                  <button class="ps-btn ps-btn-sm ps-btn-danger" @click="clearSavedProducts">清空已保存</button>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <!-- 右侧：预览 -->
        <section class="ps-preview">
          <div class="ps-preview-card">
            <div class="ps-preview-head">
              <h3>海报预览</h3>
              <span>第 {{ currentPosterPage }} / {{ totalPosterPages }} 页 · {{ currentPosterProducts.length }} 个产品</span>
            </div>

            <div class="ps-stage">
              <div class="ps-stage-inner" :style="{ width: stageW + 'px', height: stageH + 'px' }">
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

            <div v-if="totalPosterPages > 1" class="ps-pager">
              <button class="ps-btn ps-btn-sm" :disabled="currentPosterPage <= 1" @click="handlePosterPageChange(currentPosterPage - 1)">上一页</button>
              <span>{{ currentPosterPage }} / {{ totalPosterPages }}</span>
              <button class="ps-btn ps-btn-sm" :disabled="currentPosterPage >= totalPosterPages" @click="handlePosterPageChange(currentPosterPage + 1)">下一页</button>
            </div>

            <div class="ps-toolbar">
              <button class="ps-btn ps-btn-primary ps-btn-lg ps-btn-block" :disabled="loading" @click="downloadCurrentPoster">
                <i class="layui-icon layui-icon-download-circle"></i>{{ loading ? '生成中...' : '下载当前页' }}
              </button>
              <div class="ps-toolbar-row">
                <button class="ps-btn" @click="view"><i class="layui-icon layui-icon-search"></i>大图预览</button>
                <button class="ps-btn ps-btn-dark" :disabled="batchGenerateLoading" @click="generateAllPosters">
                  <i class="layui-icon layui-icon-file-zip"></i>{{ batchGenerateLoading ? '生成中...' : '批量生成' }}
                </button>
              </div>
            </div>

            <!-- 隐藏的真实尺寸海报（导出用） -->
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
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('poster')
definePageMeta({ middleware: 'staff' })
const { load: loadSite } = useSite()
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
  { value: 'style9', label: '模板一', preview: 'linear-gradient(135deg, #ff7d00 0%, #c98f1a 100%)' },
  { value: 'style0', label: '模板二', preview: 'linear-gradient(135deg, #6fbcff 0%, #1a6fc9 100%)' },
  { value: 'style2', label: '供应商模板', preview: 'linear-gradient(135deg, #f5f7fa 0%, #e4e7ed 100%)' }
])

// 预览舞台尺寸：预览列宽见 .ps-layout（380px），扣掉卡片/舞台内边距后按「宽+高」双向约束缩放
const PREVIEW_COL_W = 380
const CARD_PAD = 14
const STAGE_PAD = 12
const STAGE_MAX_H = 420
const stageMaxW = PREVIEW_COL_W - CARD_PAD * 2 - STAGE_PAD * 2
const miniScale = computed(() => Math.min(stageMaxW / form.posterWidth, STAGE_MAX_H / form.posterHeight))
const stageW = computed(() => Math.round(form.posterWidth * miniScale.value))
const stageH = computed(() => Math.round(form.posterHeight * miniScale.value))

function toast(msg: string) {
  const el = document.createElement('div')
  el.textContent = msg
  el.style.cssText =
    'position:fixed;left:50%;top:18%;transform:translateX(-50%);background:rgba(17,24,39,.86);color:#fff;padding:11px 20px;border-radius:8px;z-index:99999;font-size:14px;max-width:80%;box-shadow:0 10px 30px rgba(0,0,0,.25)'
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
    const res = await apiGet<any>('/api/goods/savedProducts')
    savedProducts.value = res || []
    selectedProducts.value = [...savedProducts.value]
    toast(`已加载 ${savedProducts.value.length} 个已保存产品`)
  } catch (e) {
    toast('获取已保存产品失败')
  }
}

async function clearSavedProducts() {
  if (!confirm('确定清空已保存的产品？')) return
  try {
    await apiPost('/api/goods/clearSavedProducts')
    savedProducts.value = []
    selectedProducts.value = []
    await loadSite(true)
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
  const content = document.querySelector('.ps-stage .content')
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
.ps-page {
  padding: 16px 0 40px;
}

/* 顶部信息条：与 header 同宽（.container 1200px），只留标题 + 两个关键数字 */
.ps-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: #fff;
  border: 1px solid #eef2f6;
  border-radius: var(--r-sm);
  padding: 12px 16px;
  margin-bottom: 14px;
}
.ps-head-l {
  min-width: 0;
}
.ps-head h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #1f2329;
  line-height: 1.3;
}
.ps-head p {
  margin: 3px 0 0;
  font-size: 12px;
  color: #8f959e;
}
.ps-head-r {
  display: flex;
  gap: 10px;
  flex: none;
}
.ps-stat {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  background: var(--c-accent-soft);
  border: 1px solid #d9ecfb;
  color: #5b6570;
  border-radius: var(--r-pill);
  padding: 5px 14px;
  font-size: 12px;
  white-space: nowrap;
}
.ps-stat b {
  font-size: 16px;
  color: var(--c-accent);
}

/* 布局：左配置自适应，右预览固定窄列（贴合海报竖版比例，避免舞台留白） */
.ps-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 16px;
  align-items: start;
}

/* 左：配置卡片 */
.ps-config {
  background: #fff;
  border: 1px solid #eef2f6;
  border-radius: var(--r-sm);
  overflow: hidden;
}
.ps-tabs {
  display: flex;
  padding: 8px;
  gap: 8px;
  background: var(--c-bg);
  border-bottom: 1px solid #eef2f6;
  position: sticky;
  top: 0;
  z-index: 5;
}
.ps-tab {
  flex: 1;
  height: 38px;
  border: none;
  border-radius: var(--r-sm);
  background: transparent;
  color: #5b6570;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.ps-tab.on {
  background: #fff;
  color: var(--c-accent);
  box-shadow: 0 2px 8px rgba(0, 148, 232, 0.16);
}
.ps-panes {
  padding: 4px 18px 18px;
}
/* 分区不再套盒子，改用分隔线，避免卡中卡 */
.ps-sec {
  padding: 16px 0;
  border-top: 1px solid #eef2f6;
}
.ps-sec:first-child {
  border-top: 0;
  padding-top: 4px;
}
/* 基本配置：标题在左、控件在右的横向分区 */
.ps-pane-basic .ps-sec {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr);
  column-gap: 18px;
  align-items: start;
}
.ps-pane-basic .ps-sec-title {
  grid-column: 1;
  grid-row: 1;
  margin-bottom: 0;
}
.ps-pane-basic .ps-sec > *:not(.ps-sec-title) {
  grid-column: 2;
}
.ps-sec-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #1f2329;
  margin-bottom: 12px;
  padding-left: 9px;
  border-left: 3px solid var(--c-accent);
  line-height: 18px;
}
.ps-sec-sub {
  font-weight: 400;
  font-size: 12px;
  color: #8f959e;
}
.ps-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  min-height: 36px;
}
.ps-row:last-child {
  margin-bottom: 0;
}
.ps-row > label {
  flex: none;
  width: 72px;
  font-size: 13px;
  color: #5b6570;
}
.ps-row-col {
  align-items: flex-start;
}
.ps-input,
.ps-num,
.ps-textarea {
  flex: 1;
  min-width: 0;
  max-width: 360px;
  height: 36px;
  border: 1px solid #dfe5ec;
  border-radius: var(--r-sm);
  padding: 0 10px;
  font-size: 13px;
  color: #1f2329;
  background: #fff;
  outline: none;
  box-sizing: border-box;
}
.ps-input:focus,
.ps-num:focus,
.ps-textarea:focus {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(0, 148, 232, 0.12);
}
.ps-num {
  flex: none;
  width: 96px;
}
.ps-textarea {
  max-width: 560px;
  height: auto;
  padding: 8px 10px;
  resize: vertical;
}
.ps-range {
  flex: 1;
  min-width: 0;
  max-width: 340px;
  accent-color: var(--c-accent);
}
.ps-val {
  flex: none;
  width: 34px;
  text-align: right;
  font-size: 13px;
  color: var(--c-accent);
}
.ps-unit {
  flex: none;
  font-size: 12px;
  color: var(--c-label);
}

/* 模板选择 */
.ps-styles {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.ps-style {
  height: 62px;
  border-radius: var(--r-sm);
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 8px;
  border: 2px solid transparent;
  transition: all 0.15s;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04);
}
.ps-style span {
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  background: rgba(0, 0, 0, 0.28);
  padding: 2px 8px;
  border-radius: var(--r-pill);
}
.ps-style.on {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(0, 148, 232, 0.2);
}

/* 价格模式 pill */
.ps-pills {
  display: flex;
  gap: 8px;
}
.ps-pill {
  border: 1px solid #dfe5ec;
  background: #fff;
  border-radius: var(--r-pill);
  padding: 6px 14px;
  font-size: 13px;
  color: #5b6570;
  cursor: pointer;
}
.ps-pill.on {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}

/* 按钮 */
.ps-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 38px;
  padding: 0 16px;
  border: 1px solid #dfe5ec;
  border-radius: var(--r-sm);
  background: #fff;
  color: #3a4550;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;
}
.ps-btn:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.ps-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.ps-btn-sm {
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
  border-radius: var(--r-sm);
}
.ps-btn-lg {
  height: 46px;
  padding: 0 20px;
  font-size: 15px;
  font-weight: 600;
  border-radius: var(--r-sm);
}
.ps-btn-primary {
  background: linear-gradient(90deg, var(--c-accent), #35baf6);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 8px 18px rgba(0, 148, 232, 0.28);
}
.ps-btn-primary:hover {
  color: #fff;
  filter: brightness(1.05);
}
.ps-btn-dark {
  background: #1f2d3d;
  border-color: #1f2d3d;
  color: #fff;
}
.ps-btn-dark:hover {
  color: #fff;
  background: #2b3b4e;
}
.ps-btn-danger {
  color: #e93323;
  border-color: #f6c9c4;
}
.ps-btn-danger:hover {
  background: #fef0ef;
  color: #e93323;
  border-color: #e93323;
}
.ps-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.ps-search {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

/* 产品网格（覆盖旧 poster.css） */
.ps-config .product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
  width: auto;
  max-height: 420px;
  overflow-y: auto;
  padding: 2px;
}
.ps-config .product-card {
  width: auto;
  border: 1px solid #eef2f6;
  border-radius: var(--r-sm);
  padding: 8px;
  cursor: pointer;
  transition: all 0.15s;
  position: relative;
  background: #fff;
}
.ps-config .product-card:hover {
  border-color: var(--c-accent);
  box-shadow: 0 6px 16px rgba(0, 148, 232, 0.12);
}
.ps-config .product-card.selected {
  border-color: #23c343;
  background: #f0fbf2;
}
.ps-config .product-image {
  height: 84px;
  margin-bottom: 8px;
}
.ps-config .product-name {
  font-size: 12px;
}
.ps-config .product-sku {
  font-size: 11px;
}
.ps-config .product-price {
  font-size: 12px;
  color: #e4393c;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.ps-config .remove-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #fff;
  border-radius: 50%;
}
.ps-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
  font-size: 13px;
  color: #5b6570;
}

/* 已选列表 */
.ps-config .selected-list {
  min-height: 90px;
  max-height: 280px;
  overflow-y: auto;
  padding: 8px;
  background: var(--c-bg);
  border-radius: var(--r-sm);
  border: 1px dashed #dfe5ec;
}
.ps-config .selected-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  margin-bottom: 8px;
  background: #fff;
  border: 1px solid #eef2f6;
  border-radius: var(--r-sm);
  cursor: move;
  transition: box-shadow 0.15s;
}
.ps-config .selected-item:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}
.ps-config .item-handle {
  color: var(--c-label);
  cursor: move;
}
.ps-config .item-info {
  flex: 1;
  min-width: 0;
}
.ps-config .item-info .product-name {
  font-size: 13px;
  font-weight: 600;
  color: #1f2329;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ps-config .item-info .product-sku {
  font-size: 12px;
  color: #8f959e;
}
.ps-config .remove-btn {
  color: var(--c-label);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
}
.ps-config .remove-btn:hover {
  color: #e93323;
}
.ps-empty {
  text-align: center;
  color: var(--c-label);
  font-size: 13px;
  padding: 24px 0;
}

/* 右：预览 */
.ps-preview {
  position: sticky;
  top: 12px;
}
.ps-preview-card {
  background: #fff;
  border: 1px solid #eef2f6;
  border-radius: var(--r-sm);
  padding: 14px;
}
.ps-preview-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 12px;
}
.ps-preview-head h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #1f2329;
}
.ps-preview-head span {
  font-size: 12px;
  color: #8f959e;
}
.ps-stage {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  background: repeating-conic-gradient(#f2f5f8 0% 25%, #e9eef3 0% 50%) 50% / 22px 22px;
  border-radius: var(--r-sm);
  padding: 12px;
}
.ps-stage-inner {
  position: relative;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  background: #fff;
  border-radius: var(--r-xs);
}
.ps-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}
.ps-toolbar-row {
  display: flex;
  gap: 10px;
}
.ps-toolbar-row .ps-btn {
  flex: 1;
  min-width: 0;
}
.ps-btn-block {
  width: 100%;
}

/* 弹窗 */
.ps-mask {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.5);
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ps-dialog {
  background: #fff;
  border-radius: var(--r-md);
  width: 420px;
  max-width: calc(100vw - 32px);
  padding: 20px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
}
.ps-dialog-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 16px;
}
.ps-drow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 13px;
}
.ps-drow label {
  width: 70px;
  color: #5b6570;
}
.ps-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}
.ps-qr {
  width: 56px;
  height: 56px;
  object-fit: contain;
  border: 1px solid #eef2f6;
  border-radius: var(--r-sm);
}
.ps-file {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 14px;
  border: 1px dashed #b9c4cf;
  border-radius: var(--r-sm);
  font-size: 13px;
  color: #5b6570;
  cursor: pointer;
  background: #fff;
}
.ps-file input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.ps-file:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}

:deep(.selected-item.highlighted) {
  background: linear-gradient(135deg, rgba(255, 193, 7, 0.15), rgba(255, 193, 7, 0.3));
  border-left: 4px solid #e6a23c;
}

@media (max-width: 1080px) {
  .ps-layout {
    grid-template-columns: 1fr;
  }
  .ps-preview {
    position: static;
  }
  .ps-pane-basic .ps-sec {
    display: block;
  }
}
</style>
