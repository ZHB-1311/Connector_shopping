<template>
  <div class="site-page" v-loading="loading">
    <!-- ===== 顶部操作条：开关 + 预览/保存（滚动时吸顶） ===== -->
    <div class="topbar">
      <div class="topbar__left">
        <h2>店铺装修</h2>
        <p>选一套模板、补齐素材与文案，店铺页就能当官网用；买家点「进入品牌官网」会打开你填写的网址。</p>
      </div>
      <div class="topbar__right">
        <div class="switch" :class="{ 'is-on': openSite === 1 }">
          <div class="switch__txt">
            <b>官网化</b>
            <i>{{ openSite === 1 ? '已开启，买家看到模板版店铺' : '已关闭，买家看到旧版店铺页' }}</i>
          </div>
          <el-switch v-model="openSite" :active-value="1" :inactive-value="0" />
        </div>
        <span class="auto">{{ autosaving ? '自动保存中…' : (autoSavedAt ? `草稿已保存 ${autoSavedAt}` : '改动会自动保存') }}</span>
        <el-button :disabled="!previewPath" @click="openStore">预览店铺</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </div>
    </div>

    <div class="body">
      <!-- ===== 左栏：编辑区 ===== -->
      <div class="main">
        <!-- ① 模板 -->
        <section id="sec-tpl" class="pane">
          <div class="pane__hd">
            <h3>① 选择模板</h3>
            <span>三套模板共用同一批商品与筛选，只影响店铺首页的版式</span>
          </div>
          <div class="tpl-grid">
            <div
              v-for="t in templates"
              :key="t.key"
              class="tpl"
              :class="[`tpl--${t.key}`, { 'is-on': form.site_tpl === t.key }]"
              @click="form.site_tpl = t.key"
            >
              <!-- 版式缩略：纯 CSS 骨架，A 深蓝大屏 / B 横幅+分类宫格 / C 轮播 + 瀑布流 -->
              <div class="sk" :class="`sk--${t.key}`">
                <span class="sk__bar" />
                <span class="sk__hero" />
                <span class="sk__grid"><i v-for="n in 6" :key="n" /></span>
                <span class="sk__foot" />
              </div>
              <div class="tpl__body">
                <div class="tpl__name">
                  {{ t.name }}
                  <em v-if="form.site_tpl === t.key" class="tpl__on">使用中</em>
                </div>
                <p class="tpl__desc">{{ t.desc }}</p>
                <div class="tpl__tags"><em v-for="tag in t.tags" :key="tag">{{ tag }}</em></div>
              </div>
            </div>
          </div>
        </section>

        <!-- ② 素材 -->
        <section id="sec-asset" class="pane">
          <div class="pane__hd">
            <h3>② 品牌素材</h3>
            <span>某块图没传，模板里对应区块会自动隐藏，不会留空框</span>
          </div>
          <div class="assets">
            <div class="asset">
              <div class="asset__hd"><b>店铺 LOGO</b><i>{{ form.shop_logo ? '已上传' : '未上传' }}</i></div>
              <ImageUploader v-model="logoList" :multiple="false" :limit="1" :size="96" />
              <p class="asset__tip">建议 200×200 透明 PNG，用于店铺头部与模板首屏</p>
            </div>
            <div class="asset">
              <div class="asset__hd"><b>首页轮播</b><i>{{ form.spics.length }} 张</i></div>
              <ImageUploader v-model="form.spics" :size="96" />
              <p class="asset__tip">建议 1920×480；C 模板首屏轮播、A/B 模板顶部横幅都用它</p>
            </div>
            <div class="asset">
              <div class="asset__hd"><b>公司实景</b><i>{{ form.shop_pic.length }} 张</i></div>
              <ImageUploader v-model="form.shop_pic" :size="96" />
              <p class="asset__tip">工厂/产线/仓库照片，A 模板公司介绍区、B 模板「公司实景」与「关于我们」用</p>
            </div>
            <div class="asset">
              <div class="asset__hd"><b>荣誉资质</b><i>{{ form.honor.length }} 张</i></div>
              <ImageUploader v-model="form.honor" :size="96" />
              <p class="asset__tip">证书、授权书、专利，A 模板资质墙展示（建议横版）</p>
            </div>
          </div>

          <!-- 合作品牌：配置后官网模板用 logo 墙展示；不配置则自动取在售商品的品牌名 -->
          <div class="sub-sec">
            <div class="sub-sec__hd"><b>合作品牌</b><span>配置后官网「PARTNERS 合作品牌」区块用 logo 墙展示；不配置则自动取在售商品的品牌名</span></div>
            <div v-for="(p, i) in form.partners" :key="i" class="partner-row">
              <ImageUploader :model-value="p.logo ? [p.logo] : []" :multiple="false" :limit="1" :size="72"
                @update:model-value="(v) => (p.logo = v[0] || '')" />
              <el-input v-model="p.name" placeholder="品牌名称（可选）" maxlength="30" />
              <el-button type="danger" plain @click="form.partners.splice(i, 1)">删除</el-button>
            </div>
            <el-button :disabled="form.partners.length >= 30" @click="form.partners.push({ name: '', logo: '' })">+ 添加品牌</el-button>
            <p class="field__tip">最多 30 个；建议 300×150 以内的透明底 logo 图，名称不填时前台只显示图</p>
          </div>
        </section>

        <!-- ③ 文案 -->
        <section id="sec-text" class="pane">
          <div class="pane__hd">
            <h3>③ 公司与文案</h3>
            <span>这两段文字会出现在首屏、公司介绍与关于我们区块</span>
          </div>
          <div class="field">
            <label>公司优势（一句话卖点）</label>
            <el-input v-model="form.ys" type="textarea" :rows="2" maxlength="200" show-word-limit placeholder="例如：深耕连接器 16 年，自有贴片产线，3 天出货" />
          </div>
          <div class="field">
            <label>公司简介</label>
            <el-input v-model="form.desc" type="textarea" :rows="7" maxlength="2000" show-word-limit placeholder="建议写：成立时间 / 主营产品 / 产能与设备 / 认证 / 服务客户" />
            <p class="field__tip">首段会被截成首屏副标题（约 90 字），后面段落进「公司介绍 / 关于我们」</p>
          </div>
        </section>

        <!-- ④ 联系 -->
        <section id="sec-contact" class="pane">
          <div class="pane__hd">
            <h3>④ 联系方式与官网</h3>
            <span>模板底部「联系我们」区块直接读这些字段</span>
          </div>
          <el-form label-position="top">
            <div class="form-grid">
              <el-form-item label="联系人" required><el-input v-model="form.contacts" placeholder="必填" /></el-form-item>
              <el-form-item label="手机号" required><el-input v-model="form.phone" placeholder="必填，用于买家联系" /></el-form-item>
              <el-form-item label="备用联系人"><el-input v-model="form.contacts1" /></el-form-item>
              <el-form-item label="备用电话"><el-input v-model="form.phone1" /></el-form-item>
              <el-form-item label="客服 QQ"><el-input v-model="form.qq" /></el-form-item>
              <el-form-item label="邮箱"><el-input v-model="form.email" /></el-form-item>
              <el-form-item label="成立日期"><el-input v-model="form.cdate" placeholder="如 2009-05-12" /></el-form-item>
              <el-form-item label="官网网址">
                <el-input v-model="form.web" placeholder="https://www.example.com" />
              </el-form-item>
            </div>
            <el-form-item label="联系地址"><el-input v-model="form.address" /></el-form-item>
          </el-form>
          <p class="field__tip">官网网址必须 http(s) 开头，否则保存时会被清空（模板会把它当外链打开）</p>
        </section>
      </div>

      <!-- ===== 右栏：真实店铺页的缩小版（吸顶） ===== -->
      <aside class="side">
        <div class="pane pane--pv">
          <div class="pane__hd">
            <h3>店铺预览</h3>
            <span>{{ curTpl.name }} · 真实页面</span>
            <div class="pv__act">
              <a @click="reloadFrame">刷新</a>
              <a @click="openStore">新窗口</a>
            </div>
          </div>

          <!-- frame：用 iframe 嵌入真实店铺页，外层用 transform 等比缩成缩小版。
               同源（都在 new.dzyjzj.com）下 X-Frame-Options SAMEORIGIN / CSP frame-ancestors 'self' 都允许嵌入；
               商户端已登录，iframe 共享会话，看到的就是买家同款版式。
               scaler 负责把布局尺寸也缩成缩放后的大小，这样外层滚动条按缩小后的尺寸走。 -->
          <div ref="wrapRef" class="frame-wrap">
            <div v-if="previewSrc" class="frame-scaler" :style="scalerStyle">
              <iframe
                class="frame"
                :style="frameStyle"
                :src="previewSrc"
                :key="iframeKey"
                title="店铺预览"
                @load="onFrameLoad"
              />
            </div>
            <div v-else class="frame-empty">保存后才会生成预览地址</div>
          </div>
          <p class="pv__tip">实时缩小版模板页（/store/{{ info.id }}/about），改动自动保存后即刻刷新；点右上「预览店铺」看全屏</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
