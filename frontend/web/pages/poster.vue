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
          <button class="pt-btn" @click="priceEditDialogVisible = false">取消</button>
          <button class="pt-btn pt-btn--primary" @click="savePriceEdit">确认</button>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="ps-header"><span>智能海报生成器</span></div>

      <div class="main-content">
        <!-- 左：配置 -->
        <div class="config-panel">
          <div class="pt-tabs">
            <button type="button" class="pt-tab" :class="{ on: activeTab === 'basic' }" @click="activeTab = 'basic'">基本配置</button>
            <button type="button" class="pt-tab" :class="{ on: activeTab === 'products' }" @click="activeTab = 'products'">产品选择</button>
          </div>

          <!-- 基本配置 -->
          <div v-show="activeTab === 'basic'">
            <div class="poster-size-controls">
              <div class="size-control-group">
                <label>海报宽度</label>
                <div class="size-input"><input v-model.number="form.posterWidth" type="range" min="600" max="2480" step="50" class="pt-range" /></div>
                <input v-model.number="form.posterWidth" type="number" min="600" max="2480" class="pt-num-in" />
                <span class="size-unit">px</span>
              </div>
              <div class="size-control-group">
                <label>海报高度</label>
                <div class="size-input"><input v-model.number="form.posterHeight" type="range" min="800" max="3588" step="50" class="pt-range" /></div>
                <input v-model.number="form.posterHeight" type="number" min="800" max="3588" class="pt-num-in" />
                <span class="size-unit">px</span>
              </div>
            </div>

            <div class="fm-item">
              <label>海报样式</label>
              <div class="fm-ctl fm-ctl-block">
                <select v-model="form.style" class="pt-input">
                  <option v-for="s in styles" :key="s.value" :value="s.value">{{ s.label }}</option>
                </select>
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
            </div>

            <div class="fm-item">
              <label>海报标题</label>
              <div class="fm-ctl"><input v-model="form.name" type="text" class="pt-input" placeholder="输入海报标题" /></div>
            </div>
            <div class="fm-item">
              <label>副标题</label>
              <div class="fm-ctl"><input v-model="form.subtitle" type="text" class="pt-input" placeholder="输入副标题" /></div>
            </div>

            <div class="fm-item">
              <label>主标题字体大小</label>
              <div class="fm-ctl"><input v-model.number="form.titleFontSize" type="range" min="12" max="72" step="2" class="pt-range" /><input v-model.number="form.titleFontSize" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>副标题字体大小</label>
              <div class="fm-ctl"><input v-model.number="form.subtitleFontSize" type="range" min="10" max="48" step="2" class="pt-range" /><input v-model.number="form.subtitleFontSize" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>头部联系方式字体大小</label>
              <div class="fm-ctl"><input v-model.number="form.lianxisize" type="range" min="10" max="48" step="2" class="pt-range" /><input v-model.number="form.lianxisize" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>底部信息字体大小</label>
              <div class="fm-ctl"><input v-model.number="form.footerFontSize" type="range" min="8" max="36" step="2" class="pt-range" /><input v-model.number="form.footerFontSize" type="number" class="pt-num-in" /></div>
            </div>

            <div class="fm-item">
              <label>海报头部高度</label>
              <div class="fm-ctl"><input v-model.number="form.topHeight" type="range" min="100" max="580" step="10" class="pt-range" /><input v-model.number="form.topHeight" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>产品区域高度</label>
              <div class="fm-ctl"><input v-model.number="form.contentHeight" type="range" min="500" max="2988" step="10" class="pt-range" /><input v-model.number="form.contentHeight" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>海报底部高度</label>
              <div class="fm-ctl"><input v-model.number="form.bottomHeight" type="range" min="100" max="640" step="10" class="pt-range" /><input v-model.number="form.bottomHeight" type="number" class="pt-num-in" /></div>
            </div>

            <div class="fm-item">
              <label>每行产品数</label>
              <div class="fm-ctl"><input v-model.number="form.columns" type="range" min="2" max="7" step="1" class="pt-range" /><input v-model.number="form.columns" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>产品间距</label>
              <div class="fm-ctl"><input v-model.number="form.gap" type="range" min="5" max="60" step="5" class="pt-range" /><input v-model.number="form.gap" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>产品高度</label>
              <div class="fm-ctl"><input v-model.number="form.productHeight" type="range" min="100" max="900" step="10" class="pt-range" /><input v-model.number="form.productHeight" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>图片高度</label>
              <div class="fm-ctl"><input v-model.number="form.imageHeight" type="range" min="50" max="1400" step="10" class="pt-range" /><input v-model.number="form.imageHeight" type="number" class="pt-num-in" /></div>
            </div>

            <div class="fm-item">
              <label>料号字体大小</label>
              <div class="fm-ctl"><input v-model.number="form.skuFontSize" type="range" min="14" max="30" step="1" class="pt-range" /><input v-model.number="form.skuFontSize" type="number" class="pt-num-in" /></div>
            </div>
            <div class="fm-item">
              <label>产品名字体大小</label>
              <div class="fm-ctl"><input v-model.number="form.nameFontSize" type="range" min="14" max="30" step="1" class="pt-range" /><input v-model.number="form.nameFontSize" type="number" class="pt-num-in" /></div>
            </div>

            <div class="fm-item fm-item-top">
              <label>底部信息</label>
              <div class="fm-ctl"><textarea v-model="form.footer" rows="3" class="pt-textarea" placeholder="输入底部联系信息"></textarea></div>
            </div>

            <div class="fm-item">
              <label>二维码图片</label>
              <div class="fm-ctl">
                <label class="ps-file"><input type="file" accept="image/*" @change="onQrUpload" /><span>选择图片</span></label>
                <img v-if="form.qrCode" :src="form.qrCode" class="ps-qr" />
                <button v-if="form.qrCode" class="pt-btn" @click="form.qrCode = ''">清除</button>
              </div>
            </div>
          </div>

          <!-- 产品选择 -->
          <div v-show="activeTab === 'products'">
            <div class="fm-item">
              <label>商品分类</label>
              <div class="fm-ctl">
                <select v-model.number="selectedCategory" class="pt-input" @change="handleCategoryChange">
                  <option :value="0">请选择商品分类</option>
                  <optgroup v-for="c in cateOptions" :key="c.id" :label="c.name">
                    <option v-for="o in c.options" :key="o.id" :value="o.id">{{ o.name }}</option>
                  </optgroup>
                </select>
                <span v-if="cateTotal > 0" class="fm-hint">共 {{ cateTotal }} 个商品</span>
              </div>
            </div>

            <div class="fm-item">
              <label>按供应商</label>
              <div class="fm-ctl">
                <select v-model.number="sellerId" class="pt-input" @change="handleSellerChange">
                  <option :value="0">请选择供应商</option>
                  <option v-for="s in seller" :key="s.id" :value="s.id">{{ s.name }}</option>
                </select>
                <span v-if="sellerTotal > 0" class="fm-hint">共 {{ sellerTotal }} 个商品</span>
              </div>
            </div>

            <div class="fm-item">
              <label>每页产品数</label>
              <div class="fm-ctl">
                <div class="pt-stepper">
                  <button type="button" @click="pageSize = Math.max(1, pageSize - 1)">−</button>
                  <input v-model.number="pageSize" type="number" min="1" max="100" />
                  <button type="button" @click="pageSize = Math.min(100, pageSize + 1)">+</button>
                </div>
                <button class="pt-btn pt-btn--primary" @click="fetchAllProducts()">获取所有产品</button>
              </div>
            </div>

            <div class="fm-item">
              <label>标题</label>
              <div class="fm-ctl"><input v-model="cuname" type="text" class="pt-input" placeholder="输入标题默认为海报产品" /></div>
            </div>

            <div class="fm-item">
              <label>价格显示模式</label>
              <div class="fm-ctl">
                <div class="pt-radio-group">
                  <label class="pt-radio"><input v-model.number="price" type="radio" :value="1" />不显示</label>
                  <label class="pt-radio"><input v-model.number="price" type="radio" :value="3" />模式一</label>
                  <label class="pt-radio"><input v-model.number="price" type="radio" :value="2" />模式二</label>
                </div>
              </div>
            </div>

            <div class="product-selector" v-if="categoryProducts.length > 0">
              <div class="product-selector-title">
                <i class="layui-icon layui-icon-goods"></i>
                <span>选择产品 (共 {{ totalProducts }} 个商品 · 已选 {{ selectedProducts.length }})</span>
              </div>

              <div class="pagination">
                <button class="pt-btn" :disabled="currentPage <= 1" @click="handlePageChange(currentPage - 1)">上一页</button>
                <span class="pt-pageinfo">{{ currentPage }} / {{ Math.max(1, Math.ceil(totalProducts / pageSize)) }}</span>
                <button class="pt-btn" :disabled="currentPage >= Math.ceil(totalProducts / pageSize)" @click="handlePageChange(currentPage + 1)">下一页</button>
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
                      <span>价格: {{ product.price || 0 }}元</span>
                      <span class="price-edit-btn" @click.stop="openPriceEditor(product)"><i class="layui-icon layui-icon-edit"></i> 编辑</span>
                    </div>
                  </div>
                  <div class="remove-btn" @click.stop="removeSelectedProduct1(product)"><i class="layui-icon layui-icon-close"></i></div>
                </div>
              </div>
            </div>

            <div class="batch-controls">
              <button class="pt-btn" @click="addAllVisibleProducts"><i class="layui-icon layui-icon-add-1"></i> 添加本页全部</button>
              <button class="pt-btn" @click="addAllCategoryProducts"><i class="layui-icon layui-icon-add-1"></i> 添加分类全部</button>
              <button class="pt-btn" @click="addAllCategoryProducts1"><i class="layui-icon layui-icon-add-1"></i> 全部合并叠层</button>
              <button v-if="sellerId" class="pt-btn" @click="addAllSellerProducts"><i class="layui-icon layui-icon-add-1"></i> 添加供应商全部</button>
              <button class="pt-btn" @click="clearSelected"><i class="layui-icon layui-icon-delete"></i> 清空已选</button>
            </div>

            <div class="fm-item fm-item-saved">
              <label>已保存的产品</label>
              <div class="fm-ctl">
                <button class="pt-btn" @click="fetchSavedProducts"><i class="layui-icon layui-icon-refresh"></i> 获取已保存产品</button>
                <button class="pt-btn pt-btn--danger" @click="clearSavedProducts"><i class="layui-icon layui-icon-delete"></i> 清空已保存</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 右：预览 -->
        <div class="preview-panel">
          <h3 class="preview-title"><i class="layui-icon layui-icon-picture"></i><span>海报预览</span></h3>

          <div class="mini-preview">
            <div class="mini-preview-wrap" @mouseover="onPosterHover" @mouseleave="onPosterLeave">
              <div class="mini-preview-container">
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
              <!-- 海报上直接操作：覆盖层在缩放之外，不进入导出用的隐藏真实尺寸副本 -->
              <div v-if="hoverProduct" class="poster-focus" :style="focusStyle"></div>
              <div v-if="hoverProduct" class="poster-acts" :style="actsStyle">
                <button class="pt-btn pt-btn--primary" @click="editHoverProduct">改价</button>
                <button class="pt-btn pt-btn--danger" @click="deleteHoverProduct">删除</button>
              </div>
            </div>
          </div>

          <div class="pt-pager" v-if="totalPosterPages > 1">
            <span>第 {{ currentPosterPage }} 页 / 共 {{ totalPosterPages }} 页 ({{ currentPosterProducts.length }} 个产品)</span>
            <button class="pt-btn" :disabled="currentPosterPage <= 1" @click="handlePosterPageChange(currentPosterPage - 1)">上一页</button>
            <button class="pt-btn" :disabled="currentPosterPage >= totalPosterPages" @click="handlePosterPageChange(currentPosterPage + 1)">下一页</button>
          </div>

          <div class="controls">
            <button class="pt-btn pt-btn--danger" :disabled="loading" @click="downloadCurrentPoster">{{ loading ? '生成中...' : '下载当前页' }}</button>
            <button class="pt-btn pt-btn--danger" @click="view">大图预览</button>
            <button class="pt-btn pt-btn--danger" :disabled="batchGenerateLoading" @click="generateAllPosters">{{ batchGenerateLoading ? '生成中...' : '批量生成所有页' }}</button>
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

