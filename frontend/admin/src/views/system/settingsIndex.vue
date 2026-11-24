<template>
  <SettingsPanel endpoint="/admin/system/index" title="系统设置" :sections="sections" />
</template>

<script setup>
import SettingsPanel from '@/components/SettingsPanel.vue'

const onOff = [
  { label: '开启', value: 1 },
  { label: '关闭', value: 2 }
]

// 字段与顺序对齐旧后台「系统设置」页（el-tabs 四段，每段独立保存）
const sections = [
  {
    key: 'base',
    label: '网站设置',
    labelWidth: '200px',
    fields: [
      { key: 'is_open', label: '站点开启', type: 'radio', valueType: 'number', options: onOff },
      { key: 'join_sms', label: '入驻审核短信', type: 'radio', valueType: 'number', options: onOff },
      { key: 'website_title', label: '网站名称', width: 500 },
      { key: 'website_url', label: '网站地址', width: 500 },
      { key: 'h5_domain', label: 'H5地址', width: 500 },
      { key: 'icp_no', label: 'ICP备案号', width: 500 },
      { key: 'police_no', label: '公安备案号', width: 500 },
      { key: 'address', label: '公司地址', type: 'textarea', rows: 3, width: 500 },
      { key: 'tel', label: '联系电话', width: 500 },
      { key: 'email', label: '邮箱', width: 500 },
      { key: 'website_key', label: '网站关键字', width: 500 },
      { key: 'website_desc', label: '网站描述', type: 'textarea', rows: 3, width: 500 },
      { key: 'census_code', label: '统计代码', type: 'textarea', rows: 3, width: 500 },
      { key: 'intcate', label: '积分商城产品分类', type: 'textarea', rows: 6, width: 500, hint: '一行一条，如 1,自有商品' },
      { key: 'xvni', label: '虚拟产品倍数', type: 'number', step: 0.01, width: 120, hint: '规则：数值为当前产品倍数，如当前产品3000个，总数即倍数*当前产品数' },
      { key: 'price1', label: '1+价格倍数', type: 'number', step: 0.01, width: 120 },
      { key: 'price100', label: '100+价格倍数', type: 'number', step: 0.01, width: 120 },
      { key: 'price1000', label: '1000+价格倍数', type: 'number', step: 0.01, width: 120 },
      { key: 'price10000', label: '10000+价格倍数', type: 'number', step: 0.01, width: 120 }
    ]
  },
  {
    key: 'shop_base',
    label: '商城基础设置',
    labelWidth: '220px',
    fields: [
      { key: 'auto_receive_time', label: '自动收货时间', type: 'number', suffix: '天', width: 160 },
      { key: 'auto_goods_appraise', label: '自动好评时间', type: 'number', suffix: '天', width: 160 },
      { key: 'warning_store', label: '警戒库存数', type: 'number', width: 160 },
      { key: 'com_unpaid_cancel_time', label: '普通商品未支付取消订单时间', type: 'number', suffix: '小时', width: 160 },
      { key: 'cut_unpaid_cancel_time', label: '砍价未支付取消订单时间', type: 'number', suffix: '小时', width: 160 },
      { key: 'seckill_unpaid_cancel_time', label: '秒杀未支付订单取消时间', type: 'number', suffix: '小时', width: 160 },
      { key: 'collage_unpaid_cancel_time', label: '拼团未支付取消订单时间', type: 'number', suffix: '小时', width: 160 },
      { key: 'recharge_balance_cancel_time', label: '余额充值未支付订单取消时间', type: 'number', suffix: '小时', width: 160 }
    ]
  },
  {
    key: 'shop_user_level',
    label: '用户等级配置',
    labelWidth: '200px',
    fields: [
      { key: 'user_level_open', label: '用户等级启用', type: 'radio', valueType: 'number', options: onOff },
      { key: 'give_points', label: '每消费1元赠送经验值', type: 'number', width: 160 }
    ]
  },
  {
    key: 'shop_refund',
    label: '售后退款配置',
    labelWidth: '180px',
    fields: [
      { key: 'refund_validate_day', label: '售后有效期', type: 'number', suffix: '天', width: 160 },
      { key: 'receive_user', label: '退货收货人姓名', width: 500 },
      { key: 'receive_address', label: '退货收货人地址', width: 500 },
      { key: 'receive_phone', label: '退货收货人电话', width: 500 },
      { key: 'only_refund', label: '仅退款原因', type: 'textarea', rows: 6, width: 500, hint: '一行一条' },
      { key: 'goods_refund', label: '退货退款原因', type: 'textarea', rows: 6, width: 500, hint: '一行一条' }
    ]
  }
]

