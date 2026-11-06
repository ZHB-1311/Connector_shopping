<template>
  <div class="site-page" v-loading="loading">
    <!-- ===== 顶部操作条：开关 + 完成度 + 预览/保存（滚动时吸顶） ===== -->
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
        <el-button :disabled="!info.store_url" @click="openStore">预览店铺</el-button>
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
              <!-- 版式缩略：纯 CSS 骨架，A 深蓝大屏 / B 白底细线 + 数据条 / C 轮播 + 瀑布流 -->
              <div class="sk" :class="`sk--${t.key}`">
                <span class="sk__bar" />
                <span class="sk__hero" />
                <span class="sk__grid"><i v-for="n in (t.key === 'b' ? 3 : 6)" :key="n" /></span>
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
              <p class="asset__tip">工厂/产线/仓库照片，A 模板公司介绍区、关于我们用</p>
            </div>
            <div class="asset">
              <div class="asset__hd"><b>荣誉资质</b><i>{{ form.honor.length }} 张</i></div>
              <ImageUploader v-model="form.honor" :size="96" />
              <p class="asset__tip">证书、授权书、专利，A/B 模板资质墙展示（建议横版）</p>
            </div>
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

      <!-- ===== 右栏：实时预览 + 完成度（吸顶） ===== -->
      <aside class="side">
        <div class="pane pane--pv">
          <div class="pane__hd">
            <h3>实时预览</h3>
            <span>{{ curTpl.name }}</span>
          </div>

          <div class="pv" :class="`pv--${form.site_tpl}`">
            <!-- A：深色首屏 + 三张产品卡 -->
            <template v-if="form.site_tpl === 'a'">
              <div class="pv-hero" :style="cover ? { backgroundImage: `url('${cover}')` } : {}">
                <span class="pv-hero__mask" />
                <span class="pv-hero__in">
                  <img v-if="logo" class="pv-logo" :src="logo" alt="LOGO">
                  <b>{{ form.ys || '公司优势未填' }}</b>
                  <i class="pv-line" /><i class="pv-line pv-line--short" />
                </span>
              </div>
              <div class="pv-row"><span v-for="n in 3" :key="n"><i /></span></div>
              <div class="pv-foot" />
            </template>

            <!-- B：白底 + 数据条 + 参数表 -->
            <template v-else-if="form.site_tpl === 'b'">
              <div class="pv-nav">
                <img v-if="logo" class="pv-logo pv-logo--sm" :src="logo" alt="LOGO">
                <i /><i /><i />
              </div>
              <div class="pv-stats"><span v-for="n in 4" :key="n" /></div>
              <div class="pv-table"><span v-for="n in 5" :key="n" /></div>
            </template>

            <!-- C：全宽轮播 + 商品瀑布 -->
            <template v-else>
              <div class="pv-hero pv-hero--c" :style="cover ? { backgroundImage: `url('${cover}')` } : {}">
                <span class="pv-hero__mask" />
                <img v-if="logo" class="pv-logo pv-logo--c" :src="logo" alt="LOGO">
              </div>
              <div class="pv-goods"><span v-for="n in 6" :key="n"><i /><em /></span></div>
            </template>
          </div>
          <p class="pv__tip">这里只是版式示意；填完点右上「保存」再点「预览店铺」看真实效果</p>
        </div>

        <div class="pane">
          <div class="pane__hd">
            <h3>完善度</h3>
            <span>{{ doneCount }}/{{ checks.length }} 项</span>
          </div>
          <el-progress :percentage="pct" :stroke-width="8" :show-text="false" />
          <ul class="ck">
            <li v-for="c in checks" :key="c.id" :class="{ 'is-done': c.done }" @click="goAnchor(c.anchor)">
              <em>{{ c.done ? '✓' : '·' }}</em>
              <span>{{ c.label }}</span>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
// 店铺装修页：选模板 + 维护品牌素材/文案/联系方式，保存到 sp_seller（接口 /merchant/store/save）。
// 布局：左侧编辑（模板 / 素材 / 文案 / 联系），右侧吸顶「实时预览 + 完善度」，顶部操作条吸顶常驻保存按钮。
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import ImageUploader from '@/components/ImageUploader.vue'