// 店铺装修页：选模板 + 维护品牌素材/文案/联系方式，保存到 sp_seller（接口 /merchant/store/save）。
// 布局：左侧编辑（模板 / 素材 / 文案 / 联系），右侧吸顶「真实店铺页缩小版」，顶部操作条吸顶常驻保存按钮。
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import ImageUploader from '@/components/ImageUploader.vue'

// loading：页面拉取装修数据中，控制整体遮罩
const loading = ref(false)
// saving：手动保存按钮的转圈状态，避免重复提交
const saving = ref(false)
// autosaving：草稿自动保存中（与手动保存分开，避免互相抢按钮状态）
const autosaving = ref(false)
// autoSavedAt：最近一次草稿保存时间，顶部显示给商户看「已经落库了」
const autoSavedAt = ref('')
// loaded：首次数据回填完成标志；回填期间 watcher 会被触发，用它把自动保存挡掉
const loaded = ref(false)
// autoTimer：自动保存的防抖句柄
let autoTimer = null
// templates：后端下发的三套模板清单（key / name / desc / tags）
const templates = ref([])
// info：后端返回的店铺行，store_url 用来拼预览地址
const info = ref({})
// openSite：官网化开关（0/1）；改了要保存才生效，只改本地状态
const openSite = ref(0)

