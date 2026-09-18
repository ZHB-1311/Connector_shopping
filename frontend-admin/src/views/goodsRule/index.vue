<template>
  <el-card shadow="never">
    <div class="bar">
      <el-button type="primary" :icon="Plus" @click="openForm(null, 0)">添加顶级规格</el-button>
      <span class="hint">（绑定分类不能重复）</span>
    </div>

    <el-table ref="tableRef" v-loading="loading" :data="list" border row-key="id"
      :tree-props="{ children: 'children' }" @expand-change="onExpand"
      height="calc(100vh - 230px)">
      <el-table-column type="expand" width="46">
        <template #default="{ row }">
          <div class="items-box">
            <div v-for="(it, i) in (row.items || [])" :key="i" class="item-line">
              <span class="item-title">{{ it.title }}</span>
              <div class="item-values">
                <el-tag v-for="(v, vi) in (it.values || [])" :key="vi" size="small" class="val-tag">
                  {{ v.value ?? v }}
                </el-tag>
                <span v-if="!it.values || !it.values.length" class="empty">（无规格值）</span>
              </div>
            </div>
            <el-empty v-if="!row.items || !row.items.length" description="暂无规格项" :image-size="50" />
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="规格名称" min-width="220">
        <template #default="{ row }">
          <span class="rule-name">{{ row.name }}</span>
          <el-tag v-if="row.children && row.children.length" size="small" type="success" class="sub-tag">
            {{ row.children.length }}个子规格
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="绑定分类" width="180">
        <template #default="{ row }">
          <el-tag v-if="row.cate" size="small" effect="plain">{{ row.cate }}</el-tag>
          <span v-else class="empty">-</span>
        </template>
      </el-table-column>
      <el-table-column label="规格项" min-width="180">
        <template #default="{ row }">
          <el-button link type="primary" @click="toggleExpand(row)">
            {{ isExpanded(row) ? '收起规格项' : '展开规格项' }} ({{ (row.items || []).length }})
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
          <el-button link type="primary" @click="openForm(null, row.cid)">子规格</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商品规格'" width="760px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px" :rules="formRules">
        <el-form-item label="规格名称" prop="name"><el-input v-model="form.name" style="width:320px" /></el-form-item>
        <el-form-item label="绑定分类" prop="cid">
          <el-select v-model="form.cid" filterable style="width:320px" placeholder="选择分类">
            <el-option v-for="c in cateFlat" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="规格项">
          <div class="editor">
            <div v-for="(it, i) in form.items" :key="i" class="editor-row">
              <el-input v-model="it.title" placeholder="规格名，如 颜色" style="width:180px" />
              <el-select v-model="it.values" multiple filterable allow-create default-first-option
                placeholder="输入规格值后回车" style="width:320px" />
              <el-button link type="danger" @click="form.items.splice(i, 1)">删除</el-button>
            </div>
            <el-button link type="primary" @click="form.items.push({ title: '', values: [] })">+ 添加规格项</el-button>
          </div>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { toFormBody } from '@/utils/formBody'

const list = ref([])
const cateTree = ref([])
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const editing = ref(false)
const formRef = ref()
const tableRef = ref()
const expandedKeys = ref([])

const form = reactive({ id: null, name: '', cid: '', items: [] })
const formRules = {
  name: [{ required: true, message: '请填写规格名称', trigger: 'blur' }],
  cid: [{ required: true, message: '请选择绑定分类', trigger: 'change' }]
}

const cateFlat = computed(() => {
  const out = []
  const walk = (nodes, depth) => {
    for (const n of nodes || []) {
      out.push({ id: n.id, name: (depth ? '　'.repeat(depth) : '') + n.name })
      if (n.children?.length) walk(n.children, depth + 1)
    }
  }
  walk(cateTree.value, 0)
  return out
})

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/goodsRule/index', { page: 1, limit: 9999 })
    cateTree.value = res?.cate || []
    // 后端 GoodsRule::index 返回 { cate, list:{code,msg,data:{code,msg,data:[树]}} }，取最内层数组
    const payload = res?.list
    const inner = payload?.data
    const tree = inner?.data ?? inner
    list.value = Array.isArray(tree) ? tree : (Array.isArray(payload) ? payload : [])
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function onExpand(row, expanded) {
  // 展开列(type=expand)：第二个参数是“当前已展开的行数组”；树表则是 boolean
  if (Array.isArray(expanded)) {
    expandedKeys.value = expanded.map((r) => r.id)
    return
  }
  const set = new Set(expandedKeys.value)
  if (expanded) set.add(row.id); else set.delete(row.id)
  expandedKeys.value = [...set]
}

function isExpanded(row) {
  return expandedKeys.value.includes(row.id)
}

function toggleExpand(row) {
  // 用 el-table 自身 API 切换，避免与 expand-row-keys 双向状态冲突导致关不掉
  tableRef.value?.toggleRowExpansion(row)
}

function openForm(row, presetCid) {
  editing.value = !!row
  const items = (row?.items || []).map((it) => ({
    id: it.id,
    title: it.title || '',
    values: (it.values || []).map((v) => v.value ?? v)
  }))
  Object.assign(form, {
    id: row?.id ?? null,
    name: row?.name || '',
    cid: row?.cid ?? (presetCid !== undefined ? presetCid : ''),
    items: items.length ? items : [{ title: '', values: [] }]
  })
  dialogVisible.value = true
}

async function save() {
  try { await formRef.value?.validate() } catch (e) { return }
  if (!form.items.length || form.items.every((it) => !it.title || !it.values.length)) {
    ElMessage.warning('请至少添加一个规格项')
    return
  }
  saving.value = true
  try {
    const items = form.items
      .filter((it) => it.title && it.values.length)
      .map((it) => ({ id: it.id, title: it.title, values: it.values.map((v) => ({ value: v })) }))
    const url = editing.value ? '/admin/goodsRule/edit' : '/admin/goodsRule/add'
    const body = { name: form.name, cid: form.cid, items }
    if (editing.value) body.id = form.id
    await request.post(url, toFormBody(body))
    ElMessage.success(editing.value ? '保存成功' : '新增成功')
    dialogVisible.value = false
    load()
  } catch (e) {} finally { saving.value = false }
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该规格模板？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/admin/goodsRule/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.bar .hint { color: #909399; font-size: 13px; }
.rule-name { color: #303133; }
.sub-tag { margin-left: 8px; }
.items-box { padding: 8px 16px 8px 48px; }
.item-line { display: flex; align-items: flex-start; gap: 12px; padding: 6px 0; }
.item-title { width: 110px; flex-shrink: 0; color: #606266; font-weight: 500; }
.item-values { display: flex; flex-wrap: wrap; gap: 6px; }
.val-tag { margin: 0; }
.empty { color: #c0c4cc; }
.editor { width: 100%; }
.editor-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
</style>
