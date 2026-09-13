<template>
  <div class="bom-page">
    <section class="section">
      <h2 class="section-title">BOM 配单</h2>
      <form class="bom-form" @submit.prevent="loadBom">
        <input v-model.trim="bomCode" type="text" placeholder="请输入 BOM 编号" />
        <button class="btn btn-primary" type="submit">查询</button>
      </form>
      <p v-if="error" class="error">{{ error }}</p>
    </section>

    <section v-if="list.length" class="section">
      <div class="summary">
        共 {{ total }} 行，已匹配 <b class="price">{{ matched }}</b>，未匹配 {{ unmatched }}
        <button class="btn btn-primary" :disabled="!selected.length" @click="addSelected">批量加入购物车</button>
      </div>
      <table class="tbl">
        <thead>
          <tr>
            <th style="width:40px"><input type="checkbox" :checked="allChecked" @change="toggleAll" /></th>
            <th>型号 / 名称</th>
            <th>品牌</th>
            <th>数量</th>
            <th>单价</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(r, i) in list" :key="i">
            <td><input v-model="selected" type="checkbox" :value="gid(r)" :disabled="!gid(r)" /></td>
            <td>{{ r.name || r.productname || r.model || r.sku }}</td>
            <td>{{ r.brand || '-' }}</td>
            <td>{{ r.num || r.buynum || 1 }}</td>
            <td>{{ r.price || '-' }}</td>
            <td>
              <NuxtLink v-if="gid(r)" :to="`/goods/${gid(r)}`" class="btn">查看</NuxtLink>
              <span v-else class="muted">未匹配</span>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const bomCode = ref(String(route.query.bom || ''))
const list = ref<any[]>([])
const total = ref(0)
const matched = ref(0)
const unmatched = ref(0)
const selected = ref<number[]>([])
const error = ref('')

function gid(r: any) {
  return Number(r.pid || r.goods_id || r.id || 0)
}
const allChecked = computed(() => selected.value.length > 0 && selected.value.length === list.value.filter((r) => gid(r)).length)
function toggleAll(e: any) {
  selected.value = e.target.checked ? list.value.map(gid).filter(Boolean) : []
}

async function loadBom() {
  error.value = ''
  if (!bomCode.value) return
  router.replace({ query: { bom: bomCode.value } })
  try {
    const d = await apiGet<any>('/api/webBom/detail', { bom: bomCode.value })
    list.value = d.list || []
    total.value = d.tcount || list.value.length
    matched.value = d.count || 0
    unmatched.value = d.nocount || 0
  } catch (e: any) {
    error.value = e?.message || '查询失败'
    list.value = []
  }
}

async function addSelected() {
  if (!loggedIn.value) return navigateTo('/login?redirect=' + encodeURIComponent(route.fullPath))
  try {
    await apiPost('/api/webBom/addCart', { pid: selected.value, num: selected.value.map(() => 1) })
    await refreshCart()
    alert('已加入购物车')
  } catch (e: any) {
    alert(e?.message || '加入失败')
  }
}

useHead({ title: 'BOM配单 - 电子元器件之家' })
if (bomCode.value) await loadBom()
</script>

<style scoped>
.bom-form { display: flex; gap: 10px; max-width: 480px; }
.bom-form input { flex: 1; height: 40px; padding: 0 12px; border: 1px solid var(--border); border-radius: var(--radius); outline: none; }
.error { color: var(--primary); margin-top: 10px; }
.summary { display: flex; align-items: center; gap: 16px; margin-bottom: 14px; }
.summary .btn { margin-left: auto; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border: 1px solid var(--border); padding: 8px 12px; text-align: left; }
.tbl th { background: #fafafa; }
</style>
