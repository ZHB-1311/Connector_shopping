<template>
  <SettingsForm endpoint="/admin/system/express" title="快递查询配置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'

const groupLabel = { __flat: '快递100' }
const text = (key, label) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px' } })

const schema = {
  __flat: true,
  fields: [
    text('app_key', 'AppKey'),
    text('app_secret', 'AppSecret'),
    text('app_code', 'AppCode')
  ]
}
</script>
