<template>
  <div class="cart-detail-page">
    <div class="bar">
      <div class="container bar-div">首页 &gt;&gt; {{ cartType === 2 ? '信息单' : '购物车' }}</div>
    </div>

    <div class="container ct-wrap">
      <div class="ct-main">
        <header class="ct-main__head">
          <h1 class="ct-main__ttl">
            {{ cartType === 2 ? '信息单' : '购物车' }}
            <span class="ct-count">{{ list.length }} 件商品</span>
          </h1>
          <div class="ct-main__acts">
            <label v-if="list.length" class="ct-checkall">
              <input v-model="all" type="checkbox" />
              <span>全选</span>
            </label>
            <button v-if="selected.length" class="ct-batch" type="button" @click="batchRemove">
              删除选中（{{ selected.length }}）
            </button>
            <NuxtLink class="ct-continue" to="/cate/cates">继续购物</NuxtLink>
          </div>
        </header>

        <ul v-if="list.length" class="ct-list">
          <li v-for="c in list" :key="c.id" class="ct-card">
            <label class="ct-card__check">
              <input v-model="selected" type="checkbox" :value="c.id" />
            </label>

            <NuxtLink class="ct-card__pic" :to="`/goods/${c.goods_id}`">
              <img v-if="picOf(c)" :src="picOf(c)" :alt="c.title" @error="markFail(c.id)" />
              <span v-else class="ct-card__ph">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" /></svg>
              </span>
            </NuxtLink>

            <div class="ct-card__info">
              <NuxtLink class="ct-card__name" :to="`/goods/${c.goods_id}`" :title="c.title">{{ c.title }}</NuxtLink>
              <div class="ct-card__meta">
                <span class="ct-sku sku">{{ c.sku || '—' }}</span>
                <button v-if="c.sku" class="ct-copy" type="button" :title="copied === c.sku ? '已复制' : '复制料号'" @click="copySku(c.sku)">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M15 9V5.8A1.8 1.8 0 0 0 13.2 4H5.8A1.8 1.8 0 0 0 4 5.8v7.4A1.8 1.8 0 0 0 5.8 15H9" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
                  <span class="ct-copy__tip" :class="{ 'is-show': copied === c.sku }">复制成功</span>
                </button>
                <span v-if="c.pin" class="ct-tag">{{ c.pin }}</span>
                <span v-if="c.rule_text" class="ct-tag">{{ c.rule_text }}</span>
              </div>
            </div>

            <div class="ct-card__price">
              <span class="ct-price"><i>¥</i>{{ money(c.price) }}</span>
              <span class="ct-price__label">单价</span>
            </div>

            <div class="ct-card__qty">
              <div v-if="cartType === 1" class="ct-step">
                <button type="button" aria-label="减少" @click="changeNum(c, -1)">−</button>
                <input type="number" :value="c.goods_num" @change="onNumInput(c, $event)" />
                <button type="button" aria-label="增加" @click="changeNum(c, 1)">+</button>
              </div>
              <span v-else class="ct-qty-ro num">{{ c.goods_num }}</span>
            </div>

            <div class="ct-card__total">
              <span class="ct-total num">¥{{ money(Number(c.price) * c.goods_num) }}</span>
            </div>

            <button class="ct-card__del" type="button" title="删除" @click="remove(c)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V5.4A1.4 1.4 0 0 1 11.4 4h1.2A1.4 1.4 0 0 1 14 5.4V7M7.5 7l.8 11.2A1.6 1.6 0 0 0 9.9 19.7h4.2a1.6 1.6 0 0 0 1.6-1.5L16.5 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
              <span class="ct-card__del-tip">删除</span>
            </button>
          </li>
        </ul>

        <div v-else class="ct-empty">
          <span class="ct-empty__ico">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /><circle cx="10" cy="20" r="1.4" fill="currentColor" /><circle cx="17.5" cy="20" r="1.4" fill="currentColor" /></svg>
          </span>
          <p>{{ cartType === 2 ? '信息单为空' : '购物车为空' }}</p>
          <NuxtLink class="ct-empty__btn" to="/cate/cates">去选购商品</NuxtLink>
        </div>
      </div>

      <aside v-if="cartType === 1" class="ct-side">
        <h2 class="ct-side__ttl">结算信息</h2>
        <div class="ct-side__row">
          <span class="ct-side__label">已选件数</span>
          <b class="ct-side__val num">{{ selectedCount }}</b>
        </div>
        <div class="ct-side__row">
          <span class="ct-side__label">累计金额</span>
          <b class="ct-side__amount num"><i>¥</i>{{ selectedTotal }}</b>
        </div>
        <button class="ct-side__btn" type="button" :disabled="!selected.length" @click="checkout">
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7" /><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" /></svg>
          安全结算
        </button>
        <p class="ct-side__note">已选 {{ selected.length }} / {{ list.length }} 件商品</p>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('cart')
