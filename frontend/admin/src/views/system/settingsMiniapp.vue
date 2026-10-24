<template>
  <SettingsPanel endpoint="/admin/system/miniapp" title="小程序设置" :sections="sections" />
</template>

<script setup>
import SettingsPanel from '@/components/SettingsPanel.vue'

const sections = [
  {
    key: 'miniapp',
    label: '小程序设置',
    labelWidth: '120px',
    fields: [
      { key: 'miniapp_app_id', label: 'appId', width: 500, placeholder: '微信小程序 AppID' },
      {
        key: 'miniapp_app_secret', label: 'AppSecret', type: 'password', width: 500,
        placeholder: '微信小程序 AppSecret',
        hint: '未填写 AppSecret 时，小程序端「微信授权登录」不可用（账号密码登录不受影响）。在微信公众平台-开发管理-开发设置中获取。'
      }
    ]
  }
]
</script>
