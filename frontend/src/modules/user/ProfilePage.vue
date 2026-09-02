<script setup>
// 个人资料：基础信息维护 + 修改密码
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconUser, IconCamera, IconLock } from '@tabler/icons-vue'
import { userApi, uploadFile } from '../../api/shop'
import { imgUrl } from '../../api/image'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const info = ref({})
const loading = ref(true)
const error = ref('')

// 资料表单
const form = ref({ nickname: '', avatar: '' })
const savingInfo = ref(false)
const uploading = ref(false)
const fileInput = ref(null)

// 密码表单
const pwd = ref({ old_pwd: '', new_pwd: '', re_pwd: '' })
const savingPwd = ref(false)

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  const path = router.currentRoute.value.fullPath
  router.push(`/login?redirect=${encodeURIComponent(path)}`)
  return false
}

async function load() {
  loading.value = true
  try {
    const d = await userApi.info()
    info.value = d.userInfo || {}
    form.value.nickname = info.value.nickname || ''
    form.value.avatar = info.value.avatar || ''
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/profile')
      return
    }
    error.value = e.message
  }
  loading.value = false
}

function pickFile() {
  fileInput.value?.click()
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return
  uploading.value = true
  error.value = ''
  try {
    form.value.avatar = await uploadFile(file)
  } catch (err) {
    error.value = err.message
  }
  uploading.value = false
  e.target.value = ''
}

async function saveInfo() {
  if (!form.value.nickname.trim()) return (error.value = '昵称不能为空')
  if (form.value.nickname.length < 2 || form.value.nickname.length > 16) {
    return (error.value = '昵称需为 2~16 个字符')
  }
  if (!form.value.avatar) return (error.value = '头像不能为空')

  error.value = ''
  savingInfo.value = true
  try {
    await userApi.update({ nickname: form.value.nickname, avatar: form.value.avatar })
    alert('资料已更新')
    await load()
  } catch (e) {
    error.value = e.message
  }
  savingInfo.value = false
}

async function savePwd() {
  if (!pwd.value.old_pwd) return (error.value = '请输入旧密码')
  if (!pwd.value.new_pwd) return (error.value = '请输入新密码')
  if (pwd.value.new_pwd !== pwd.value.re_pwd) return (error.value = '两次输入的新密码不一致')

  error.value = ''
  savingPwd.value = true
  try {
    await userApi.changePassword({
      old_pwd: pwd.value.old_pwd,
      new_pwd: pwd.value.new_pwd,
      re_pwd: pwd.value.re_pwd,
    })
    alert('密码修改成功，请牢记新密码')
    pwd.value = { old_pwd: '', new_pwd: '', re_pwd: '' }
  } catch (e) {
    error.value = e.message
  }
  savingPwd.value = false
}

useReveal()
onMounted(() => {
  if (ensureLogin()) load()
})
</script>

<template>
  <div>
    <PageHeader
      title="个人资料"
      desc="维护账户基础信息与登录密码"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '个人资料' }]"
    />

    <div class="container-px py-12">
      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else class="grid gap-6 lg:grid-cols-2">
        <p
          v-if="error"
          class="lg:col-span-2 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
        >
          {{ error }}
        </p>

        <!-- 基础资料 -->
        <section class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8">
          <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
            <span class="h-4 w-1 rounded-full bg-brand-500" /> 基础资料
          </h3>

          <div class="mt-6 flex items-center gap-5">
            <div class="relative">
              <div
                class="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-surface-2 text-ink-faint ring-1 ring-line"
              >
                <img
                  v-if="form.avatar"
                  :src="imgUrl(form.avatar)"
                  class="h-full w-full object-cover"
                  alt="头像"
                />
                <IconUser v-else :size="32" />
              </div>
              <button
                class="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-white shadow-glow transition-colors hover:bg-brand-500"
                :disabled="uploading"
                aria-label="上传头像"
                @click="pickFile"
              >
                <IconCamera :size="14" />
              </button>
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                class="hidden"
                @change="onFileChange"
              />
            </div>
            <div class="text-sm text-ink-soft">
              <p>支持 JPG / PNG，点击左下角按钮上传</p>
              <p v-if="uploading" class="mt-1 text-brand-600">上传中…</p>
            </div>
          </div>

          <div class="mt-6 space-y-5">
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">昵称</span>
              <input
                v-model="form.nickname"
                maxlength="16"
                placeholder="2~16 个字符"
                class="w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
              />
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">手机号</span>
              <input
                :value="info.phone || ''"
                disabled
                class="w-full cursor-not-allowed rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-sm text-ink-faint"
              />
            </label>
            <button
              class="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50"
              :disabled="savingInfo"
              @click="saveInfo"
            >
              {{ savingInfo ? '保存中…' : '保存资料' }}
            </button>
          </div>
        </section>

        <!-- 修改密码 -->
        <section
          class="reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8"
          style="transition-delay: 80ms"
        >
          <h3 class="flex items-center gap-2 border-b border-line pb-5 font-bold text-ink">
            <span class="h-4 w-1 rounded-full bg-brand-500" /> 修改密码
          </h3>

          <div class="mt-6 space-y-5">
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">旧密码</span>
              <div class="relative">
                <IconLock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  v-model="pwd.old_pwd"
                  type="password"
                  placeholder="请输入当前密码"
                  class="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                />
              </div>
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">新密码</span>
              <div class="relative">
                <IconLock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  v-model="pwd.new_pwd"
                  type="password"
                  placeholder="请输入新密码"
                  class="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                />
              </div>
            </label>
            <label class="block">
              <span class="mb-1.5 block text-sm text-ink-soft">确认新密码</span>
              <div class="relative">
                <IconLock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
                <input
                  v-model="pwd.re_pwd"
                  type="password"
                  placeholder="请再次输入新密码"
                  class="w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                />
              </div>
            </label>
            <button
              class="w-full rounded-xl border border-brand-300 bg-white py-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:opacity-50"
              :disabled="savingPwd"
              @click="savePwd"
            >
              {{ savingPwd ? '提交中…' : '修改密码' }}
            </button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
