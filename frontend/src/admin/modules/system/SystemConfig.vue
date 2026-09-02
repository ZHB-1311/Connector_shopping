<template>
  <div class="space-y-5">
    <!-- 分组说明（多分组配置：基础/商城/支付/存储等） -->
    <div v-if="groups.length" class="space-y-7">
      <section v-for="g in groups" :key="g" class="rounded-2xl bg-white shadow-card ring-1 ring-line">
        <h3 class="border-b border-line px-5 py-3.5 text-sm font-bold text-ink">{{ groupTitle[g] || g }}</h3>
        <div class="grid grid-cols-1 gap-x-6 gap-y-4 p-5 md:grid-cols-2">
          <label v-for="k in keysOf(form[g])" :key="k" class="block">
            <span class="mb-1.5 block text-xs font-medium text-ink-soft">{{ labelFor(k) }}</span>
            <textarea v-if="isTextarea(k)" v-model="form[g][k]" rows="3"
              class="block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400" />
            <input v-else v-model="form[g][k]" :type="isSecret(k) ? 'password' : 'text'"
              class="block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" />
          </label>
        </div>
      </section>
    </div>

    <!-- 单组配置（短信/海报/物流/小程序等） -->
    <div v-else-if="!special" class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
      <div class="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
        <label v-for="k in keysOf(form)" :key="k" class="block">
          <span class="mb-1.5 block text-xs font-medium text-ink-soft">{{ labelFor(k) }}</span>
          <textarea v-if="isTextarea(k)" v-model="form[k]" rows="3"
            class="block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400" />
          <input v-else v-model="form[k]" :type="isSecret(k) ? 'password' : 'text'"
            class="block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" />
        </label>
      </div>
    </div>

    <!-- 协议配置（用户协议/隐私政策/商家入驻） -->
    <div v-else-if="special === 'agreement'" class="space-y-6">
      <section v-for="t in [1, 2, 3]" :key="t" class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
        <h3 class="mb-3 text-sm font-bold text-ink">{{ agreementTitle[t] }}</h3>
        <textarea v-model="form[t]" rows="6"
          class="block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
          :placeholder="agreementTitle[t] + '内容'" />
      </section>
    </div>

    <!-- 站内信模板（7 类） -->
    <div v-else-if="special === 'temp'" class="space-y-6">
      <section v-for="t in tempTypes" :key="t" class="rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
        <h3 class="mb-3 text-sm font-bold text-ink">{{ tempTitle[t] }}</h3>
        <input v-model="form[t].title" class="mb-3 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" placeholder="模板标题" />
        <textarea v-model="form[t].content" rows="4"
          class="block w-full resize-y rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="模板内容" />
      </section>
    </div>

    <div class="flex items-center gap-3">
      <button @click="save" :disabled="saving"
        class="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95 disabled:opacity-50">
        {{ saving ? '保存中…' : '保存配置' }}
      </button>
      <span v-if="msg" class="text-sm" :class="ok ? 'text-success' : 'text-danger'">{{ msg }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { adminGet, adminPost } from '../../api'

const props = defineProps({ cfg: { type: String, required: true } })

// 各配置段的子分组；无则为单组
const groupTitle = {
  base: '基础信息', shop_base: '商城基础', shop_user_level: '会员等级', shop_refund: '售后退款',
  alipay: '支付宝', wechat: '微信支付', balance: '余额支付',
  store: '存储方式', aliyun: '阿里云 OSS', qiniu: '七牛云', qcloud: '腾讯云',
}
const agreementTitle = { 1: '用户协议', 2: '隐私政策', 3: '商家入驻协议' }
const tempTitle = {
  1: '订单支付通知', 2: '订单发货通知', 3: '退款成功通知', 4: '商品审核通知',
  5: '商家入驻通知', 6: '积分变动通知', 7: '余额变动通知',
}
const tempTypes = [1, 2, 3, 4, 5, 6, 7]

const metaMap = {
  index: { groups: ['base', 'shop_base', 'shop_user_level', 'shop_refund'] },
  sms: {}, poster: {}, pay: { groups: ['alipay', 'wechat', 'balance'] },
  express: {}, agreement: { special: 'agreement' },
  store: { groups: ['store', 'aliyun', 'qiniu', 'qcloud'] },
  miniapp: {}, temp: { special: 'temp' },
}

const meta = metaMap[props.cfg] || {}
const groups = meta.groups || []
const special = meta.special || null

const form = reactive({})
const saving = ref(false)
const msg = ref('')
const ok = ref(true)

function keysOf(obj) {
  return obj && typeof obj === 'object' ? Object.keys(obj) : []
}

function labelFor(k) {
  const map = {
    is_open: '网站开关(1开/0关)', website_title: '网站标题', website_url: '网站域名',
    backend_login_logo: '后台登录Logo', backend_logo: '后台Logo', mobile_logo: '手机端Logo',
    icp_no: 'ICP备案号', police_no: '公安备案号', census_code: '统计代码', address: '联系地址',
    tel: '联系电话', email: '联系邮箱', wechat_qrcode: '微信二维码', h5_domain: 'H5域名',
    join_sms: '入驻短信', website_key: 'SEO关键词', website_desc: 'SEO描述',
    intcate: '默认行业分类', xvni: '虚拟库存标识', default_price_mode: '默认计价方式',
    price1: '阶梯价阈值1', price100: '阶梯价阈值100', price1000: '阶梯价阈值1000', price10000: '阶梯价阈值10000',
    access_key_id: 'AccessKeyId', access_key_secret: 'AccessKeySecret', sign_name: '短信签名',
    com_sms_code: '通用短信模板', login_sms_code: '登录模板', reg_sms_code: '注册模板',
    forget_sms_code: '找回密码模板', bind_sms_code: '绑定手机模板', join_pass_code: '入驻通过模板',
    join_reject_code: '入驻拒绝模板', tencent_region: '腾讯云地域', tencent_secret_id: '腾讯SecretId',
    tencent_secret_key: '腾讯SecretKey', tencent_sms_app_id: '腾讯短信AppId', sms_provider: '短信服务商(ali/tencent)',
    mer_sms_code: '商家短信模板',
    poser_tpl: '海报模板', poser_title: '海报标题',
    alipay_open: '启用(1/0)', alipay_app_id: 'AppId', alipay_private_key: '应用私钥', alipay_public_key: '支付宝公钥',
    wechat_pay_open: '启用(1/0)', wechat_pay_app_id: 'AppId', wechat_miniapp_id: '小程序AppId',
    wechat_pay_mchid: '商户号', wechat_pay_key: 'API密钥', wechat_pay_cert: '证书文件', wechat_pay_pem: '密钥文件',
    wechat_pay_appId: '微信AppId', balance_open: '余额支付启用(1/0)',
    app_key: '快递鸟Key', app_secret: '快递鸟Secret', app_code: '快递鸟Code',
    store_way: '存储方式(1本地/2阿里云/3七牛/4腾讯云)',
    miniapp_app_id: '小程序AppId', miniapp_app_secret: '小程序AppSecret',
  }
  if (map[k]) return map[k]
  return k.replace(/_/g, ' ')
}

function isTextarea(k) {
  return /secret|private|public|cert|pem|desc|content|tpl|template|qrcode|domain|address|notice|key$/.test(k) && !/website_key$/.test(k)
}
function isSecret(k) {
  return /secret|private_key|cert|pem/.test(k)
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj || {}))
}

