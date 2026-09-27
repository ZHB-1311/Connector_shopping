<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">市场情报</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="标题" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
      <el-table-column prop="source" label="来源" width="140" show-overflow-tooltip />
      <el-table-column prop="type" label="类型" width="120">
        <template #default="{ row }">
          <el-tag size="small">{{ typeLabel(row.type) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="priority" label="优先级" width="100">
        <template #default="{ row }">
          <el-tag size="small" :type="prioTag(row.priority)">{{ prioLabel(row.priority) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="publish_time" label="发布时间" width="170" />
      <el-table-column prop="expire_time" label="过期时间" width="170" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="创建时间" width="170" />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />
    <el-dialog v-model="dialogVisible" :title="(editing ? '编辑' : '新增') + ' · 市场情报'" width="640px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="110px" :rules="formRules">
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="来源" prop="source"><el-input v-model="form.source" /></el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="综合" value="general" />
            <el-option label="价格" value="price" />
            <el-option label="供需" value="supply" />
            <el-option label="政策" value="policy" />
            <el-option label="其它" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="form.priority" style="width:100%">
            <el-option label="高" value="high" />
            <el-option label="中" value="medium" />
            <el-option label="低" value="low" />
          </el-select>
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="6" />
        </el-form-item>
        <el-form-item label="发布时间" prop="publish_time">
          <el-date-picker v-model="form.publish_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width:100%" />
        </el-form-item>
        <el-form-item label="过期时间" prop="expire_time">
          <el-date-picker v-model="form.expire_time" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width:100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width:100%">
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="2" />
          </el-select>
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
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'

const fields = [
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'source', label: '来源', type: 'text', required: true, default: '' },
  { key: 'type', label: '类型', type: 'text', required: true, default: 'general' },
  { key: 'priority', label: '优先级', type: 'text', required: true, default: 'medium' },
  { key: 'content', label: '内容', type: 'text', required: true, default: '' },
  { key: 'publish_time', label: '发布时间', type: 'text', required: true, default: '' },
  { key: 'expire_time', label: '过期时间', type: 'text', required: true, default: '' },
  { key: 'status', label: '状态', type: 'select', required: true, default: 1 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  load, reload, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/marketIntelligence/index',
  addUrl: '/admin/marketIntelligence/add',
  editUrl: '/admin/marketIntelligence/edit',
  delUrl: '/admin/marketIntelligence/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})

const typeMap = { general: '综合', price: '价格', supply: '供需', policy: '政策', other: '其它' }
const typeLabel = (t) => typeMap[t] || t || '-'
const prioMap = { high: '高', medium: '中', low: '低' }
const prioLabel = (p) => prioMap[p] || p || '-'
const prioTag = (p) => p === 'high' ? 'danger' : (p === 'low' ? 'info' : 'warning')
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