const categories = ref<any[]>([])
const selectedCategory = ref<number>(0)
const cateTotal = ref(0)
const seller = ref<any[]>([])
const sellerId = ref<number>(0)
const sellerTotal = ref(0)

const currentPage = ref(1)
const pageSize = ref(48)
const price = ref(1)
const cuname = ref('海报产品')
const totalProducts = ref(0)
// 「获取所有产品」后为真：此时列表已全量取回，翻页改为本地切片
const allLoaded = ref(false)

const allCategoryProducts = ref<any[]>([])
const categoryProducts = ref<any[]>([])
const selectedProducts = ref<any[]>([])
const savedProducts = ref<any[]>([])

const currentPosterPage = ref(1)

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

// 旧站「迷你预览」是固定 620×900 的框，海报按 620/画布宽 等比缩放
const MINI_W = 620
const miniScale = computed(() => MINI_W / form.posterWidth)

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
// 旧站是 el-cascader（单控件、checkStrictly 可选中父节点）；这里用原生 select + optgroup 复刻：
// 一级分类作分组名，组内第一项是该一级分类自身（「全部」，对应整棵子树），其余为全部后代分类
type CateOpt = { id: number; name: string; options: { id: number; name: string }[] }
const cateOptions = computed<CateOpt[]>(() => {
  const flatten = (nodes: any[]): { id: number; name: string }[] =>
    (nodes || []).flatMap((n) => [{ id: n.id, name: n.name }, ...flatten(n.children)])
  return (categories.value || []).map((c) => {
    const self = { id: c.id, name: c.name }
    const children = flatten(c.children)
    return { id: c.id, name: c.name, options: children.length ? [{ ...self, name: c.name + '（全部）' }, ...children] : [self] }
  })
})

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
  return selectedCategory.value || 0
}

