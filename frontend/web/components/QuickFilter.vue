<template>
  <Teleport to="body">
    <div v-if="open" class="qf-mask" @click.self="close">
      <div class="qf" role="dialog" aria-modal="true" aria-label="快速筛选">
        <header class="qf__head">
          <h3 class="qf__title">{{ title }}</h3>
          <div class="qf__tools">
            <span class="qf__tools-label">展示方式：</span>
            <div class="qf__seg" role="group" aria-label="展示方式">
              <button type="button" class="qf__seg-btn" :class="{ 'is-on': mode === 'scroll' }" @click="mode = 'scroll'">滚动</button>
              <button type="button" class="qf__seg-btn" :class="{ 'is-on': mode === 'stack' }" @click="mode = 'stack'">堆叠</button>
            </div>
            <button type="button" class="qf__close" aria-label="关闭" @click="close">×</button>
          </div>
        </header>

        <!-- 卡片带：每个筛选项一张卡，「更多」把该筛选项放大到整条（定位到该筛选项） -->
        <div ref="stripRef" class="qf__strip" :class="{ 'is-stack': mode === 'stack', 'is-focused': !!focusKey }">
          <section
            v-for="t in cards"
            :key="t.key"
            :ref="(el) => setCardRef(t.key, el)"
            class="qf-card"
            :class="{ 'is-focus': focusKey === t.key, 'is-picked': countOf(t) > 0 }"
          >
            <header class="qf-card__head">
              <strong class="qf-card__title">{{ t.title }}</strong>
              <button type="button" class="qf-card__more" @click="toggleFocus(t)">
                {{ focusKey === t.key ? '收起' : '更多' }}
              </button>
            </header>

            <label class="qf-card__search">
              <input v-model="kw[t.key]" type="text" placeholder="搜索筛选条件">
            </label>

            <div class="qf-card__list" :class="{ 'is-focus': focusKey === t.key }">
              <button
                v-for="o in shownValues(t)"
                :key="o.id"
                type="button"
                class="qf-card__opt"
                :class="{ 'is-on': o.on, 'is-off': o.off }"
                :title="o.label"
                @click="pick(t, o)"
              >
                <span class="qf-card__opt-name">{{ o.label }}</span>
                <em v-if="o.count != null" class="qf-card__opt-count">{{ o.count }}</em>
              </button>
              <p v-if="!shownValues(t).length" class="qf-card__empty">没有匹配的选项</p>
            </div>

            <button v-if="countOf(t)" type="button" class="qf-card__reset" @click="resetCard(t)">重置</button>
          </section>
        </div>

        <footer class="qf__foot">
          <label class="qf__check"><input v-model="hideOff" type="checkbox">隐藏不可选项</label>
          <button type="button" class="qf__btn" @click="resetAll">重置全部</button>
          <button type="button" class="qf__btn qf__btn--primary" @click="apply">应用筛选</button>
          <span class="qf__count">应用筛选结果数：<b>{{ countLoading ? '…' : (resultCount == null ? '-' : resultCount) }}</b></span>
        </footer>

        <div v-if="chips.length" class="qf__chips">
          <span v-for="c in chips" :key="c.key" class="qf-chip">
            {{ c.label }}<em @click="removeChip(c)">×</em>
          </span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
interface AttrValue { id: number | string; value: string; count?: number }
interface AttrItem { id: number | string; title: string; values: AttrValue[] }
interface Card { key: string; title: string; type: 'brand' | 'shudi' | 'attr'; item?: AttrItem }
interface Opt { id: string; label: string; count: number | null; on: boolean; off: boolean }
interface Draft { attrMap: Record<string, string[]>; brandId: number; sellerId: number; shudiId: number }

const props = defineProps<{
  open: boolean
  attrs: AttrItem[]
  brands: any[]
  shudi: any[]
  selectedMap: Record<string, string[]>
  brandId: number
  // 供应商已从筛选面移除；sellerId 仅原样透传，避免「应用筛选」把 URL 上已有的 seller_id 清掉
  sellerId: number
  shudiId: number
  cateName?: string
  /** 应用当前草稿后的商品数（由页面侧 debounce 预取，-1/undefined 表示未知） */
  resultCount?: number | null
  countLoading?: boolean
}>()
const emit = defineEmits<{
  (e: 'update:open', v: boolean): void
  (e: 'apply', v: Draft): void
  (e: 'change', v: Draft): void
}>()

/* ---- 草稿（点击「应用筛选」才提交到 URL） ---- */
const draft = ref<Record<string, string[]>>({})
const draftBrand = ref(0)
const draftSeller = ref(0)
const draftShudi = ref(0)

