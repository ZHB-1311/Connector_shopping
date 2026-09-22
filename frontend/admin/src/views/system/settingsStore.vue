<template>
  <SettingsForm endpoint="/admin/system/store" title="存储设置" :schema="schema" :groupLabel="groupLabel" />
</template>

<script setup>
import SettingsForm from './_SettingsForm.vue'

const groupLabel = { store: '默认开启引擎', aliyun: '阿里云OSS', qiniu: '七牛云KODO', qcloud: '腾讯云COS' }
const text = (key, label, extra = {}) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px', ...extra } })
const sel = (key, label, options) => ({ key, label, component: 'el-select', props: { options } })

const schema = {
  store: [
    sel('store_way', '默认引擎', [
      { label: '本地存储', value: 'local' },
      { label: '阿里云OSS', value: 'aliyun' },
      { label: '腾讯云COS', value: 'qcloud' },
      { label: '七牛云KODO', value: 'qiniu' }
    ])
  ],
  aliyun: [
    text('oss_domain', '空间域名 Domain'),
    text('accesskey_id', 'AccessKey ID'),
    text('accesskey_secret', 'AccessKey Secret'),
    text('bucket', '存储桶名称'),
    text('endpoint', '所属地域')
  ],
  qiniu: [
    text('qiniu_domain', '空间域名 Domain'),
    text('accesskey', 'AccessKey'),
    text('secretkey', 'SecretKey'),
    text('qiniu_bucket', '空间名称'),
    text('qiniu_endpoint', '存储区域')
  ],
  qcloud: [
    text('tencent_appid', '腾讯云APPID'),
    text('tencent_domain', '空间域名 Domain'),
    text('secret_id', 'SecretId'),
    text('secret_key', 'SecretKey'),
    text('tencent_bucket', '存储桶名称'),
    text('tencent_endpoint', '所属地域')
  ]
}
</script>
