<template>
  <SettingsForm endpoint="/admin/system/miniapp" title="小程序设置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'

const groupLabel = { __flat: '微信小程序' }
const text = (key, label) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px' } })

const schema = {
  __flat: true,
  fields: [
    text('miniapp_app_id', '小程序AppID'),
    text('miniapp_app_secret', '小程序AppSecret')
  ]
}
</script>