const mode = ref<'scroll' | 'stack'>('scroll')
const focusKey = ref('')
const kw = reactive<Record<string, string>>({})
const hideOff = ref(true)

const stripRef = ref<HTMLElement | null>(null)
const cardEls: Record<string, HTMLElement | null> = {}
function setCardRef(key: string, el: any) {
  cardEls[key] = (el as HTMLElement) || null
}

const title = computed(() => props.cateName || '快速筛选')

function syncDraft() {
  const m: Record<string, string[]> = {}
  for (const [k, v] of Object.entries(props.selectedMap || {})) m[k] = [...v]
  draft.value = m
  draftBrand.value = Number(props.brandId || 0)
  draftSeller.value = Number(props.sellerId || 0)
  draftShudi.value = Number(props.shudiId || 0)
  focusKey.value = ''
  for (const k of Object.keys(kw)) delete kw[k]
}
watch(() => props.open, (v) => {
  if (!v) return
  syncDraft()
  nextTick(emitChange)
})
watch(() => props.selectedMap, () => { if (props.open) syncDraft() }, { deep: true })
/* 草稿变化 → 通知页面预取「应用筛选结果数」 */
watch([draft, draftBrand, draftShudi], () => { if (props.open) emitChange() }, { deep: true })

const cards = computed<Card[]>(() => {
  const t: Card[] = []
  if (props.brands?.length) t.push({ key: 'brand', title: '品牌', type: 'brand' })
  for (const a of props.attrs || []) t.push({ key: 'a' + a.id, title: a.title, type: 'attr', item: a })
  if (props.shudi?.length) t.push({ key: 'shudi', title: '品牌归属地', type: 'shudi' })
  return t
})

/* 各卡片已选数量（用于「重置」按钮显隐） */
function countOf(t: Card) {
  if (t.type === 'brand') return draftBrand.value ? 1 : 0
  if (t.type === 'shudi') return draftShudi.value ? 1 : 0
  return (draft.value[String(t.item!.id)] || []).length
}

function matchKw(key: string, label: string) {
  const k = String(kw[key] || '').trim().toLowerCase()
  return !k || String(label).toLowerCase().includes(k)
}

/* 卡片全量选项（品牌/归属地为单选；规格多选；0 商品的选项按「隐藏不可选项」处理） */
function allValues(t: Card): Opt[] {
  const out: Opt[] = []
  if (t.type === 'brand') {
    for (const b of props.brands || []) {
      const label = b.name || b.enname || ''
      if (matchKw(t.key, label)) out.push({ id: String(b.id), label, count: null, on: Number(draftBrand.value) === Number(b.id), off: false })
    }
  } else if (t.type === 'shudi') {
    for (const s of props.shudi || []) {
      const label = s.name || ''
      if (matchKw(t.key, label)) out.push({ id: String(s.id), label, count: null, on: Number(draftShudi.value) === Number(s.id), off: false })
    }
  } else if (t.item) {
    const on = new Set((draft.value[String(t.item.id)] || []).map(String))
    for (const v of t.item.values || []) {
      if (!matchKw(t.key, v.value)) continue
      const isOn = on.has(String(v.id))
      const cnt = v.count == null ? null : Number(v.count)
      const off = cnt != null && cnt <= 0 && !isOn
      if (off && hideOff.value) continue
      out.push({ id: String(v.id), label: v.value, count: cnt, on: isOn, off })
    }
  }
  return out
}

const PREVIEW = 7
/* 未展开的卡片只渲染前若干项（立创同款）；「更多」展开后铺满整条 */
function shownValues(t: Card): Opt[] {
  const all = allValues(t)
  if (focusKey.value === t.key) return all
  return all.slice(0, PREVIEW)
}

function pick(t: Card, o: Opt) {
  if (o.off) return
  if (t.type === 'attr') {
    const key = String(t.item!.id)
    const cur = new Set((draft.value[key] || []).map(String))
    if (o.on) cur.delete(o.id)
    else cur.add(o.id)
    if (cur.size) draft.value[key] = [...cur]
    else delete draft.value[key]
  } else if (t.type === 'brand') {
    draftBrand.value = Number(draftBrand.value) === Number(o.id) ? 0 : Number(o.id)
  } else if (t.type === 'shudi') {
    draftShudi.value = Number(draftShudi.value) === Number(o.id) ? 0 : Number(o.id)
  }
}

function resetCard(t: Card) {
  if (t.type === 'attr') delete draft.value[String(t.item!.id)]
  else if (t.type === 'brand') draftBrand.value = 0
  else if (t.type === 'shudi') draftShudi.value = 0
}

