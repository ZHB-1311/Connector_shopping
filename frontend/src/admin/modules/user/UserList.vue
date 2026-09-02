<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
      <div class="flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white">
        <IconSearch :size="15" class="text-ink-faint" />
        <input v-model="kw" @keyup.enter="load(1)" type="text" placeholder="手机号 / 昵称"
          class="h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint" />
      </div>
      <select v-model="groupId" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
        <option value="">全部分组</option>
        <option v-for="g in groups" :key="g.id" :value="g.id">{{ g.name }}</option>
      </select>
      <select v-model="vipLevel" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
        <option value="">全部等级</option>
        <option v-for="l in levels" :key="l.id" :value="l.id">{{ l.name }}</option>
      </select>
      <select v-model="labelId" @change="load(1)" class="h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none">
        <option value="">全部标签</option>
        <option v-for="l in labels" :key="l.id" :value="l.id">{{ l.name }}</option>
      </select>
      <input v-model="spendMin" type="number" placeholder="消费≥" class="h-9 w-20 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none" />
      <input v-model="spendMax" type="number" placeholder="消费≤" class="h-9 w-20 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none" />
      <input type="date" v-model="regStart" class="h-9 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none" />
      <span class="text-xs text-ink-faint">至</span>
      <input type="date" v-model="regEnd" class="h-9 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none" />
      <button @click="load(1)" class="rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95">查询</button>
      <button @click="reset" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-all hover:text-brand-600">重置</button>
      <button @click="openEdit(null)" class="ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20">新增用户</button>
    </div>

    <div class="overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
      <table class="w-full text-sm">
        <thead>
          <tr class="bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <th class="px-4 py-3.5 font-medium">ID</th>
            <th class="px-4 py-3.5 font-medium">昵称</th>
            <th class="px-4 py-3.5 font-medium">手机号</th>
            <th class="px-4 py-3.5 font-medium">分组</th>
            <th class="px-4 py-3.5 font-medium">余额</th>
            <th class="px-4 py-3.5 font-medium">积分</th>
            <th class="px-4 py-3.5 font-medium">消费金额</th>
            <th class="px-4 py-3.5 font-medium">成交次数</th>
            <th class="px-4 py-3.5 font-medium">状态</th>
            <th class="px-4 py-3.5 font-medium">注册时间</th>
            <th class="px-4 py-3.5 font-medium">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in rows" :key="u.id" class="border-t border-line transition-colors hover:bg-surface-2/40">
            <td class="px-4 py-3 text-ink-faint">{{ u.id }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <img v-if="u.avatar" :src="imgUrl(u.avatar)" class="h-8 w-8 rounded-full object-cover ring-1 ring-line" />
                <span class="text-ink">{{ u.nickname }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-ink-soft">{{ u.phone }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ u.groupV2 && u.groupV2.name }}</td>
            <td class="px-4 py-3 font-semibold text-brand-600">¥{{ Number(u.balance || 0).toFixed(2) }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ u.integral }}</td>
            <td class="px-4 py-3 text-ink-soft">¥{{ Number(u.total_spend || 0).toFixed(2) }}</td>
            <td class="px-4 py-3 text-ink-soft">{{ u.total_times }}</td>
            <td class="px-4 py-3"><span class="inline-flex items-center gap-1 rounded-lg bg-success/10 px-2.5 py-1 text-xs font-medium text-success">正常</span></td>
            <td class="px-4 py-3 text-xs text-ink-faint">{{ u.register_time }}</td>
            <td class="px-4 py-3">
              <div class="flex gap-2">
                <button @click="openEdit(u)" class="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100">编辑</button>
                <button @click="editBalance(u)" class="rounded-lg bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20">调整余额</button>
              </div>
            </td>
          </tr>
          <tr v-if="!rows.length">            <td colspan="11" class="px-4 py-16 text-center text-sm text-ink-faint">暂无用户</td></tr>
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
        <h3 class="text-lg font-bold text-ink">{{ form.id ? '编辑用户' : '新增用户' }}</h3>
        <div class="mt-4 space-y-3">
          <label class="block text-sm text-ink-soft">昵称<input v-model="form.nickname" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label class="block text-sm text-ink-soft">手机号<input v-model="form.phone" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label v-if="!form.id" class="block text-sm text-ink-soft">密码<input v-model="form.password" type="password" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
          <label class="block text-sm text-ink-soft">真实姓名<input v-model="form.real_name" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="save" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">保存</button>
          <button @click="modal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>

    <div v-if="moneyModal" class="fixed inset-0 z-50 flex items-center justify-center" @click.self="moneyModal = false">
      <div class="absolute inset-0 bg-ink/40" />
      <div class="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift">
        <h3 class="text-lg font-bold text-ink">调整余额 - {{ curUser.nickname }}</h3>
        <div class="mt-4 space-y-3">
          <label class="block text-sm text-ink-soft">当前余额 ¥{{ Number(curUser.balance || 0).toFixed(2) }}</label>
          <label class="block text-sm text-ink-soft">类型
            <select v-model="balType" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none">
              <option value="1">增加</option>
              <option value="2">减少</option>
            </select>
          </label>
          <label class="block text-sm text-ink-soft">金额<input v-model="balAmount" type="number" class="mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400" /></label>
        </div>
        <div class="mt-6 flex gap-3">
          <button @click="saveBalance" class="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">确定</button>
          <button @click="moneyModal = false" class="rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { IconSearch } from '@tabler/icons-vue'
import { adminPost } from '../../api'
import { imgUrl } from '../../../api/image'

const rows = ref([])
const lastPage = ref(1)
const page = ref(1)
const kw = ref('')
const groupId = ref('')
const groups = ref([])
const vipLevel = ref('')
const levels = ref([])
const labelId = ref('')
const labels = ref([])
const spendMin = ref('')
const spendMax = ref('')
const regStart = ref('')
const regEnd = ref('')
const modal = ref(false)
const moneyModal = ref(false)
const curUser = ref({})
const balType = ref('1')
const balAmount = ref('')
const form = reactive({ id: null, nickname: '', phone: '', password: '', real_name: '' })

async function load(p = 1) {
  page.value = p
  try {
    const param = { limit: 10, page: p }
    if (kw.value) param.phone = kw.value
    if (groupId.value) param.group_id = groupId.value
    if (vipLevel.value) param.vip_level = vipLevel.value
    if (labelId.value) param.label_id = labelId.value
    if (spendMin.value && spendMax.value) { param.start_total_spend = spendMin.value; param.end_total_spend = spendMax.value }
    if (regStart.value && regEnd.value) param.register_time = [regStart.value, regEnd.value + ' 23:59:59']
    const d = await adminPost('/user/index', param)
    rows.value = (d.list && d.list.data) || []
    lastPage.value = (d.list && d.list.last_page) || 1
    if (d.base && d.base.group) groups.value = d.base.group
    if (d.base && d.base.vip_level) levels.value = d.base.vip_level
    if (d.label) labels.value = d.label
  } catch (e) { alert(e.message) }
}

function reset() { kw.value = ''; groupId.value = ''; vipLevel.value = ''; labelId.value = ''; spendMin.value = ''; spendMax.value = ''; regStart.value = ''; regEnd.value = ''; load(1) }

function openEdit(u) {
  if (u) {
    form.id = u.id; form.nickname = u.nickname; form.phone = u.phone; form.real_name = u.real_name; form.password = ''
  } else {
    form.id = null; form.nickname = ''; form.phone = ''; form.real_name = ''; form.password = ''
  }
  modal.value = true
}

async function save() {
  const param = { nickname: form.nickname, phone: form.phone, real_name: form.real_name }
  if (form.id) param.id = form.id
  else param.password = form.password
  try {
    await adminPost('/user/' + (form.id ? 'edit' : 'add'), param)
    alert('保存成功')
    modal.value = false
    load(page.value)
  } catch (e) { alert(e.message) }
}

function editBalance(u) {
  curUser.value = u
  balType.value = '1'; balAmount.value = ''
  moneyModal.value = true
}

async function saveBalance() {
  try {
    await adminPost('/user/balance', { user_id: curUser.value.id, balance: balAmount.value, type: balType.value })
    alert('调整成功')
    moneyModal.value = false
    load(page.value)
  } catch (e) { alert(e.message) }
}

load()
</script>
