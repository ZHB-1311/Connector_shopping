<script setup>
// 日志/期刊管理（分类 + 移动/复制/到达）
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconPlus, IconTrash, IconArrowRight, IconCopy, IconSend, IconEdit } from '@tabler/icons-vue'
import { adminPost } from '../../api'

const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const cates = ref([])
const curCate = ref('')

async function loadCates() {
  try {
    const d = await adminPost('/journal/cates', {})
    cates.value = (d && (d.list || d.data || (Array.isArray(d) ? d : []))) || []
  } catch {}
}
async function load(p = 1) {
  page.value = p
  try {
    const param = { limit: 10, page: p }
    if (kw.value) param.name = kw.value
    if (curCate.value) param.cate_id = curCate.value
    const d = await adminPost('/journal/index', param)
    const list = d.list || d.data || {}
    rows.value = (list.data || (Array.isArray(d) ? d : [])) || []
    lastPage.value = list.last_page || 1
  } catch {}
}

// 分类弹窗
const cateModal = ref(false)
const cateForm = reactive({ id: 0, name: '', pid: 0 })
function openCate(c) { cateForm.id = c ? c.id : 0; cateForm.name = c ? c.name : ''; cateForm.pid = c ? c.pid || 0 : 0; cateModal.value = true }
async function saveCate() {
  try {
    await adminPost(cateForm.id ? '/journal/cateedit' : '/journal/cateadd', { id: cateForm.id, name: cateForm.name, pid: cateForm.pid })
    alert('保存成功'); cateModal.value = false; loadCates()
  } catch (e) { alert(e.message) }
}
async function delCate(c) {
  if (!confirm(`确认删除分类「${c.name}」？`)) return
  try { await adminPost('/journal/catedel', { id: c.id }); alert('已删除'); loadCates() }
  catch (e) { alert(e.message) }
}

// 移动 / 复制 / 到达
const moveModal = ref(false)
const moveForm = reactive({ id: 0, title: '', toJournalId: '' })
function openMove(j) { moveForm.id = j.id; moveForm.title = j.title || j.name; moveForm.toJournalId = ''; moveModal.value = true }
async function doMove() {
  if (!moveForm.toJournalId) return alert('请选择目标期刊')
  try { await adminPost('/journal/move', { fromJournalId: moveForm.id, toJournalId: moveForm.toJournalId, posterImg: '', posterTitle: '' }); alert('移动成功'); moveModal.value = false; load(page.value); loadCates() }
  catch (e) { alert(e.message) }
}

const copyModal = ref(false)
const copyForm = reactive({ id: 0, title: '', toJournalIds: [] })
function openCopy(j) { copyForm.id = j.id; copyForm.title = j.title || j.name; copyForm.toJournalIds = []; copyModal.value = true }
async function doCopy() {
  if (!copyForm.toJournalIds.length) return alert('请选择目标期刊')
  try { await adminPost('/journal/copy', { id: copyForm.id, toJournalIds: copyForm.toJournalIds, posterImg: '', posterTitle: '' }); alert('复制成功'); copyModal.value = false }
  catch (e) { alert(e.message) }
}

async function reach(j) {
  try { await adminPost('/journal/reach', { id: j.id }); alert('已设为到达'); load(page.value) }
  catch (e) { alert(e.message) }
}
async function del(j) {
  if (!confirm(`确认删除「${j.title || j.name}」？`)) return
  try { await adminPost('/journal/del', { id: j.id }); load(page.value) }
  catch (e) { alert(e.message) }
}