/* 「更多」= 定位到该筛选项：卡片放大到整条并滚动到它 */
function toggleFocus(t: Card) {
  focusKey.value = focusKey.value === t.key ? '' : t.key
  kw[t.key] = ''
  if (!focusKey.value) return
  nextTick(() => {
    cardEls[t.key]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
  })
}

interface Chip { key: string; label: string; kind: 'attr' | 'brand' | 'shudi'; id: string }
const chips = computed<Chip[]>(() => {
  const out: Chip[] = []
  if (draftBrand.value) {
    const b = (props.brands || []).find((x) => Number(x.id) === Number(draftBrand.value))
    out.push({ key: 'brand', kind: 'brand', id: String(draftBrand.value), label: `品牌=${b?.name || draftBrand.value}` })
  }
  if (draftShudi.value) {
    const s = (props.shudi || []).find((x) => Number(x.id) === Number(draftShudi.value))
    out.push({ key: 'shudi', kind: 'shudi', id: String(draftShudi.value), label: `品牌归属地=${s?.name || draftShudi.value}` })
  }
  for (const [itemId, valIds] of Object.entries(draft.value)) {
    const a = (props.attrs || []).find((x) => String(x.id) === itemId)
    for (const valId of valIds) {
      const v = (a?.values || []).find((vv: any) => String(vv.id) === valId)
      out.push({ key: `${itemId}:${valId}`, kind: 'attr', id: `${itemId}:${valId}`, label: `${a?.title || '规格'}=${v?.value || valId}` })
    }
  }
  return out
})
function removeChip(c: Chip) {
  if (c.kind === 'brand') draftBrand.value = 0
  else if (c.kind === 'shudi') draftShudi.value = 0
  else {
    const [itemId, valId] = c.id.split(':')
    const list = (draft.value[itemId] || []).filter((x) => x !== valId)
    if (list.length) draft.value[itemId] = list
    else delete draft.value[itemId]
  }
}

function resetAll() {
  draft.value = {}
  draftBrand.value = 0
  draftSeller.value = 0
  draftShudi.value = 0
  focusKey.value = ''
}

function snapshot(): Draft {
  return { attrMap: { ...draft.value }, brandId: draftBrand.value, sellerId: draftSeller.value, shudiId: draftShudi.value }
}
function emitChange() {
  emit('change', snapshot())
}
function apply() {
  emit('apply', snapshot())
}
function close() {
  emit('update:open', false)
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !props.open) return
  if (focusKey.value) focusKey.value = ''
  else close()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<style scoped>
