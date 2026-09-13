<template>
  <div class="main-content">
    <div class="content">
      <div class="page-header">
        <div class="top-nav">
          <div class="left-title">消息中心</div>
          <div class="user-actions">
            <NuxtLink to="/user/note">
              <div class="notification"><i class="fas fa-bell"></i><span class="notification-badge">{{ unreadCount }}</span></div>
            </NuxtLink>
            <div class="user-dropdown">
              <img :src="avatar" alt="用户头像" class="user-avatar" />
              <span>{{ nickname }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="message-center">
        <div class="message-sidebar">
          <div class="message-tabs">
            <div class="message-tab" :class="{ active: type === 'all' }" data-type="all" @click="setType('all')">全部消息</div>
            <div class="message-tab" :class="{ active: type === 'unread' }" data-type="unread" @click="setType('unread')">
              未读<span class="message-tab-badge">{{ unreadCount }}</span>
            </div>
            <div class="message-tab" :class="{ active: type === 'read' }" data-type="read" @click="setType('read')">已读</div>
          </div>

          <div class="message-search">
            <input v-model.trim="kw" type="text" class="search-input" placeholder="搜索消息..." />
          </div>

          <div class="message-list" id="message-list">
            <div
              v-for="m in filtered"
              :key="m.id"
              class="message-item"
              :class="{ unread: m.is_read == 0 || m.is_read == null }"
              :data-id="m.id"
              @click="open(m)"
            >
              <div class="message-item-header">
                <span class="message-sender">{{ m.sender_id == 0 ? '系统管理员' : m.sender_name || '' }}</span>
                <span class="message-time">{{ m.created_at || m.create_time }}</span>
              </div>
              <div class="message-title">{{ m.title }}</div>
              <div class="message-preview">{{ m.txt || m.content }}</div>
            </div>
          </div>
        </div>

        <div class="message-detail" id="message-detail">
          <template v-if="current">
            <h3 class="message-detail-title">{{ current.title }}</h3>
            <div class="message-detail-content" v-html="current.content"></div>
          </template>
          <div v-else class="empty-message">
            <i class="fas fa-envelope-open-text empty-message-icon"></i>
            <div class="empty-message-text">请选择一条消息查看详情</div>
          </div>
          <div class="message-detail-footer">
            <button class="message-action-btn" @click="markRead(current)"><i class="fas fa-check"></i> 标记为已读</button>
            <button class="message-action-btn" @click="del(current)"><i class="fas fa-trash"></i> 删除</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const { user } = useAuth()
const avatar = computed(() => user.value?.avatar || '/statics/home/default/image/avatar.jpeg')
const nickname = computed(() => user.value?.nickname || user.value?.phone || '会员')
const type = ref('all')
const kw = ref('')
const list = ref<any[]>([])
const current = ref<any>(null)

const unreadCount = computed(() => list.value.filter((m) => m.is_read == 0 || m.is_read == null).length)
const filtered = computed(() => {
  let arr = list.value
  if (type.value === 'unread') arr = arr.filter((m) => m.is_read == 0 || m.is_read == null)
  else if (type.value === 'read') arr = arr.filter((m) => m.is_read == 1)
  if (kw.value) arr = arr.filter((m) => String(m.title || '').includes(kw.value) || String(m.content || '').includes(kw.value))
  return arr
})

function setType(t: string) {
  type.value = t
}
function open(m: any) {
  current.value = m
  if (m.is_read == 0 || m.is_read == null) markRead(m)
}

async function load() {
  try {
    const d = await apiGet<any>('/api/webMessage/list', { type: type.value })
    const p = d.list || d
    list.value = p?.data || (Array.isArray(p) ? p : [])
  } catch {
    list.value = []
  }
}
async function markRead(m: any) {
  if (!m) return
  try {
    await apiGet('/api/webMessage/markRead', { id: m.id })
    m.is_read = 1
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function del(m: any) {
  if (!m) return
  if (!confirm('确认删除该消息？')) return
  try {
    await apiGet('/api/webMessage/delete', { id: m.id })
    list.value = list.value.filter((x) => x.id !== m.id)
    if (current.value?.id === m.id) current.value = null
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
useHead({ title: '我的消息 - 电子元器件之家' })
await load()
watch(type, load)
</script>
