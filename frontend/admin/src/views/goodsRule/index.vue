<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">商品规格模板</span>
      <el-select v-model="filterCid" placeholder="按分类筛选" clearable filterable style="width:220px">
        <el-option v-for="c in cateOptions" :key="c.id" :label="c.label" :value="c.id" />
      </el-select>
      <el-input v-model="keyword" placeholder="模板名称" clearable style="width:180px" />
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-button :icon="Refresh" :loading="loading" @click="load">刷新</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="filtered" border stripe height="calc(100vh - 245px)">
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="模板名称" min-width="180" show-overflow-tooltip />
      <el-table-column label="所属分类" width="180" show-overflow-tooltip>
        <template #default="{ row }">{{ row.cate || cateName(row.cid) }}</template>
      </el-table-column>
      <el-table-column label="规格项" min-width="320">
        <template #default="{ row }">
          <el-tag v-for="it in row.items" :key="it.id" size="small" style="margin:2px 4px">{{ it.title }}</el-tag>
          <span v-if="!(row.items || []).length" style="color:#c0c4cc">无</span>
        </template>
      </el-table-column>
      <el-table-column label="规格值数" width="100" align="center">
        <template #default="{ row }">{{ valueCount(row) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag size="small" :type="Number(row.status) === 1 ? 'success' : 'info'">
            {{ Number(row.status) === 1 ? '启用' : '停用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无规格模板" :image-size="70" /></template>
    </el-table>
    <div class="pager">共 {{ filtered.length }} 条模板</div>

    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 商品规格模板'" width="820px" top="6vh" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="90px" :rules="formRules">
        <el-form-item label="模板名称" prop="name">
          <el-input v-model="form.name" maxlength="55" show-word-limit placeholder="如：记忆卡座" />
        </el-form-item>
        <el-form-item label="所属分类" prop="cid">
          <el-select v-model="form.cid" filterable style="width:100%" placeholder="选择分类（一个分类只能有一个模板）">
            <el-option v-for="c in cateOptions" :key="c.id" :label="c.label" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-divider content-position="left">规格项 / 规格值</el-divider>
        <div class="items">
          <div v-for="(it, ii) in form.items" :key="ii" class="item">
            <div class="item__hd">
              <span class="item__idx">{{ ii + 1 }}</span>
              <el-input v-model="it.title" placeholder="规格项名称，如：颜色 / 总PIN数" style="width:220px" />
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
        <el-button type="primary" :loading="saving" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Delete, Close } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const list = ref([])
const cateOptions = ref([])
const cateMap = ref({})
const keyword = ref('')
const filterCid = ref('')

const dialogVisible = ref(false)
const editing = ref(false)
const saving = ref(false)
const formRef = ref()
const form = reactive({ id: 0, name: '', cid: '', items: [] })
const formRules = {
  name: [{ required: true, message: '请填写模板名称', trigger: 'blur' }],
  cid: [{ required: true, message: '请选择所属分类', trigger: 'change' }]
}

function flattenCates(nodes, out = [], depth = 0) {
  for (const n of nodes || []) {
    out.push({ id: n.id, label: (depth ? '　'.repeat(depth) + '└ ' : '') + n.name })
    if (n.children && n.children.length) flattenCates(n.children, out, depth + 1)
  }
  return out
}

function cateName(id) {
  return cateMap.value[id] || (id || '-')
}

const filtered = computed(() =>
  list.value.filter((r) => {
    if (filterCid.value !== '' && filterCid.value !== null && Number(r.cid) !== Number(filterCid.value)) return false
    if (keyword.value && !String(r.name || '').includes(keyword.value)) return false
    return true
  })
)

function valueCount(row) {
  return (row.items || []).reduce((s, it) => s + ((it.values || []).length), 0)
}

function flattenTpl(nodes, out = []) {
  for (const n of nodes || []) {
    out.push(n)
    if (n.children && n.children.length) flattenTpl(n.children, out)
  }
  return out
}

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/goodsRule/index')
    const cate = res?.cate || []
    cateOptions.value = flattenCates(cate)
    const map = {}
    const walk = (ns) => {
      for (const n of ns || []) {
        map[n.id] = n.name
        if (n.children) walk(n.children)
      }
    }
    walk(cate)
    cateMap.value = map
    // 后端 getList 内层又包了一层 dataReturn，真身在 res.list.data.data（兼容两层/一层）
    const wrap = res?.list?.data
    const payload = (wrap && wrap.data) ? wrap.data : wrap
    list.value = flattenTpl(Array.isArray(payload) ? payload : [])
  } catch (e) {
    list.value = []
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

function openForm(row) {
  resetForm()
  editing.value = !!row
  dialogVisible.value = true
  if (row) {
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
  } else {
    form.items = [newItem()]
  }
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
  if (editing.value) p.append('id', form.id)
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
    await request.post(editing.value ? '/admin/goodsRule/edit' : '/admin/goodsRule/add', p)
    ElMessage.success(editing.value ? '保存成功' : '新增成功')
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
    await ElMessageBox.confirm(`确定删除规格模板「${row.name}」？`, '提示', { type: 'warning' })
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
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; color: #909399; font-size: 13px; }
.items { display: flex; flex-direction: column; gap: 12px; }
.item { border: 1px solid #ebeef5; border-radius: 6px; padding: 10px 12px; background: #fafafa; }
.item__hd { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.item__idx { width: 22px; height: 22px; line-height: 22px; text-align: center; border-radius: 50%; background: #409eff; color: #fff; font-size: 12px; }
.item__vals { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding-left: 32px; }
.val { display: inline-flex; align-items: center; }
</style>