// loading：页面拉取装修数据中，控制整体遮罩
const loading = ref(false)
// saving：保存按钮的转圈状态，避免重复提交
const saving = ref(false)
// templates：后端下发的三套模板清单（key / name / desc / tags）
const templates = ref([])
// info：后端返回的店铺行，store_url 用来打开预览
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
  address: ''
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
// cover：预览首屏用的底图，优先首页轮播第一张，其次公司实景
const cover = computed(() => form.spics?.[0] || form.shop_pic?.[0] || '')
// logo：预览用的 LOGO 地址
const logo = computed(() => form.shop_logo || '')

// checks：完善度清单；done 控制打勾，anchor 点击后滚到对应区块
const checks = computed(() => [
  // 模板与开关这两个是「必须做对」的动作项，放在最前面
  { id: 'tpl', label: '已选择模板', done: !!form.site_tpl, anchor: 'sec-tpl' },
  { id: 'open', label: '已开启官网化', done: openSite.value === 1, anchor: 'sec-tpl' },
  // 素材项：有图才算完成，和模板里「缺图隐藏区块」的规则对齐
  { id: 'logo', label: '店铺 LOGO', done: !!form.shop_logo, anchor: 'sec-asset' },
  { id: 'spics', label: '首页轮播图', done: (form.spics || []).length > 0, anchor: 'sec-asset' },
  { id: 'pic', label: '公司实景图', done: (form.shop_pic || []).length > 0, anchor: 'sec-asset' },
  { id: 'honor', label: '荣誉资质图', done: (form.honor || []).length > 0, anchor: 'sec-asset' },
  // 文案项：按模板实际取用的最小长度判断，太短等于没写
  { id: 'ys', label: '公司优势', done: String(form.ys || '').trim().length >= 8, anchor: 'sec-text' },
  { id: 'desc', label: '公司简介（≥50 字）', done: String(form.desc || '').trim().length >= 50, anchor: 'sec-text' },
  // 联系项：联系人与手机号是后端强校验，官网地址影响「进入品牌官网」按钮
  { id: 'contacts', label: '联系人', done: !!String(form.contacts || '').trim(), anchor: 'sec-contact' },
  { id: 'phone', label: '手机号', done: !!String(form.phone || '').trim(), anchor: 'sec-contact' },
  { id: 'web', label: '官网网址', done: /^https?:\/\//i.test(String(form.web || '').trim()), anchor: 'sec-contact' }
])

// doneCount：已完成项数，用于右栏 x/y 文案
const doneCount = computed(() => checks.value.filter((c) => c.done).length)
// pct：完成百分比，喂给进度条（避免 0 除）
const pct = computed(() => (checks.value.length ? Math.round((doneCount.value / checks.value.length) * 100) : 0))

// goAnchor：点右栏清单项时滚动到左侧对应区块；找不到节点就什么都不做
function goAnchor(anchor) {
  // 区块 id 写在模板上，用 scrollIntoView 平滑滚动，块顶部对齐
  document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// load：拉取当前店铺装修数据并回填表单
async function load() {
  // 开遮罩，防止用户在半加载状态下编辑
  loading.value = true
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
  } catch (e) {
    /* 请求拦截器已弹提示 */
  } finally {
    // 无论成功失败都要收遮罩，否则页面永远转圈
    loading.value = false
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
    // 组装提交体：开关与模板一起提交，数组字段转 JSON 串
    const payload = {
      ...form,
      // 轮播图数组转 JSON（URLSearchParams 表达不了嵌套数组）
      spics: JSON.stringify(form.spics || []),
      // 公司实景图数组转 JSON
      shop_pic: JSON.stringify(form.shop_pic || []),
      // 荣誉资质数组转 JSON
      honor: JSON.stringify(form.honor || []),
      // 开关归一成 0/1 再发
      site_open: openSite.value
    }
    // 保存接口只写白名单字段，多余键会被后端忽略
    await request.post('/merchant/store/save', payload)
    // 提示里带上下一步动作，避免商户以为保存完就自动上线
    ElMessage.success('已保存，点「预览店铺」查看效果')
    // 重新拉一次，把后端清洗过的值（例如非法官网地址被清空）显示出来
    await load()
  } catch (e) {
    /* 请求拦截器已弹提示 */
  } finally {
    // 收掉转圈状态
    saving.value = false
  }
}

// openStore：新窗口打开店铺页看真实效果；没拿到店铺地址时按钮已置灰
function openStore() {
  // store_url 由后端拼好（/store/{id}），这里只负责打开
  if (!info.value.store_url) return
  // noopener 防止新窗口拿到本页 window 引用
  window.open(info.value.store_url, '_blank', 'noopener')
}

onMounted(load)
</script>

<style scoped>
/* ---------- 页面骨架 ---------- */
.site-page { padding: 12px; }
.body { display: grid; grid-template-columns: minmax(0, 1fr) 348px; gap: 12px; align-items: start; }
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

.sk--b .sk__hero { height: 10px; background: #dfe6ef; }
.sk--b .sk__grid { grid-template-columns: repeat(3, 1fr); flex: 0 0 34px; background: repeating-linear-gradient(180deg, #e8edf3 0 7px, transparent 7px 14px); }
.sk--b .sk__grid i { background: transparent; }
.sk--b .sk__foot { flex: 1; background: #eef4fb; }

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

/* ---------- 右侧预览 ---------- */
.pane--pv { padding-bottom: 12px; }
.pv { overflow: hidden; display: flex; flex-direction: column; border: 1px solid #e8ebf0; border-radius: 6px; background: #fff; }
.pv-hero { position: relative; display: flex; align-items: flex-end; height: 96px; padding: 10px; background: linear-gradient(120deg, #0b1f33, #14507f); background-position: center; background-size: cover; }
.pv-hero--c { align-items: center; justify-content: center; height: 84px; background: linear-gradient(120deg, #ff9a5a, #ff4d4f); }
.pv-hero__mask { position: absolute; inset: 0; background: rgba(6, 20, 34, .55); }
.pv-hero__in { position: relative; display: flex; flex-direction: column; gap: 4px; }
.pv-hero__in b { color: #fff; font-size: 11px; line-height: 1.5; }
.pv-logo { width: 22px; height: 22px; border-radius: 3px; background: #fff; object-fit: contain; }
.pv-logo--sm { width: 16px; height: 16px; }
.pv-logo--c { position: relative; width: 26px; height: 26px; }
.pv-line { display: block; width: 76px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, .5); }
.pv-line--short { width: 46px; }

.pv-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 8px; }
.pv-row span { height: 34px; border-radius: 3px; background: #eef5fd; }
.pv-foot { height: 10px; border-radius: 3px; background: #f4f7fa; }

.pv-nav { display: flex; align-items: center; gap: 6px; padding: 8px 10px; border-bottom: 1px solid #eef1f5; }
.pv-nav i { width: 22px; height: 5px; border-radius: 3px; background: #e5eaf1; }
.pv-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; padding: 8px 10px; }
.pv-stats span { height: 22px; border-radius: 3px; background: #f1f5fb; }
.pv-table { display: grid; gap: 6px; padding: 0 10px 10px; }
.pv-table span { height: 9px; border-radius: 3px; background: repeating-linear-gradient(90deg, #eef1f5 0 20px, transparent 20px 34px); }

.pv-goods { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 8px; }
.pv-goods span { display: block; height: 38px; border-radius: 3px; background: #f7f9fc; box-shadow: inset 0 -6px 0 #fff; }
.pv-goods em { display: block; }

.pv__tip { margin: 8px 0 0; color: #9aa3af; font-size: 11px; line-height: 1.6; }

/* ---------- 完善度 ---------- */
.ck { margin: 12px 0 0; padding: 0; list-style: none; }
.ck li { display: flex; align-items: center; gap: 8px; padding: 6px 4px; border-radius: 4px; color: #4b5563; font-size: 12px; cursor: pointer; }
.ck li:hover { background: #f5f9ff; color: var(--m-primary); }
.ck em { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; background: #f0f2f5; color: #b0b7c3; font-size: 11px; font-style: normal; }
.ck li.is-done em { background: #e7f7ec; color: #18a058; }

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
