<template>
  <div>
    <el-card shadow="never" style="margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="font-weight:600">短信服务</span>
        <span style="color:#909399;font-size:12px">配置保存后，可在此测试短信发送</span>
        <el-button style="margin-left:auto" type="warning" @click="testVisible = true">测试发送短信</el-button>
      </div>
    </el-card>
    <SettingsForm endpoint="/admin/system/sms" title="短信设置" :schema="schema" :groupLabel="groupLabel" />

    <el-dialog v-model="testVisible" title="测试发送短信" width="460px">
      <el-form label-width="90px">
        <el-form-item label="手机号">
          <el-input v-model="testForm.phone" placeholder="请输入测试手机号" />
        </el-form-item>
        <el-form-item label="验证码">
          <el-input v-model="testForm.code" placeholder="请输入测试验证码">
            <template #append>
              <el-button @click="randCode">随机生成</el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="模板">
          <el-select v-model="testForm.template" placeholder="请选择测试模板" style="width:100%">
            <el-option label="通用模板" value="common" />
            <el-option label="用户登录模板" value="login" />
            <el-option label="用户注册模板" value="register" />
            <el-option label="密码找回模板" value="forget" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="testVisible = false">取消</el-button>
        <el-button type="primary" :loading="testing" @click="sendTest">发送测试</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import SettingsForm from './_SettingsForm.vue'
import request from '@/utils/request'

const groupLabel = { __flat: '短信配置' }
const text = (key, label, extra = {}) => ({ key, label, component: 'el-input', props: { type: 'text', style: 'width:100%;max-width:520px', ...extra } })
const sel = (key, label, options) => ({ key, label, component: 'el-select', props: { options } })

const schema = {
  __flat: true,
  fields: [
    sel('sms_provider', '短信服务商', [
      { label: '阿里云短信', value: 'aliyun' },
      { label: '腾讯云短信', value: 'tencent' }
    ]),
    text('access_key_id', '阿里云 AccessKey ID'),
    text('access_key_secret', '阿里云 AccessKey Secret'),
    text('tencent_secret_id', '腾讯云 SecretId'),
    text('tencent_secret_key', '腾讯云 SecretKey'),
    text('tencent_sms_app_id', '短信应用ID(SdkAppId)'),
    text('tencent_region', '地域', { placeholder: '如 ap-guangzhou' }),
    text('sign_name', '短信签名'),
    text('com_sms_code', '通用模板CODE'),
    text('login_sms_code', '用户登录模板CODE'),
    text('reg_sms_code', '用户注册模板CODE'),
    text('forget_sms_code', '密码找回模板CODE'),
    text('bind_sms_code', '手机绑定模板CODE'),
    text('join_pass_code', '入驻通过模板CODE'),
    text('join_reject_code', '入驻拒绝模板CODE'),
    text('mer_sms_code', '供应商登录模板CODE')
  ]
}

const testVisible = ref(false)
const testing = ref(false)
const testForm = ref({ phone: '', code: '', template: 'common' })

function randCode() {
  testForm.value.code = String(Math.floor(100000 + Math.random() * 900000))
}

async function sendTest() {
  const { phone, code, template } = testForm.value
  if (!phone || !code || !template) return ElMessage.warning('请填写完整')
  testing.value = true
  try {
    const res = await request.post('/admin/system/testSms', { phone, code, template })
    ElMessage.success(res?.msg || '发送成功，请查收短信')
    testVisible.value = false
  } catch (e) {} finally { testing.value = false }
}
</script>
