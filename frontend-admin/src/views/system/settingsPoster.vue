<template>
  <SettingsForm endpoint="/admin/system/poster" title="海报设置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'

const groupLabel = { poster: '海报模板' }
const text = (key, label, extra = {}) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px', ...extra } })
const area = (key, label, rows = 3) => ({ key, label, component: 'el-input', props: { type: 'textarea', rows, style: 'width:100%;max-width:640px' } })
const sel = (key, label, options) => ({ key, label, component: 'el-select', props: { options } })

const schema = {
  poster: [
    sel('poser_tpl', '海报模板', [{ label: '模板一', value: '1' }, { label: '模板二', value: '2' }]),
    text('poser_name', '公司名称'),
    text('poser_logo', '公司LOGO', { placeholder: '图片URL' }),
    text('poser_title1', '海报小标题1'),
    text('poser_title2', '海报小标题2'),
    text('poser_title', '公司标题色', { placeholder: '如 #ffffff' }),
    text('poser_auth', '公司认证色', { placeholder: '如 #ffffff' }),
    area('poser_lianxi1', '联系人一信息', 3),
    text('poser_wechat1', '联系人一微信二维码', { placeholder: '图片URL' }),
    area('poser_lianxi2', '联系人二信息', 3),
    text('poser_wechat2', '联系人二微信二维码', { placeholder: '图片URL' }),
    text('poser_shop', '店铺微信二维码', { placeholder: '图片URL' }),
    text('poser_shopname', '店铺名'),
    text('poser_num', '海报编号'),
    text('poser_address', '公司地址'),
    text('poser_email', '公司Email'),
    text('poser_tel', '公司电话'),
    text('poser_fax', '公司传真')
  ]
}
</script>
