<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2">
      <button v-for="t in tabs" :key="t.value" @click="tab = t.value; load(1)"
        :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', tab === t.value ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ t.label }}</button>
    </div>

    <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
        <IconSearch :size="15" class="text-ink-faint" />
        <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="关键词"
          class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
      </div>
      <select v-if="tab === 'article'" v-model="cateId" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
        <option value="">全部分类</option>
        <option v-for="c in cates" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
      <button @click="openAdd" class="ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20">新增</button>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">{{ nameLabel }}</th>
            <th v-if="tab === 'article'" class="px-4 py-3.5 font-medium">分类</th>
            <th v-if="tab === 'links'" class="px-4 py-3.5 font-medium">链接</th>
            <th v-if="tab === 'express'" class="px-4 py-3.5 font-medium">编码</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="px-4 py-3 font-medium text-ink">{{ r.title || r.name }}</td>
            <td v-if="tab === 'article'" class="px-4 py-3 text-ink-soft">{{ r.cateInfo && r.cateInfo.name }}</td>
            <td v-if="tab === 'links'" class="px-4 py-3 max-w-xs truncate text-xs text-brand-600">{{ r.url }}</td>
            <td v-if="tab === 'express'" class="px-4 py-3 text-ink-soft">{{ r.code }}</td>
            <td class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft">{{ (r.status == 1 || r.status == '1') ? '启用' : '禁用' }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button @click="openEdit(r)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">编辑</button>
                <button @click="del(r)" class="rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20">删除</button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="8" class="px-4 py-16 text-center text-sm text-ink-faint">暂无数据</td></tr>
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
      <div class="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">{{ form.id ? '编辑' : '新增' }} - {{ nameLabel }}</h3>
        <div class="mt-4 space-y-3">
          <label v-if="tab === 'article'" class="block text-sm text-ink-soft">标题<input v-model="form.title" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label v-else class="block text-sm text-ink-soft">名称<input v-model="form.name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>

          <label v-if="tab === 'article'" class="block text-sm text-ink-soft">分类
            <select v-model="form.cate_id" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="">请选择</option>
              <option v-for="c in cates" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </label>

          <label v-if="tab === 'express'" class="block text-sm text-ink-soft">编码<input v-model="form.code" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label v-if="tab === 'links'" class="block text-sm text-ink-soft">链接<input v-model="form.url" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>

          <label v-if="tab === 'article'" class="block text-sm text-ink-soft">内容
            <textarea v-model="form.content" rows="4" class="mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"></textarea>
          </label>

          <label class="block text-sm text-ink-soft">状态
            <select v-model="form.status" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="1">启用</option>
              <option value="2">禁用</option>
            </select>
          </label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="save" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="modal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { IconSearch } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const tabs = [
  { value: 'article', label: '文章', url: '/article' },
  { value: 'links', label: '友情链接', url: '/links' },
  { value: 'express', label: '物流公司', url: '/express' },
]
const tab = ref('article')
const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const cateId = ref('')
const cates = ref([])
const modal = ref(false)
const form = reactive({ id: null, title: '', name: '', cate_id: '', code: '', url: '', content: '', status: '1' })

const nameLabel = computed(() => ({ article: '标题', links: '名称', express: '公司名称' })[tab.value])

async function load(p = 1) {
  page.value = p
  try {
    const t = tabs.find(x => x.value === tab.value)
    const param = { limit: 10, page: p }
    if (kw.value) param[t.value === 'article' ? 'title' : 'name'] = kw.value
    if (tab.value === 'article' && cateId.value) param.cate_id = cateId.value
    const d = await adminPost(t.url + '/index', param)
    rows.value = (d.data || (d.list && d.list.data) || [])
    lastPage.value = (d.last_page || (d.list && d.list.last_page) || 1)
    if (tab.value === 'article') cates.value = await loadCates()
  } catch (e) { alert(e.message) }
}

async function loadCates() {
  try { const c = await adminPost('/article/getCate', {}); return c || [] } catch { return [] }
}

function openAdd() {
  form.id = null; form.title = ''; form.name = ''; form.cate_id = ''; form.code = ''; form.url = ''; form.content = ''; form.status = '1'
  modal.value = true
}
function openEdit(r) {
  form.id = r.id; form.title = r.title || ''; form.name = r.name || ''; form.cate_id = r.cate_id || ''; form.code = r.code || ''; form.url = r.url || ''; form.content = r.content || ''; form.status = String(r.status)
  modal.value = true
}
async function save() {
  const t = tabs.find(x => x.value === tab.value)
  const param = {}
  if (form.id) param.id = form.id
  if (tab.value === 'article') { param.title = form.title; param.cate_id = form.cate_id; param.content = form.content }
  else { param.name = form.name; if (tab.value === 'express') param.code = form.code; if (tab.value === 'links') param.url = form.url }
  param.status = form.status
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
