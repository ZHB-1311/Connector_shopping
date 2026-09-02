<script setup>
// 开票资料管理：增值税普通发票 / 增值税专用发票，支持新增/编辑/删除
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { IconReceipt, IconPlus, IconPencil, IconTrash, IconX } from '@tabler/icons-vue'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const router = useRouter()
const type = ref(1) // 1普通 2专用
const list = ref([])
const total = ref(0)
const loading = ref(true)
const error = ref('')

// 弹窗
const showModal = ref(false)
const saving = ref(false)
const formError = ref('')

function blankForm() {
  return {
    id: 0,
    vtype: 'enterprise', // 普通发票：enterprise 企业 / personal 个人
    title: '',
    code: '',
    email: '',
    address: '',
    phone: '',
    bank: '',
    bankAccount: '',
  }
}
const form = ref(blankForm())

function ensureLogin() {
  if (localStorage.getItem('token')) return true
  router.push('/login?redirect=/user/invoice')
  return false
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const res = await api.get('/user.invoice/list', { type: type.value, size: 100 })
    list.value = (res && res.data) || []
    total.value = (res && res.total) || list.value.length
  } catch (e) {
    if (String(e.message).includes('登录')) {
      localStorage.removeItem('token')
      router.push('/login?redirect=/user/invoice')
      return
    }
    error.value = e.message
    list.value = []
  }
  loading.value = false
}

function openAdd() {
  form.value = blankForm()
  formError.value = ''
  showModal.value = true
}

