<template>
  <SettingsForm endpoint="/admin/system/index" title="系统基础设置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'

const groupLabel = {
  base: '网站设置',
  shop_base: '商城基础设置',
  shop_user_level: '用户等级配置',
  shop_refund: '售后退款配置'
}

const openOpt = [{ label: '开启', value: '1' }, { label: '关闭', value: '0' }]
const text = (key, label, extra = {}) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px', ...extra } })
const area = (key, label, rows = 3) => ({ key, label, component: 'el-input', props: { type: 'textarea', rows, style: 'width:100%;max-width:640px' } })
const num = (key, label, extra = {}) => ({ key, label, component: 'el-input-number', props: { min: 0, style: 'width:220px', ...extra } })
const sel = (key, label, options) => ({ key, label, component: 'el-select', props: { options } })

const schema = {
  base: [
    sel('is_open', '站点开启', openOpt),
    text('website_title', '网站名称'),
    text('website_url', '网站地址'),
    text('backend_login_logo', '后台登录Logo', { placeholder: '图片URL' }),
    text('backend_logo', '后台Logo', { placeholder: '图片URL' }),
    text('mobile_logo', '手机端Logo', { placeholder: '图片URL' }),
    text('icp_no', 'ICP备案号'),
    text('police_no', '公安备案号'),
    area('census_code', '统计代码', 3),
    text('address', '公司地址'),
    text('tel', '联系电话'),
    text('email', '邮箱'),
    text('wechat_qrcode', '微信二维码', { placeholder: '图片URL' }),
    text('h5_domain', 'H5域名'),
    sel('join_sms', '入驻审核短信', openOpt),
    area('website_key', '网站关键词', 2),
    area('website_desc', '网站描述', 4),
    area('intcate', '积分商城产品分类', 3),
    num('xvni', '虚拟产品倍数'),
    num('price1', '商品价格倍数(1)'),
    num('price100', '商品价格倍数(100)'),
    num('price1000', '商品价格倍数(1000)'),
    num('price10000', '商品价格倍数(10000)'),
    sel('default_price_mode', '默认价格基准', [{ label: '今日价格', value: '1' }, { label: '历史最高价', value: '2' }])
  ],
  shop_base: [
    num('auto_receive_time', '自动收货时间(天)'),
    num('auto_goods_appraise', '自动好评时间(天)'),
    num('warning_store', '警戒库存量'),
    num('com_unpaid_cancel_time', '普通商品未支付取消(分)'),
    num('activity_unpaid_cancel_time', '活动未支付取消(分)'),
    num('cut_unpaid_cancel_time', '砍价未支付取消(分)'),
    num('seckill_unpaid_cancel_time', '秒杀未支付取消(分)'),
    num('collage_unpaid_cancel_time', '拼团未支付取消(分)'),
    num('integral_unpaid_cancel_time', '积分未支付取消(分)'),
    num('recharge_balance_cancel_time', '余额充值未支付取消(分)')
  ],
  shop_user_level: [
    sel('user_level_open', '用户等级启用', openOpt),
    num('give_points', '每消费1元赠送经验值'),
    num('sign_give_points', '签到赠送积分')
  ],
  shop_refund: [
    text('receive_user', '退货收货人姓名'),
    text('receive_phone', '退货收货人电话'),
    area('receive_address', '退货收货人地址', 2),
    area('only_refund', '仅退款原则', 3),
    area('goods_refund', '退货退款原则', 3),
    num('refund_validate_day', '售后有效期(天)')
  ]
}
</script>
