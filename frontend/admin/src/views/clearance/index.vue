<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">清仓管理</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="商品名称 / 料号" clearable style="width: 200px" @keyup.enter="reload" @clear="reload" />
        <el-select v-model="status" placeholder="全部状态" clearable style="width: 130px" @change="reload">
          <el-option label="已启用" value="enabled" />
          <el-option label="已停用" value="disabled" />
          <el-option label="暂停购买" value="paused" />
        </el-select>
        <el-button type="primary" :icon="Plus" @click="openForm()">新增清仓</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 210px)">
      <el-table-column prop="goods_id" label="商品ID" width="90" />
      <el-table-column label="商品" min-width="260">
        <template #default="{ row }">
          <div class="goods-cell">
            <img v-if="row.image" :src="row.image" class="goods-cell__img" alt="" />
            <div>
              <div class="goods-cell__name">{{ row.goods_name || '（商品已删除）' }}</div>
              <div class="goods-cell__sku">{{ row.goods_sku }}</div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="折扣" width="90">
        <template #default="{ row }">
          <el-tag type="danger" effect="dark">{{ row.discount_text }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="清仓价 / 原价" width="150">
        <template #default="{ row }">
          <span class="price">¥{{ row.clearance_price }}</span>
          <span class="price-old">¥{{ row.original_price }}</span>
        </template>
      </el-table-column>
      <el-table-column label="库存" width="90">
        <template #default="{ row }">
          <el-tag :type="Number(row.goods_stock) > 0 ? 'success' : 'info'">{{ row.goods_stock }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="260">
        <template #default="{ row }">
          <div class="switches">
            <el-tooltip content="启用（彻底退出清仓）" placement="top">
              <el-switch v-model="row.is_enabled" :active-value="1" :inactive-value="0" active-text="启用" @change="(v) => toggle(row, 'is_enabled', v)" />
            </el-tooltip>
            <el-switch v-model="row.is_show" :active-value="1" :inactive-value="0" active-text="展示" @change="(v) => toggle(row, 'is_show', v)" />
            <el-switch v-model="row.allow_purchase" :active-value="1" :inactive-value="0" active-text="可买" @change="(v) => toggle(row, 'allow_purchase', v)" />
            <el-switch v-model="row.is_featured" :active-value="1" :inactive-value="0" active-text="精选" @change="(v) => toggle(row, 'is_featured', v)" />
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="updated_at" label="更新时间" width="170" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">解除关联</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无清仓配置" :image-size="70" /></template>
    </el-table>

    <el-pagination
      class="pager"
      background
      layout="total, sizes, prev, pager, next"
      :total="total"
      :page-size="pageSize"
      :current-page="page"
      :page-sizes="[10, 20, 50, 100]"
      @size-change="(s) => { pageSize = s; page = 1; load() }"
      @current-change="(p) => { page = p; load() }"
    />

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑清仓配置' : '新增清仓配置'" width="760px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px">
        <el-form-item label="关联商品" required>
          <div v-if="form.id" class="picked">
            <img v-if="pickedGoods.image" :src="pickedGoods.image" class="picked__img" alt="" />
            <div>
              <div>{{ pickedGoods.name }}</div>
              <div class="muted">{{ pickedGoods.sku }} · 库存 {{ pickedGoods.stock }}</div>
            </div>
          </div>
          <div v-else class="picker">
            <el-input v-model="goodsKeyword" placeholder="输入商品名称 / 料号搜索" style="width: 320px" @keyup.enter="searchGoods" />
            <el-button :icon="Search" @click="searchGoods">搜索</el-button>
            <el-select v-model="form.goods_id" filterable placeholder="选择商品" style="width: 100%; margin-top: 8px" @change="onPickGoods">
              <el-option v-for="g in goodsOptions" :key="g.id" :label="`${g.name}（${g.sku}）`" :value="g.id" />
            </el-select>
          </div>
        </el-form-item>

        <el-form-item label="折扣" required>
          <el-input-number v-model="discountZhe" :min="0.1" :max="10" :step="0.5" :precision="1" />
          <span class="hint">折（7 = 7 折；也支持 7.5 折）</span>
        </el-form-item>
        <el-form-item label="清仓原因" required>
          <el-input v-model="form.reason" maxlength="100" show-word-limit placeholder="5–100 字" />
        </el-form-item>
        <el-form-item label="成色说明" required>
          <el-input v-model="form.condition_desc" maxlength="100" show-word-limit placeholder="2–100 字，如：全新未拆封" />
        </el-form-item>
        <el-form-item label="瑕疵说明">
          <el-input v-model="form.defect_desc" type="textarea" :rows="2" maxlength="300" show-word-limit placeholder="选填，≤300 字" />
        </el-form-item>

        <el-form-item label="售后规则">
          <div class="after">
            <div class="after__row">
              <span>退货</span>
              <el-input v-model="afterSales.return" placeholder="如：支持 7 天无理由退货，需保持原包装" />
            </div>
            <div class="after__row">
              <span>换货</span>
              <el-input v-model="afterSales.exchange" placeholder="如：非质量问题不支持换货" />
            </div>
            <div class="after__row">
              <span>保修</span>
              <el-input v-model="afterSales.warranty" placeholder="如：保修 3 个月，人为损坏除外" />
            </div>
            <div class="after__row">
              <span>其他</span>
              <el-input v-model="afterSales.extra" placeholder="如：清仓商品不开具发票" />
            </div>
            <div class="after__tpl">
              <el-button size="small" @click="fillTpl('standard')">填充标准模板</el-button>
              <el-button size="small" @click="fillTpl('nosale')">不退不换模板</el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="开关">
          <el-checkbox v-model="form.is_enabled" :true-value="1" :false-value="0">启用</el-checkbox>
          <el-checkbox v-model="form.is_show" :true-value="1" :false-value="0">展示（关闭后详情 404）</el-checkbox>
          <el-checkbox v-model="form.allow_purchase" :true-value="1" :false-value="0">允许购买</el-checkbox>
          <el-checkbox v-model="form.is_featured" :true-value="1" :false-value="0">精选</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const status = ref('')

const dialogVisible = ref(false)
const saving = ref(false)
const formRef = ref()
const form = reactive({
  id: 0,
  goods_id: '',
  is_enabled: 1,
  is_show: 1,
  allow_purchase: 1,
  is_featured: 0,
  reason: '',
  condition_desc: '',
  defect_desc: ''
})
const afterSales = reactive({ return: '', exchange: '', warranty: '', extra: '' })
const discountZhe = ref(7)
const goodsKeyword = ref('')
const goodsOptions = ref([])
const pickedGoods = reactive({ name: '', sku: '', stock: 0, image: '' })

const discountRate = computed(() => Number((Number(discountZhe.value) / 10).toFixed(4)))

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/clearance/index', {
      params: { page: page.value, limit: pageSize.value, keyword: keyword.value, status: status.value }
    })
    list.value = res.list || []
    total.value = res.total || 0
  } catch (e) {
    list.value = []
  } finally {
    loading.value = false
  }
}
function reload() {
  page.value = 1
  load()
}

