<template>
  <div class="login">
    <el-card class="box">
      <h2>{{ config.APP_NAME }} 后台登录</h2>
      <el-form :model="form" @keyup.enter="submit">
        <el-form-item>
          <el-input v-model="form.username" placeholder="用户名" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.password" type="password" placeholder="密码" show-password />
        </el-form-item>
        <el-form-item v-if="needCaptcha">
          <el-input v-model="form.captcha" placeholder="验证码" style="width:60%" />
          <img :src="capImg" class="cap" title="点击刷新" @click="loadCaptcha" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width:100%" :loading="loading" @click="submit">登录</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { appConfig } from '@/config'
import { useUserStore } from '@/store/user'
import { login, captcha } from '@/api/admin'

const config = appConfig
const router = useRouter()
const userStore = useUserStore()

const form = reactive({ username: '', password: '', captcha: '', key: '' })
const loading = ref(false)
const needCaptcha = ref(true)
const capImg = ref('')

async function loadCaptcha() {
  try {
    const d = await captcha() // data:{ img(base64 png), key }
    capImg.value = 'data:image/png;base64,' + d.img
    form.key = d.key
    form.captcha = ''
  } catch (e) { needCaptcha.value = false }
}

async function submit() {
  if (!form.username || !form.password) return ElMessage.warning('请输入账号密码')
  loading.value = true
  try {
    const body = {
      username: form.username,
      password: form.password,
      captcha: form.captcha,
      key: form.key
    }
    // 登录成功返回 data:{ token, userInfo, menu }；code 由拦截器校验
    const data = await login(body)
    userStore.setLogin(data)
    ElMessage.success('登录成功')
    router.replace('/')
  } catch (e) { loadCaptcha() } finally { loading.value = false }
}

onMounted(loadCaptcha)
</script>

<style scoped>
.login { height: 100vh; display: flex; align-items: center; justify-content: center; background: #f0f2f5; }
.box { width: 360px; }
h2 { text-align: center; }
.cap { height: 32px; margin-left: 8px; cursor: pointer; vertical-align: middle; }
</style>