async function load() {
  msg.value = ''
  try {
    const d = await adminGet('/system/' + props.cfg)
    // 清空并填充 form
    Object.keys(form).forEach(k => delete form[k])
    if (special === 'agreement') {
      for (const t of [1, 2, 3]) form[t] = d[t] || ''
    } else if (special === 'temp') {
      for (const t of tempTypes) form[t] = { title: d[t]?.title || '', content: d[t]?.content || '' }
    } else if (groups.length) {
      for (const g of groups) form[g] = clone(d[g])
    } else {
      Object.assign(form, clone(d))
    }
  } catch (e) {
    msg.value = e.message
    ok.value = false
  }
}

async function save() {
  saving.value = true
  msg.value = ''
  try {
    if (special === 'agreement') {
      for (const t of [1, 2, 3]) await adminPost('/system/agreement', { type: t, content: form[t] || '' })
    } else if (special === 'temp') {
      for (const t of tempTypes) await adminPost('/system/temp', { type: t, title: form[t].title, content: form[t].content })
    } else {
      const flat = {}
      if (groups.length) {
        for (const g of groups) Object.assign(flat, form[g] || {})
      } else {
        Object.assign(flat, form)
      }
      await adminPost('/system/' + props.cfg, flat)
    }
    msg.value = '保存成功'
    ok.value = true
  } catch (e) {
    msg.value = e.message
    ok.value = false
  } finally {
    saving.value = false
  }
}

onMounted(load)
watch(() => props.cfg, load)
</script>
