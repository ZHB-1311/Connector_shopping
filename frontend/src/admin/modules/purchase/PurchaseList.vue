<script setup>
// 采购需求管理
import { ref, reactive, onMounted } from 'vue'
import { IconSearch, IconRefresh, IconCheck, IconX, IconTrash, IconEye, IconFilter } from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'

const IST = { 0: '待审核', 1: '待审核', 2: '已通过', 3: '已拒绝' }
const IST_CLS = { 1: 'text-warning', 2: 'text-success', 3: 'text-danger' }

const rows = ref([])
const total = ref(0)
const page = ref(1)
const lastPage = ref(1)
const loading = ref(false)
const f = reactive({ kw: '', cid: '', seller_id: '', ist: 0 })
const cates = ref([])
const limit = 10

const statusTabs = [{ v: 0, l: '全部' }, { v: 1, l: '待审核' }, { v: 2, l: '已通过' }, { v: 3, l: '已拒绝' }]

async function load(p = 1) {
  page.value = p
  loading.value = true
  try {
    const param = { limit, page: p }
    if (f.kw) param.name = f.kw
    if (f.cid) param.cid = f.cid
    if (f.seller_id) param.seller_id = f.seller_id
    if (f.ist) param.ist = f.ist
    const d = await adminPost('/purchase/index', param)
    const list = (d.list || d.data?.list) || {}
    rows.value = (list.data || (Array.isArray(d.data) ? d.data : []) || (Array.isArray(d) ? d : [])) || []
    total.value = list.total || d.total || 0
    lastPage.value = list.last_page || d.last_page || 1
    cates.value = (d.cate || d.data?.cate) || []
  } catch (e) { alert(e.message) } finally { loading.value = false }
}
function reset() { Object.keys(f).forEach(k => f[k] = 0); f.kw = ''; f.seller_id = ''; load(1) }

async function audit(r, ok) {
  if (!confirm(`确认${ok ? '通过' : '拒绝'}该采购需求？`)) return
  try { await adminPost('/purchase/check', { id: r.id, type: ok ? 1 : 2 }); alert('操作成功'); load(page.value) } catch (e) { alert(e.message) }
}
async function del(r) {
  if (!confirm('确认删除该采购需求？')) return
  try { await adminPost('/purchase/del', { id: r.id }); load(page.value) } catch (e) { alert(e.message) }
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
        <label class="block text-xs text-ink-faint">需求标题
          <input v-model="f.kw" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="标题关键词" />
        </label>
        <label class="block text-xs text-ink-faint">分类
          <select v-model="f.cid" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部分类</option>
            <option v-for="c in cates" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <label class="block text-xs text-ink-faint">需求方ID
          <input v-model.number="f.seller_id" @keyup.enter="load(1)" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400" placeholder="商家ID" />
        </label>
        <label class="block text-xs text-ink-faint">审核状态
          <select v-model="f.ist" class="mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400">
            <option :value="0">全部</option>
            <option :value="1">待审核</option><option :value="2">已通过</option><option :value="3">已拒绝</option>
          </select>
        </label>
      </div>
      <div class="flex items-center gap-2 border-t border-line/70 px-4 py-3">
        <button @click="load(1)" class="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"><IconSearch :size="15" /> 查询</button>
        <button @click="load(page)" class="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"><IconRefresh :size="15" /> 刷新</button>
      </div>
    </div>

    <!-- 状态 Tab -->
    <div class="rounded-2xl bg-white p-3 shadow-card ring-1 ring-line">
      <div class="flex flex-wrap gap-1.5">
        <button v-for="t in statusTabs" :key="t.v" @click="f.ist = t.v; load(1)"
          :class="['rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all', f.ist === t.v ? 'bg-brand-600 text-white shadow-glow' : 'bg-white text-ink-soft ring-1 ring-line hover:text-brand-600']">{{ t.l }}</button>
      </div>
    </div>

    <!-- 列表 -->
    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">标题</th>
            <th class="px-4 py-3.5 font-medium">分类</th>
            <th class="px-4 py-3.5 font-medium">需求方</th>
            <th class="px-4 py-3.5 font-medium">联系电话</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">发布时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ r.id }}</td>
            <td class="max-w-60 px-4 py-3"><div class="line-clamp-1 text-ink">{{ r.title || r.name }}</div><div v-if="r.content" class="line-clamp-1 text-xs text-ink-faint">{{ r.content }}</div></td>
            <td class="px-4 py-3 text-ink-soft">{{ r.cate_name || '—' }}</td>
            <td class="px-4 py-3 text-ink">{{ r.contacts || r.user_name || r.seller_name || '—' }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ r.phone || r.mobile || '—' }}</td>
            <td class="px-4 py-3"><span class="inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium" :class="IST_CLS[r.ist] || 'text-ink-soft'">{{ IST[r.ist] || '未知' }}</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ r.creat_time || r.create_time }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-1">
                <button @click="detail = r" title="详情" class="rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"><IconEye :size="15" /></button>
                <template v-if="r.ist == 1 || r.ist == 0">
                  <button @click="audit(r, true)" title="通过" class="rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"><IconCheck :size="15" /></button>
                  <button @click="audit(r, false)" title="拒绝" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconX :size="15" /></button>
                </template>
                <button @click="del(r)" title="删除" class="rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"><IconTrash :size="15" /></button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length"><td colspan="8" class="px-4 py-20 text-center text-sm text-ink-faint">{{ loading ? '加载中…' : '暂无数据' }}</td></tr>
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

    <!-- 详情 -->
    <div v-if="detail" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="detail = null">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <div class="flex items-center justify-between"><h3 class="text-lg font-bold text-ink">采购需求详情</h3><button @click="detail = null" class="text-ink-faint hover:text-ink">关闭</button></div>
        <dl class="mt-4 space-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm">
          <div v-for="(v, k) in detail" :key="k" v-show="v !== null && v !== '' && k !== 'detail' && k !== 'extends'" class="flex gap-3">
            <dt class="w-24 shrink-0 text-ink-faint">{{ k }}</dt><dd class="min-w-0 flex-1 break-all text-ink-soft">{{ v }}</dd>
          </div>
        </dl>
      </div>
    </div>
  </div>
</template>
