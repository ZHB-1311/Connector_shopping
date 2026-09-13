<template>
  <div class="content_detail">
    <div class="perbox">
      <div class="avatar">
        <img :src="avatar" height="168px" width="168px" />
        <span class="user-avatar-tool" @click="showEdit = true">修改</span>
      </div>
      <div class="user_data">
        <div class="full_name">
          {{ info.nickname }}
          <span class="user-tool" style="font-size: 14px; font-weight: 400" @click="showEdit = true">修改</span>
        </div>
        <ul class="user_data_list">
          <li>
            <span class="user_data_label">性别:</span>
            <span class="user_data_val">{{ info.sex }}</span>
          </li>
          <li>
            <span class="user_data_label">生日:</span>
            <span class="user_data_val">{{ info.birthday || '未填写' }}</span>
          </li>
          <li>
            <span class="user_data_label">手机号码:</span>
            <span class="user_data_val">{{ info.phone }}</span>
          </li>
          <li>
            <span class="user_data_label">注册时间:</span>
            <span class="user_data_val">{{ info.register_time || info.create_time }}</span>
          </li>
          <li>
            <span class="user_data_label">更新时间:</span>
            <span class="user_data_val">{{ info.update_time }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div v-if="showEdit" class="layui-form" style="padding: 20px; border: 1px solid #e2e2e2; margin-top: 16px">
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">昵称</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model="form.nickname" type="text" class="layui-input" placeholder="请输入昵称" />
        </div>
      </div>
      <div class="layui-form-item">
        <label class="layui-form-label" style="width: 110px">头像URL</label>
        <div class="layui-input-block" style="margin-left: 110px">
          <input v-model="form.avatar" type="text" class="layui-input" placeholder="请输入头像地址" />
        </div>
      </div>
      <div class="layui-form-item">
        <div class="layui-input-block" style="margin-left: 110px">
          <button class="layui-btn layui-btn-normal" @click="saveInfo">保存资料</button>
        </div>
      </div>
    </div>

    <blockquote class="layui-elem-quote menuP">修改密码</blockquote>
    <div class="layui-form-item">
      <label class="layui-form-label w160">旧密码</label>
      <div class="layui-input-inline">
        <input v-model="pwd.old_pwd" type="password" placeholder="请输入密码" class="layui-input" />
      </div>
    </div>
    <div class="layui-form-item">
      <label class="layui-form-label w160">新密码</label>
      <div class="layui-input-inline">
        <input v-model="pwd.new_pwd" type="password" placeholder="请输入密码" class="layui-input" />
      </div>
    </div>
    <div class="layui-form-item">
      <label class="layui-form-label w160">重复密码</label>
      <div class="layui-input-inline">
        <input v-model="pwd.re_pwd" type="password" placeholder="请输入密码" class="layui-input" />
      </div>
    </div>
    <div class="layui-form-item">
      <div class="layui-input-block">
        <button class="layui-btn" @click="changePwd">立即提交</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const { user, fetchUser } = useAuth()
const showEdit = ref(false)
const form = reactive({ nickname: '', avatar: '' })
const pwd = reactive({ old_pwd: '', new_pwd: '', re_pwd: '' })

const info = computed<any>(() => user.value || {})
const avatar = computed(() => user.value?.avatar || '/statics/home/default/image/avatar.jpeg')

async function load() {
  await fetchUser(true)
  form.nickname = user.value?.nickname || ''
  form.avatar = user.value?.avatar || ''
}
async function saveInfo() {
  try {
    await apiPost('/api/user/update', { nickname: form.nickname, avatar: form.avatar })
    await fetchUser(true)
    showEdit.value = false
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
