<template>
  <el-dialog
    v-model="visible"
    title="添加商户"
    width="620px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="reset"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="商户名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入商户名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="简码" prop="code">
            <el-input v-model="form.code" placeholder="请输入简码" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="登录账号" prop="account">
            <el-input v-model="form.account" placeholder="请输入登录账号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="登录密码" prop="password">
            <el-input v-model="form.password" placeholder="请输入登录密码" show-password />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人">
            <el-input v-model="form.contacts" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系电话">
            <el-input v-model="form.phone" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经营类型">
            <el-select v-model="form.apply_type" placeholder="请选择" style="width: 100%">
              <el-option label="个人" :value="1" />
              <el-option label="商家" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="商户类型">
            <el-select v-model="form.type_id" placeholder="请选择" clearable style="width: 100%">
              <el-option v-for="t in typeList" :key="t.id" :label="t.name" :value="t.id" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="loading" @click="submit">确 定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

defineProps({
  typeList: { type: Array, default: () => [] }
})
const emit = defineEmits(['success', 'closed'])

const visible = ref(false)
const loading = ref(false)
const formRef = ref()

const form = reactive({
  name: '', code: '', account: '', password: '', contacts: '', phone: '', apply_type: 2, type_id: ''
})
const rules = {
  name: [{ required: true, message: '请输入商户名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入简码', trigger: 'blur' }],
  account: [{ required: true, message: '请输入登录账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }]
}

function reset() {
  Object.assign(form, { name: '', code: '', account: '', password: '', contacts: '', phone: '', apply_type: 2, type_id: '' })
  formRef.value?.clearValidate()
}
function open() {
  visible.value = true
}

async function submit() {
  try {
    await formRef.value?.validate()
  } catch (e) { return }
  loading.value = true
  try {
    await request.post('/admin/seller/add', { ...form })
    ElMessage.success('商户创建成功')
    visible.value = false
    emit('success')
  } catch (e) { /* 拦截器已提示 */ } finally {
    loading.value = false
  }
}

defineExpose({ open })
</script>
