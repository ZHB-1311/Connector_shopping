<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">站点地图</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="站点名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="site_name" label="站点名称" min-width="160" show-overflow-tooltip />
    <el-table-column prop="site_url" label="站点URL" min-width="240" show-overflow-tooltip>
      <template #default="{ row }">
        <el-link v-if="row.site_url" :href="row.site_url" target="_blank" type="primary">{{ row.site_url }}</el-link>
      </template>
    </el-table-column>
    <el-table-column prop="sitemap_type" label="类型" width="100">
      <template #default="{ row }">{{ row.sitemap_type === 1 ? 'XML' : 'HTML' }}</template>
    </el-table-column>
    <el-table-column prop="change_freq" label="更新频率" width="100" />
    <el-table-column prop="priority" label="优先级" width="90" />
    <el-table-column prop="recent_days" label="近N天" width="90" />
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="last_generate_time" label="最近生成时间" width="170" />
    <el-table-column label="操作" width="330" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="success" @click="generate(row)">生成</el-button>
        <el-button link type="warning" @click="preview(row)">预览</el-button>
        <el-button link @click="download(row)">下载</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 站点地图'" width="560px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />

  <el-dialog v-model="previewVisible" title="Sitemap 预览" width="760px">
    <el-input v-model="previewContent" type="textarea" :rows="18" readonly />
    <template #footer>
      <el-button @click="previewVisible = false">关闭</el-button>
      <el-button type="primary" :loading="submitting" @click="submitBaidu">提交百度</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { ref } from 'vue'
import { useCrudPage } from '@/composables/useCrudPage'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'site_name', label: '站点名称', type: 'text', required: true },
  { key: 'site_url', label: '站点URL', type: 'text', required: true, placeholder: 'http(s)://' },
  { key: 'sitemap_type', label: '类型', type: 'select', required: true, default: 1,
    options: [{ label: 'XML', value: 1 }, { label: 'HTML', value: 2 }] },
  { key: 'change_freq', label: '更新频率', type: 'select', required: true, default: 'daily',
    options: [
      { label: 'always', value: 'always' },
      { label: 'hourly', value: 'hourly' },
      { label: 'daily', value: 'daily' },
      { label: 'weekly', value: 'weekly' },
      { label: 'monthly', value: 'monthly' },
      { label: 'yearly', value: 'yearly' },
      { label: 'never', value: 'never' }
    ] },
  { key: 'priority', label: '优先级', type: 'number', required: true, default: 0.8, min: 0, max: 1 },
  { key: 'include_pages', label: '包含页面', type: 'text', required: true, default: '', placeholder: '页面路径，逗号分隔' },
  { key: 'recent_days', label: '最近N天', type: 'number', required: true, default: 30, min: 0 },
  { key: 'remark', label: '备注', type: 'textarea', required: true, default: '', rows: 2 },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1,
    options: [{ label: '启用', value: 1 }, { label: '禁用', value: 2 }] }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/sitemap/index',
  addUrl: '/admin/sitemap/add',
  editUrl: '/admin/sitemap/edit',
  delUrl: '/admin/sitemap/del',
  delMethod: 'query',
  searchKey: 'site_name',
  formFields: fields
})

const previewVisible = ref(false)
const previewContent = ref('')
const submitting = ref(false)
let currentRow = null

async function generate(row) {
  try {
    await request.get('/admin/sitemap/generate', { params: { id: row.id } })
    ElMessage.success('生成成功')
    reload()
  } catch (e) {}
}

async function preview(row) {
  currentRow = row
  previewContent.value = ''
  previewVisible.value = true
  try {
    const res = await request.get('/admin/sitemap/preview', { params: { id: row.id } })
    previewContent.value = res?.content || res?.xml || (typeof res === 'string' ? res : JSON.stringify(res, null, 2))
  } catch (e) {}
}

async function download(row) {
  try {
    const res = await request.get('/admin/sitemap/download', { params: { id: row.id } })
    const content = res?.content || res?.xml
    if (content) {
      const blob = new Blob([content], { type: 'application/xml' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = (row.site_name || 'sitemap') + '.xml'
      a.click()
      URL.revokeObjectURL(url)
    } else if (res?.url || res?.file) {
      window.open(res.url || res.file, '_blank')
    } else {
      ElMessage.success('已生成，请到生成目录查看')
    }
  } catch (e) {}
}

async function submitBaidu() {
  if (!currentRow) return
  submitting.value = true
  try {
    const res = await request.post('/admin/sitemap/submitBaidu', { id: currentRow.id })
    const url = res?.baidu_submit_url || res?.submit_url
    if (url) {
      ElMessage.success('已获取提交地址，正在打开')
      window.open(url, '_blank')
    } else {
      ElMessage.success('提交成功')
    }
  } catch (e) {} finally { submitting.value = false }
}
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
