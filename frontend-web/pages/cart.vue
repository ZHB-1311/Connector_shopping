<template>
  <div class="cart-detail-page">
    <div class="bar">
      <div class="container bar-div">首页 &gt;&gt; {{ cartType === 2 ? '信息单' : '购物车' }}</div>
    </div>
    <div class="container cart-detail">
      <div class="row">
        <div class="col-lg-8" style="min-height: 400px; border: 1px solid #e2e2e2">
          <div class="row" style="border-bottom: 1px solid #e2e2e2; padding: 10px">
            <div class="col-lg-5 th-text">商品信息</div>
            <div class="col-lg-2 th-text">单价</div>
            <div class="col-lg-2 th-text">数量</div>
            <div class="col-lg-2 th-text">总价</div>
            <div class="col-lg-1 th-text">操作</div>
          </div>
          <div id="cart-list">
            <template v-if="list.length">
              <div class="row row-all" style="padding: 8px 0 6px 10px; border-bottom: 1px solid #eee">
                <input id="cartAll" v-model="all" type="checkbox" class="cart-all" />
                <label for="cartAll" style="cursor: pointer; font-weight: normal; color: #333; margin-left: 4px">全选</label>
              </div>
              <div v-for="c in list" :key="c.id" class="row row-content">
                <div class="col-lg-2 goods-info">
                  <input
                    v-model="selected"
                    type="checkbox"
                    name="cart_id"
                    class="cart-check"
                    :value="c.id"
                    :data-id="c.id"
                    :data-price="c.price"
                    :data-num="c.goods_num"
                    :data-pin="c.pin"
                    :data-rule="c.rule_id"
                    :data-goods="c.goods_id"
                  />
                  <NuxtLink target="_blank" :to="`/goods/${c.goods_id}`">
                    <img :src="firstImage(c.images)" style="height: 80px; width: auto" />
                  </NuxtLink>
                </div>
                <div class="col-lg-3" style="height: 90px">
                  <p class="cart-title">{{ c.title }}<br />{{ c.sku }}</p>
                  <p class="cart-rule">{{ c.rule_text }}</p>
                </div>
                <div class="col-lg-2 cart-price">￥ {{ money(c.price) }}</div>
                <div class="col-lg-2" style="height: 80px; color: #5a5a5a">
                  <ul v-if="cartType === 1" class="count">
                    <li>
                      <span class="num-jian" :data-id="c.id" @click="changeNum(c, -1)">-</span>
                    </li>
                    <li>
                      <input
                        type="number"
                        class="input-num"
                        :data-id="c.id"
                        :value="c.goods_num"
                        @change="onNumInput(c, $event)"
                      />
                    </li>
                    <li>
                      <span class="num-jia" :data-id="c.id" @click="changeNum(c, 1)">+</span>
                    </li>
                  </ul>
                  <span v-else style="line-height: 80px">{{ c.goods_num }}</span>
                </div>
                <div class="col-lg-2 total_amount cart-list-total">
                  ￥ {{ money(Number(c.price) * c.goods_num) }}
                </div>
                <div class="col-lg-1 cart-rm" @click="remove(c)">删除</div>
              </div>
              <div class="bnt-type" @click="batchRemove">删除</div>
            </template>
            <div v-else class="empty-cart">购物车为空</div>
          </div>
        </div>
        <div v-if="cartType === 1" class="col-lg-3 info-box">
          <h4 style="font-size: 20px">结算信息</h4>
          <div class="row" style="margin-top: 30px">
            <div class="col-lg-5 th-text">已选件数</div>
            <div class="col-lg-7 th-text total-number">{{ selectedCount }}</div>
          </div>
          <div class="row" style="margin-top: 20px; height: 40px">
            <div class="col-lg-5 th-text" style="margin-top: 5px">累计金额</div>
            <div class="col-lg-7 th-text total-amount">￥{{ selectedTotal }}</div>
          </div>
          <div class="settlement" id="setBuy" @click="checkout">立即结算</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('cart')
definePageMeta({ middleware: 'auth' })
const route = useRoute()
const cartType = computed(() => Number(route.query.type || 1))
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

const selectedRows = computed(() => list.value.filter((c) => selected.value.includes(c.id)))
const selectedCount = computed(() => selectedRows.value.reduce((s, c) => s + Number(c.goods_num || 0), 0))
const selectedTotal = computed(() =>
  selectedRows.value.reduce((s, c) => s + Number(c.price) * Number(c.goods_num || 0), 0).toFixed(2)
)

async function load() {
  if (!loggedIn.value) return
  try {
    const d = await apiGet<any>('/api/cart/list', { limit: 100, type: cartType.value })
    const p = d.list || d
    list.value = p?.data || []
  } catch {
    list.value = []
  }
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
async function batchRemove() {
  if (!selected.value.length) return
  if (!confirm('确认删除选中的商品？')) return
  try {
    for (const id of [...selected.value]) {
      await apiGet('/api/cart/remove', { id })
    }
    list.value = list.value.filter((x) => !selected.value.includes(x.id))
    selected.value = []
    await refreshCart()
  } catch (e: any) {
    alert(e?.message || '删除失败')
  }
}
async function checkout() {
  const items = selectedRows.value.map((c) => ({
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
  if (!items.length) return
  checkoutState.value = items
  await navigateTo('/order')
}

useHead({ title: '购物车 - 电子元器件之家' })
onMounted(load)
</script>
