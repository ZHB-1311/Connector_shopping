<template>
  <div class="login">
    <el-card class="box">
      <h2>{{ config.APP_NAME }} 后台登录</h2>
      <el-form :model="form" @submit.prevent="submit">
        <el-form-item>
          <el-input v-model="form.username" placeholder="用户名" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.password" type="password" placeholder="密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width:100%" :loading="loading" @click="submit">登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { appConfig } from '@/config'
import { useUserStore } from '@/store/user'
import { login } from '@/api/admin'

const config = appConfig
const router = useRouter()
const userStore = useUserStore()
const form = reactive({ username: '', password: '' })
const loading = ref(false)

async function submit() {
  if (!form.username || !form.password) return ElMessage.warning('请输入账号密码')
  loading.value = true
  try {
    // 兼容两种返回：直接 token 或 { token }
    const data = await login(form)
    const token = typeof data === 'string' ? data : data?.token
    if (!token) return ElMessage.error('登录失败：未返回 token')
    userStore.setToken(token)
    router.replace('/')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login { height: 100vh; display: flex; align-items: center; justify-content: center; background: #f0f2f5; }
.box { width: 360px; }
h2 { text-align: center; }
</style>
