<template>
  <div class="lg">
    <!-- ================= 左：品牌区 ================= -->
    <section class="lg-hero">
      <div class="lg-hero__glow" aria-hidden="true"></div>

      <header class="lg-hero__top">
        <span class="lg-logo">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
            <path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" />
          </svg>
        </span>
        <span class="lg-logo__txt">
          <b>电子元器件之家</b>
          <em>Supplier Center</em>
        </span>
      </header>

      <div class="lg-hero__main">
        <p class="lg-hero__eyebrow">供应商中心</p>
        <h1 class="lg-hero__ttl">把料号铺到<br />每一个采购商的 BOM 里</h1>
        <p class="lg-hero__sub">商品、库存、订单、财务与子账号权限，一个后台全部管完。</p>

        <ul class="lg-hero__list">
          <li v-for="f in features" :key="f">
            <span class="lg-hero__dot"></span>{{ f }}
          </li>
        </ul>
      </div>

      <footer class="lg-hero__foot">
        <span>© {{ year }} 电子元器件之家</span>
        <a href="/" target="_blank" rel="noopener">返回商城前台 →</a>
      </footer>
    </section>

    <!-- ================= 右：登录表单 ================= -->
    <section class="lg-form">
      <div class="lg-card">
        <h2 class="lg-card__ttl">供应商登录</h2>
        <p class="lg-card__sub">请使用平台开通的供应商账号登录</p>

        <el-form ref="formRef" :model="form" :rules="rules" label-width="0" size="large" @keyup.enter="submit">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="供应商账号 / 手机号" :prefix-icon="User" />
          </el-form-item>

          <el-form-item prop="password">
            <el-input v-model="form.password" type="password" placeholder="登录密码" :prefix-icon="Lock" show-password />
          </el-form-item>

          <el-form-item prop="captcha">
            <div class="lg-cap">
              <el-input v-model="form.captcha" placeholder="验证码" :prefix-icon="Key" />
              <img v-if="capImg" class="lg-cap__img" :src="capImg" title="点击刷新" alt="验证码" @click="loadCaptcha" />
              <button v-else class="lg-cap__empty" type="button" @click="loadCaptcha">点击获取</button>
            </div>
          </el-form-item>

          <el-button class="lg-btn" size="large" :loading="loading" @click="submit">登 录</el-button>
        </el-form>

        <div class="lg-tips">
          <p class="lg-tips__row">
            还没有供应商账号？
            <a href="/user/apply" target="_blank">立即申请入驻</a>
          </p>
          <p class="lg-tips__row lg-tips__row--muted">
            忘记密码请联系平台运营协助重置
          </p>
        </div>
      </div>

      <p class="lg-copy">© {{ year }} 电子元器件之家 · 供应商中心</p>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'
import { login, captcha } from '@/api/admin'

const router = useRouter()
const userStore = useUserStore()

const form = reactive({ username: '', password: '', captcha: '', key: '' })
const loading = ref(false)
const capImg = ref('')
const formRef = ref()
const year = new Date().getFullYear()

const features = [
  '商品与库存批量维护，支持 Excel 导入导出',
  '采购商询价、BOM 配单自动派单到店铺',
  '订单、发货、退款与财务流水实时对账',
  '支持子账号与角色权限，多人协同运营'
]

const rules = {
  username: [{ required: true, message: '请输入供应商账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入验证码', trigger: 'blur' }]
}

async function loadCaptcha() {
  try {
    const d = await captcha()
    if (d && d.img) {
      capImg.value = 'data:image/png;base64,' + d.img
      form.key = d.key
      form.captcha = ''
      return
    }
    capImg.value = ''
  } catch (e) {
    capImg.value = ''
  }
}

async function submit() {
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  loading.value = true
  try {
    const data = await login({
      username: form.username,
      password: form.password,
      captcha: form.captcha,
      key: form.key
    })
    userStore.setLogin(data)
    ElMessage.success('登录成功')
    router.replace('/')
  } catch (e) {
    loadCaptcha()
  } finally {
    loading.value = false
  }
}

onMounted(loadCaptcha)
</script>

<style scoped>
.lg {
  display: flex;
  min-height: 100vh;
  background: var(--m-card);
}

