<template>
  <div class="content_detail uc-stack">
    <section class="uc-head">
      <div class="uc-head__txt">
        <h1 class="uc-head__ttl">账号设置</h1>
        <p class="uc-head__sub">维护个人资料与登录密码</p>
      </div>
      <div class="uc-head__acts">
        <button class="u-btn is-primary" type="button" @click="showEdit = !showEdit">
          {{ showEdit ? '收起编辑' : '修改资料' }}
        </button>
      </div>
    </section>

    <!-- 个人资料 -->
    <section class="uc-card">
      <header class="uc-card__hd"><h2>个人资料</h2></header>
      <div class="uc-card__bd">
        <div class="pf">
          <div class="pf__avatar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M5 20c.7-3.6 3.4-5.6 7-5.6s6.3 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
            <img :src="avatar" :alt="info.nickname || '会员'" />
          </div>
          <dl class="pf__list">
            <div class="pf__row">
              <dt>昵称</dt>
              <dd class="uc-strong">{{ info.nickname || '—' }}</dd>
            </div>
            <div class="pf__row">
              <dt>性别</dt>
              <dd>{{ info.sex || '未填写' }}</dd>
            </div>
            <div class="pf__row">
              <dt>生日</dt>
              <dd class="uc-num">{{ info.birthday || '未填写' }}</dd>
            </div>
            <div class="pf__row">
              <dt>手机号码</dt>
              <dd class="uc-num">{{ info.phone || '—' }}</dd>
            </div>
            <div class="pf__row">
              <dt>注册时间</dt>
              <dd class="uc-num">{{ info.register_time || info.create_time || '—' }}</dd>
            </div>
            <div class="pf__row">
              <dt>最近更新</dt>
              <dd class="uc-num">{{ info.update_time || '—' }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <!-- 编辑资料 -->
    <section v-if="showEdit" class="uc-card">
      <header class="uc-card__hd"><h2>修改资料</h2></header>
      <div class="uc-card__bd">
        <div class="uc-form">
          <div class="uc-field">
            <label class="uc-field__label">昵称</label>
            <div class="uc-field__body">
              <input v-model="form.nickname" class="uc-input pf-in" type="text" placeholder="请输入昵称" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label">头像地址</label>
            <div class="uc-field__body">
              <input v-model="form.avatar" class="uc-input" type="text" placeholder="请输入头像图片地址" />
              <p class="uc-field__hint">填写可公开访问的图片 URL</p>
            </div>
          </div>
          <div class="uc-form__acts">
            <button class="u-btn is-primary" type="button" @click="saveInfo">保存资料</button>
            <button class="u-btn" type="button" @click="showEdit = false">取消</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 修改密码 -->
    <section class="uc-card">
      <header class="uc-card__hd"><h2>修改密码</h2></header>
      <div class="uc-card__bd">
        <div class="uc-form">
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>旧密码</label>
            <div class="uc-field__body">
              <input v-model="pwd.old_pwd" class="uc-input pf-in" type="password" autocomplete="current-password" placeholder="请输入当前密码" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>新密码</label>
            <div class="uc-field__body">
              <input v-model="pwd.new_pwd" class="uc-input pf-in" type="password" autocomplete="new-password" placeholder="请输入新密码" />
            </div>
          </div>
          <div class="uc-field">
            <label class="uc-field__label"><span class="uc-req">*</span>确认密码</label>
            <div class="uc-field__body">
              <input v-model="pwd.re_pwd" class="uc-input pf-in" type="password" autocomplete="new-password" placeholder="请再次输入新密码" />
            </div>
          </div>
          <div class="uc-form__acts">
            <button class="u-btn is-primary" type="button" @click="changePwd">提交修改</button>
          </div>
        </div>
      </div>
    </section>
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
  if (!pwd.old_pwd) return alert('请输入旧密码')
  if (!pwd.new_pwd) return alert('请输入新密码')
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
.pf {
  display: flex;
  align-items: flex-start;
  gap: 26px;
}
.pf__avatar {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 108px;
  height: 108px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--c-bg);
  color: var(--c-line);
}
.pf__avatar svg {
  width: 48px;
  height: 48px;
}
.pf__avatar img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.pf__list {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
}
.pf__row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 0;
}
.pf__row + .pf__row {
  border-top: 1px dashed var(--c-line);
}
.pf__row dt {
  flex: 0 0 auto;
  width: 84px;
  color: var(--c-label);
  font-size: 12.5px;
}
.pf__row dd {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  color: var(--c-ink-2);
  font-size: 13.5px;
  word-break: break-all;
}
.pf-in {
  max-width: 300px;
}

@media (max-width: 1100px) {
  .pf {
    flex-direction: column;
    align-items: center;
  }
}
</style>
