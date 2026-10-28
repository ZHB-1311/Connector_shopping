<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">手机端装修</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="addPage">新增</el-button>
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>
    <el-row :gutter="16">
      <el-col :span="8">
        <el-card shadow="never" v-loading="loading" class="page-list">
          <template #header><span style="font-weight:600">页面列表</span></template>
          <div v-if="!list.length && !loading" style="text-align:center;padding:24px 0;color:#909399">暂无页面</div>
          <div v-for="row in list" :key="row.id"
            class="page-item" :class="{ active: selected && selected.id === row.id }"
            @click="selected = row">
            <el-card shadow="hover" class="page-inner">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <div style="min-width:0">
                  <div class="page-name">{{ row.name || '未命名页面' }}</div>
                  <div class="page-time">{{ row.create_time || '-' }}</div>
                </div>
                <el-tag size="small">ID: {{ row.id }}</el-tag>
              </div>
            </el-card>
          </div>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card shadow="never" class="preview">
          <template #header>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="font-weight:600">{{ selected ? (selected.name || '未命名页面') : '页面预览' }}</span>
              <div v-if="selected" class="ops">
                <el-button type="primary" size="small" :icon="Edit" @click="goEdit(selected)">编辑</el-button>
                <el-button size="small" :icon="View" @click="goPreview(selected)">预览</el-button>
                <el-button type="danger" size="small" :icon="Delete" @click="delPage(selected)">删除</el-button>
              </div>
            </div>
          </template>
          <div v-if="!selected" style="text-align:center;padding:48px 0;color:#909399">
            请从左侧选择一个页面进行预览
          </div>
          <div v-else>
            <div v-if="!componentList(selected).length" style="text-align:center;padding:32px 0;color:#909399">
              该页面暂无组件，请点击「编辑」进入装修编辑器添加
            </div>
            <el-card v-for="(comp, idx) in componentList(selected)" :key="idx" shadow="hover" class="comp-item">
              <div style="display:flex;align-items:center;gap:8px">
                <el-tag size="small">{{ comp.type || '组件' }}</el-tag>
                <span style="font-weight:600">{{ comp.name || comp.title || ('组件' + (idx + 1)) }}</span>
              </div>
              <div v-if="comp.desc" style="color:#909399;margin-top:6px;font-size:13.5px">{{ comp.desc }}</div>
            </el-card>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Refresh, Edit, Delete, View } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const selected = ref(null)

function componentList(row) {
  if (!row) return []
  const v = row.components || row.data || row.items || row.content
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v) {
    try {
      const p = JSON.parse(v)
      return Array.isArray(p) ? p : []
    } catch (e) { return [] }
  }
  return []
}

async function load() {
  loading.value = true
  try {
    const res = await request.get('/addons/diy/admin.diy/index')
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    list.value = arr
    if (arr.length && !selected.value) selected.value = arr[0]
  } catch (e) { list.value = [] } finally { loading.value = false }
}

async function addPage() {
  try {
    const { value } = await ElMessageBox.prompt('请输入页面名称', '新增装修页面', { inputPattern: /.+/, inputErrorMessage: '名称不能为空' })
    await request.post('/addons/diy/admin.diy/edit', { name: value, type: 'diy' })
    ElMessage.success('创建成功')
    load()
  } catch (e) {}
}

async function delPage(row) {
  try { await ElMessageBox.confirm('确定删除该装修页面？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/addons/diy/admin.diy/edit', { params: { act: 'del', id: row.id } })
    ElMessage.success('删除成功')
    if (selected.value?.id === row.id) selected.value = null
    load()
  } catch (e) {}
}

function goEdit(row) {
  // 后端装修编辑器是独立页面，在新窗口打开（路由不在前端 admin SPA 内）
  window.open('/addons/diy/admin.diy/edit?id=' + row.id, '_blank')
}

function goPreview(row) {
  ElMessage.info('预览功能：' + (row.name || ''))
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
