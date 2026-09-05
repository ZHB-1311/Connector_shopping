<script setup>
// 商品管理（新风格）
import { ref, reactive, onMounted } from 'vue'
import {
  IconSearch, IconPackageOff, IconTrash, IconEye, IconEyeOff,
  IconRotate, IconFileExport, IconBadgeCc, IconAdjustments,
} from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'

const BASE = '/portal/admin'
function token() { return localStorage.getItem('admin_token') || '' }
// exportExcel/getExportProgress 返回 code:200（非0），adminPost 会误判失败，用原始 fetch
async function rawFetch(url, data = {}, isForm = false) {
  const res = await fetch(BASE + url, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...(token() ? { Authorization: 'Bearer ' + token() } : {}) },
    body: new URLSearchParams(isForm ? flatten(data) : data),
  })
  const text = await res.text()
  try { return JSON.parse(text.replace(/^\uFEFF/, '')) } catch { return { code: 0 } }
}
function flatten(obj) {
  const o = {}
  for (const k in obj) {
    const v = obj[k]
    o[k] = Array.isArray(v) ? v.join(',') : v
  }
  return o
}

const TABS = [
  { v: 1, l: '全部' }, { v: 6, l: '待审核' }, { v: 7, l: '未通过' },
  { v: 2, l: '上架' }, { v: 3, l: '下架' }, { v: 4, l: '预警' },
  { v: 10, l: '批发' }, { v: 8, l: '曝光' }, { v: 5, l: '回收站' },
]
const tab = ref(1)
const goods = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const name = ref('')
const sku = ref('')
const limit = 15
const sel = ref({})   // 批量勾选

async function load(p = 1) {
  page.value = p
  try {
    const d = await adminPost('/goods/index', { limit, name: name.value, sku: sku.value, glm: '', cate_id: 0, tab_type: tab.value, type: 1, page: p })
    goods.value = d.list?.data || []
    total.value = d.goodsNum || 0
    lastPage.value = d.list?.last_page || 1
  } catch { /* ignore */ }
}

// ---- 行操作 ----
async function shelf(g) {
  try {
    await adminPost('/goods/shelf', { ids: [g.id], is_show: g.is_show === 1 ? 2 : 1 })
    load(page.value)
  } catch (e) { alert(e.message) }
}
async function del(g, hard = false) {
  if (!confirm(`确认${hard ? '彻底删除' : '删除（进回收站）'}「${g.name}」？`)) return
  try {
    await adminPost(hard ? '/goods/delgoods' : '/goods/del', { id: String(g.id) })
    load(page.value)
  } catch (e) { alert(e.message) }
}
async function recover(g) {
  try { await adminPost('/goods/recover', { id: String(g.id) }); load(page.value) }
  catch (e) { alert(e.message) }
}

// 审核弹窗
const examineModal = ref(false)
const examineForm = reactive({ id: 0, name: '', type: 1, remark: '' })
function openExamine(g) { examineForm.id = g.id; examineForm.name = g.name; examineForm.type = 1; examineForm.remark = ''; examineModal.value = true }
async function submitExamine() {
  try { await adminPost('/goods/examine', { id: String(examineForm.id), type: examineForm.type, remark: examineForm.remark }); alert('审核完成'); examineModal.value = false; load(page.value) }
  catch (e) { alert(e.message) }
}

// 批发价弹窗
const wholesaleModal = ref(false)
const wholesaleForm = reactive({ id: 0, name: '', is_wholesale: 1, min_quantity: 0, wprice: 0, wholesale_note: '' })
async function openWholesale(g) {
  wholesaleForm.id = g.id; wholesaleForm.name = g.name
  try {
    const info = await adminPost('/goods/getWholesaleInfo', { id: g.id }) || {}
    wholesaleForm.is_wholesale = info.is_wholesale == null ? 1 : info.is_wholesale
    wholesaleForm.min_quantity = info.min_quantity || 0
    wholesaleForm.wprice = info.wprice || 0
    wholesaleForm.wholesale_note = info.wholesale_note || ''
  } catch { /* 默认值 */ }
  wholesaleModal.value = true
}
async function submitWholesale() {
  try {
    await adminPost('/goods/setWholesalePrice', {
      id: String(wholesaleForm.id), is_wholesale: wholesaleForm.is_wholesale, min_quantity: wholesaleForm.min_quantity,
      wprice: wholesaleForm.wprice, wholesale_note: wholesaleForm.wholesale_note,
    })
    alert('已保存'); wholesaleModal.value = false; load(page.value)
  } catch (e) { alert(e.message) }
}

// 曝光切换
async function toggleExposure(g) {
  try {
    await adminPost('/goods/setExposure', { id: String(g.id), is_open: g.is_open === 1 ? 0 : 1 })
    load(page.value)
  } catch (e) { alert(e.message) }
}