// form：可编辑字段，键名与后端 StoreSiteService::FIELDS 白名单一一对应
const form = reactive({
  // site_tpl：当前选中的模板键 a/b/c
  site_tpl: 'a',
  // shop_logo：店铺 LOGO 单图地址
  shop_logo: '',
  // spics：首页轮播图数组
  spics: [],
  // shop_pic：公司实景图数组
  shop_pic: [],
  // honor：荣誉资质图数组
  honor: [],
  // ys：公司优势（一句话卖点，200 字内）
  ys: '',
  // desc：公司简介（2000 字内）
  desc: '',
  // contacts：主联系人（必填）
  contacts: '',
  // phone：主手机号（必填且全局唯一）
  phone: '',
  // contacts1：备用联系人
  contacts1: '',
  // phone1：备用电话
  phone1: '',
  // qq：客服 QQ
  qq: '',
  // email：邮箱
  email: '',
  // cdate：成立日期
  cdate: '',
  // web：企业官网地址（必须 http(s)）
  web: '',
  // address：联系地址
  address: '',
  // partners：合作品牌列表 [{name, logo}]，保存到 site_diy.partners
  partners: []
})

// logoList：ImageUploader 只认数组，而库里 shop_logo 是单串，这里做双向转换
const logoList = computed({
  // 读：有值就包成单元素数组，空则空数组（上传组件靠 length 判断能否再传）
  get: () => (form.shop_logo ? [form.shop_logo] : []),
  // 写：取第一张回写单串，删除后数组为空自然置空
  set: (arr) => { form.shop_logo = arr?.[0] || '' }
})

