<template>
  <SettingsForm endpoint="/addons/integral/admin.index/sign" title="签到奖励设置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from '../system/_SettingsForm.vue'

const schema = {
  signin: [
    { key: 'is_open', label: '开启签到', component: 'el-select', props: { options: [{ label: '是', value: 1 }, { label: '否', value: 0 }] } },
    { key: 'integral', label: '每日签到积分', component: 'el-input-number', props: { min: 0, step: 1, style: 'width:200px' } },
    { key: 'continue_add', label: '连续签到递增', component: 'el-input-number', props: { min: 0, step: 1, style: 'width:200px' }, hint: '连续签到每天多送X积分' },
    { key: 'continue_max', label: '递增上限', component: 'el-input-number', props: { min: 0, step: 1, style: 'width:200px' }, hint: '最多每天送X积分' },
    { key: 'rules', label: '签到规则说明', component: 'el-input', props: { type: 'textarea', rows: 4, style: 'width:100%;max-width:600px' }, hint: '展示给用户的签到规则文字' }
  ]
}
const groupLabel = { signin: '签到设置' }
</script>