async function searchGoods() {
  const res = await request.get('/admin/clearance/goodsSearch', { params: { keyword: goodsKeyword.value, limit: 30 } })
  goodsOptions.value = Array.isArray(res) ? res : res.list || []
}
function onPickGoods(id) {
  const g = goodsOptions.value.find((x) => Number(x.id) === Number(id))
  Object.assign(pickedGoods, g || { name: '', sku: '', stock: 0, image: '' })
}

function openForm(row = null) {
  Object.assign(form, {
    id: row?.id || 0,
    goods_id: row?.goods_id || '',
    is_enabled: row ? Number(row.is_enabled) : 1,
    is_show: row ? Number(row.is_show) : 1,
    allow_purchase: row ? Number(row.allow_purchase) : 1,
    is_featured: row ? Number(row.is_featured) : 0,
    reason: row?.reason || '',
    condition_desc: row?.condition_desc || '',
    defect_desc: row?.defect_desc || ''
  })
  discountZhe.value = row ? Number(row.discount_rate) * 10 : 7
  const a = row?.after_sales || {}
  afterSales.return = a.return || ''
  afterSales.exchange = a.exchange || ''
  afterSales.warranty = a.warranty || ''
  afterSales.extra = a.extra || ''
  Object.assign(pickedGoods, {
    name: row?.goods_name || '',
    sku: row?.goods_sku || '',
    stock: row?.goods_stock || 0,
    image: row?.image || ''
  })
  goodsOptions.value = []
  goodsKeyword.value = ''
  dialogVisible.value = true
}

