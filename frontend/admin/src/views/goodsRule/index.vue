<template>
  <el-card shadow="never">
    <div class="bar">
      <el-input v-model="keyword" placeholder="规格名称" clearable style="width:180px" />
      <el-select v-model="filterCid" placeholder="规格分类" clearable filterable style="width:220px">
        <el-option v-for="c in cateFlat" :key="c.id" :label="c.label" :value="c.id" />
      </el-select>
      <el-button :icon="Search" @click="() => {}">查询</el-button>
      <el-button :icon="Refresh" :loading="loading" @click="load">刷新</el-button>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openTop">添加顶级规格</el-button>
        <span class="tip-text">（绑定分类不能重复）</span>
      </div>
    </div>

    <el-table
      v-loading="loading"
      :data="filteredTree"
      row-key="id"
      border
      stripe
      height="calc(100vh - 245px)"
    >
      <el-table-column prop="cate" label="绑定分类" width="180" show-overflow-tooltip>
        <template #default="{ row }">{{ row.cate || cateName(row.cid) }}</template>
      </el-table-column>
      <el-table-column prop="name" label="名称" min-width="150" show-overflow-tooltip />
      <el-table-column label="规格项 / 规格值" min-width="520">
        <template #default="{ row }">
          <div v-if="(row.items || []).length" class="spec-vals">
            <div v-for="it in row.items" :key="it.id" class="spec-line">
              <span class="spec-line__k">{{ it.title }}</span>
              <span class="spec-line__v">{{ (it.values || []).map((v) => v.value).join(' | ') || '无' }}</span>
            </div>
          </div>
          <span v-else style="color:#c0c4cc">无</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="210" fixed="right" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="success" @click="openChild(row)">子规格</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无规格模板" :image-size="70" /></template>
    </el-table>
    <div class="pager">共 {{ totalCount }} 条规格</div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="820px" top="6vh" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="90px" :rules="formRules">
        <el-form-item label="规格名称" prop="name">
          <el-input v-model="form.name" maxlength="55" show-word-limit placeholder="如：记忆卡座" />
        </el-form-item>
        <el-form-item label="绑定分类" prop="cid">
          <el-select v-model="form.cid" filterable style="width:100%" :placeholder="cidPlaceholder">
            <el-option v-for="c in cidOptions" :key="c.id" :label="c.label" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-divider content-position="left">规格项 / 规格值</el-divider>
        <div class="items">
          <div v-for="(it, ii) in form.items" :key="ii" class="item">
            <div class="item__hd">
              <span class="item__idx">{{ ii + 1 }}</span>
              <el-input v-model="it.title" placeholder="规格名称，如：颜色 / 总PIN数" style="width:220px" />
              <el-button link type="danger" :icon="Delete" @click="removeItem(ii)">删除规格项</el-button>
            </div>
            <div class="item__vals">
              <div v-for="(v, vi) in it.values" :key="vi" class="val">
                <el-input v-model="v.value" size="small" placeholder="规格值" style="width:150px" />
                <el-button link type="danger" :icon="Close" @click="removeValue(ii, vi)" />
              </div>
              <el-button size="small" :icon="Plus" @click="addValue(ii)">添加规格值</el-button>
            </div>
          </div>
          <el-empty v-if="!form.items.length" description="请添加规格项" :image-size="60" />
        </div>
        <el-button type="primary" plain :icon="Plus" style="margin-top:8px" @click="addItem">添加规格项</el-button>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="save">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Delete, Close, Search } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const tree = ref([])
const cateFlat = ref([])
const cateMap = ref({})
const keyword = ref('')
const filterCid = ref('')

const dialogVisible = ref(false)
const saving = ref(false)
const formRef = ref()
const mode = ref('top') // top | child | edit
const parentCid = ref('')
const form = reactive({ id: 0, name: '', cid: '', items: [] })
const formRules = {
  name: [{ required: true, message: '请填写规格名称', trigger: 'blur' }],
  cid: [{ required: true, message: '请选择绑定分类', trigger: 'change' }]
}

function buildCateFlat(nodes, out = [], depth = 0) {
  for (const n of nodes || []) {
    out.push({ id: n.id, pid: n.pid ?? 0, name: n.name, label: (depth ? '　'.repeat(depth) + '└ ' : '') + n.name })
    if (n.children && n.children.length) buildCateFlat(n.children, out, depth + 1)
  }
  return out
}

function cateName(id) {
  return cateMap.value[id] || (id || '-')
}

const topCates = computed(() => cateFlat.value.filter((c) => Number(c.pid) === 0))
const childCatesOf = (cid) => cateFlat.value.filter((c) => Number(c.pid) === Number(cid))

// 所有已绑定分类（去重），用于「绑定分类不能重复」
const usedCids = computed(() => {
  const s = new Set()
  const walk = (ns) => {
    for (const n of ns || []) {
      s.add(Number(n.cid))
      walk(n.children || [])
    }
  }
  walk(tree.value)
  return s
})

const cidOptions = computed(() => {
  if (mode.value === 'edit') return cateFlat.value
  const base = mode.value === 'child' ? childCatesOf(parentCid.value) : topCates.value
  return base.filter((c) => !usedCids.value.has(Number(c.id)))
})

