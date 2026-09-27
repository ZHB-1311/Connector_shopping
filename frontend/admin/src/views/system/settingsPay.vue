<template>
  <SettingsForm endpoint="/admin/system/pay" title="支付配置" :schema="{}" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'
const groupLabel = {
  alipay: '支付宝',
  wechat: '微信支付',
  balance: '余额支付'
}
</script>