// curTpl：当前选中的模板对象；后端未返回模板清单时给兜底名，避免右栏标题空白
const curTpl = computed(() => templates.value.find((t) => t.key === form.site_tpl) || templates.value[0] || { name: '模板' })

// 预览 iframe 的尺寸与缩放：把真实店铺页按 1280 宽渲染，再用 transform 等比缩成缩小版。
// 因为 transform 只缩放视觉、不改布局尺寸，外层滚动会按未缩放的尺寸走，
// 所以再套一个 scaler 把布局也缩成缩放后大小，滚动条才对齐缩小后的内容。
const PV_W = 1280 // 预览视口宽度：按 1280 渲染真实页面（桌面版式），再整体缩放
// wrapRef：右栏预览容器，靠它量可用宽度来算缩放比
const wrapRef = ref(null)
// pvScale：缩放比 = 容器宽 / 1280。固定值会在窗口变化后对不上（出现横向滚动条 / 右侧留白）
const pvScale = ref(0.25)
// resizeObs：容器尺寸变化监听，窗口缩放或侧边栏折叠时重新算
let resizeObs = null
// iframeH：iframe 高度，加载后由 onFrameLoad 按真实页面高度量出来（同源可直接读 contentDocument）
const iframeH = ref(2600)

// syncScale：按容器实际宽度重算缩放比，夹在 0.12~0.5 之间防止过小/过大
function syncScale() {
  const w = wrapRef.value?.clientWidth || 0
  if (!w) return
  pvScale.value = Math.min(0.5, Math.max(0.12, w / PV_W))
}

// frameStyle：iframe 用真实尺寸渲染，再用 transform 缩放
const frameStyle = computed(() => ({
  width: PV_W + 'px',
  height: iframeH.value + 'px',
  transform: `scale(${pvScale.value})`,
  transformOrigin: 'top left'
}))
// scalerStyle：外框缩成缩放后的尺寸，让 .frame-wrap 的滚动按缩小后坐标走
const scalerStyle = computed(() => ({
  width: Math.round(PV_W * pvScale.value) + 'px',
  height: Math.round(iframeH.value * pvScale.value) + 'px'
}))

// onFrameLoad：iframe 载入后做两件事——隐藏页面自身的滚动条（同源可直接改样式）、
// 量真实页面高度写进 iframeH，让「缩小的页面」完整显示不被截断。
// 图片是后加载的，所以高度量三次（立即 / 0.8s / 2s）。
function onFrameLoad(ev) {
  // 同源才能读 contentDocument；拿不到就保持默认尺寸
  const doc = ev?.target?.contentDocument
  if (!doc) return
  try {
    // 隐藏内部滚动条：外层已经负责滚动，双层滚动条会让缩略图很难看
    const st = doc.createElement('style')
    st.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none;width:0;height:0}'
    doc.head?.appendChild(st)
  } catch (e) {
    /* 跨域或被策略拦截时忽略，不影响预览主体 */
  }
  // measure：把文档实际滚动高度写进 iframeH，上限 12000 防止异常页面撑爆
  const measure = () => {
    const h = Math.max(doc.documentElement?.scrollHeight || 0, doc.body?.scrollHeight || 0)
    if (h > 800) iframeH.value = Math.min(h, 12000)
  }
  // 立即量一次（骨架已渲染）
  measure()
  // 图片/字体加载完再补两次，避免高度偏小把底部裁掉
  setTimeout(measure, 800)
  setTimeout(measure, 2000)
}

// reloadFrame：手动刷新预览（改了库里的东西但没触发自动保存时用）
function reloadFrame() {
  iframeKey.value++
}

