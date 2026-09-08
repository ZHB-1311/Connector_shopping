<template>
  <SettingsForm endpoint="/admin/system/index" title="系统基础设置" :schema="{}" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'
const groupLabel = {
  base: '基础配置',
  shop_base: '店铺配置',
  shop_user_level: '会员等级',
  shop_refund: '退款配置'
}
</script>
