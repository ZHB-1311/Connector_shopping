<template>
  <div class="cart-page">
    <section class="section">
      <h2 class="section-title">购物车</h2>
      <div v-if="list.length">
        <table class="tbl">
          <thead>
            <tr>
              <th style="width:40px"><input type="checkbox" :checked="allChecked" @change="toggleAll" /></th>
              <th>商品</th>
              <th style="width:110px">单价</th>
              <th style="width:140px">数量</th>
              <th style="width:110px">小计</th>
              <th style="width:80px">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in list" :key="c.id">
              <td><input v-model="selected" type="checkbox" :value="c.id" /></td>
              <td class="gcell">
                <img :src="firstImage(c.images)" alt="" />
                <div>
                  <NuxtLink :to="`/goods/${c.goods_id}`" class="g-name">{{ c.title }}</NuxtLink>
                  <div class="muted">{{ c.sku }}</div>
                </div>
              </td>
              <td class="price">¥{{ c.price }}</td>
              <td>
                <div class="qty">
                  <button @click="changeNum(c, -1)">-</button>
                  <input :value="c.goods_num" @change="onNumInput(c, $event)" />
                  <button @click="changeNum(c, 1)">+</button>
                </div>
              </td>
              <td class="price">¥{{ (c.price * c.goods_num).toFixed(2) }}</td>
              <td><a href="javascript:;" class="del" @click="remove(c)">删除</a></td>
            </tr>
          </tbody>
        </table>

        <div class="foot-bar">
          <label><input v-model="all" type="checkbox" /> 全选</label>
          <span>已选 {{ selected.length }} 件，合计 <b class="price">¥{{ selectedTotal }}</b></span>
          <button class="btn btn-primary" :disabled="!selected.length" @click="checkout">去结算</button>
        </div>
      </div>
      <div v-else class="empty">
        购物车是空的
        <NuxtLink to="/" class="btn">去逛逛</NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()
const checkoutState = useState<any>('checkout', () => null)

const list = ref<any[]>([])
const selected = ref<number[]>([])
const all = computed({
  get: () => list.value.length > 0 && selected.value.length === list.value.length,
  set: (v: boolean) => {
    selected.value = v ? list.value.map((c) => c.id) : []
  }
})
const allChecked = computed(() => all.value)

const selectedTotal = computed(() =>
  list.value
    .filter((c) => selected.value.includes(c.id))
    .reduce((s, c) => s + Number(c.price) * c.goods_num, 0)
    .toFixed(2)
)

async function load() {
  if (!loggedIn.value) return
  try {
    const d = await apiGet<any>('/api/cart/list', { limit: 100 })
    const p = d.list || d
    list.value = p?.data || []
  } catch {
    list.value = []
  }
}

function toggleAll(e: any) {
  selected.value = e.target.checked ? list.value.map((c) => c.id) : []
}
async function changeNum(c: any, delta: number) {
  const num = Math.max(1, c.goods_num + delta)
  c.goods_num = num
  try {
    await apiPost('/api/cart/changeNum', { id: c.id, num })
    await refreshCart()
  } catch (e: any) {
    alert(e?.message || '更新失败')
  }
}
async function onNumInput(c: any, e: any) {
  const num = Math.max(1, Number(e.target.value) || 1)
  c.goods_num = num
  try {
    await apiPost('/api/cart/changeNum', { id: c.id, num })
    await refreshCart()
  } catch {
    /* ignore */
  }
}
async function remove(c: any) {
  try {
    await apiGet('/api/cart/remove', { id: c.id })
    list.value = list.value.filter((x) => x.id !== c.id)
    selected.value = selected.value.filter((x) => x !== c.id)
    await refreshCart()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
async function checkout() {
  const items = list.value
    .filter((c) => selected.value.includes(c.id))
    .map((c) => ({
      id: c.goods_id,
      rule_id: c.rule_id || 0,
      num: c.goods_num,
      cart_id: c.id,
      pinname: c.pin || '',
      title: c.title,
      image: c.images,
      sku: c.sku,
      price: c.price
    }))
  checkoutState.value = items
  await navigateTo('/order')
}

useHead({ title: '购物车 - 电子元器件之家' })
onMounted(load)
</script>

<style scoped>
.section { background: #fff; border-radius: var(--radius); padding: 18px; }
.tbl { width: 100%; border-collapse: collapse; }
.tbl th, .tbl td { border-bottom: 1px solid var(--border); padding: 12px 10px; text-align: left; }
.tbl th { background: #fafafa; }
.gcell { display: flex; align-items: center; gap: 12px; }
.gcell img { width: 60px; height: 60px; object-fit: contain; border: 1px solid var(--border); border-radius: 4px; }
.g-name { font-size: 13px; }
.qty { display: inline-flex; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.qty button { width: 30px; height: 30px; border: none; background: #fafafa; cursor: pointer; }
.qty input { width: 46px; height: 30px; border: none; border-left: 1px solid var(--border); border-right: 1px solid var(--border); text-align: center; outline: none; }
.del { color: var(--primary); }
.foot-bar { display: flex; align-items: center; gap: 20px; padding-top: 16px; }
.foot-bar .btn { margin-left: auto; }
.empty { text-align: center; color: var(--text-3); padding: 60px 0; display: flex; flex-direction: column; align-items: center; gap: 14px; }
</style>
