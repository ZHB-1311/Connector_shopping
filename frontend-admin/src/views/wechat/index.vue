<template>
  <SettingsForm endpoint="/addons/wechat/admin.index/index" title="微信基础配置" :schema="schema" />
</template>

<script setup>
import SettingsForm from '../system/_SettingsForm.vue'

const schema = {
  __flat: true,
  fields: [
    { key: 'wechat_appid', label: 'AppID', component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px' } },
    { key: 'wechat_app_secret', label: 'AppSecret', component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px' } },
    { key: 'wechat_url', label: '服务器地址(URL)', component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px' }, hint: '公众号后台「服务器配置」中填写的 URL' },
    { key: 'wechat_token', label: 'Token', component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px' }, hint: '需与公众号后台「服务器配置」中的 Token 一致' }
  ]
}
</script>
