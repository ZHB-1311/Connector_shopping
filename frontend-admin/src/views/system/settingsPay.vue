<template>
  <SettingsForm endpoint="/admin/system/pay" title="支付配置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'

const groupLabel = { wechat: '微信支付', alipay: '支付宝支付', balance: '余额支付' }
const openOpt = [{ label: '开启', value: '1' }, { label: '关闭', value: '0' }]
const text = (key, label, extra = {}) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:560px', ...extra } })
const area = (key, label, rows = 3) => ({ key, label, component: 'el-input', props: { type: 'textarea', rows, style: 'width:100%;max-width:640px' } })
const sel = (key, label, options) => ({ key, label, component: 'el-select', props: { options } })

const schema = {
  wechat: [
    sel('wechat_pay_open', '是否开启', openOpt),
    text('wechat_pay_app_id', '公众号AppID'),
    text('wechat_miniapp_id', '小程序AppID'),
    text('wechat_pay_appId', 'App的AppID'),
    text('wechat_pay_mchid', '商户ID(Mchid)'),
    text('wechat_pay_key', '密钥(Key)'),
    area('wechat_pay_cert', '微信支付证书', 3),
    area('wechat_pay_pem', '微信支付证书密钥', 3)
  ],
  alipay: [
    sel('alipay_open', '是否开启', openOpt),
    text('alipay_app_id', '支付应用Appid'),
    area('alipay_private_key', '支付宝应用私钥', 4),
    area('alipay_public_key', '支付宝公钥', 4)
  ],
  balance: [
    sel('balance_open', '是否开启', openOpt)
  ]
}
</script>
