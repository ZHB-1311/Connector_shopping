<template>
  <div class="login-wrap">
    <el-card class="login-card" shadow="always">
      <div class="title">商城管理后台</div>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="账号" :prefix-icon="User" size="large" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" :prefix-icon="Lock" size="large" show-password @keyup.enter="submit" />
        </el-form-item>
        <el-button type="primary" size="large" :loading="loading" style="width:100%" @click="submit">登 录</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import request from '@/utils/request'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function submit() {
  try { await formRef.value.validate() } catch (e) { return }
  loading.value = true
  try {
    const res = await request.post('/admin/login/doLogin', {
      username: form.username,
      password: form.password,
      _skip_cap: 1
    })
    const data = res || {}
    const token = data.token
    if (!token) throw new Error('登录失败')
    userStore.setLogin(data)
    ElMessage.success('登录成功')
    router.push('/')
  } catch (e) {
    ElMessage.error(e?.message || '登录失败')
  } finally { loading.value = false }
}
</script>

<style scoped>
.login-wrap { display: flex; align-items: center; justify-content: center; height: 100vh; background: linear-gradient(135deg, #667eea, #764ba2); }
.login-card { width: 380px; padding: 20px 10px; }
.title { text-align: center; font-size: 22px; font-weight: 600; margin-bottom: 24px; color: #303133; }
</style>
