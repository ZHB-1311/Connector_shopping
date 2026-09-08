<template>
  <SettingsForm endpoint="/admin/system/store" title="存储配置" :schema="{}" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'
const groupLabel = {
  store: '本地存储',
  aliyun: '阿里云OSS',
  qiniu: '七牛云',
  qcloud: '腾讯云COS'
}
</script>
