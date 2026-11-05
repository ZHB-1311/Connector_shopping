<template>
  <SettingsForm endpoint="/addons/integral/admin.index/sign" title="签到奖励设置" :schema="schema" />
</template>

<script setup>
import SettingsForm from '../system/_SettingsForm.vue'

// 签到奖励：sign 接口 GET 会把两个 JSON 配置解码成数组、POST 会再 json_encode，
// 因此这两项用 parse:'json' 的文本框展示，提交前还原为数组，避免双重编码
const schema = {
  __flat: true,
  fields: [
    { key: 'sign_open', label: '开启签到', component: 'el-select', props: { options: [{ label: '开启', value: '1' }, { label: '关闭', value: '0' }] } },
    { key: 'sign_day', label: '签到周期（天）', component: 'el-input-number', props: { min: 1, step: 1, style: 'width:200px' } },
    { key: 'sign_day_table', label: '每日赠送', component: 'el-input', parse: 'json', props: { type: 'textarea', rows: 6, style: 'width:100%;max-width:600px' }, hint: 'JSON 数组，如 [{"day":"第1天","value":10}]' },
    { key: 'continuous_reward', label: '连续签到奖励', component: 'el-input', parse: 'json', props: { type: 'textarea', rows: 4, style: 'width:100%;max-width:600px' }, hint: 'JSON 数组，如 [{"day":7,"value":"20"}]' }
  ]
}
</script>
