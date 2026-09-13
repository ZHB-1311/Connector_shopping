<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">消息中心</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">发送消息</el-button>
        <el-input v-model="keyword" placeholder="标题/用户ID" clearable style="width:220px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="user_id" label="用户ID" width="90" />
    <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
    <el-table-column prop="sender_name" label="发送人" width="120" />
    <el-table-column prop="message_type" label="类型" width="100">
      <template #default="{ row }">
        <el-tag size="small">{{ typeLabel(row.message_type) }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="is_broadcast" label="广播" width="80">
      <template #default="{ row }">
        <el-tag v-if="row.is_broadcast === 1" type="warning" size="small">广播</el-tag>
        <span v-else style="color:#909399">单发</span>
      </template>
    </el-table-column>
    <el-table-column prop="is_read" label="已读" width="80">
      <template #default="{ row }">
        <el-tag :type="row.is_read === 1 ? 'success' : 'info'" size="small">{{ row.is_read === 1 ? '已读' : '未读' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="priority" label="优先级" width="90">
      <template #default="{ row }">{{ ['', '普通', '重要', '紧急'][row.priority] || row.priority }}</template>
    </el-table-column>
    <el-table-column prop="created_at" label="发送时间" width="170" />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '发送') + ' · 消息'" width="640px" submit-text="发送"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'user_id', label: '用户ID', type: 'number', required: true, default: 0, min: 0 },
  { key: 'title', label: '标题', type: 'text', required: true },
  { key: 'content', label: '内容', type: 'textarea', required: true, default: '', rows: 6 },
  { key: 'message_type', label: '类型', type: 'select', required: true, default: 'system',
    options: [
      { label: '系统', value: 'system' },
      { label: '订单', value: 'order' },
      { label: '营销', value: 'marketing' },
      { label: '通知', value: 'notice' }
    ] },
  { key: 'priority', label: '优先级', type: 'select', required: true, default: 1,
    options: [
      { label: '普通', value: 1 },
      { label: '重要', value: 2 },
      { label: '紧急', value: 3 }
    ] },
  { key: 'expire_time', label: '过期时间', type: 'datetime', required: true, default: '' }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/message/index',
  addUrl: '/admin/message/add',
  editUrl: '/admin/message/edit',
  delUrl: '/admin/message/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})

const typeMap = { system: '系统', order: '订单', marketing: '营销', notice: '通知' }
const typeLabel = (t) => typeMap[t] || t || '-'
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
