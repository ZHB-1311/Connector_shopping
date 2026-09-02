<script setup>
// 商品广告管理（审核/批量）
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconRefresh, IconCheck, IconX, IconTrash, IconPlus, IconEdit, IconFilter } from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'

const rows = ref([])
const total = ref(0)
const lastPage = ref(1)
const page = ref(1)
const loading = ref(false)
const f = reactive({ kw: '', cate_id: '', status: 0, date_start: '', date_end: '' })
const cates = ref([])
const limit = 10
const STATUS = { 1: '待审核', 2: '已通过', 3: '已拒绝' }
const STATUS_CLS = { 1: 'text-warning', 2: 'text-success', 3: 'text-danger' }

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit, page: p }
    if (f.kw) param.name = f.kw
    if (f.cate_id) param.cate_id = f.cate_id
    if (f.status) param.status = f.status
    if (f.date_start) param.start_time = f.date_start
    if (f.date_end) param.end_time = f.date_end
    const d = await adminPost('/goodsadv/list', param)
    const list = d.list || d.data || {}
    rows.value = (list.data || (Array.isArray(d) ? d : (Array.isArray(list) ? list : []))) || []
    total.value = list.total || d.total || 0
    lastPage.value = list.last_page || d.last_page || 1
    if (d.cateList) cates.value = d.cateList
  } catch (e) { alert(e.message) } finally { loading.value = false }
}
function reset() { Object.keys(f).forEach(k => f[k] = 0); f.kw = ''; f.date_start = ''; f.date_end = ''; load(1) }

async function audit(r, ok) {
  if (!confirm(`确认${ok ? '通过' : '拒绝'}该广告？`)) return
  try { await adminPost(ok ? '/goodsadv/approve' : '/goodsadv/reject', { id: r.id }); alert('操作成功'); load(page.value) }
  catch (e) { alert(e.message) }
}
async function del(r) {
  if (!confirm('确认删除？')) return
  try { await adminPost('/goodsadv/del', { id: r.id }); load(page.value) }
  catch (e) { alert(e.message) }
}

const editModal = ref(false)
const form = reactive({ id: 0, name: '', url: '', sort: 0 })
function openEdit(r) { form.id = r ? r.id : 0; form.name = r ? r.name : ''; form.url = r ? r.url : ''; form.sort = r ? r.sort : 0; editModal.value = true }
async function save() {
  try { await adminPost(form.id ? '/goodsadv/edit' : '/goodsadv/add', { id: form.id, name: form.name, url: form.url, sort: form.sort }); alert('保存成功'); editModal.value = false; load(page.value) }
  catch (e) { alert(e.message) }
}

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <div class="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div class="flex items-center gap-2 border-b border-line/70 px-4 py-3">
        <IconFilter :size="15" class="text-ink-faint" /><span class="text-sm font-semibold text-ink">筛选</span>
        <button @click="reset" class="ml-auto text-xs font-medium text-ink-faint hover:text-danger">清空</button>
      </div>
      <div class="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4">
        <label class="block text-xs text-ink-faint">广告名称
          <input v-model="f.kw" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="名称关键词" />
        </label>
        <label class="block text-xs text-ink-faint">审核状态
          <select v-model="f.status" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部</option><option :value="1">待审核</option><option :value="2">已通过</option><option :value="3">已拒绝</option>
          </select>
        </label>
        <div class="block text-xs text-ink-faint">创建时间
          <div class="mt-1.5 flex items-center gap-1.5">
            <input type="date" v-model="f.date_start" class="h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400" />
            <span class="text-ink-faint">至</span>
            <input type="date" v-model="f.date_end" class="h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400" />
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2 border-t border-line/70 px-4 py-3">
        <button @click="load(1)" class="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"><IconSearch :size="15" /> 查询</button>
        <button @click="load(page)" class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"><IconRefresh :size="15" /> 刷新</button>
        <button @click="openEdit(null)" class="ml-auto inline-flex items-center gap-1 rounded-lg bg-success/10 px-4 py-2 text-sm font-medium text-success hover:bg-success/20"><IconPlus :size="15" /> 新增</button>
      </div>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">名称</th>
            <th class="px-4 py-3.5 font-medium">图片</th>
            <th class="px-4 py-3.5 font-medium">链接</th>
            <th class="px-4 py-3.5 font-medium">排序</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">创建时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="px-4 py-3 font-medium text-ink">{{ r.name }}</td>
            <td class="px-4 py-3"><img v-if="r.image || r.img || r.pic" :src="imgUrl(r.image || r.img || r.pic)" class="h-10 w-16 rounded-lg object-cover ring-1 ring-line" /><span v-else class="text-ink-faint">—</span></td>
            <td class="max-w-40 px-4 py-3"><span class="line-clamp-1 text-xs text-ink-soft">{{ r.url || r.link || '—' }}</span></td>
            <td class="px-4 py-3 text-ink-soft">{{ r.sort ?? '—' }}</td>
            <td class="px-4 py-3"><span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="STATUS_CLS[r.status] || 'text-ink-soft'">{{ STATUS[r.status] || '—' }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <template v-if="r.status == 1 || r.status == 0">
                  <button @click="audit(r, true)" title="通过" class="rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"><IconCheck :size="15" /></button>
                  <button @click="audit(r, false)" title="拒绝" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconX :size="15" /></button>
                </template>
                <button @click="openEdit(r)" title="编辑" class="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"><IconEdit :size="15" /></button>
                <button @click="del(r)" title="删除" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconTrash :size="15" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="8" class="px-4 py-20 text-center text-sm text-ink-faint">{{ loading ? '加载中…' : '暂无数据' }}</td></tr>
        </tbody>
      </table>
    </div>

    <div class="flex items-center justify-between px-1">
      <span class="text-sm text-ink-faint">共 {{ total }} 条，第 {{ page }} / {{ lastPage }} 页</span>
      <div class="flex gap-3">
        <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">上一页</button>
        <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">下一页</button>
      </div>
    </div>

    <div v-if="editModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="editModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">{{ form.id ? '编辑广告' : '新增广告' }}</h3>
        <label class="mt-4 block text-sm text-ink-soft">名称<input v-model="form.name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        <label class="mt-3 block text-sm text-ink-soft">链接<input v-model="form.url" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        <label class="mt-3 block text-sm text-ink-soft">排序<input v-model.number="form.sort" type="number" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        <div class="mt-6 flex gap-3">
          <button @click="save" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="editModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>
