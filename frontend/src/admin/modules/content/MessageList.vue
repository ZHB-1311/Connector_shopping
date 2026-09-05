<script setup>
// 消息管理
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconRefresh, IconSend, IconTrash, IconEye, IconEdit, IconFilter } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const TYPE = { 1: '系统通知', 2: '站内信', 3: '活动消息' }

const rows = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const loading = ref(false)
const f = reactive({ title: '', type: '' })
const limit = 10

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit, page: p }
    if (f.title) param.title = f.title
    if (f.type) param.message_type = f.type
    const d = await adminPost('/message/list', param)
    // service 返回 {code,msg,data:{list,total}} -> adminPost 得 d={list,total}
    rows.value = d.list || (Array.isArray(d) ? d : []) || []
    total.value = d.total || 0
    lastPage.value = Math.max(1, Math.ceil((d.total || 0) / limit))
  } catch (e) { alert(e.message) } finally { loading.value = false }
}
function reset() { f.title = ''; f.type = ''; load(1) }

const modal = ref(false)
const editing = ref(false)
const form = reactive({ id: 0, user_id: '', title: '', content: '', type: 1 })
function openSend() { editing.value = false; form.id = 0; form.user_id = ''; form.title = ''; form.content = ''; form.type = 1; modal.value = true }
function openEdit(r) { editing.value = true; form.id = r.id; form.user_id = r.user_id; form.title = r.title; form.content = r.content; form.type = r.type || r.message_type || 1; modal.value = true }
async function save() {
  const param = { user_id: form.user_id, title: form.title, content: form.content, message_type: form.type }
  try {
    await adminPost(editing.value ? '/message/edit' : '/message/send', editing.value ? { ...param, id: form.id } : param)
    alert('操作成功'); modal.value = false; load(page.value)
  } catch (e) { alert(e.message) }
}
async function del(r) {
  if (!confirm('确认删除该消息？')) return
  try { await adminPost('/message/del', { id: r.id }); load(page.value) } catch (e) { alert(e.message) }
}
const detail = ref(null)

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <!-- 筛选 -->
    <div class="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div class="flex items-center gap-2 border-b border-line/70 px-4 py-3">
        <IconFilter :size="15" class="text-ink-faint" /><span class="text-sm font-semibold text-ink">筛选</span>
        <button @click="reset" class="ml-auto text-xs font-medium text-ink-faint hover:text-danger">清空</button>
      </div>
      <div class="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4">
        <label class="block text-xs text-ink-faint">消息标题
          <input v-model="f.title" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="标题关键词" />
        </label>
        <label class="block text-xs text-ink-faint">消息类型
          <select v-model="f.type" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option value="">全部</option><option v-for="(l, v) in TYPE" :key="v" :value="v">{{ l }}</option>
          </select>
        </label>
      </div>
      <div class="flex items-center gap-2 border-t border-line/70 px-4 py-3">
        <button @click="load(1)" class="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"><IconSearch :size="15" /> 查询</button>
        <button @click="load(page)" class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"><IconRefresh :size="15" /> 刷新</button>
        <button @click="openSend" class="ml-auto inline-flex items-center gap-1 rounded-lg bg-success/10 px-4 py-2 text-sm font-medium text-success hover:bg-success/20"><IconSend :size="15" /> 发送消息</button>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">标题</th>
            <th class="px-4 py-3.5 font-medium">类型</th>
            <th class="px-4 py-3.5 font-medium">接收用户</th>
            <th class="px-4 py-3.5 font-medium">内容</th>
            <th class="px-4 py-3.5 font-medium">时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="max-w-52 px-4 py-3"><div class="line-clamp-1 font-medium text-ink">{{ r.title }}</div></td>
            <td class="px-4 py-3"><span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ TYPE[r.message_type || r.type] || r.message_type }}</span></td>
            <td class="px-4 py-3 text-ink-soft">{{ r.user_name || r.nickname || (r.user_id ? '用户#' + r.user_id : '全部用户') }}</td>
            <td class="max-w-56 px-4 py-3"><span class="line-clamp-1 text-xs text-ink-faint">{{ r.content }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button @click="detail = r" title="详情" class="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"><IconEye :size="15" /></button>
                <button @click="openEdit(r)" title="编辑" class="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"><IconEdit :size="15" /></button>
                <button @click="del(r)" title="删除" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconTrash :size="15" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="7" class="px-4 py-20 text-center text-sm text-ink-faint">{{ loading ? '加载中…' : '暂无消息' }}</td></tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div class="flex items-center justify-between px-1">
      <span class="text-sm text-ink-faint">共 {{ total }} 条，第 {{ page }} / {{ lastPage }} 页</span>
      <div class="flex gap-3">
        <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">上一页</button>
        <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">下一页</button>
      </div>
    </div>

    <!-- 发送/编辑 -->
    <div v-if="modal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="modal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">{{ editing ? '编辑消息' : '发送消息' }}</h3>
        <label class="mt-4 block text-sm text-ink-soft">接收用户ID<input v-model="form.user_id" type="number" placeholder="留空则发送全部用户" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        <label class="mt-3 block text-sm text-ink-soft">标题<input v-model="form.title" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        <label class="mt-3 block text-sm text-ink-soft">类型
          <select v-model="form.type" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400">
            <option v-for="(l, v) in TYPE" :key="v" :value="v">{{ l }}</option>
          </select>
        </label>
        <label class="mt-3 block text-sm text-ink-soft">内容<textarea v-model="form.content" rows="4" class="mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"></textarea></label>
        <div class="mt-6 flex gap-3">
          <button @click="save" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">{{ editing ? '保存' : '发送' }}</button>
          <button @click="modal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <!-- 详情 -->
    <div v-if="detail" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="detail = null">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-ink">消息详情</h3><button @click="detail = null" class="text-ink-faint hover:text-ink">关闭</button></div>
        <dl class="mt-4 space-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm">
          <div class="flex gap-3"><dt class="w-20 shrink-0 text-ink-faint">标题</dt><dd class="flex-1 text-ink">{{ detail.title }}</dd></div>
          <div class="flex gap-3"><dt class="w-20 shrink-0 text-ink-faint">类型</dt><dd class="flex-1 text-ink">{{ TYPE[detail.message_type || detail.type] || detail.message_type }}</dd></div>
          <div class="flex gap-3"><dt class="w-20 shrink-0 text-ink-faint">接收用户</dt><dd class="flex-1 text-ink">{{ detail.user_name || detail.nickname || detail.user_id || '全部用户' }}</dd></div>
          <div class="flex gap-3"><dt class="w-20 shrink-0 text-ink-faint">时间</dt><dd class="flex-1 text-ink">{{ detail.create_time }}</dd></div>
          <div class="flex gap-3"><dt class="w-20 shrink-0 text-ink-faint">内容</dt><dd class="min-w-0 flex-1 break-words whitespace-pre-wrap text-ink-soft">{{ detail.content }}</dd></div>
        </dl>
      </div>
    </div>
  </div>
</template>