function handleCategoryChange() {
  selectedCategory.value = Number(selectedCategory.value) || 0
  currentPage.value = 1
  allLoaded.value = false
  sellerTotal.value = 0
  fetchCategoryTotal()
  fetchProductsByCategory()
}

async function fetchCategoryTotal() {
  const id = currentCategoryId()
  if (!id) {
    cateTotal.value = 0
    return
  }
  try {
    const res = await api('/index/index/productCount', { id })
    cateTotal.value = Number(res?.data || 0)
  } catch (e) {
    cateTotal.value = 0
  }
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
    totalProducts.value = cateTotal.value || categoryProducts.value.length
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
    // 已全量取回，翻页在本地进行，页数按实际取回的条数算
    allLoaded.value = true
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
    totalProducts.value = sellerTotal.value || categoryProducts.value.length
  } catch (e) {
    toast('获取供应商产品失败')
    categoryProducts.value = []
    totalProducts.value = 0
  }
}

function handlePageChange(page: number) {
  if (page < 1) return
  if (page === currentPage.value) return
  if (!allLoaded.value && page > Math.ceil(totalProducts.value / pageSize.value)) return
  currentPage.value = page
  // 全量已取回时只翻本地切片；否则按页向后端取
  if (allLoaded.value) return
  if (sellerId.value) fetchSellerProductsByPage(page)
  else fetchProductsByCategory()
}