/* ================= 左侧品牌区 ================= */
.lg-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  flex: 1 1 auto;
  min-width: 0;
  padding: 38px 46px;
  overflow: hidden;
  background: linear-gradient(150deg, #06302c 0%, #0b5f57 46%, #0e9384 100%);
  color: #fff;
}
.lg-hero__glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(56% 90% at 88% 4%, rgba(94, 234, 212, 0.3), transparent 62%),
    radial-gradient(50% 80% at 0% 100%, rgba(56, 189, 248, 0.22), transparent 68%);
  pointer-events: none;
}
.lg-hero__top,
.lg-hero__main,
.lg-hero__foot {
  position: relative;
  z-index: 1;
}
.lg-hero__top {
  display: flex;
  align-items: center;
  gap: 11px;
}
.lg-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #fff;
  color: var(--m-brand-dark);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.16);
}
.lg-logo svg {
  width: 21px;
  height: 21px;
}
.lg-logo__txt {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.lg-logo__txt b {
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.lg-logo__txt em {
  color: rgba(255, 255, 255, 0.62);
  font-size: 10px;
  font-style: normal;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.lg-hero__main {
  max-width: 560px;
  margin: 40px 0;
}
.lg-hero__eyebrow {
  margin: 0 0 12px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 11.5px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.lg-hero__ttl {
  margin: 0;
  font-size: 38px;
  font-weight: 700;
  line-height: 1.32;
  letter-spacing: 0.01em;
}
.lg-hero__sub {
  margin: 18px 0 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  line-height: 1.85;
}
.lg-hero__list {
  margin: 30px 0 0;
  padding: 0;
  list-style: none;
}
.lg-hero__list li {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 13px;
  color: rgba(255, 255, 255, 0.88);
  font-size: 13.5px;
}
.lg-hero__dot {
  flex: 0 0 auto;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #5eead4;
  box-shadow: 0 0 0 4px rgba(94, 234, 212, 0.18);
}
.lg-hero__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
}
.lg-hero__foot a {
  color: rgba(255, 255, 255, 0.86);
  text-decoration: none;
}
.lg-hero__foot a:hover {
  color: #fff;
  text-decoration: underline;
}

/* ================= 右侧表单区 ================= */
.lg-form {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 500px;
  padding: 40px 48px;
}
.lg-card {
  width: 100%;
}
.lg-card__ttl {
  margin: 0;
  color: var(--m-ink);
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0.01em;
}
.lg-card__sub {
  margin: 10px 0 30px;
  color: var(--m-muted);
  font-size: 13.5px;
}

.lg-cap {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}
.lg-cap :deep(.el-input) {
  flex: 1 1 auto;
  min-width: 0;
}
.lg-cap__img,
.lg-cap__empty {
  flex: 0 0 auto;
  height: 40px;
  border: 1px solid var(--m-line);
  border-radius: var(--m-r-sm);
  background: #fff;
  cursor: pointer;
}
/* 验证码图按原始比例完整显示（原来是固定 118px + cover，会裁掉右侧算式） */
.lg-cap__img {
  width: auto;
  max-width: 150px;
}
.lg-cap__empty {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 118px;
  color: var(--m-label);
  font-family: inherit;
  font-size: 12px;
}
.lg-cap__empty:hover {
  border-color: var(--m-brand);
  color: var(--m-brand);
}

.lg-btn {
  width: 100%;
  height: 46px;
  margin-top: 6px;
  border: 0;
  border-radius: var(--m-r-sm);
  background: linear-gradient(135deg, var(--m-brand), var(--m-brand-dark));
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.28em;
  box-shadow: 0 10px 24px rgba(14, 147, 132, 0.28);
}
.lg-btn:hover,
.lg-btn:focus {
  background: linear-gradient(135deg, var(--m-brand-dark), #096257);
  color: #fff;
}

.lg-tips {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--m-line-2);
}
.lg-tips__row {
  margin: 0 0 8px;
  color: var(--m-ink-2);
  font-size: 13px;
}
.lg-tips__row a {
  color: var(--m-brand);
  font-weight: 600;
  text-decoration: none;
}
.lg-tips__row a:hover {
  text-decoration: underline;
}
.lg-tips__row--muted {
  margin-bottom: 0;
  color: var(--m-label);
  font-size: 12px;
}

.lg-copy {
  margin: 34px 0 0;
  color: var(--m-label);
  font-size: 11.5px;
}

/* ================= 响应式 ================= */
@media (max-width: 1100px) {
  .lg-hero {
    padding: 30px 32px;
  }
  .lg-hero__ttl {
    font-size: 30px;
  }
  .lg-form {
    width: 440px;
    padding: 32px;
  }
}
@media (max-width: 860px) {
  .lg-hero {
    display: none;
  }
  .lg-form {
    width: 100%;
    padding: 28px 22px;
  }
}
</style>