// previewPath：模板真正渲染在 /store/{id}/about（商家店铺页），后端下发的 store_url 是 /store/{id}，
// 这里补上 /about，保证预览/按钮打开的就是模板页，而不是店铺主壳页
const previewPath = computed(() => {
  // 还没拿到地址时返回空串，UI 走占位文案
  const u = info.value?.store_url
  if (!u) return ''
  // 后端以后若直接下发带 /about 的地址，这里不再重复拼接
  return /\/about$/.test(u) ? u : u.replace(/\/+$/, '') + '/about'
})

// previewUrl：iframe 用的绝对地址（同源，才能带上商户登录态）
const previewUrl = computed(() => (previewPath.value ? window.location.origin + previewPath.value : ''))

// iframeKey：保存/自动保存成功后自增，强制 iframe 重新加载，拿到最新模板与素材
const iframeKey = ref(0)
// previewSrc：iframe 实际地址，带一个版本参数，避免浏览器/SRF 缓存住旧 HTML
const previewSrc = computed(() => (previewUrl.value ? `${previewUrl.value}?_pv=${iframeKey.value}` : ''))

// load：拉取当前店铺装修数据并回填表单
async function load() {
  // 开遮罩，防止用户在半加载状态下编辑
  loading.value = true
  // 回填期间先关掉自动保存，否则逐字段赋值会触发一堆保存请求
  loaded.value = false
  try {
    // 接口返回 { info, templates }
    const res = await request.get('/merchant/store/info')
    // info 里的 store_url 用于「预览店铺」按钮
    info.value = res?.info || {}
    // 模板清单直接来自后端，前端不硬编码，改文案只需改后端
    templates.value = res?.templates || []
    // 有模板清单但当前模板不在其中时，回落到第一个，避免卡片全未选中
    if (templates.value.length && !templates.value.some((t) => t.key === form.site_tpl)) {
      form.site_tpl = templates.value[0].key
    }
    // 逐字段回填；数组字段给空数组、其余给空串，保持控件类型稳定
    const d = info.value
    for (const k of Object.keys(form)) {
      const v = d[k]
      form[k] = Array.isArray(form[k]) ? (Array.isArray(v) ? v : []) : (v ?? '')
    }
    // 官网化开关是 0/1，后端可能给 '1'/true，统一归一
    openSite.value = Number(d.site_open || 0) === 1 ? 1 : 0
    // 合作品牌不在 form 逐字段回填的覆盖范围内（后端放在 site_diy.partners 里），单独回填
    const plist = d.site_diy?.partners
    // 脏数据一律回空数组，条目缺失的字段补默认值，避免控件绑定 undefined
    form.partners = Array.isArray(plist)
      ? plist.map((p) => ({ name: String(p?.name || ''), logo: String(p?.logo || '') }))
      : []
  } catch (e) {
    /* 请求拦截器已弹提示 */
  } finally {
    // 无论成功失败都要收遮罩，否则页面永远转圈
    loading.value = false
    // 等本轮 watcher 跑完再打开自动保存开关，避免回填被当成用户编辑
    await nextTick()
    loaded.value = true
  }
}

// buildPayload：组装提交体。手动保存与自动保存共用，保证两边写的字段完全一致
function buildPayload() {
  return {
    ...form,
    // 轮播图数组转 JSON（URLSearchParams 表达不了嵌套数组）
    spics: JSON.stringify(form.spics || []),
    // 公司实景图数组转 JSON
    shop_pic: JSON.stringify(form.shop_pic || []),
    // 荣誉资质数组转 JSON
    honor: JSON.stringify(form.honor || []),
    // 合作品牌放进 site_diy（后端只认 partners 这个键，并与库里旧值合并）
    site_diy: JSON.stringify({ partners: form.partners || [] }),
    // 开关归一成 0/1 再发
    site_open: openSite.value
  }
}