// 水印设置（2026-11-16）：图片 / PDF 各一个开关按钮，拨动即保存、即时生效。
// 关闭后普通用户直接看到 /storage 下的原图与原 PDF，不再请求/生成 watermark_image_cache；
// 已有缓存文件保留，重新打开立即可用。后台/商户端本来就显示原图，不受影响。
sections.push({
  key: 'watermark',
  label: '水印设置',
  labelWidth: '160px',
  fields: [
    {
      key: 'wm_image_open', label: '图片水印', type: 'switch',
      hint: '关闭后，前台商品图直接显示原图（不做水印），列表缩略图同样跟随'
    },
    {
      key: 'wm_pdf_open', label: 'PDF 水印', type: 'switch',
      hint: '关闭后，前台下载的数据手册/工程图 PDF 直接给原文件，不再加水印'
    }
  ],
  // beforeSave：整段保存时补齐缺失的键（值是 undefined 时 buildPayload 会提交空串，
  // 后端 saveSystem 会把空串写进库 → switchOpen 读到空值，开关状态就乱了）。
  // 这里统一兜底成 '1'（开启），与「缺配置按开启」的后端口径一致。
  transformPayload(form) {
    // 只提交本页两个键，缺的补 1
    return {
      wm_image_open: form.wm_image_open ?? 1,
      wm_pdf_open: form.wm_pdf_open ?? 1
    }
  }
})

// 会员配置（2026-11-16）：设置普通用户可免费浏览的翻页数量；0 表示不限制，会员不受限制。
// 首次保存时后端会自动补插 sp_sys_setting 配置行（saveSystem 本身只 UPDATE）。
sections.push({
  key: 'member',
  label: '会员配置',
  labelWidth: '180px',
  fields: [
    // free_view_pages：整数页数，min=0 允许填 0 关闭限制
    { key: 'free_view_pages', label: '展示翻页数量', type: 'number', valueType: 'number',
      min: 0, step: 1, precision: 0, width: 180, suffix: '页',
      hint: '普通用户/游客最多可浏览的页数；0 表示不限制。会员（VIP 或员工）不受限制。' }
  ]
})

// 其他设置（2026-11-24）：分类页列表视图的优惠券列默认显隐；开关拨动即保存
sections.push({
  // key 必须和后端 GET 返回的分组名一致，否则面板取不到值、开关一律显示关闭
  key: 'other',
  // 页签标题
  label: '其他设置',
  // 标签宽度，和会员配置保持同一节奏
  labelWidth: '180px',
  // 本段只有一个字段
  fields: [
    // 开关字段：拨动即保存，1=显示优惠券列、2=整列隐藏
    {
      // 写库用的配置键，后端按它补插/更新 sp_sys_setting
      key: 'coupon_col_show',
      // 表单文案
      label: '商品列表优惠券列',
      // 用 el-switch，SettingsSection 拨动后会自动 emit('save')
      type: 'switch',
      // 开启时文字
      activeText: '显示',
      // 关闭时文字
      inactiveText: '隐藏',
      // 帮助文案：前台按钮已移除，开关就是最终口径，不再提「用户可临时切换」
      hint: '控制分类页列表视图的优惠券列显隐；关闭后列表不显示券胶囊，前台不再提供临时切换按钮。'
    }
  ],
  // transformPayload：开关是整段提交，只带本页这一个键，避免空串覆盖已有配置
  transformPayload(form) {
    // 返回值就是 POST /admin/system/index 的整个 payload
    return {
      // 没取到值时按 1（显示）兜底，避免 undefined 被写成空串
      coupon_col_show: form.coupon_col_show ?? 1
    }
  }
})
</script>
