<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button v-for="t in tabs" :key="t.value" @click="tab = t.value; load(1)"
        :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', tab === t.value ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ t.label }}</button>
    </div>

    <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
        <IconSearch :size="15" class="text-ink-faint" />
        <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="名称"
          class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
      </div>
      <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
      <button v-if="tab === 'express'" @click="openExpress(null)" class="ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20">新增物流公司</button>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">名称</th>
            <th v-if="tab === 'template'" class="px-4 py-3.5 font-medium">计费方式</th>
            <th v-if="tab === 'express'" class="px-4 py-3.5 font-medium">编码</th>
            <th v-if="tab === 'express'" class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="px-4 py-3 font-medium text-ink">{{ r.name }}</td>
            <td v-if="tab === 'template'" class="px-4 py-3 text-ink-soft">{{ typeText(r.type) }}</td>
            <td v-if="tab === 'express'" class="px-4 py-3 text-ink-soft">{{ r.code }}</td>
            <td v-if="tab === 'express'" class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ r.status == 1 ? '显示' : '隐藏' }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button v-if="tab === 'express'" @click="openExpress(r)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">编辑</button>
                <button @click="del(r)" class="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="7" class="px-4 py-16 text-center text-sm text-ink-faint">暂无数据</td></tr>
        </tbody>
      </table>
    </div>

    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
      <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
    </div>

    <div v-if="expressModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="expressModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">{{ ex.id ? '编辑' : '新增' }}物流公司</h3>
        <div class="mt-4 space-y-3">
          <label class="block text-sm text-ink-soft">名称<input v-model="ex.name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label class="block text-sm text-ink-soft">编码<input v-model="ex.code" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label class="block text-sm text-ink-soft">状态
            <select v-model="ex.status" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="1">显示</option>
              <option value="2">隐藏</option>
            </select>
          </label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="saveExpress" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="expressModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { IconSearch } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const tabs = [
  { value: 'template', label: '运费模板', url: '/shipping' },
  { value: 'express', label: '物流公司', url: '/express' },
]
const tab = ref('template')
const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const expressModal = ref(false)
const ex = reactive({ id: null, name: '', code: '', status: '1' })

function typeText(t) { return ({ 1: '按重量', 2: '按件数', 3: '按体积' })[t] || '—' }

async function load(p = 1) {
  page.value = p
  try {
    const t = tabs.find(x => x.value === tab.value)
    const param = { limit: 10, page: p }
    if (kw.value) param.name = kw.value
    const d = await adminPost(t.url + '/index', param)
    rows.value = (d.data || (d.list && d.list.data) || [])
    lastPage.value = (d.last_page || (d.list && d.list.last_page) || 1)
  } catch (e) { alert(e.message) }
}

function openExpress(r) {
  if (r) { ex.id = r.id; ex.name = r.name; ex.code = r.code; ex.status = String(r.status) }
  else { ex.id = null; ex.name = ''; ex.code = ''; ex.status = '1' }
  expressModal.value = true
}
async function saveExpress() {
  const param = { name: ex.name, code: ex.code, status: ex.status }
  if (ex.id) param.id = ex.id
  try {
    await adminPost('/express/' + (ex.id ? 'edit' : 'add'), param)
    alert('保存成功')
    expressModal.value = false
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