const cidPlaceholder = computed(() => {
  if (mode.value === 'child') return '选择本项下的子分类'
  if (mode.value === 'edit') return '选择分类（一个分类只能有一个规格）'
  return '选择顶级分类（一个分类只能有一个规格）'
})

const dialogTitle = computed(() => {
  if (mode.value === 'edit') return '编辑 · 商品规格'
  if (mode.value === 'child') return '添加子规格'
  return '添加顶级规格'
})

let totalCount = computed(() => {
  let n = 0
  const walk = (ns) => {
    for (const x of ns || []) {
      n++
      walk(x.children || [])
    }
  }
  walk(tree.value)
  return n
})

const filteredTree = computed(() => {
  const kw = keyword.value.trim()
  const cid = filterCid.value
  const apply = (node) => {
    const kids = (node.children || []).map(apply).filter(Boolean)
    const selfCid = !cid || Number(node.cid) === Number(cid)
    const selfKw = !kw || String(node.name || '').includes(kw)
    if (selfCid && selfKw) return { ...node, children: node.children || [] }
    if (kids.length) return { ...node, children: kids }
    return null
  }
  return (tree.value || []).map(apply).filter(Boolean)
})

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/goodsRule/index')
    const cate = res?.cate || []
    cateFlat.value = buildCateFlat(cate)
    const map = {}
    for (const c of cateFlat.value) map[c.id] = c.name
    cateMap.value = map
    // 后端 getList 内层又包了一层 dataReturn，真身在 res.list.data.data
    const wrap = res?.list?.data
    const payload = wrap && wrap.data ? wrap.data : wrap
    tree.value = Array.isArray(payload) ? payload : []
  } catch (e) {
    tree.value = []
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.id = 0
  form.name = ''
  form.cid = ''
  form.items = []
}

function newItem() {
  return { title: '', values: [{ id: 0, value: '' }] }
}

function openTop() {
  resetForm()
  mode.value = 'top'
  form.items = [newItem()]
  dialogVisible.value = true
}

function openChild(row) {
  resetForm()
  mode.value = 'child'
  parentCid.value = row.cid
  form.items = [newItem()]
  dialogVisible.value = true
}

function openEdit(row) {
  resetForm()
  mode.value = 'edit'
  dialogVisible.value = true
  request
    .get('/admin/goodsRule/edit', { params: { id: row.id } })
    .then((d) => {
      form.id = d.id
      form.name = d.name
      form.cid = d.cid
      form.items = (d.items || []).map((it) => ({
        id: it.id,
        title: it.title,
        values: (it.values || []).map((v) => ({ id: v.id, value: v.value }))
      }))
    })
    .catch(() => {})
}

function addItem() {
  form.items.push(newItem())
}
function removeItem(i) {
  form.items.splice(i, 1)
}
function addValue(i) {
  form.items[i].values.push({ id: 0, value: '' })
}
function removeValue(i, j) {
  form.items[i].values.splice(j, 1)
}

async function save() {
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  const items = form.items
    .map((it) => ({
      id: it.id || 0,
      title: String(it.title || '').trim(),
      values: (it.values || [])
        .map((v) => ({ id: v.id || 0, value: String(v.value || '').trim() }))
        .filter((v) => v.value)
    }))
    .filter((it) => it.title)
  if (!items.length) {
    ElMessage.warning('请至少添加一个规格项')
    return
  }
  for (const it of items) {
    if (!it.values.length) {
      ElMessage.warning(`规格项「${it.title}」的规格值不能为空`)
      return
    }
  }

  const p = new URLSearchParams()
  if (mode.value === 'edit') p.append('id', form.id)
  p.append('name', form.name)
  p.append('cid', form.cid)
  items.forEach((it, i) => {
    if (it.id) p.append(`items[${i}][id]`, it.id)
    p.append(`items[${i}][title]`, it.title)
    it.values.forEach((v, j) => {
      if (v.id) p.append(`items[${i}][values][${j}][id]`, v.id)
      p.append(`items[${i}][values][${j}][value]`, v.value)
    })
  })

  saving.value = true
  try {
    await request.post(mode.value === 'edit' ? '/admin/goodsRule/edit' : '/admin/goodsRule/add', p)
    ElMessage.success(mode.value === 'edit' ? '保存成功' : '添加成功')
    dialogVisible.value = false
    load()
  } catch (e) {
    /* 拦截器已提示 */
  } finally {
    saving.value = false
  }
}

async function remove(row) {
  try {
    await ElMessageBox.confirm(`确定删除规格「${row.name}」？`, '提示', { type: 'warning' })
  } catch (e) {
    return
  }
  try {
    await request.get('/admin/goodsRule/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {
    /* ignore */
  }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.ops { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.tip-text { color: #909399; font-size: 12px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; color: #909399; font-size: 13px; }
.spec-vals { display: flex; flex-direction: column; gap: 4px; }
.spec-line { display: flex; gap: 8px; line-height: 1.5; }
.spec-line__k { color: #303133; font-weight: 600; flex: 0 0 auto; }
.spec-line__v { color: #606266; word-break: break-all; }
.items { display: flex; flex-direction: column; gap: 12px; }
.item { border: 1px solid #ebeef5; border-radius: 6px; padding: 10px 12px; background: #fafafa; }
.item__hd { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.item__idx { width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: #409eff; color: #fff; font-size: 12px; }
.item__vals { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding-left: 32px; }
.val { display: inline-flex; align-items: center; }
</style>
