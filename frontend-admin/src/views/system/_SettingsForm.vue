<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">{{ title }}</span>
      <div class="ops">
        <el-button type="primary" :icon="Refresh" @click="load">重新加载</el-button>
        <el-button type="success" :loading="saving" @click="save">保存配置</el-button>
      </div>
    </div>
    <el-form v-loading="loading" ref="formRef" :model="form" label-width="180px" class="set-form">
      <template v-for="(group, gKey) in schema" :key="gKey">
        <el-divider v-if="schema.__flat !== true && Object.keys(schema).length > 1" content-position="left">
          <el-tag size="small">{{ groupLabel[gKey] || gKey }}</el-tag>
        </el-divider>
        <template v-if="schema.__flat === true">
          <el-form-item v-for="f in flatFields" :key="f.key" :label="f.label">
            <el-select v-if="f.component === 'el-select'" v-model="form[f.key]" v-bind="omitOptions(f.props)">
              <el-option v-for="opt in optList(f.props)" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
            <component v-else :is="f.component" v-model="form[f.key]" v-bind="f.props" />
            <div v-if="f.hint" class="hint">{{ f.hint }}</div>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item v-for="f in fieldsOf(group)" :key="gKey + '.' + f.key" :label="f.label">
            <el-select v-if="f.component === 'el-select'" v-model="form[gKey + '__' + f.key]" v-bind="omitOptions(f.props)">
              <el-option v-for="opt in optList(f.props)" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
            <component v-else :is="f.component" v-model="form[gKey + '__' + f.key]" v-bind="f.props" />
            <div v-if="f.hint" class="hint">{{ f.hint }}</div>
          </el-form-item>
        </template>
      </template>
      <el-form-item v-if="!Object.keys(schema).length && !loading">
        <el-empty description="无配置项" :image-size="60" />
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const props = defineProps({
  endpoint: { type: String, required: true }, // 如 /admin/system/sms
  title: { type: String, default: '系统配置' },
  // 字段定义：{ groupName: [{key,label,component,props,hint}] }；若为空数组，自动按返回结构生成字段
  schema: { type: Object, default: () => ({}) },
  // 分组的中文名映射
  groupLabel: { type: Object, default: () => ({}) }
})

const loading = ref(false)
const saving = ref(false)
const form = reactive({})
const formRef = ref()

const flatFields = computed(() => {
  // __flat 模式下，schema.__flat === true 时使用 schema.fields
  return props.schema.fields || []
})

function fieldsOf(group) {
  return Array.isArray(group) ? group : []
}

// el-select 的选项数组：从 props.options 取（兼容 props.options / props.options）
function optList(p) {
  if (!p) return []
  return Array.isArray(p.options) ? p.options : []
}

// 渲染 el-select 时把 options 从 props 中剔除（el-select 不接受 options prop）
function omitOptions(p) {
  if (!p || !p.options) return p || {}
  const { options, ...rest } = p
  return rest
}

// 把后端返回的嵌套对象拍平成 form 的字段（key = group__fieldKey），方便统一保存
function flattenIntoForm(data) {
  for (const k of Object.keys(form)) delete form[k]
  if (data == null || typeof data !== 'object') return
  const groups = Object.keys(data)
  if (groups.length === 0) return
  // 单层扁平：直接 k=v
  const isFlat = groups.every((g) => data[g] == null || typeof data[g] !== 'object')
  if (isFlat) {
    props.schema.__flat = true
    // 若页面已显式提供 fields（带中文标签/控件），不要用自动生成的覆盖
    if (!Array.isArray(props.schema.fields) || !props.schema.fields.length) {
      props.schema.fields = groups.map((k) => ({
        key: k,
        label: k,
        component: 'el-input',
        props: { type: 'text', style: 'width:100%;max-width:480px' }
      }))
    }
    for (const k of groups) form[k] = String(data[k] ?? '')
    return
  }
  // 嵌套：每 group 一组对象
  for (const g of groups) {
    const sub = data[g]
    if (sub == null || typeof sub !== 'object') {
      form[g] = String(sub ?? '')
      continue
    }
    for (const fk of Object.keys(sub)) {
      form[g + '__' + fk] = String(sub[fk] ?? '')
    }
  }
}

// 把 form 拍平回后端期望的嵌套结构（仅提交有定义或自动检测到的字段）
function packForSubmit() {
  const out = {}
  if (props.schema.__flat === true && props.schema.fields) {
    for (const f of props.schema.fields) {
      out[f.key] = form[f.key] ?? ''
    }
    return out
  }
  // 按分组重构：form 里 key 形如 group__field
  for (const k of Object.keys(form)) {
    const sep = k.indexOf('__')
    if (sep > 0) {
      const g = k.slice(0, sep)
      const fk = k.slice(sep + 2)
      if (!out[g]) out[g] = {}
      out[g][fk] = form[k]
    } else {
      out[k] = form[k]
    }
  }
  return out
}

async function load() {
  loading.value = true
  try {
    const res = await request.get(props.endpoint)
    flattenIntoForm(res)
  } catch (e) { /* 拦截器已提示 */ } finally {
    loading.value = false
  }
}

async function save() {
  saving.value = true
  try {
    const payload = packForSubmit()
    await request.post(props.endpoint, payload)
    ElMessage.success('保存成功')
  } catch (e) {} finally { saving.value = false }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.set-form { max-width: 900px; }
.hint { color: #909399; font-size: 12px; line-height: 1.4; margin-top: 4px; }
</style>