// ---- 批量操作 ----
const selected = () => Object.keys(sel.value).filter(k => sel.value[k]).map(k => Number(k))
function toggleAll() {
  const on = selected().length !== goods.value.length
  goods.value.forEach(g => { sel.value[g.id] = on })
}
async function batchShelf(is_show) {
  const ids = selected(); if (!ids.length) return alert('请先勾选商品')
  try { await adminPost('/goods/shelf', { ids, is_show }); alert('操作成功'); load(page.value) }
  catch (e) { alert(e.message) }
}
async function batchExport() {
  const ids = selected(); if (!ids.length) return alert('请先勾选商品')
  exportGoods(ids.join(','))
}
async function exportGoods(idList) {
  try {
    const r = await rawFetch('/goods/exportExcel', { id: idList })
    const taskId = r.data?.task_id
    if (!taskId) return alert(r.msg || '导出任务未创建')
    alert('导出任务已开始，正在后台处理…')
    pollExport(taskId)
  } catch (e) { alert(e.message) }
}
let pollTimer = null
async function pollExport(taskId) {
  clearInterval(pollTimer)
  let tries = 0
  pollTimer = setInterval(async () => {
    tries++
    try {
      const r = await rawFetch('/goods/getExportProgress', { task_id: taskId })
      const st = r.data || {}
      if (tries > 90 || st.status === 'done' || st.status === 'success' || st.done === true || (st.total && st.finished >= st.total)) {
        clearInterval(pollTimer)
        alert(st.download_url ? `导出完成：${st.download_url}` : (st.msg || '导出完成，请在服务器导出目录查看'))
      }
    } catch { clearInterval(pollTimer) }
  }, 2000)
}

// 批量权限弹窗
const privModal = ref(false)
const privForm = reactive({ type: 'is_wholesale', status: 1 })
async function submitPriv() {
  const ids = selected(); if (!ids.length) return alert('请先勾选商品')
  try { await adminPost('/goods/batchSetPrivilege', { ids, type: privForm.type, status: privForm.status }); alert('已设置'); privModal.value = false; load(page.value) }
  catch (e) { alert(e.message) }
}

function isRecycle() { return tab.value === 5 }
function isPending() { return tab.value === 6 }

onMounted(() => load(1))
</script>