import { firstImage, money } from '~/composables/useApi'
definePageMeta({ middleware: 'auth' })
const route = useRoute()
const cartType = computed(() => Number(route.query.type || 1))
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()
const checkoutState = useState<any>('checkout', () => null)

const list = ref<any[]>([])
const selected = ref<number[]>([])
const failMap = ref<Record<number, boolean>>({})
const copied = ref<string>('')
let copyTimer: ReturnType<typeof setTimeout> | null = null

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

function picOf(c: any): string {
  if (failMap.value[c.id]) return ''
  return firstImage(c.images) || ''
}
function markFail(id: number) {
  failMap.value[id] = true
}
async function copySku(sku: string) {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(String(sku))
    copied.value = sku
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = ''), 1600)
  } catch {
    /* ignore */
  }
}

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
onMounted(() => {
  /* SSR 首屏渲染的图片若在 hydration 前已加载失败，error 事件不会被 Vue 捕获 */
  const sweep = () => {
    list.value.forEach((c, i) => {
      const el = document.querySelectorAll<HTMLImageElement>('.ct-card__pic img')[i]
      if (el && el.complete && el.naturalWidth === 0) markFail(c.id)
    })
  }
  sweep()
  setTimeout(sweep, 1500)
  setTimeout(sweep, 4000)
})
</script>

<style scoped>
.cart-detail-page {
  padding-bottom: 40px;
}
.ct-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 20px;
  align-items: start;
  margin-top: 18px;
}
.ct-main {
  min-width: 0;
}

/* ---------- 顶部标题 ---------- */
.ct-main__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
  margin-bottom: 16px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.ct-main__ttl {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  color: var(--c-ink-2);
  font-size: 20px;
  font-weight: 700;
}
.ct-count {
  padding: 2px 10px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 12px;
  font-weight: 500;
}
.ct-main__acts {
  display: flex;
  align-items: center;
  gap: 16px;
}
.ct-checkall {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-muted);
  font-size: 13.5px;
  cursor: pointer;
}
.ct-batch {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--c-hot);
  font-size: 13.5px;
  cursor: pointer;
}
.ct-batch:hover {
  text-decoration: underline;
}
.ct-continue {
  color: var(--c-accent);
  font-size: 13.5px;
  text-decoration: none;
}
.ct-continue:hover {
  text-decoration: underline;
}