async function handleSellerChange() {
  sellerId.value = Number(sellerId.value) || 0
  if (!sellerId.value) {
    categoryProducts.value = []
    totalProducts.value = 0
    sellerTotal.value = 0
    allLoaded.value = false
    form.name = '深圳市华宇创精密电子有限公司'
    form.style = 'style9'
    return
  }
  currentPage.value = 1
  allLoaded.value = false
  try {
    const info = await api('/index/index/getSellerInfo', { id: sellerId.value })
    const sellerInfo = info?.data || {}
    const countRes = await api('/index/index/sellerProductCount', { id: sellerId.value })
    sellerTotal.value = Number(countRes?.data || 0)
    const res = await api('/index/index/sellerProducts', { id: sellerId.value, page: 1, limit: pageSize.value })
    categoryProducts.value = res?.data || []
    totalProducts.value = sellerTotal.value || categoryProducts.value.length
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
// 逐页向后端取数时 categoryProducts 就是当页数据；「获取所有产品」后是全量，改本地切片
const currentPageProducts = computed(() => {
  if (!allLoaded.value) return categoryProducts.value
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

// ---------- 海报上直接改价 / 删除 ----------
// 预览海报是 0.25 缩放的 2480 画布，按钮若放进海报内部会一并缩小到看不见，
// 因此覆盖层放在缩放之外，按 hover 到的 .plist 的视觉矩形定位；导出用的是隐藏的真实尺寸副本，不受影响。
const hoverProduct = ref<any>(null)
const hoverRect = ref({ x: 0, y: 0, w: 0, h: 0 })
const ACTS_W = 92

function onPosterHover(e: MouseEvent) {
  const el = (e.target as HTMLElement)?.closest?.('.mini-poster .plist') as HTMLElement | null
  if (!el) return
  const id = Number(el.getAttribute('data-id'))
  const product = currentPosterProducts.value.find((p: any) => p.id === id)
  if (!product) return
  const wrap = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const r = el.getBoundingClientRect()
  hoverProduct.value = product
  hoverRect.value = {
    x: Math.round(r.left - wrap.left),
    y: Math.round(r.top - wrap.top),
    w: Math.round(r.width),
    h: Math.round(r.height)
  }
}
function onPosterLeave() {
  hoverProduct.value = null
}
const focusStyle = computed(() => ({
  left: hoverRect.value.x + 'px',
  top: hoverRect.value.y + 'px',
  width: hoverRect.value.w + 'px',
  height: hoverRect.value.h + 'px'
}))
const actsStyle = computed(() => ({
  left: Math.max(0, Math.min(hoverRect.value.x, MINI_W - ACTS_W)) + 'px',
  top: Math.max(0, hoverRect.value.y + 2) + 'px'
}))
function editHoverProduct() {
  if (!hoverProduct.value) return
  const i = selectedProducts.value.findIndex((p) => p.id === hoverProduct.value.id)
  openPriceEditor(hoverProduct.value, i)
}
function deleteHoverProduct() {
  if (!hoverProduct.value) return
  const i = selectedProducts.value.findIndex((p) => p.id === hoverProduct.value.id)
  if (i >= 0) removeSelectedProduct(i, hoverProduct.value.id)
  hoverProduct.value = null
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
  hoverProduct.value = null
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

// ---------- 拖拽排序（仅在预览海报上进行）----------
let previewSortable: any = null

async function initPreviewSortable() {
  const content = document.querySelector('.mini-preview .content')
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
    hoverProduct.value = null
    nextTick(() => {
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
    initPreviewSortable()
  }, 500)
})
</script>

<style scoped>
/* 版面复刻旧站 app/index/view/default/index/poster.html：
   .main-content / .config-panel / .preview-panel / .mini-preview* / .product-* /
   .batch-controls / .selected-* / .controls 等类名与样式来自页面级 poster.css（只读，不改）。
   这里只补「旧站用 Element Plus、本页用原生控件」的观感差异。 */
.ps-page {
  padding: 16px 0 40px;
}

/* 标题条（旧站为 .header，避免与站点全局 .header 冲突改用自有类名） */
.ps-header {
  display: flex;
  align-items: center;
  margin: 0 0 16px;
  padding-left: 12px;
  border-left: 4px solid #409eff;
}
.ps-header span {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

/* 两栏：左配置自适应，右预览固定 640px */
.ps-page .main-content {
  align-items: flex-start;
  padding: 0 0 20px;
}
.ps-page .config-panel {
  min-width: 0;
}
.ps-page .preview-panel {
  flex: none;
}
.ps-page .preview-title {
  margin: 0 0 16px;
  font-size: 17px;
  font-weight: 700;
}

/* ---- Tab（el-tabs 下划线式）---- */
.pt-tabs {
  display: flex;
  border-bottom: 2px solid #e4e7ed;
  margin-bottom: 20px;
}
.pt-tab {
  position: relative;
  margin-right: 32px;
  padding: 0 4px 10px;
  border: none;
  background: none;
  font-size: 15px;
  color: #303133;
  cursor: pointer;
}
.pt-tab:hover {
  color: #409eff;
}
.pt-tab.on {
  color: #409eff;
}
.pt-tab.on::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -2px;
  height: 2px;
  background: #409eff;
}

/* ---- 表单行（el-form label-width 120 + 控件占满）---- */
.fm-item {
  display: flex;
  align-items: center;
  margin-bottom: 18px;
}
.fm-item-top {
  align-items: flex-start;
}
.fm-item > label {
  flex: none;
  width: 140px;
  padding-right: 12px;
  box-sizing: border-box;
  text-align: right;
  font-size: 14px;
  font-weight: 700;
  color: #606266;
}
.fm-ctl {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.fm-ctl-block {
  display: block;
}
.fm-item-saved {
  margin-top: 20px;
}

/* ---- 控件（el-input / el-input-number 观感）---- */
.pt-input,
.pt-textarea {
  width: 100%;
  height: 32px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0 11px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  outline: none;
  box-sizing: border-box;
}
.pt-input:focus,
.pt-textarea:focus {
  border-color: #409eff;
}
.pt-textarea {
  height: auto;
  padding: 6px 11px;
  line-height: 1.5;
  resize: vertical;
}
.pt-range {
  flex: 1;
  min-width: 0;
  accent-color: #409eff;
}
.pt-num-in {
  flex: none;
  width: 100px;
  height: 32px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0 8px;
  font-size: 14px;
  color: #606266;
  outline: none;
  box-sizing: border-box;
}
.pt-num-in:focus {
  border-color: #409eff;
}

/* 尺寸区的 label 与其他表单行对齐 */
.poster-size-controls .size-control-group > label {
  width: 140px;
  font-weight: 700;
}

/* ---- 单选组（el-radio）---- */
.pt-radio-group {
  display: flex;
  align-items: center;
  gap: 24px;
}
.pt-radio {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #606266;
  cursor: pointer;
}
.pt-radio input {
  width: 14px;
  height: 14px;
  accent-color: #409eff;
  cursor: pointer;
}

/* ---- 步进器（el-input-number）---- */
.pt-stepper {
  display: inline-flex;
  align-items: center;
  height: 32px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}
.pt-stepper button {
  width: 30px;
  height: 30px;
  border: none;
  background: #f5f7fa;
  color: #606266;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
}
.pt-stepper button:hover {
  color: #409eff;
}
.pt-stepper input {
  width: 56px;
  height: 30px;
  border: none;
  border-left: 1px solid #dcdfe6;
  border-right: 1px solid #dcdfe6;
  text-align: center;
  font-size: 14px;
  color: #606266;
  outline: none;
}

/* ---- 按钮（el-button）---- */
.pt-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 32px;
  padding: 0 15px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  color: #606266;
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  transition: all 0.15s;
}
.pt-btn:hover {
  border-color: #409eff;
  color: #409eff;
  background: #ecf5ff;
}
.pt-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.pt-btn--primary {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}
.pt-btn--primary:hover {
  background: #66b1ff;
  border-color: #66b1ff;
  color: #fff;
}
.pt-btn--danger {
  background: #f56c6c;
  border-color: #f56c6c;
  color: #fff;
}
.pt-btn--danger:hover {
  background: #f78989;
  border-color: #f78989;
  color: #fff;
}

/* 预览区三个按钮：等宽铺开（旧站 .controls .el-button{width:150px}） */
.controls {
  margin-top: 20px;
}
.controls .pt-btn {
  width: 150px;
}

/* ---- 产品网格：旧站写死 850px 宽，容器只有 ~500px，改为自适应 ---- */
.config-panel .product-grid {
  width: auto;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
}
.config-panel .product-card {
  width: auto;
}
.config-panel .product-image {
  background: #f5f7fa;
}
.config-panel .product-name {
  font-size: 13px;
}
.config-panel .product-sku {
  font-size: 12px;
}
.config-panel .product-price {
  font-size: 12px;
  color: #606266;
  margin-top: 4px;
}
.config-panel .remove-btn {
  margin-left: auto;
}

/* 分页条（旧站 .pagination 里放 el-pagination） */
.pagination {
  align-items: center;
  gap: 12px;
}
.pt-pageinfo {
  font-size: 13px;
  color: #606266;
}

/* 表单行右侧的计数提示 */
.fm-hint {
  flex: none;
  font-size: 12px;
  color: #909399;
  white-space: nowrap;
}

/* 预览舞台：固定 620×900（旧站内联尺寸），海报按 620/画布宽 缩放 */
.mini-preview {
  display: flex;
  justify-content: center;
}
.mini-preview-wrap {
  position: relative;
  display: inline-block;
  line-height: 0;
}
.mini-preview-container {
  width: 620px;
  height: 900px;
  border: 2px solid #ddd;
  background: #fff;
  overflow: hidden;
  position: relative;
}
/* 海报上 hover 到的商品：描边 + 改价/删除（覆盖层不参与缩放，不进导出） */
.poster-focus {
  position: absolute;
  pointer-events: none;
  border: 2px solid #409eff;
  border-radius: 2px;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.25);
}
.poster-acts {
  position: absolute;
  display: flex;
  gap: 4px;
  z-index: 3;
}
.poster-acts .pt-btn {
  height: 24px;
  padding: 0 8px;
  font-size: 12px;
  border-radius: 3px;
}

/* 底部海报分页 */
.pt-pager {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 14px;
  font-size: 13px;
  color: #606266;
}

/* ---- 价格编辑弹窗 ---- */
.ps-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
}
.ps-dialog {
  background: #fff;
  border-radius: 4px;
  width: 420px;
  max-width: calc(100vw - 32px);
  padding: 20px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
}
.ps-dialog-title {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 16px;
}
.ps-drow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 13px;
  color: #606266;
}
.ps-drow label {
  flex: none;
  width: 70px;
  text-align: right;
  color: #606266;
}
.ps-dialog .ps-input {
  flex: 1;
  min-width: 0;
  height: 32px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0 10px;
  font-size: 14px;
  color: #606266;
  outline: none;
  box-sizing: border-box;
}
.ps-dialog .ps-input:focus {
  border-color: #409eff;
}
.ps-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

/* 二维码上传 */
.ps-file {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 14px;
  border: 1px dashed #b9c4cf;
  border-radius: 4px;
  font-size: 13px;
  color: #606266;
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
  border-color: #409eff;
  color: #409eff;
}
.ps-qr {
  width: 56px;
  height: 56px;
  object-fit: contain;
  border: 1px solid #eef2f6;
  border-radius: 4px;
}

/* 窄屏：两栏纵向堆叠，表单标签上移 */
@media (max-width: 1100px) {
  .ps-page .main-content {
    display: block;
  }
  .ps-page .config-panel {
    padding-right: 0;
  }
  .ps-page .preview-panel {
    width: auto;
    margin-top: 20px;
    padding-top: 20px;
    padding-left: 0;
    border-top: 1px solid #ebeef5;
    border-left: 0;
  }
  .mini-preview {
    justify-content: flex-start;
    overflow-x: auto;
  }
  .fm-item,
  .size-control-group {
    display: block;
  }
  .fm-item > label,
  .poster-size-controls .size-control-group > label {
    display: block;
    width: auto;
    padding-right: 0;
    margin-bottom: 6px;
    text-align: left;
  }
  .controls .pt-btn {
    width: auto;
    flex: 1;
  }
}
</style>