onMounted(() => { loadCates(); load(1) })
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
    <!-- 左侧分类 -->
    <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-bold text-ink">期刊分类</h3>
        <button @click="openCate(null)" class="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"><IconPlus :size="13" /> 新增</button>
      </div>
      <div class="mt-3 space-y-1">
        <button @click="curCate=''; load(1)" :class="['w-full rounded-xl px-3 py-2 text-left text-sm', !curCate ? 'bg-brand-50 text-brand-600 font-semibold' : 'text-ink-soft hover:bg-surface-2']">全部期刊</button>
        <div v-for="c in cates" :key="c.id" class="group flex items-center gap-1">
          <button @click="curCate=c.id; load(1)" :class="['flex-1 rounded-xl px-3 py-2 text-left text-sm', curCate===c.id ? 'bg-brand-50 text-brand-600 font-semibold' : 'text-ink-soft hover:bg-surface-2']">
            {{ c.name }}
          </button>
          <button @click="openCate(c)" class="hidden text-ink-faint group-hover:block hover:text-brand-600"><IconEdit :size="14" /></button>
          <button @click="delCate(c)" class="hidden text-ink-faint group-hover:block hover:text-danger"><IconTrash :size="14" /></button>
        </div>
        <p v-if="!cates.length" class="px-3 py-2 text-sm text-ink-faint">暂无分类</p>
      </div>
    </div>

    <!-- 右侧列表 -->
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
        <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 focus-within:border-brand-400">
          <IconSearch :size="15" class="text-ink-faint" />
          <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="搜索期刊" class="h-9.5 w-52 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
        </div>
        <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500">查询</button>
      </div>

      <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
              <th class="px-4 py-3.5 font-medium">ID</th>
              <th class="px-4 py-3.5 font-medium">标题</th>
              <th class="px-4 py-3.5 font-medium">分类</th>
              <th class="px-4 py-3.5 font-medium">时间</th>
              <th class="px-4 py-3.5 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="j in rows" :key="j.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
              <td class="px-4 py-3 text-ink-faint">{{ j.id }}</td>
              <td class="px-4 py-3 font-medium text-ink">{{ j.title || j.name }}</td>
              <td class="px-4 py-3 text-ink-soft">{{ j.cate_name || j.cate_id || '—' }}</td>
              <td class="px-4 py-3 text-xs text-ink-faint">{{ j.create_time || j.update_time }}</td>
              <td class="px-4 py-3">
                <div class="flex flex-wrap gap-2">
                  <button @click="openMove(j)" class="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"><IconArrowRight :size="13" /> 移动</button>
                  <button @click="openCopy(j)" class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-brand-600"><IconCopy :size="13" /> 复制</button>
                  <button @click="reach(j)" class="inline-flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20"><IconSend :size="13" /> 到达</button>
                  <button @click="del(j)" class="inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"><IconTrash :size="13" /> 删除</button>
                </div>
              </td>
            </tr>
            <tr v-if="!rows.length"><td colspan="5" class="px-4 py-16 text-center text-sm text-ink-faint">暂无期刊</td></tr>
          </tbody>
        </table>
      </div>

      <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
        <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">上一页</button>
        <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
        <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40">下一页</button>
      </div>
    </div>

    <!-- 分类弹窗 -->
    <div v-if="cateModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="cateModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">{{ cateForm.id ? '编辑分类' : '新增分类' }}</h3>
        <label class="mt-4 block text-sm text-ink-soft">分类名称
          <input v-model="cateForm.name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" />
        </label>
        <div class="mt-6 flex gap-3">
          <button @click="saveCate" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="cateModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <!-- 移动弹窗 -->
    <div v-if="moveModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="moveModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">移动期刊</h3>
        <label class="mt-4 block text-sm text-ink-soft">「{{ moveForm.title }}」移动到
          <select v-model="moveForm.toJournalId" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400">
            <option value="">请选择目标期刊</option>
            <option v-for="c in cates" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <div class="mt-6 flex gap-3">
          <button @click="doMove" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">确认移动</button>
          <button @click="moveModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <!-- 复制弹窗 -->
    <div v-if="copyModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="copyModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">复制期刊</h3>
        <label class="mt-4 block text-sm text-ink-soft">「{{ copyForm.title }}」复制到
          <select v-model="copyForm.toJournalIds" multiple class="mt-1.5 block min-h-32 w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400">
            <option v-for="c in cates" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <div class="mt-6 flex gap-3">
          <button @click="doCopy" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">确认复制</button>
          <button @click="copyModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>
