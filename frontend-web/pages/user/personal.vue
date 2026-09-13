<template>
  <div class="panel">
    <h2 class="blk-title">账号设置</h2>

    <h3 class="sub">基本资料</h3>
    <div class="form">
      <div class="field"><label>昵称</label><input v-model="form.nickname" type="text" /></div>
      <div class="field"><label>头像URL</label><input v-model="form.avatar" type="text" /></div>
      <button class="btn btn-primary" @click="saveInfo">保存资料</button>
    </div>

    <h3 class="sub">修改密码</h3>
    <div class="form">
      <div class="field"><label>原密码</label><input v-model="pwd.old_pwd" type="password" /></div>
      <div class="field"><label>新密码</label><input v-model="pwd.new_pwd" type="password" /></div>
      <div class="field"><label>确认新密码</label><input v-model="pwd.re_pwd" type="password" /></div>
      <button class="btn btn-primary" @click="changePwd">修改密码</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const { user, fetchUser } = useAuth()
const form = reactive({ nickname: '', avatar: '' })
const pwd = reactive({ old_pwd: '', new_pwd: '', re_pwd: '' })

async function load() {
  await fetchUser(true)
  form.nickname = user.value?.nickname || ''
  form.avatar = user.value?.avatar || ''
}
async function saveInfo() {
  try {
    await apiPost('/api/user/update', { nickname: form.nickname, avatar: form.avatar })
    await fetchUser(true)
    alert('保存成功')
  } catch (e: any) {
    alert(e?.message || '保存失败')
  }
}
async function changePwd() {
  if (pwd.new_pwd !== pwd.re_pwd) return alert('两次输入的新密码不一致')
  try {
    await apiPost('/api/webUser/password', { ...pwd })
    alert('修改成功')
    pwd.old_pwd = pwd.new_pwd = pwd.re_pwd = ''
  } catch (e: any) {
    alert(e?.message || '修改失败')
  }
}
useHead({ title: '账号设置 - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.sub { font-size: 14px; margin: 20px 0 12px; }
.form { max-width: 420px; }
.field { margin-bottom: 14px; }
.field label { display: block; margin-bottom: 6px; font-size: 13px; color: var(--text-2); }
.field input { width: 100%; height: 38px; padding: 0 10px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
</style>
