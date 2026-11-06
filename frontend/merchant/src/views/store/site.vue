<template>
  <div class="site-page" v-loading="loading">
    <div class="site-head">
      <div class="site-head__txt">
        <h2>店铺装修</h2>
        <p>选择一套模板并填好公司与素材信息，店铺页就能当自己的官网使用；买家点「进入品牌官网」可直接跳到你填写的网址。</p>
      </div>
      <div class="site-head__ops">
        <el-switch v-model="openSite" :active-value="1" :inactive-value="0" active-text="启用官网化" inactive-text="已关闭" />
        <el-button :disabled="!info.store_url" @click="openStore">预览店铺</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </div>
    </div>

    <!-- ===== 模板选择：三套卡片，选中即高亮 ===== -->
    <section class="site-card">
      <div class="site-card__head">
        <h3>选择模板</h3>
        <span class="hint">三套模板共用同一批商品与筛选，只影响店铺首页的呈现方式</span>
      </div>
      <div class="tpl-grid">
        <div
          v-for="t in templates"
          :key="t.key"
          class="tpl"
          :class="[`tpl--${t.key}`, { 'is-on': form.site_tpl === t.key }]"
          @click="form.site_tpl = t.key"
        >
          <!-- 缩略示意：用纯 CSS 画出版式差异，不依赖图片资源 -->
          <div class="tpl__prev">
            <i class="p-bar" /><i class="p-hero" /><i class="p-row" /><i class="p-foot" />
          </div>
          <div class="tpl__body">
            <div class="tpl__name">{{ t.name }}<span v-if="form.site_tpl === t.key" class="tpl__on">已选</span></div>
            <p class="tpl__desc">{{ t.desc }}</p>
            <div class="tpl__tags"><em v-for="tag in t.tags" :key="tag">{{ tag }}</em></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 品牌素材 ===== -->
    <section class="site-card">
      <div class="site-card__head"><h3>品牌素材</h3></div>
      <el-form label-width="110px" label-position="left">
        <el-form-item label="店铺 LOGO">
          <ImageUploader v-model="logoList" :multiple="false" :limit="1" />
          <span class="hint">建议 200×200 透明 PNG，用于店铺头部与模板 Banner</span>
        </el-form-item>
        <el-form-item label="首页轮播">
          <ImageUploader v-model="form.spics" />
          <span class="hint">建议 1920×480，C 模板首屏轮播、A/B 模板顶部横幅都用它</span>
        </el-form-item>
        <el-form-item label="公司实景">
          <ImageUploader v-model="form.shop_pic" />
          <span class="hint">工厂/产线/仓库照片，A 模板公司介绍区展示</span>
        </el-form-item>
        <el-form-item label="荣誉资质">
          <ImageUploader v-model="form.honor" />
          <span class="hint">证书、授权书、专利等图片，A/B 模板资质墙展示</span>
        </el-form-item>
        <el-form-item label="公司优势">
          <el-input v-model="form.ys" type="textarea" :rows="2" maxlength="200" show-word-limit placeholder="一句话卖点，例如：深耕连接器 16 年，自有贴片产线" />
        </el-form-item>
        <el-form-item label="公司简介">
          <el-input v-model="form.desc" type="textarea" :rows="6" maxlength="2000" show-word-limit placeholder="公司成立时间、主营产品、产能、认证、客户群体等" />
        </el-form-item>
      </el-form>
    </section>

    <!-- ===== 联系方式与官网 ===== -->
    <section class="site-card">
      <div class="site-card__head"><h3>联系方式与官网</h3></div>
      <el-form label-width="110px" label-position="left">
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
            <span class="hint">买家点「进入品牌官网」会打开这个地址；必须 http(s) 开头，否则保存时会清空</span>
          </el-form-item>
        </div>
        <el-form-item label="联系地址"><el-input v-model="form.address" /></el-form-item>
      </el-form>
    </section>
  </div>
</template>

<script setup>
// 店铺装修页：选模板 + 维护品牌素材/联系方式，保存到 sp_seller（接口 /merchant/store/save）
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import ImageUploader from '@/components/ImageUploader.vue'

// loading：页面拉取装修数据中
const loading = ref(false)
// saving：保存按钮的转圈状态
const saving = ref(false)
// templates：后端返回的可选模板清单（key/name/desc/tags）
const templates = ref([])
// info：后端返回的完整店铺行（含 store_url 预览链接）
const info = ref({})
// openSite：官网化开关，单独用 v-model 绑定，保存时随表单一起提交
const openSite = ref(0)

// form：表单可编辑字段（与后端白名单 FIELDS 一一对应）
const form = reactive({
  site_tpl: 'a',
  shop_logo: '',
  spics: [],
  shop_pic: [],
  honor: [],
  ys: '',
  desc: '',
  contacts: '',
  phone: '',
  contacts1: '',
  phone1: '',
  qq: '',
  email: '',
  cdate: '',
  web: '',
  address: ''
})

// logoList：ImageUploader 绑定数组，而库里的 shop_logo 是单个字符串，这里做双向转换
const logoList = computed({
  get: () => (form.shop_logo ? [form.shop_logo] : []),
  set: (arr) => { form.shop_logo = arr?.[0] || '' }
})