// save：提交表单；多图字段序列化成 JSON 文本，其余按原样提交
async function save() {
  // 联系人是后端硬校验项，先在前端拦一下，省一次请求
  if (!form.contacts) {
    ElMessage.warning('请填写联系人')
    return
  }
  // 手机号同样必填，格式交给后端校验（复用原有 isValidPhoneNumber）
  if (!form.phone) {
    ElMessage.warning('请填写手机号')
    return
  }
  // 进入保存中状态，按钮转圈并禁止重复点
  saving.value = true
  try {
    // 保存接口只写白名单字段，多余键会被后端忽略
    await request.post('/merchant/store/save', buildPayload())
    // 提示里带上下一步动作，避免商户以为保存完就自动上线
    ElMessage.success('已保存，点「预览店铺」查看效果')
    // 重新拉一次，把后端清洗过的值（例如非法官网地址被清空）显示出来
    await load()
    // 让右侧 iframe 预览重新加载，立刻看到刚保存的模板/素材效果
    iframeKey.value++
  } catch (e) {
    /* 请求拦截器已弹提示 */
  } finally {
    // 收掉转圈状态
    saving.value = false
  }
}

// scheduleAutoSave：表单任意变动后防抖落库。上传图片、切模板、改文案都会触发，
// 这样右侧 iframe 才能「实时」变（iframe 读的是库里的数据，不落库就不会变）
function scheduleAutoSave() {
  // 清掉上一次待执行的保存，避免连续输入发一堆请求
  if (autoTimer) clearTimeout(autoTimer)
  autoTimer = setTimeout(() => { autoSave() }, 1200)
}

// autoSave：静默保存草稿。失败不弹窗（拦截器已提示），也不打扰正在编辑的商户
async function autoSave() {
  // 联系人/手机号是后端硬校验，没填时直接跳过，避免每次输入都报错
  if (!form.contacts || !form.phone) return
  // 手动保存进行中时让位，避免两次请求交叉覆盖
  if (saving.value || autosaving.value) return
  autosaving.value = true
  try {
    // 与手动保存完全同一份提交体，保证预览所见即所存
    await request.post('/merchant/store/save', buildPayload())
    // 记录时间，顶部显示「草稿已保存」
    autoSavedAt.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
    // 强制 iframe 重新加载，立刻看到新素材/新文案
    iframeKey.value++
  } catch (e) {
    /* 拦截器已提示，自动保存失败不回滚用户输入 */
  } finally {
    autosaving.value = false
  }
}

// 深度监听整个表单：素材数组的增删、文案输入、模板切换都算改动
watch(form, () => { if (loaded.value) scheduleAutoSave() }, { deep: true })
// 官网化开关不在 form 里，单独监听
watch(openSite, () => { if (loaded.value) scheduleAutoSave() })

// openStore：新窗口打开模板页看全屏效果（/store/{id}/about）
function openStore() {
  // previewPath 已经是补好 /about 的路径，没值时按钮本身是置灰的
  if (!previewPath.value) return
  // noopener 防止新窗口拿到本页 window 引用
  window.open(previewPath.value, '_blank', 'noopener')
}

onMounted(async () => {
  // 先拉数据，右侧 iframe 才有地址可加载
  await load()
  // 量一次容器宽度（首帧宽度可能还没稳定，再补一次）
  syncScale()
  nextTick(syncScale)
  // 监听右栏宽度变化：窗口缩放、侧边栏折叠都会触发重算缩放比
  if (window.ResizeObserver && wrapRef.value) {
    resizeObs = new ResizeObserver(syncScale)
    resizeObs.observe(wrapRef.value)
  }
})

onBeforeUnmount(() => {
  // 卸载时断开观察器与防抖定时器，避免回调打到已销毁的 DOM
  resizeObs?.disconnect()
  if (autoTimer) clearTimeout(autoTimer)
})
</script>

<style scoped>
/* ---------- 页面骨架 ---------- */
.site-page { padding: 12px; }
.body { display: grid; grid-template-columns: minmax(0, 1fr) 400px; gap: 12px; align-items: start; }
.main { min-width: 0; }
.side { position: sticky; top: 12px; }