.qf-mask { position: fixed; inset: 0; z-index: 1200; background: rgba(11, 31, 51, 0.42); display: flex; align-items: center; justify-content: center; padding: 24px; }
.qf { width: min(1280px, 96vw); height: min(680px, 90vh); background: var(--c-card); border-radius: var(--r-lg); box-shadow: var(--sh-hover); display: flex; flex-direction: column; overflow: hidden; }
.qf__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; border-bottom: 1px solid var(--c-line); }
.qf__title { font-size: var(--fs-md); font-weight: 700; color: var(--c-ink); margin: 0; }
.qf__tools { display: flex; align-items: center; gap: 10px; }
.qf__tools-label { font-size: var(--fs-xs); color: var(--c-label); }
.qf__seg { display: inline-flex; border: 1px solid var(--c-line); border-radius: var(--r-sm); overflow: hidden; }
.qf__seg-btn { border: 0; background: var(--c-card); color: var(--c-ink-2); font-size: var(--fs-xs); padding: 5px 12px; cursor: pointer; }
.qf__seg-btn + .qf__seg-btn { border-left: 1px solid var(--c-line); }
.qf__seg-btn.is-on { background: var(--c-accent); color: #fff; }
.qf__close { border: 0; background: none; font-size: 26px; line-height: 1; color: var(--c-label); cursor: pointer; padding: 0 4px; }
.qf__close:hover { color: var(--c-ink); }

/* 卡片带：默认单行横向滚动（对齐立创），可切「堆叠」换行铺开 */
.qf__strip { flex: 1; min-height: 0; display: flex; flex-wrap: nowrap; align-items: stretch; gap: 12px; padding: 14px 20px; overflow-x: auto; overflow-y: hidden; background: var(--c-bg); }
.qf__strip.is-stack { flex-wrap: wrap; align-content: flex-start; overflow-x: hidden; overflow-y: auto; }
.qf__strip.is-focused { overflow-x: hidden; }
.qf__strip::-webkit-scrollbar { height: 8px; width: 8px; }
.qf__strip::-webkit-scrollbar-thumb { border-radius: 4px; background: var(--c-line); }

.qf-card { display: flex; flex-direction: column; flex: 1 1 208px; min-width: 208px; max-width: 240px; padding: 12px 14px 10px; border: 1px solid var(--c-line); border-radius: var(--r-md); background: var(--c-card); }
.qf-card.is-focus { flex: 1 1 100%; min-width: 100%; max-width: 100%; }
.qf-card.is-picked { border-color: var(--c-accent); }
.qf-card__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.qf-card__title { font-size: var(--fs-sm); font-weight: 700; color: var(--c-ink); }
.qf-card__more { border: 0; background: none; color: var(--c-accent); font-size: var(--fs-xs); cursor: pointer; padding: 0; flex: 0 0 auto; }
.qf-card__more:hover { text-decoration: underline; }
.qf-card__search { margin: 8px 0; }
.qf-card__search input { width: 100%; height: 28px; border: 1px solid var(--c-line); border-radius: var(--r-sm); padding: 0 9px; font-size: var(--fs-xs); color: var(--c-ink); background: var(--c-card); }
.qf-card__search input:focus { outline: none; border-color: var(--c-accent); }
.qf-card__list { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; align-content: start; gap: 2px; }
.qf-card__list.is-focus { display: grid; grid-template-columns: repeat(auto-fill, minmax(186px, 1fr)); gap: 2px 12px; }
.qf-card__list::-webkit-scrollbar { width: 6px; }
.qf-card__list::-webkit-scrollbar-thumb { border-radius: 3px; background: var(--c-line); }
.qf-card__opt { display: flex; align-items: center; justify-content: space-between; gap: 8px; border: 0; background: none; text-align: left; padding: 5px 8px; border-radius: var(--r-sm); font-size: var(--fs-sm); color: var(--c-ink-2); cursor: pointer; }
.qf-card__opt:hover { background: var(--c-accent-soft); color: var(--c-accent); }
.qf-card__opt.is-on { background: var(--c-accent); color: #fff; font-weight: 600; }
.qf-card__opt.is-on .qf-card__opt-count { color: rgba(255, 255, 255, 0.85); }
.qf-card__opt.is-off { color: #c3ccd8; cursor: not-allowed; }
.qf-card__opt.is-off:hover { background: none; color: #c3ccd8; }
.qf-card__opt-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.qf-card__opt-count { font-style: normal; font-size: 12px; color: var(--c-label); }
.qf-card__empty { margin: 6px 0; font-size: var(--fs-xs); color: var(--c-label); }
.qf-card__reset { margin-top: 8px; align-self: flex-start; border: 0; background: none; color: var(--c-accent); font-size: var(--fs-xs); cursor: pointer; padding: 0; }
.qf-card__reset:hover { text-decoration: underline; }

.qf__foot { display: flex; align-items: center; gap: 14px; padding: 12px 20px; border-top: 1px solid var(--c-line); }
.qf__check { display: inline-flex; align-items: center; gap: 5px; font-size: var(--fs-xs); color: var(--c-ink-2); cursor: pointer; user-select: none; }
.qf__check input { accent-color: var(--c-accent); }
.qf__btn { min-width: 96px; height: 34px; border: 1px solid var(--c-line); border-radius: var(--r-sm); background: var(--c-card); color: var(--c-ink-2); font-size: var(--fs-sm); cursor: pointer; transition: var(--ease); }
.qf__btn:hover { border-color: var(--c-accent); color: var(--c-accent); }
.qf__btn--primary { background: var(--c-accent); border-color: var(--c-accent); color: #fff; }
.qf__btn--primary:hover { background: var(--c-accent-dark); border-color: var(--c-accent-dark); color: #fff; }
.qf__count { font-size: var(--fs-xs); color: var(--c-ink-2); }
.qf__count b { color: var(--c-accent); font-size: var(--fs-sm); }

.qf__chips { display: flex; flex-wrap: wrap; gap: 8px; max-height: 82px; overflow-y: auto; padding: 10px 20px 14px; border-top: 1px solid var(--c-line-2); }
.qf-chip { display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px; border: 1px solid var(--c-line); border-radius: var(--r-sm); background: var(--c-bg); font-size: var(--fs-xs); color: var(--c-ink-2); }
.qf-chip em { font-style: normal; cursor: pointer; color: var(--c-label); }
.qf-chip em:hover { color: var(--c-accent); }

@media (max-width: 720px) {
  .qf { height: min(760px, 94vh); }
  .qf__strip { padding: 12px; }
  .qf-card { flex-basis: 168px; min-width: 168px; max-width: 200px; }
  .qf-card.is-focus { min-width: 100%; }
  .qf-card__list.is-focus { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
}
</style>