<template>
  <div class="space-y-4">
    <!-- 工具 -->
    <div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex flex-wrap items-center gap-3">
        <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
          <IconSearch :size="15" class="text-ink-faint" />
          <input v-model="name" @keyup.enter="load(1)" type="text" placeholder="按名称搜索" class="h-9.5 w-44 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
        </div>
        <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
          <IconSearch :size="15" class="text-ink-faint" />
          <input v-model="sku" @keyup.enter="load(1)" type="text" placeholder="按型号搜索" class="h-9.5 w-40 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
        </div>
        <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
        <span class="ml-auto text-sm text-ink-faint">共 {{ total }} 个商品</span>
      </div>
      <!-- tabs -->
      <div class="mt-3 flex flex-wrap gap-2">
        <button v-for="t in TABS" :key="t.v" @click="tab = t.v; load(1)"
          :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors', tab === t.v ? 'bg-brand-600 text-white' : 'bg-surface-2/70 text-ink-soft hover:bg-surface-2']">{{ t.l }}</button>
      </div>
      <!-- 批量操作栏 -->
      <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <label class="flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" :checked="goods.length && selected().length === goods.length" @change="toggleAll" class="h-4 w-4 accent-brand-600" /> 全选本页
        </label>
        <span class="text-xs text-ink-faint">已选 {{ selected().length }}</span>
        <button v-if="!isRecycle()" @click="batchShelf(1)" class="rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20">批量上架</button>
        <button v-if="!isRecycle()" @click="batchShelf(2)" class="rounded-lg bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20">批量下架</button>
        <button @click="batchExport" class="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"><IconFileExport :size="13" /> 导出所选</button>
        <button @click="privModal = true" class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-brand-600"><IconBadgeCc :size="13" /> 批量权限</button>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="w-10 px-4 py-3.5"></th>
            <th class="px-4 py-3.5 font-medium">图片</th>
            <th class="px-4 py-3.5 font-medium">名称 / 型号</th>
            <th class="px-4 py-3.5 font-medium">价格</th>
            <th class="px-4 py-3.5 font-medium">库存</th>
            <th class="px-4 py-3.5 font-medium">销量</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in goods" :key="g.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3">
              <input type="checkbox" v-model="sel[g.id]" class="h-4 w-4 accent-brand-600" />
            </td>
            <td class="px-4 py-3">
              <img :src="imgUrl(g.slider_image)" class="h-12 w-12 rounded-xl object-cover ring-1 ring-line" />
            </td>
            <td class="max-w-56 px-4 py-3">
              <div class="line-clamp-1 text-ink">{{ g.name }}</div>
              <div class="mt-0.5 font-mono text-xs text-ink-faint">{{ g.sku }}</div>
            </td>
            <td class="px-4 py-3 font-semibold text-brand-600">¥{{ Number(g.price).toFixed(2) }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ g.stock }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ g.sales }}</td>
            <td class="px-4 py-3">
              <span :class="['inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium', g.is_show === 1 && g.is_del !== 1 ? 'bg-success/10 text-success' : 'bg-surface-2 text-ink-faint']">
                {{ g.is_del === 1 ? '回收站' : (g.is_show === 1 ? '上架' : '下架') }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <button v-if="isPending()" @click="openExamine(g)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">审核</button>
                <button v-if="!isRecycle()" @click="shelf(g)" :class="['inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors', g.is_show === 1 ? 'bg-warning/10 text-warning hover:bg-warning/20' : 'bg-success/10 text-success hover:bg-success/20']">
                  <IconEye v-if="g.is_show === 1" :size="13" /> <IconEyeOff v-else :size="13" />
                  {{ g.is_show === 1 ? '下架' : '上架' }}
                </button>
                <button v-if="!isRecycle()" @click="toggleExposure(g)" class="rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-brand-600">曝光</button>
                <button v-if="isRecycle()" @click="recover(g)" class="inline-flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20"><IconRotate :size="13" /> 恢复</button>
                <button v-if="isRecycle()" @click="del(g, true)" class="inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"><IconTrash :size="13" /> 彻底删除</button>
                <button v-if="!isRecycle()" @click="del(g, false)" class="inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"><IconTrash :size="13" /> 删除</button>
                <button @click="openWholesale(g)" class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-brand-600"><IconAdjustments :size="13" /> 批发价</button>
                <button @click="exportGoods(String(g.id))" class="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-brand-600"><IconFileExport :size="13" /> 导出</button>
              </div>
            </td>
          </tr>
          <tr v-if="!goods.length">
            <td colspan="8" class="px-4 py-16 text-center">
              <IconPackageOff :size="36" class="mx-auto text-ink-faint/50" />
              <p class="mt-3 text-sm text-ink-faint">暂无商品</p>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页 -->
    <div v-if="lastPage > 1" class="flex items-center justify-center gap-4">
      <button :disabled="page <= 1" @click="load(page - 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">上一页</button>
      <span class="text-sm text-ink-soft">{{ page }} / {{ lastPage }}</span>
      <button :disabled="page >= lastPage" @click="load(page + 1)" class="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40">下一页</button>
    </div>

    <!-- 审核弹窗 -->
    <div v-if="examineModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="examineModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">审核商品 - {{ examineForm.name }}</h3>
        <div class="mt-4 flex gap-3">
          <label class="flex items-center gap-2 text-sm text-ink-soft"><input type="radio" value="1" v-model="examineForm.type" class="accent-brand-600" /> 通过</label>
          <label class="flex items-center gap-2 text-sm text-ink-soft"><input type="radio" value="2" v-model="examineForm.type" class="accent-brand-600" /> 拒绝</label>
        </div>
        <div v-if="examineForm.type == 2" class="mt-3">
          <textarea v-model="examineForm.remark" rows="3" placeholder="拒绝原因" class="block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"></textarea>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="submitExamine" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">提交</button>
          <button @click="examineModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <!-- 批发价弹窗 -->
    <div v-if="wholesaleModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="wholesaleModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">批发价 - {{ wholesaleForm.name }}</h3>
        <div class="mt-4 grid grid-cols-1 gap-3 text-sm text-ink-soft">
          <label class="flex items-center gap-2"><input type="radio" value="1" v-model="wholesaleForm.is_wholesale" class="accent-brand-600" /> 启用批发</label>
          <label class="flex items-center gap-2"><input type="radio" value="0" v-model="wholesaleForm.is_wholesale" class="accent-brand-600" /> 停用批发</label>
          <label>最小起订量<input v-model.number="wholesaleForm.min_quantity" type="number" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label>批发价(¥)<input v-model.number="wholesaleForm.wprice" type="number" step="0.01" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label>备注<textarea v-model="wholesaleForm.wholesale_note" rows="2" class="mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"></textarea></label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="submitWholesale" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="wholesaleModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <!-- 批量权限弹窗 -->
    <div v-if="privModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="privModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">批量设置权限（{{ selected().length }} 个商品）</h3>
        <div class="mt-4 grid grid-cols-1 gap-3 text-sm text-ink-soft">
          <label>字段
            <select v-model="privForm.type" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400">
              <option value="is_wholesale">批发(is_wholesale)</option>
              <option value="is_open">曝光(is_open)</option>
              <option value="is_show">上下架(is_show)</option>
            </select>
          </label>
          <label>状态
            <select v-model="privForm.status" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400">
              <option :value="1">开启</option>
              <option :value="2">关闭</option>
            </select>
          </label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="submitPriv" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">确认</button>
          <button @click="privModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>