function fillTpl(type) {
  if (type === 'standard') {
    afterSales.return = '支持 7 天无理由退货，需保持原包装'
    afterSales.exchange = '非质量问题不支持换货'
    afterSales.warranty = '保修 3 个月，人为损坏除外'
    afterSales.extra = '清仓商品不开具发票'
  } else {
    afterSales.return = '清仓商品不支持退货'
    afterSales.exchange = '清仓商品不支持换货'
    afterSales.warranty = '无保修'
    afterSales.extra = '清仓商品不开具发票'
  }
}

async function save() {
  if (!form.goods_id) return ElMessage.warning('请选择关联商品')
  if (!form.reason || form.reason.length < 5) return ElMessage.warning('清仓原因需 5–100 字')
  if (!form.condition_desc) return ElMessage.warning('请填写成色说明')
  saving.value = true
  try {
    const payload = {
      id: form.id || undefined,
      goods_id: form.goods_id,
      discount_rate: discountRate.value,
      reason: form.reason,
      condition_desc: form.condition_desc,
      defect_desc: form.defect_desc,
      is_enabled: form.is_enabled,
      is_show: form.is_show,
      allow_purchase: form.allow_purchase,
      is_featured: form.is_featured,
      after_sales: JSON.stringify({
        return: afterSales.return,
        exchange: afterSales.exchange,
        warranty: afterSales.warranty,
        extra: afterSales.extra
      })
    }
    await request.post('/admin/clearance/save', payload)
    ElMessage.success('保存成功')
    dialogVisible.value = false
    load()
  } catch (e) {
    /* request 已提示 */
  } finally {
    saving.value = false
  }
}

async function toggle(row, field, value) {
  try {
    await request.post('/admin/clearance/toggle', { id: row.id, field, value })
    ElMessage.success('已更新')
  } catch (e) {
    row[field] = value ? 0 : 1
  }
}

async function remove(row) {
  try {
    await ElMessageBox.confirm('解除关联后该商品退出清仓，配置保留可重新添加。确认？', '提示', { type: 'warning' })
    await request.post('/admin/clearance/delete', { id: row.id })
    ElMessage.success('已解除关联')
    load()
  } catch (e) { /* 取消 */ }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.goods-cell { display: flex; align-items: center; gap: 10px; }
.goods-cell__img { width: 38px; height: 38px; object-fit: contain; border: 1px solid #eee; border-radius: 4px; }
.goods-cell__name { font-size: 13px; color: #303133; line-height: 1.4; }
.goods-cell__sku { font-size: 12px; color: #909399; }
.price { color: #e74c3c; font-weight: 700; margin-right: 8px; }
.price-old { color: #909399; text-decoration: line-through; font-size: 12px; }
.switches { display: flex; gap: 10px; flex-wrap: wrap; }
.switches :deep(.el-switch) { height: 22px; }
.picked { display: flex; align-items: center; gap: 10px; }
.picked__img { width: 44px; height: 44px; object-fit: contain; border: 1px solid #eee; border-radius: 4px; }
.picker { width: 100%; }
.muted { color: #909399; font-size: 12px; }
.hint { margin-left: 10px; color: #909399; font-size: 12px; }
.after { width: 100%; display: flex; flex-direction: column; gap: 8px; }
.after__row { display: flex; align-items: center; gap: 10px; }
.after__row > span { width: 46px; color: #606266; font-size: 13px; flex: none; }
.after__tpl { padding-left: 56px; }
</style>
