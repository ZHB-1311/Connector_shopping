<script setup>
// 新建报价单
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const router = useRouter()
const quotationNo = ref('')
const form = ref({
  qid: 0,
  quotation_no: '',
  supplier_name: '',
  supplier_contact: '',
  supplier_phone: '',
  supplier_email: '',
  tax: 1,
  freight: 0,
  payment_terms: '',
  valid_until: '',
  delivery_days: '',
  remarks: '',
  status: 1,
  save: '',
})
const products = ref([{ product_name: '', category_name: '', unit: '', quantity: 1, unit_price: 0 }])
const loading = ref(false)
const error = ref('')

function total() {
  return products.value.reduce((s, p) => s + Number(p.quantity || 0) * Number(p.unit_price || 0), 0)
}

async function loadNo() {
  try {
    quotationNo.value = await api.get('/user.quotation/no')
    form.value.quotation_no = quotationNo.value
  } catch (e) { /* ignore */ }
}

function addRow() {
  products.value.push({ product_name: '', category_name: '', unit: '', quantity: 1, unit_price: 0 })
}
function removeRow(i) {
  if (products.value.length > 1) products.value.splice(i, 1)
}

async function submit(save) {
  error.value = ''
  form.value.save = save
  const payload = {
    ...form.value,
    products: products.value.filter((p) => p.product_name),
    tax_included: form.value.tax,
    freight_included: form.value.freight,
  }
  loading.value = true
  try {
    const res = await fetch('/api/user.quotation/save', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + (localStorage.getItem('token') || ''),
      },
      body: JSON.stringify(payload),
    })
    const j = await res.json()
    if (j.code === 0) {
      router.push('/quotation')
    } else {
      error.value = j.msg || '保存失败'
    }
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

onMounted(loadNo)
</script>

<template>
  <div>
    <PageHeader
      title="新建报价单"
      :desc="`报价单号 ${quotationNo || '-'}`"
      :crumbs="[{ label: '首页', to: '/' }, { label: '报价单', to: '/quotation' }, { label: '新建' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">{{ error }}</p>

      <div class="grid gap-6 lg:grid-cols-2">
        <div class="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
          <h3 class="mb-4 text-base font-bold text-ink">供应商信息</h3>
          <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2">
              <label class="mb-1 block text-xs text-ink-soft">供应商名称</label>
              <input v-model="form.supplier_name" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-ink-soft">联系人</label>
              <input v-model="form.supplier_contact" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-ink-soft">电话</label>
              <input v-model="form.supplier_phone" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
            </div>
            <div class="col-span-2">
              <label class="mb-1 block text-xs text-ink-soft">邮箱</label>
              <input v-model="form.supplier_email" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-ink-soft">付款条件</label>
              <input v-model="form.payment_terms" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="如 月结30天" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-ink-soft">有效期至</label>
              <input v-model="form.valid_until" type="date" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
            </div>
            <div>
              <label class="mb-1 block text-xs text-ink-soft">交货天数</label>
              <input v-model="form.delivery_days" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" placeholder="如 7 天" />
            </div>
            <div class="col-span-2">
              <label class="mb-1 block text-xs text-ink-soft">采购单号 (qid)</label>
              <input v-model.number="form.qid" type="number" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400" />
            </div>
            <label class="flex items-center gap-2 text-sm text-ink">
              <input v-model.number="form.tax" type="checkbox" :true-value="1" :false-value="0" /> 含税
            </label>
            <label class="flex items-center gap-2 text-sm text-ink">
              <input v-model.number="form.freight" type="checkbox" :true-value="1" :false-value="0" /> 含运费
            </label>
            <div class="col-span-2">
              <label class="mb-1 block text-xs text-ink-soft">备注</label>
              <textarea v-model="form.remarks" rows="2" class="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"></textarea>
            </div>
          </div>
        </div>

        <div class="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-base font-bold text-ink">产品明细</h3>
            <button class="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700" @click="addRow">+ 添加产品</button>
          </div>
          <div v-for="(p, i) in products" :key="i" class="mb-3 grid grid-cols-6 gap-2">
            <input v-model="p.product_name" class="col-span-2 rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400" placeholder="产品名" />
            <input v-model="p.category_name" class="rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400" placeholder="分类" />
            <input v-model="p.unit" class="rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400" placeholder="单位" />
            <input v-model.number="p.quantity" type="number" min="1" class="rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400" />
            <div class="col-span-2 flex gap-2">
              <input v-model.number="p.unit_price" type="number" min="0" step="0.01" class="w-full rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400" placeholder="单价" />
              <button class="shrink-0 text-xs text-ink-faint hover:text-danger" @click="removeRow(i)">×</button>
            </div>
          </div>
          <div class="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span class="text-sm text-ink-soft">合计</span>
            <span class="text-xl font-bold text-danger">¥{{ total().toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <div class="mt-6 flex justify-end gap-3">
        <RouterLink to="/quotation" class="rounded-xl bg-surface px-5 py-2.5 text-sm text-ink">取消</RouterLink>
        <button class="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700" :disabled="loading" @click="submit(1)">
          提交报价
        </button>
      </div>
    </div>
  </div>
</template>
