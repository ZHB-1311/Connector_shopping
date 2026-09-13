<template>
  <div class="panel">
    <h2 class="blk-title">我的消息</h2>
    <div class="msg-list">
      <div v-for="m in list" :key="m.id" class="msg" :class="{ unread: m.is_read != 1 }">
        <div class="m-head">
          <span class="m-title">{{ m.title || '系统消息' }}</span>
          <span class="muted">{{ m.create_time }}</span>
        </div>
        <div class="m-body">{{ m.content }}</div>
        <div class="m-ops">
          <a v-if="m.is_read != 1" href="javascript:;" @click="markRead(m)">标为已读</a>
          <a href="javascript:;" class="del" @click="del(m)">删除</a>
        </div>
      </div>
    </div>
    <div v-if="!list.length" class="empty">暂无消息</div>
  </div>
</template>

<script setup lang="ts">
const list = ref<any[]>([])

async function load() {
  try {
    const d = await apiGet<any>('/api/webMessage/list', { type: 'all' })
    const p = d.list || d
    list.value = p?.data || (Array.isArray(p) ? p : [])
  } catch {
    list.value = []
  }
}
async function markRead(m: any) {
  try {
    await apiGet('/api/webMessage/markRead', { id: m.id })
    m.is_read = 1
  } catch (e: any) {
    alert(e?.message || '操作失败')
  }
}
async function del(m: any) {
  if (!confirm('确认删除该消息？')) return
  try {
    await apiGet('/api/webMessage/delete', { id: m.id })
    list.value = list.value.filter((x) => x.id !== m.id)
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
useHead({ title: '我的消息 - 电子元器件之家' })
await load()
</script>

<style scoped>
.panel { background: #fff; border-radius: var(--radius); padding: 18px; }
.blk-title { margin: 0 0 16px; font-size: 16px; }
.msg { border-bottom: 1px dashed var(--border); padding: 14px 0; }
.msg.unread .m-title::before { content: '●'; color: var(--primary); margin-right: 6px; font-size: 10px; }
.m-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
.m-title { font-weight: 600; }
.m-body { color: var(--text-2); font-size: 13px; line-height: 1.7; }
.m-ops { display: flex; gap: 14px; margin-top: 8px; font-size: 13px; }
.m-ops .del { color: var(--primary); }
.empty { text-align: center; color: var(--text-3); padding: 50px 0; }
</style>