// load：拉取当前店铺装修数据并回填表单
async function load() {
  loading.value = true
  try {
    // 接口返回 { info, templates }
    const res = await request.get('/merchant/store/info')
    info.value = res?.info || {}
    templates.value = res?.templates || []
    // 逐字段回填，未提交的字段保持默认空值
    const d = info.value
    for (const k of Object.keys(form)) {
      const v = d[k]
      form[k] = Array.isArray(form[k]) ? (Array.isArray(v) ? v : []) : (v ?? '')
    }
    openSite.value = Number(d.site_open || 0) === 1 ? 1 : 0
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    loading.value = false
  }
}

// save：提交表单；数组字段按后端要求发 JSON 字符串（后端也兼容直接发数组）
async function save() {
  if (!form.contacts) {
    ElMessage.warning('请填写联系人')
    return
  }
  saving.value = true
  try {
    const payload = {
      ...form,
      // 多图字段序列化成 JSON 文本，URLSearchParams 无法直接表达嵌套数组
      spics: JSON.stringify(form.spics || []),
      shop_pic: JSON.stringify(form.shop_pic || []),
      honor: JSON.stringify(form.honor || []),
      site_open: openSite.value
    }
    await request.post('/merchant/store/save', payload)
    ElMessage.success('保存成功')
    // 重新拉一次，确保页面显示的是库里的真实值（例如非法官网网址被清空后要看得见）
    await load()
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    saving.value = false
  }
}

// openStore：新窗口打开店铺页，保存后立刻看效果
function openStore() {
  if (!info.value.store_url) return
  window.open(info.value.store_url, '_blank', 'noopener')
}

onMounted(load)
</script>

<style scoped>
.site-page { padding: 4px 0 24px; }
.site-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.site-head__txt h2 { margin: 0 0 6px; font-size: 20px; }
.site-head__txt p { margin: 0; max-width: 720px; color: #6b7280; font-size: 13px; line-height: 1.7; }
.site-head__ops { display: flex; flex-shrink: 0; align-items: center; gap: 12px; }

.site-card { margin-bottom: 16px; padding: 18px 20px; border: 1px solid #ebeef5; border-radius: 8px; background: #fff; }
.site-card__head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 14px; }
.site-card__head h3 { margin: 0; font-size: 15px; }
.hint { margin-left: 8px; color: #9ca3af; font-size: 12px; }

/* ---------- 模板卡片 ---------- */
.tpl-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.tpl { overflow: hidden; border: 2px solid #ebeef5; border-radius: 10px; cursor: pointer; transition: border-color .2s, box-shadow .2s, transform .2s; }
.tpl:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15, 23, 42, .08); }
.tpl.is-on { border-color: #1f6feb; box-shadow: 0 8px 22px rgba(31, 111, 235, .16); }

/* 版式缩略图：三个模板用不同底色与块高度区分，纯 CSS 绘制 */
.tpl__prev { display: flex; flex-direction: column; gap: 4px; height: 96px; padding: 8px; background: #f5f7fa; }
.tpl__prev i { display: block; border-radius: 3px; }
.p-bar { height: 8px; background: rgba(15, 23, 42, .12); }
.p-row { height: 10px; background: rgba(15, 23, 42, .08); }
.p-foot { flex: 1; background: rgba(15, 23, 42, .05); }

.tpl--a .p-hero { flex: 1; background: linear-gradient(120deg, #0b3d91, #1f6feb); }
.tpl--a .p-foot { flex: .5; }

.tpl--b .p-hero { flex: .4; background: #dfe6ef; }
.tpl--b .p-row { height: 22px; background: repeating-linear-gradient(180deg, #e8edf3 0 6px, #fff 6px 12px); }
.tpl--b .p-foot { flex: 1; background: #f0f4f9; }

.tpl--c .p-hero { flex: 1; background: linear-gradient(120deg, #ff7a45, #ff4d4f); }
.tpl--c .p-row { height: 20px; background: repeating-linear-gradient(90deg, #ffe2d6 0 14px, #fff 14px 20px); }

.tpl__body { padding: 12px 14px 14px; }
.tpl__name { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; }
.tpl__on { padding: 0 6px; border-radius: 3px; background: #e8f0ff; color: #1f6feb; font-size: 11px; font-weight: 500; line-height: 18px; }
.tpl__desc { margin: 6px 0 8px; color: #6b7280; font-size: 12px; line-height: 1.6; }
.tpl__tags { display: flex; flex-wrap: wrap; gap: 6px; }
.tpl__tags em { padding: 1px 7px; border-radius: 10px; background: #f2f4f7; color: #4b5563; font-size: 11px; font-style: normal; }

/* ---------- 表单 ---------- */
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 24px; }
.form-grid :deep(.el-form-item:last-child) { grid-column: 1 / -1; }
:deep(.el-form-item__content) { flex-wrap: wrap; }
@media (max-width: 1200px) {
  .tpl-grid { grid-template-columns: 1fr; }
  .form-grid { grid-template-columns: 1fr; }
}
</style>