/* ---------- 商品卡片 ---------- */
.ct-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.ct-card {
  display: grid;
  grid-template-columns: 24px 80px minmax(0, 1fr) 96px 116px 108px 44px;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  margin-bottom: 12px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  transition: box-shadow 0.24s ease, transform 0.24s ease;
}
.ct-card:hover {
  box-shadow: 0 8px 26px rgba(0, 0, 0, 0.06);
  transform: translateY(-2px);
}
.ct-card__check {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.ct-card__pic {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  overflow: hidden;
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.ct-card__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ct-card__ph {
  display: inline-flex;
  width: 34px;
  height: 34px;
  color: var(--c-line);
}
.ct-card__ph svg {
  width: 100%;
  height: 100%;
}
.ct-card__info {
  min-width: 0;
}
.ct-card__name {
  display: -webkit-box;
  overflow: hidden;
  margin-bottom: 8px;
  color: var(--c-ink-2);
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.45;
  text-decoration: none;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
.ct-card__name:hover {
  color: var(--c-accent);
}
.ct-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ct-sku {
  font-size: 12.5px;
}
.ct-copy {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: var(--r-xs);
  background: transparent;
  color: var(--c-line);
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-copy svg {
  width: 13px;
  height: 13px;
}
.ct-copy:hover {
  background: var(--c-line);
  color: var(--c-muted);
}
.ct-copy__tip {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  padding: 2px 8px;
  border-radius: var(--r-xs);
  background: rgba(15, 23, 42, 0.88);
  color: #fff;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, 4px);
  pointer-events: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-copy__tip.is-show {
  opacity: 1;
  transform: translate(-50%, 0);
}
.ct-tag {
  padding: 1px 8px;
  border-radius: var(--r-xs);
  background: var(--c-line-2);
  color: var(--c-label);
  font-size: 11.5px;
}
.ct-card__price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
.ct-price {
  color: var(--c-price);
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.ct-price i {
  margin-right: 1px;
  font-size: 11px;
  font-style: normal;
  font-weight: 600;
}
.ct-price__label {
  color: var(--c-label);
  font-size: 11px;
}
.ct-card__qty {
  display: flex;
  justify-content: flex-end;
}
.ct-step {
  display: inline-flex;
  align-items: center;
  height: 34px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  overflow: hidden;
}
.ct-step button {
  width: 32px;
  height: 100%;
  border: 0;
  background: transparent;
  color: var(--c-muted);
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-step button:hover {
  background: var(--c-line-2);
  color: var(--c-accent);
}
.ct-step input {
  width: 46px;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--c-ink-2);
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  font-variant-numeric: tabular-nums;
  -moz-appearance: textfield;
  appearance: textfield;
}
.ct-step input::-webkit-outer-spin-button,
.ct-step input::-webkit-inner-spin-button {
  margin: 0;
  -webkit-appearance: none;
}
.ct-qty-ro {
  color: var(--c-muted);
  font-size: 14px;
}
.ct-card__total {
  text-align: right;
}
.ct-total {
  color: var(--c-ink-2);
  font-size: 16px;
  font-weight: 700;
}
.ct-card__del {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--r-sm);
  background: transparent;
  color: var(--c-line);
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-card__del svg {
  width: 17px;
  height: 17px;
}
.ct-card:hover .ct-card__del {
  color: var(--c-label);
}
.ct-card__del:hover {
  background: var(--c-hot-soft);
  color: var(--c-hot);
}
.ct-card__del-tip {
  position: absolute;
  bottom: calc(100% + 6px);
  left: 50%;
  padding: 2px 8px;
  border-radius: var(--r-xs);
  background: rgba(15, 23, 42, 0.88);
  color: #fff;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, 4px);
  pointer-events: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-card__del:hover .ct-card__del-tip {
  opacity: 1;
  transform: translate(-50%, 0);
}

/* ---------- 空态 ---------- */
.ct-empty {
  padding: 80px 0;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
  text-align: center;
}
.ct-empty__ico {
  display: inline-flex;
  width: 46px;
  height: 46px;
  margin-bottom: 12px;
  color: var(--c-line);
}
.ct-empty__ico svg {
  width: 100%;
  height: 100%;
}
.ct-empty p {
  margin: 0 0 16px;
  color: var(--c-label);
  font-size: 14px;
}
.ct-empty__btn {
  display: inline-block;
  height: 38px;
  padding: 0 26px;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, #1d6fe8, var(--c-accent));
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  line-height: 38px;
  text-decoration: none;
  box-shadow: 0 6px 16px rgba(0, 148, 232, 0.28);
}

/* ---------- 结算舱 ---------- */
.ct-side {
  position: sticky;
  top: 20px;
  padding: 22px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.ct-side__ttl {
  margin: 0 0 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--c-line);
  color: var(--c-ink-2);
  font-size: 16px;
  font-weight: 700;
}
.ct-side__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
}
.ct-side__label {
  color: var(--c-label);
  font-size: 13.5px;
}
.ct-side__val {
  color: var(--c-ink-2);
  font-size: 16px;
  font-weight: 700;
}
.ct-side__amount {
  color: var(--c-price);
  font-size: 26px;
  font-weight: 700;
}
.ct-side__amount i {
  margin-right: 2px;
  font-size: 14px;
  font-style: normal;
}
.ct-side__btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  height: 48px;
  margin-top: 6px;
  border: 0;
  border-radius: var(--r-lg);
  background: linear-gradient(135deg, #1d6fe8, var(--c-accent));
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(0, 148, 232, 0.3);
  transition: var(--ease, all 0.2s ease-in-out);
}
.ct-side__btn svg {
  width: 17px;
  height: 17px;
}
.ct-side__btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(0, 148, 232, 0.4);
}
.ct-side__btn:disabled {
  background: var(--c-line);
  box-shadow: none;
  cursor: not-allowed;
}
.ct-side__note {
  margin: 12px 0 0;
  color: var(--c-label);
  font-size: 12px;
  text-align: center;
}

@media (max-width: 1400px) {
  .ct-wrap {
    grid-template-columns: minmax(0, 1fr);
  }
  .ct-side {
    position: static;
  }
}
@media (max-width: 900px) {
  .ct-card {
    grid-template-columns: 24px 64px minmax(0, 1fr) 44px;
    row-gap: 10px;
  }
  .ct-card__pic {
    width: 64px;
    height: 64px;
  }
  .ct-card__price,
  .ct-card__qty,
  .ct-card__total {
    grid-column: 3 / 4;
    align-items: flex-start;
    justify-content: flex-start;
    text-align: left;
  }
  .ct-card__del {
    grid-column: 4 / 5;
    grid-row: 1 / 2;
  }
}
</style>