function openEdit(row) {
  form.value = {
    id: row.id,
    vtype: type.value === 1 && row.vtype === 1 ? 'personal' : 'enterprise',
    title: type.value === 1 && row.vtype === 1 ? '个人' : row.taitou,
    code: row.code || '',
    email: row.email || '',
    address: row.address || '',
    phone: row.tel || '',
    bank: row.bank || '',
    bankAccount: row.bankno || '',
  }
  formError.value = ''
  showModal.value = true
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function save() {
  formError.value = ''
  if (type.value === 1) {
    if (form.value.vtype === 'enterprise') {
      if (!form.value.title) { formError.value = '请输入发票抬头'; return }
      if (!form.value.code) { formError.value = '请输入统一社会信用代码'; return }
    }
    if (!form.value.email) { formError.value = '请输入邮箱'; return }
    if (!emailRe.test(form.value.email)) { formError.value = '请输入有效邮箱'; return }
  } else {
    if (!form.value.title) { formError.value = '请输入发票抬头'; return }
    if (!form.value.code) { formError.value = '请输入统一社会信用代码'; return }
    if (!form.value.bank) { formError.value = '请输入开户银行'; return }
    if (!form.value.bankAccount) { formError.value = '请输入开户银行账号'; return }
    if (!form.value.email) { formError.value = '请输入邮箱'; return }
    if (!emailRe.test(form.value.email)) { formError.value = '请输入有效邮箱'; return }
  }

  const payload = { id: form.value.id || '', stype: type.value, email: form.value.email }
  if (type.value === 1) {
    payload.type = form.value.vtype
    if (form.value.vtype === 'personal') {
      payload.title = '个人'
    } else {
      payload.title = form.value.title
      payload.code = form.value.code
    }
  } else {
    payload.title = form.value.title
    payload.code = form.value.code
    payload.address = form.value.address
    payload.phone = form.value.phone
    payload.bank = form.value.bank
    payload.bankAccount = form.value.bankAccount
  }

  saving.value = true
  try {
    await api.post('/user.invoice/save', payload)
    showModal.value = false
    await load()
  } catch (e) {
    formError.value = e.message
  }
  saving.value = false
}

async function remove(row) {
  if (!confirm(`确定删除「${row.taitou}」的开票资料吗？`)) return
  try {
    await api.get('/user.invoice/del', { id: row.id })
    await load()
  } catch (e) {
    alert(e.message)
  }
}

useReveal()
onMounted(() => {
  if (!ensureLogin()) return
  load()
})
</script>

<template>
  <div>
    <PageHeader
      title="开票资料"
      desc="管理您的增值税发票抬头信息"
      :crumbs="[{ label: '首页', to: '/' }, { label: '用户中心', to: '/user' }, { label: '开票资料' }]"
    />

    <div class="container-px py-12">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div class="flex gap-2">
          <button
            v-for="t in [{ v: 1, l: '增值税普通发票' }, { v: 2, l: '增值税专用发票' }]"
            :key="t.v"
            class="rounded-full px-5 py-2 text-sm font-medium transition"
            :class="type === t.v ? 'bg-brand-600 text-white' : 'bg-white text-ink-soft ring-1 ring-line hover:text-ink'"
            @click="type = t.v; load()"
          >
            {{ t.l }}
          </button>
        </div>
        <button
          class="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
          @click="openAdd"
        >
          <IconPlus :size="16" /> 新增{{ type === 1 ? '普通' : '专用' }}发票
        </button>
      </div>

      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">{{ error }}</p>

      <div v-if="loading" class="py-24 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else-if="!list.length" class="rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint">
          <IconReceipt :size="30" />
        </span>
        <p class="mt-5 text-sm text-ink-soft">还没有开票资料</p>
        <button class="mt-6 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-500" @click="openAdd">
          添加第一条
        </button>
      </div>

      <div v-else class="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-surface text-left text-xs text-ink-soft">
              <tr>
                <th class="px-5 py-3">发票抬头</th>
                <th class="px-5 py-3">统一社会信用代码</th>
                <th class="px-5 py-3">邮箱</th>
                <th class="px-5 py-3">创建时间</th>
                <th class="px-5 py-3 text-right">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <tr v-for="row in list" :key="row.id">
                <td class="px-5 py-4 font-semibold text-ink">{{ row.taitou }}</td>
                <td class="px-5 py-4 text-ink-soft">{{ row.code || '-' }}</td>
                <td class="px-5 py-4 text-ink-soft">{{ row.email }}</td>
                <td class="px-5 py-4 text-ink-faint">{{ row.ctime }}</td>
                <td class="px-5 py-4">
                  <div class="flex justify-end gap-2">
                    <button class="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-brand-600" @click="openEdit(row)">
                      <IconPencil :size="14" /> 编辑
                    </button>
                    <button class="inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-danger" @click="remove(row)">
                      <IconTrash :size="14" /> 删除
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" @click.self="showModal = false">
      <div class="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
        <div class="mb-5 flex items-center justify-between">
          <h3 class="text-lg font-bold text-ink">{{ form.id ? '编辑' : '新增' }}{{ type === 1 ? '普通' : '专用' }}发票</h3>
          <button class="text-ink-faint hover:text-ink" @click="showModal = false"><IconX :size="20" /></button>
        </div>

        <div v-if="type === 1" class="mb-4 flex gap-3">
          <button
            v-for="t in [{ v: 'enterprise', l: '企业' }, { v: 'personal', l: '个人' }]"
            :key="t.v"
            class="rounded-full px-4 py-2 text-sm font-medium"
            :class="form.vtype === t.v ? 'bg-brand-600 text-white' : 'bg-surface text-ink-soft ring-1 ring-line'"
            @click="form.vtype = t.v"
          >
            {{ t.l }}
          </button>
        </div>

        <div v-if="!(type === 1 && form.vtype === 'personal')" class="mb-4">
          <label class="mb-1 block text-xs text-ink-soft">发票抬头</label>
          <input v-model="form.title" :readonly="type === 1 && form.vtype === 'personal'" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="请输入发票抬头" />
        </div>

        <div v-if="type === 2 || form.vtype === 'enterprise'" class="mb-4">
          <label class="mb-1 block text-xs text-ink-soft">统一社会信用代码</label>
          <input v-model="form.code" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="18位统一社会信用代码" />
        </div>

        <div v-if="type === 2" class="grid grid-cols-2 gap-4">
          <div class="mb-4">
            <label class="mb-1 block text-xs text-ink-soft">公司注册地址</label>
            <input v-model="form.address" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
          </div>
          <div class="mb-4">
            <label class="mb-1 block text-xs text-ink-soft">公司电话</label>
            <input v-model="form.phone" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
          </div>
        </div>

        <div v-if="type === 2" class="grid grid-cols-2 gap-4">
          <div class="mb-4">
            <label class="mb-1 block text-xs text-ink-soft">开户银行</label>
            <input v-model="form.bank" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
          </div>
          <div class="mb-4">
            <label class="mb-1 block text-xs text-ink-soft">开户银行账号</label>
            <input v-model="form.bankAccount" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
          </div>
        </div>

        <div class="mb-4">
          <label class="mb-1 block text-xs text-ink-soft">邮箱（用于接收电子发票）</label>
          <input v-model="form.email" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="请输入邮箱" />
        </div>

        <p v-if="formError" class="mb-4 rounded-lg bg-danger/5 px-3 py-2 text-xs text-danger">{{ formError }}</p>

        <div class="flex justify-end gap-3">
          <button class="rounded-xl bg-surface px-5 py-2.5 text-sm text-ink" @click="showModal = false">取消</button>
          <button class="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-500" :disabled="saving" @click="save">
            {{ saving ? '保存中…' : '保存' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
