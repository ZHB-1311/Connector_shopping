<template>
  <div class="diy-editor" v-loading="loading">
    <el-card shadow="never" class="bar-card">
      <div class="bar">
        <span class="title">手机端装修 · {{ pageName }}</span>
        <div class="ops">
          <el-dropdown @command="addWidget">
            <el-button type="primary" :icon="Plus">添加组件<el-icon><ArrowDown /></el-icon></el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="w in widgets" :key="w.type" :command="w.type">{{ w.label }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button type="success" :icon="Check" :loading="saving" @click="save">保存</el-button>
          <el-button :icon="Back" @click="router.push('/diy/edit')">返回</el-button>
        </div>
      </div>
    </el-card>

    <el-row :gutter="16">
      <el-col :span="14">
        <el-card shadow="never">
          <template #header><span style="font-weight:600">组件列表（上→下即页面顺序）</span></template>
          <div v-if="!components.length" style="text-align:center;padding:40px 0;color:#909399">
            暂无组件，点击右上角「添加组件」
          </div>
          <div v-for="(c, idx) in components" :key="idx"
            class="comp-row" :class="{ active: activeIdx === idx }" @click="activeIdx = idx">
            <div class="comp-main">
              <el-tag size="small">{{ typeLabel(c.type) }}</el-tag>
              <span class="comp-name">{{ c.name || c.title || ('组件' + (idx + 1)) }}</span>
            </div>
            <div class="comp-ops" @click.stop>
              <el-button link :disabled="idx === 0" @click="move(idx, -1)">上移</el-button>
              <el-button link :disabled="idx === components.length - 1" @click="move(idx, 1)">下移</el-button>
              <el-button link type="primary" @click="activeIdx = idx">编辑</el-button>
              <el-button link type="danger" @click="removeWidget(idx)">删除</el-button>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card shadow="never" class="prop-card">
          <template #header><span style="font-weight:600">组件属性</span></template>
          <template v-if="active">
            <el-form label-width="90px" label-position="top">
              <el-form-item v-for="(v, k) in active" :key="k" :label="k">
                <el-input v-if="typeof v === 'string'" v-model="active[k]" />
                <el-input-number v-else-if="typeof v === 'number'" v-model="active[k]" :controls="false" style="width:100%" />
                <el-switch v-else-if="typeof v === 'boolean'" v-model="active[k]" />
                <el-input v-else :model-value="JSON.stringify(v, null, 2)" type="textarea" :rows="5"
                  @update:model-value="(val) => setJson(k, val)" />
              </el-form-item>
              <el-form-item label="新增属性">
                <div style="display:flex;gap:8px;width:100%">
                  <el-input v-model="newKey" placeholder="属性名" style="flex:1" />
                  <el-button @click="addProp">添加</el-button>
                </div>
              </el-form-item>
            </el-form>
          </template>
          <el-empty v-else description="请选择左侧组件" :image-size="70" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, ArrowDown, Check, Back } from '@element-plus/icons-vue'
import request from '@/utils/request'

const route = useRoute()
const router = useRouter()

const widgets = [
  { type: 'activity', label: '活动' },
  { type: 'ad', label: '广告' },
  { type: 'bargain', label: '砍价' },
  { type: 'blank', label: '辅助空白' },
  { type: 'cate', label: '分类' },
  { type: 'cLine', label: '辅助线' },
  { type: 'coupon', label: '优惠券' },
  { type: 'cSlider', label: '卡片滑动' },
  { type: 'goods', label: '商品' },
  { type: 'groupon', label: '拼团' },
  { type: 'home', label: '首页导航' },
  { type: 'hot', label: '热门' },
  { type: 'news', label: '资讯' },
  { type: 'notice', label: '公告' },
  { type: 'pages', label: '自定义页面' },
  { type: 'picMagic', label: '图片魔方' },
  { type: 'search', label: '搜索' },
  { type: 'seckill', label: '秒杀' },
  { type: 'sliderGroup', label: '轮播分组' }
]

const loading = ref(false)
const saving = ref(false)
const pageName = ref('小程序首页')
const components = ref([])
const activeIdx = ref(-1)
const newKey = ref('')

const active = computed(() => (activeIdx.value >= 0 ? components.value[activeIdx.value] : null))

function typeLabel(t) {
  return (widgets.find((w) => w.type === t) || {}).label || t
}

async function load() {
  loading.value = true
  try {
    const res = await request.get('/addons/diy/admin.diy/edit', { params: { id: route.query.id || 1 } })
    pageName.value = res?.page_name || '小程序首页'
    let raw = res?.miniapp_home_diy
    if (typeof raw === 'string' && raw) { try { raw = JSON.parse(raw) } catch (e) { raw = [] } }
    components.value = Array.isArray(raw) ? raw : []
  } catch (e) { components.value = [] } finally { loading.value = false }
}

function addWidget(type) {
  components.value.push({ type, name: typeLabel(type), title: typeLabel(type) })
  activeIdx.value = components.value.length - 1
}

async function removeWidget(idx) {
  try { await ElMessageBox.confirm('确定删除该组件？', '提示', { type: 'warning' }) } catch (e) { return }
  components.value.splice(idx, 1)
  if (activeIdx.value >= components.value.length) activeIdx.value = components.value.length - 1
}

function move(idx, dir) {
  const j = idx + dir
  if (j < 0 || j >= components.value.length) return
  const arr = components.value
  ;[arr[idx], arr[j]] = [arr[j], arr[idx]]
  activeIdx.value = j
}

function addProp() {
  if (!newKey.value || !active.value) return
  active.value[newKey.value] = ''
  newKey.value = ''
}

function setJson(k, val) {
  try { active.value[k] = JSON.parse(val) } catch (e) { active.value[k] = val }
}

async function save() {
  saving.value = true
  try {
    const p = new URLSearchParams()
    components.value.forEach((c, i) => {
      for (const [k, v] of Object.entries(c)) {
        p.append(`data[${i}][${k}]`, v != null && typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''))
      }
    })
    await request.post('/addons/diy/admin.diy/edit', p)
    ElMessage.success('保存成功')
  } catch (e) {} finally { saving.value = false }
}

onMounted(load)
</script>

<style scoped>
.bar-card { margin-bottom: 12px; }
.bar { display: flex; align-items: center; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.comp-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border: 1px solid #ebeef5; border-radius: 6px; margin-bottom: 8px; cursor: pointer; }
.comp-row.active { border-color: #409eff; background: #ecf5ff; }
.comp-main { display: flex; align-items: center; gap: 10px; min-width: 0; }
.comp-name { font-weight: 600; }
.comp-ops { display: flex; align-items: center; }
.prop-card { position: sticky; top: 10px; }
</style>