/* ---------- 顶部操作条 ---------- */
.topbar {
  position: sticky; top: 0; z-index: 6;
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  margin-bottom: 12px; padding: 12px 16px;
  background: #fff; border: 1px solid var(--m-border); border-radius: var(--m-radius);
  box-shadow: 0 2px 8px rgba(15, 23, 42, .04);
}
.topbar__left h2 { margin: 0 0 4px; font-size: 18px; }
.topbar__left p { margin: 0; max-width: 720px; color: var(--m-muted); font-size: 12px; line-height: 1.7; }
.topbar__right { display: flex; flex-shrink: 0; align-items: center; gap: 10px; }
/* 自动保存状态文字：不抢主按钮注意力，只做状态提示 */
.auto { color: #9aa3af; font-size: 11px; white-space: nowrap; }

/* 官网化开关：开启后整体变蓝，让状态一眼可见 */
.switch { display: flex; align-items: center; gap: 10px; padding: 6px 12px; border: 1px solid var(--m-border); border-radius: var(--m-radius); background: #fafbfc; }
.switch.is-on { border-color: #b3d8ff; background: #ecf5ff; }
.switch__txt { display: flex; flex-direction: column; line-height: 1.5; }
.switch__txt b { font-size: 13px; }
.switch__txt i { color: var(--m-muted); font-size: 11px; font-style: normal; }

/* ---------- 面板 ---------- */
.pane { margin-bottom: 12px; padding: 16px; background: #fff; border: 1px solid var(--m-border); border-radius: var(--m-radius); scroll-margin-top: 84px; }
.pane__hd { display: flex; align-items: baseline; gap: 10px; margin-bottom: 14px; padding-bottom: 10px; border-bottom: 1px solid #f2f4f7; }
.pane__hd h3 { margin: 0; font-size: 14px; }
.pane__hd span { color: var(--m-muted); font-size: 12px; }

/* ---------- 模板卡 ---------- */
.tpl-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.tpl { overflow: hidden; border: 2px solid var(--m-border); border-radius: 8px; cursor: pointer; transition: border-color .2s, box-shadow .2s, transform .2s; }
.tpl:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15, 23, 42, .08); }
.tpl.is-on { border-color: var(--m-primary); box-shadow: 0 8px 22px rgba(64, 158, 255, .18); }

/* 版式骨架：三套模板靠 hero 高度/颜色、网格密度区分 */
.sk { position: relative; display: flex; flex-direction: column; gap: 5px; height: 108px; padding: 9px; background: #f5f7fa; }
.sk > span { display: block; border-radius: 3px; }
.sk__bar { height: 7px; background: rgba(15, 23, 42, .14); }
.sk__grid { display: grid; gap: 5px; flex: 1; }
.sk__grid i { background: rgba(15, 23, 42, .08); border-radius: 3px; }
.sk__foot { height: 7px; background: rgba(15, 23, 42, .06); }

.sk--a .sk__hero { flex: 1; background: linear-gradient(120deg, #0b3d91, #1f6feb); }
.sk--a .sk__grid { grid-template-columns: repeat(3, 1fr); flex: .8; }
.sk--a .sk__foot { display: none; }

/* B：横幅轮播 + 两行三列分类卡（红色底沿）+ 底部条，对齐参考图版式 */
.sk--b .sk__hero { flex: 1.1; background: linear-gradient(120deg, #dde5ee, #c9d5e4); }
.sk--b .sk__grid { grid-template-columns: repeat(3, 1fr); flex: 1.6; }
.sk--b .sk__grid i { background: #e8edf3; box-shadow: inset 0 -4px 0 rgba(176, 42, 38, .35); }
.sk--b .sk__foot { flex: .5; background: #eef2f7; }

.sk--c .sk__hero { flex: 1.1; background: linear-gradient(120deg, #ff9a5a, #ff4d4f); }
.sk--c .sk__grid { grid-template-columns: repeat(3, 1fr); flex: 1; }
.sk--c .sk__grid i { background: #fff; box-shadow: inset 0 -8px 0 #ffece4; }

.tpl__body { padding: 10px 12px 12px; }
.tpl__name { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; }
.tpl__on { padding: 0 6px; border-radius: 3px; background: #ecf5ff; color: var(--m-primary); font-size: 11px; font-style: normal; font-weight: 500; line-height: 18px; }
.tpl__desc { margin: 5px 0 8px; color: #6b7280; font-size: 12px; line-height: 1.6; }
.tpl__tags { display: flex; flex-wrap: wrap; gap: 5px; }
.tpl__tags em { padding: 1px 7px; border-radius: 10px; background: #f2f4f7; color: #4b5563; font-size: 11px; font-style: normal; }

/* ---------- 素材位 ---------- */
.assets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.asset { padding: 12px; border: 1px solid #f0f2f5; border-radius: 6px; background: #fcfdfe; }
.asset__hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.asset__hd b { font-size: 13px; }
.asset__hd i { color: var(--m-muted); font-size: 11px; font-style: normal; }
.asset__tip { margin: 8px 0 0; color: #9aa3af; font-size: 11px; line-height: 1.6; }

/* ---------- 文字字段 ---------- */
.field { margin-bottom: 14px; }
.field > label { display: block; margin-bottom: 6px; color: var(--m-text); font-size: 13px; }
.field__tip { margin: 6px 0 0; color: #9aa3af; font-size: 11px; line-height: 1.6; }

/* ---------- 联系表单 ---------- */
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 16px; }
:deep(.el-form-item) { margin-bottom: 14px; }
:deep(.el-form-item__label) { padding-bottom: 2px !important; color: #4b5563; font-size: 12px; line-height: 1.6; }

/* ---------- 合作品牌编辑行 ---------- */
.sub-sec { margin-top: 16px; padding-top: 14px; border-top: 1px dashed #eef1f5; }
.sub-sec__hd { display: flex; align-items: baseline; gap: 10px; margin-bottom: 12px; }
.sub-sec__hd b { font-size: 13px; }
.sub-sec__hd span { color: var(--m-muted); font-size: 12px; }
.partner-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 10px; align-items: start; margin-bottom: 10px; padding: 10px; border: 1px solid #f0f2f5; border-radius: 6px; background: #fcfdfe; }

/* ---------- 右侧预览（真实店铺页缩小版） ---------- */
.pane--pv { padding-bottom: 12px; }
/* frame-wrap：外层可滚动容器，把缩放后的店铺页作为缩略展示；
   高度固定，内容超高时内部纵向滚动，相当于一个迷你浏览器视口。
   横向必须 hidden：缩放比是按容器宽算的，留 1px 误差也不该出现横向滚动条 */
.frame-wrap { height: 720px; overflow-x: hidden; overflow-y: auto; border: 1px solid #e8ebf0; border-radius: 6px; background: #f5f7fa; }
/* frame-scaler：尺寸缩成缩放后的大小，让滚动条按缩小后坐标走（transform 不改布局尺寸，需它来收口） */
.frame-scaler { position: relative; }
/* frame：真实尺寸渲染 + transform 缩放，origin 左上角对齐 scaler */
.frame { border: 0; display: block; }
/* frame-empty：没有预览地址时的占位（一般还没保存过） */
.frame-empty { display: flex; align-items: center; justify-content: center; height: 100%; color: #9aa3af; font-size: 12px; }

/* 预览头部的小工具：靠右对齐，弱化成文字链 */
.pv__act { display: flex; gap: 10px; margin-left: auto; }
.pv__act a { color: var(--m-primary); font-size: 12px; cursor: pointer; }
.pv__act a:hover { text-decoration: underline; }

.pv__tip { margin: 8px 0 0; color: #9aa3af; font-size: 11px; line-height: 1.6; }

/* ---------- 窄屏 ---------- */
@media (max-width: 1280px) {
  .body { grid-template-columns: 1fr; }
  .side { position: static; }
  .assets { grid-template-columns: 1fr; }
}
@media (max-width: 900px) {
  .topbar { flex-direction: column; align-items: stretch; }
  .tpl-grid { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr; }
}
</style>
