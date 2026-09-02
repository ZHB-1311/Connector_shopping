<script setup>
// 报价单详情
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '../../api'
import PageHeader from '../../components/ui/PageHeader.vue'

const route = useRoute()
const quotation = ref({})
const products = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = await api.get('/user.quotation/detail', { id: route.params.id })
    quotation.value = d.info || {}
    products.value = (quotation.value.products || []).map((p) => ({
      ...p,
      amount: p.amount ?? Number(p.quantity) * Number(p.unit_price),
    }))
  } catch (e) {
    error.value = e.message
  }
  loading.value = false
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      :title="`报价单 ${quotation.quotation_no || route.params.id}`"
      :crumbs="[{ label: '首页', to: '/' }, { label: '报价单', to: '/quotation' }, { label: '详情' }]"
    />

    <div class="container-px py-12">
      <p v-if="error" class="rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20">{{ error }}</p>
      <div v-if="loading" class="py-20 text-center text-sm text-ink-faint">加载中…</div>

      <div v-else class="space-y-6">
        <div class="grid gap-4 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:grid-cols-3">
          <div v-for="(v, k) in {
            供应商: quotation.supplier_name, 联系人: quotation.supplier_contact,
            电话: quotation.supplier_phone, 邮箱: quotation.supplier_email,
            含税: quotation.tax_included ? '是' : '否', 含运费: quotation.freight_included ? '是' : '否',
            付款条件: quotation.payment_terms, 有效期至: quotation.valid_until,
            交货天数: quotation.delivery_days, 备注: quotation.remarks,
          }" :key="k" class="text-sm">
            <p class="text-xs text-ink-faint">{{ k }}</p>
            <p class="mt-1 text-ink">{{ v || '-' }}</p>
          </div>
        </div>

        <div v-if="products.length" class="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-surface text-left text-xs text-ink-soft">
                <tr>
                  <th class="px-4 py-3">产品</th>
                  <th class="px-4 py-3">分类</th>
                  <th class="px-4 py-3">单位</th>
                  <th class="px-4 py-3 text-right">数量</th>
                  <th class="px-4 py-3 text-right">单价</th>
                  <th class="px-4 py-3 text-right">金额</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-line">
                <tr v-for="(p, i) in products" :key="i">
                  <td class="px-4 py-3 text-ink">{{ p.product_name }}</td>
                  <td class="px-4 py-3 text-ink-soft">{{ p.category_name }}</td>
                  <td class="px-4 py-3 text-ink-soft">{{ p.unit }}</td>
                  <td class="px-4 py-3 text-right">{{ p.quantity }}</td>
                  <td class="px-4 py-3 text-right">¥{{ Number(p.unit_price).toFixed(2) }}</td>
                  <td class="px-4 py-3 text-right font-semibold text-ink">¥{{ Number(p.amount).toFixed(2) }}</td>
                </tr>
              </tbody>
              <tfoot class="bg-surface">
                <tr>
                  <td colspan="5" class="px-4 py-3 text-right text-sm text-ink-soft">合计</td>
                  <td class="px-4 py-3 text-right font-bold text-danger">¥{{ Number(quotation.total_amount).toFixed(2) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div v-if="quotation.attachments && quotation.attachments.length" class="rounded-3xl bg-white p-6 shadow-card ring-1 ring-line">
          <p class="mb-3 text-sm font-semibold text-ink">附件</p>
          <a
            v-for="(a, i) in quotation.attachments"
            :key="i"
            :href="a.url || a.path"
            target="_blank"
            class="mr-3 inline-block rounded-lg bg-surface px-3 py-2 text-xs text-brand-600 hover:bg-surface-strong"
          >
            {{ a.name || a.original_name }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
