<template>
  <div class="container box-height goods_cate poster-page">
    <div class="header">
      <i class="layui-icon layui-icon-template"></i>
      <span>智能海报生成器</span>
    </div>

    <div class="poster-layout">
      <!-- 配置区 -->
      <div class="config-panel">
        <div class="cfg-row"><label>海报标题</label><input v-model="form.name" type="text" /></div>
        <div class="cfg-row"><label>副标题</label><input v-model="form.subtitle" type="text" /></div>
        <div class="cfg-row"><label>联系电话</label><input v-model="form.phone" type="text" /></div>
        <div class="cfg-row"><label>公司地址</label><input v-model="form.address" type="text" /></div>
        <div class="cfg-row"><label>每行数量</label><input v-model.number="form.columns" type="number" min="2" max="7" /></div>
        <div class="cfg-row">
          <label>价格显示</label>
          <select v-model.number="form.priceMode"><option :value="1">不显示</option><option :value="2">显示</option></select>
        </div>
        <div class="cfg-row"><label>选择商品</label></div>
        <div class="poster-products">
          <label v-for="g in goods" :key="g.id" class="pp-item" :class="{ on: selected.includes(g.id) }">
            <input v-model="selected" type="checkbox" :value="g.id" />
            <img :src="firstImage(g.images)" />
            <span>{{ g.sku || g.title }}</span>
          </label>
        </div>
        <div class="no-data" v-if="!goods.length">购物车暂无商品，请先 <NuxtLink to="/cate/1">选购商品</NuxtLink></div>
      </div>

      <!-- 预览区 -->
      <div class="preview-panel">
        <h3 class="preview-title">海报预览</h3>
        <div class="poster" :style="{ width: form.w + 'px', height: form.h + 'px' }">
          <div class="top">
            <div class="name">{{ form.name }}</div>
            <div class="title">{{ form.subtitle }}</div>
            <div class="contact-info">电话: {{ form.phone }}　地址: {{ form.address }}</div>
          </div>
          <div class="content" :style="{ gridTemplateColumns: `repeat(${form.columns}, 1fr)`, gap: form.gap + 'px' }">
            <div v-for="g in selectedGoods" :key="g.id" class="plist">
              <div class="pimg">
                <span class="tag">{{ g.glm || '' }}</span>
                <span v-if="form.priceMode === 2" class="tag-price">￥{{ g.price }}</span>
                <img :src="firstImage(g.images)" crossorigin="anonymous" />
              </div>
              <span class="psku">{{ g.sku }}</span>
              <span class="pname">{{ g.title }}</span>
            </div>
          </div>
          <div class="bom">
            <div class="footer-info">{{ form.address }}　电话: {{ form.phone }}</div>
          </div>
        </div>
        <div class="controls">
          <button class="layui-btn layui-btn-danger" :disabled="loading" @click="download">{{ loading ? '生成中...' : '下载海报' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
usePageCss('poster')
useHead({ title: '生成海报 - 电子元器件之家' })

const { conf } = useSite()
const goods = ref<any[]>([])
const selected = ref<number[]>([])
const loading = ref(false)

const form = reactive({
  name: '深圳市华宇创精密电子有限公司',
  subtitle: '专注电子连接器二十年，用心做好每一款产品',
  phone: '',
  address: '',
  columns: 4,
  gap: 16,
  priceMode: 1,
  w: 620,
  h: 900
})

const selectedGoods = computed(() => goods.value.filter((g) => selected.value.includes(g.id)))

async function loadGoods() {
  try {
    const d: any = await apiGet('/api/cart/list', { limit: 100 })
    goods.value = d?.data || []
    selected.value = goods.value.map((g) => g.id)
  } catch {
    goods.value = []
  }
}

function drawImage(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, w: number, h: number): Promise<void> {
  return new Promise((resolve) => {
    if (!url) return resolve()
    const im = new Image()
    im.crossOrigin = 'anonymous'
    im.onload = () => {
      const r = Math.min(w / im.width, h / im.height)
      const dw = im.width * r
      const dh = im.height * r
      ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
      resolve()
    }
    im.onerror = () => resolve()
    im.src = url
  })
}

async function download() {
  if (!selectedGoods.value.length) return alert('请先选择商品')
  loading.value = true
  try {
    const W = 2480
    const H = 3508
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    // 头部
    const grd = ctx.createLinearGradient(0, 0, W, 420)
    grd.addColorStop(0, '#ff7d00')
    grd.addColorStop(1, '#c98f1a')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, W, 420)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 72px Microsoft YaHei'
    ctx.fillText(form.name, W / 2, 170)
    ctx.font = '40px Microsoft YaHei'
    ctx.fillText(form.subtitle, W / 2, 260)
    ctx.font = '32px Microsoft YaHei'
    ctx.fillText(`电话: ${form.phone}`, W / 2, 350)

    // 产品网格
    const cols = form.columns
    const pad = 40
    const cellW = (W - pad * 2 - form.gap * (cols - 1)) / cols
    const cellH = 520
    const startY = 470
    const list = selectedGoods.value
    for (let i = 0; i < list.length; i++) {
      const g = list[i]
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = pad + col * (cellW + form.gap)
      const y = startY + row * (cellH + form.gap)
      if (y + cellH > H - 320) break
      await drawImage(ctx, firstImage(g.images), x, y, cellW, 380)
      ctx.fillStyle = '#333'
      ctx.textAlign = 'left'
      ctx.font = '30px Microsoft YaHei'
      ctx.fillText(String(g.sku || '').slice(0, 18), x + 6, y + 430)
      ctx.fillStyle = '#666'
      ctx.font = '26px Microsoft YaHei'
      ctx.fillText(String(g.title || '').slice(0, 16), x + 6, y + 474)
      if (form.priceMode === 2) {
        ctx.fillStyle = '#e93323'
        ctx.font = 'bold 30px Microsoft YaHei'
        ctx.fillText(`￥${g.price}`, x + 6, y + 514)
      }
    }

    // 底部
    ctx.fillStyle = '#1a6fc9'
    ctx.fillRect(0, H - 260, W, 260)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.font = '32px Microsoft YaHei'
    ctx.fillText(form.address, W / 2, H - 150)
    ctx.fillText(`电话: ${form.phone}`, W / 2, H - 90)

    const a = document.createElement('a')
    a.download = `poster_${Date.now()}.png`
    a.href = canvas.toDataURL('image/png')
    a.click()
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadGoods()
  if (!form.phone) form.phone = conf.value?.tel || '0755-27575531'
  if (!form.address) form.address = conf.value?.address || '深圳市宝安区西乡街道水库路111号星宏科技园A栋'
})
</script>

<style scoped>
.poster-page { padding: 16px 0; }
.poster-layout { display: flex; gap: 20px; align-items: flex-start; }
.config-panel { width: 360px; background: #fff; border-radius: 8px; padding: 16px; }
.cfg-row { display: flex; align-items: center; margin-bottom: 12px; }
.cfg-row label { width: 90px; color: #666; font-size: 13px; }
.cfg-row input, .cfg-row select { flex: 1; height: 34px; border: 1px solid #e2e2e2; border-radius: 4px; padding: 0 8px; }
.poster-products { max-height: 360px; overflow-y: auto; }
.pp-item { display: flex; align-items: center; gap: 8px; padding: 6px; border: 1px solid #eee; border-radius: 4px; margin-bottom: 6px; cursor: pointer; }
.pp-item.on { border-color: #1e9fff; background: #f0f8ff; }
.pp-item img { width: 40px; height: 40px; object-fit: contain; }
.pp-item span { font-size: 12px; color: #333; }
.preview-panel { flex: 1; background: #fff; border-radius: 8px; padding: 16px; }
.preview-title { margin: 0 0 12px; font-size: 16px; }
.poster { transform: scale(.55); transform-origin: top left; background: #fff; border: 1px solid #ddd; display: flex; flex-direction: column; }
.poster .top { background: linear-gradient(135deg, #ff7d00, #c98f1a); color: #fff; text-align: center; padding: 16px; }
.poster .top .name { font-size: 18px; font-weight: 700; }
.poster .top .title { font-size: 12px; margin: 6px 0; }
.poster .top .contact-info { font-size: 11px; }
.poster .content { display: grid; padding: 12px; flex: 1; align-content: start; }
.poster .plist { border: 1px solid #eee; border-radius: 4px; padding: 6px; display: flex; flex-direction: column; }
.poster .pimg { position: relative; text-align: center; }
.poster .pimg img { width: 100%; height: 110px; object-fit: contain; }
.poster .tag-price { position: absolute; top: 0; right: 0; background: #e93323; color: #fff; font-size: 11px; padding: 1px 4px; border-radius: 2px; }
.poster .psku { font-size: 12px; color: #333; margin-top: 4px; }
.poster .pname { font-size: 11px; color: #888; }
.poster .bom { background: #1a6fc9; color: #fff; text-align: center; padding: 10px; font-size: 11px; }
.controls { margin-top: 12px; }
.no-data { color: #999; font-size: 13px; padding: 10px 0; }
</style>
