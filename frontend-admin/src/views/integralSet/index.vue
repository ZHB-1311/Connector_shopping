<template>
  <SettingsForm endpoint="/addons/integral/admin.index/set" title="积分设置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from '../system/_SettingsForm.vue'

const schema = {
  settings: [
    { key: 'is_open', label: '开启积分', component: 'el-select', props: { options: [{ label: '是', value: 1 }, { label: '否', value: 0 }] } },
    { key: 'shopping_rate', label: '购物积分比例', component: 'el-input-number', props: { min: 0, step: 0.01, style: 'width:200px' }, hint: '消费1元获得X积分' },
    { key: 'register_integral', label: '注册送积分', component: 'el-input-number', props: { min: 0, step: 1, style: 'width:200px' } },
    { key: 'signin_integral', label: '签到送积分', component: 'el-input-number', props: { min: 0, step: 1, style: 'width:200px' } },
    { key: 'signin_continue', label: '连续签到递增', component: 'el-input-number', props: { min: 0, step: 1, style: 'width:200px' }, hint: '连续签到每天多送X积分' },
    { key: 'exchange_rate', label: '积分兑换比例', component: 'el-input-number', props: { min: 0, step: 0.01, style: 'width:200px' }, hint: 'X积分=1元' }
  ]
}
const groupLabel = { settings: '积分规则' }
</script>
