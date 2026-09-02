<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button v-for="t in tabs" :key="t.value" @click="tab = t.value; if (t.kind === 'crud') load(1)"
        :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', tab === t.value ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ t.label }}</button>
    </div>

    <!-- 系统参数配置 -->
    <SystemConfig v-if="activeKind === 'config'" :key="tab" :cfg="tab" />

    <!-- 管理员 / 角色 / 菜单 -->
    <template v-else>
    <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
        <IconSearch :size="15" class="text-ink-faint" />
        <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="关键词"
          class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
      </div>
      <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
      <button @click="openAdd" class="ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20">新增</button>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">名称</th>
            <th v-if="tab === 'admin'" class="px-4 py-3.5 font-medium">昵称</th>
            <th v-if="tab === 'admin'" class="px-4 py-3.5 font-medium">角色</th>
            <th v-if="tab === 'role'" class="px-4 py-3.5 font-medium">权限节点</th>
            <th v-if="tab === 'menu'" class="px-4 py-3.5 font-medium">路径</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="px-4 py-3 font-medium text-ink">{{ r.name || r.title }}</td>
            <td v-if="tab === 'admin'" class="px-4 py-3 text-ink-soft">{{ r.nickname }}</td>
            <td v-if="tab === 'admin'" class="px-4 py-3 text-ink-soft">{{ r.role && r.role.name }}</td>
            <td v-if="tab === 'role'" class="px-4 py-3 text-xs text-ink-faint">{{ r.role_node }}</td>
            <td v-if="tab === 'menu'" class="px-4 py-3 font-mono text-xs text-brand-600">{{ r.path }}</td>
            <td class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ r.status == 1 || r.status == '1' ? '有效' : '无效' }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button v-if="tab !== 'menu'" @click="openEdit(r)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">编辑</button>
                <button @click="del(r)" class="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="9" class="px-4 py-16 text-center text-sm text-ink-faint">暂无数据</td></tr>
        </tbody>
      </table>
    </div>

    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
      <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
    </div>

    <div v-if="modal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="modal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">{{ form.id ? '编辑' : '新增' }} - {{ tabLabel }}</h3>
        <div class="mt-4 space-y-3">
          <label class="block text-sm text-ink-soft">名称<input v-model="form.name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label v-if="tab === 'admin'" class="block text-sm text-ink-soft">昵称<input v-model="form.nickname" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label v-if="tab === 'admin'" class="block text-sm text-ink-soft">密码<input v-model="form.password" type="password" :placeholder="form.id ? '留空不改' : ''" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label v-if="tab === 'admin'" class="block text-sm text-ink-soft">角色
            <select v-model="form.role_id" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="">请选择</option>
              <option v-for="rl in roles" :key="rl.id" :value="rl.id">{{ rl.name }}</option>
            </select>
          </label>
          <label v-if="tab === 'role'" class="block text-sm text-ink-soft">权限节点<input v-model="form.role_node" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" placeholder="逗号分隔的节点ID" /></label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="save" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="modal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { IconSearch } from '@tabler/icons-vue'
import { adminPost } from '../../api'
import SystemConfig from './SystemConfig.vue'

// kind: config=系统参数配置；crud=管理员/角色/菜单
const tabs = [
  { value: 'index', label: '网站设置', kind: 'config' },
  { value: 'sms', label: '短信配置', kind: 'config' },
  { value: 'poster', label: '海报配置', kind: 'config' },
  { value: 'pay', label: '支付配置', kind: 'config' },
  { value: 'express', label: '物流配置', kind: 'config' },
  { value: 'agreement', label: '协议配置', kind: 'config' },
  { value: 'store', label: '存储配置', kind: 'config' },
  { value: 'miniapp', label: '小程序配置', kind: 'config' },
  { value: 'temp', label: '站内信模板', kind: 'config' },
  { value: 'admin', label: '管理员', kind: 'crud' },
  { value: 'role', label: '角色', kind: 'crud' },
  { value: 'menu', label: '菜单', kind: 'crud' },
]
const activeKind = computed(() => tabs.find(t => t.value === tab.value)?.kind || 'crud')
const tab = ref('admin')
const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const roles = ref([])
const modal = ref(false)
const form = reactive({ id: null, name: '', nickname: '', password: '', role_id: '', role_node: '', status: '1' })

const tabLabel = computed(() => ({ admin: '管理员', role: '角色', menu: '菜单' })[tab.value])

async function load(p = 1) {
  page.value = p
  try {
    const t = tabs.find(x => x.value === tab.value)
    const param = { limit: 10, page: p }
    if (kw.value) param[t.value === 'admin' ? 'nickname' : 'name'] = kw.value
    const d = await adminPost(t.url + '/index', param)
    // 菜单为树结构直接返回数组；其余为分页
    rows.value = Array.isArray(d) ? d : (d.data || (d.list && d.list.data) || [])
    lastPage.value = Array.isArray(d) ? 1 : (d.last_page || (d.list && d.list.last_page) || 1)
    if (tab.value === 'admin') roles.value = await loadRoles()
  } catch (e) { alert(e.message) }
}

async function loadRoles() {
  try { const d = await adminPost('/role/index', { limit: 100 }); return (d.data || (d.list && d.list.data) || []) } catch { return [] }
}

function openAdd() {
  form.id = null; form.name = ''; form.nickname = ''; form.password = ''; form.role_id = ''; form.role_node = ''; form.status = '1'
  if (tab.value === 'admin' && !roles.value.length) loadRoles().then(r => roles.value = r)
  modal.value = true
}
function openEdit(r) {
  form.id = r.id; form.name = r.name; form.nickname = r.nickname || ''; form.password = ''; form.role_id = r.role_id || ''; form.role_node = r.role_node || ''; form.status = String(r.status)
  modal.value = true
}
async function save() {
  const t = tabs.find(x => x.value === tab.value)
  const param = { name: form.name }
  if (form.id) param.id = form.id
  if (tab.value === 'admin') { param.nickname = form.nickname; param.role_id = form.role_id; if (form.password) param.password = form.password }
  if (tab.value === 'role') { param.role_node = form.role_node; param.status = form.status }
  try {
    await adminPost(t.url + '/' + (form.id ? 'edit' : 'add'), param)
    alert('保存成功')
    modal.value = false
    load(page.value)
  } catch (e) { alert(e.message) }
}
async function del(r) {
  if (!confirm('确认删除？')) return
  const t = tabs.find(x => x.value === tab.value)
  try { await adminPost(t.url + '/del', { id: r.id }); alert('已删除'); load(page.value) } catch (e) { alert(e.message) }
}

load()
</script>
