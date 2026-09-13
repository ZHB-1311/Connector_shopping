<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">用户等级</span>
      <div class="ops">
        <el-button type="primary" :icon="Plus" @click="openForm()">新增</el-button>
        <el-input v-model="keyword" placeholder="等级名称" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="80" />
    <el-table-column prop="title" label="等级名称" min-width="140" show-overflow-tooltip />
    <el-table-column prop="level" label="等级值" width="90" />
    <el-table-column prop="discount" label="折扣" width="90" />
    <el-table-column prop="experience" label="经验值" width="100" />
    <el-table-column prop="icon" label="图标" width="90">
      <template #default="{ row }">
        <el-image v-if="row.icon" :src="row.icon" style="width:40px;height:40px" fit="cover" />
      </template>
    </el-table-column>
    <el-table-column prop="status" label="显示" width="90">
      <template #default="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '显示' : '隐藏' }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="remark" label="说明" min-width="160" show-overflow-tooltip />
    <el-table-column label="操作" width="150" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="openForm(row)">编辑</el-button>
        <el-button link type="danger" @click="remove(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <FormDialog ref="formRef" v-model="dialogVisible" :editing="editing"
    :title="(editing ? '编辑' : '新增') + ' · 用户等级'" width="600px"
    :model="form" :fields="fields" :rules="formRules" :loading="saving" @submit="save" />
</template>

<script setup>
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { useCrudPage } from '@/composables/useCrudPage'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'

const fields = [
  { key: 'title', label: '等级名称', type: 'text', required: true },
  { key: 'level', label: '等级值', type: 'number', required: true, default: 0 },
  { key: 'discount', label: '享受折扣', type: 'number', default: 100, precision: 2, min: 1, max: 100 },
  { key: 'experience', label: '经验值', type: 'number', required: true, default: 0 },
  { key: 'icon', label: '图标', type: 'text', required: true, placeholder: '图标URL' },
  { key: 'card_bg', label: '背景图', type: 'text', placeholder: '会员卡背景URL' },
  { key: 'status', label: '是否显示', type: 'select', required: true, default: 1,
    options: [{ label: '显示', value: 1 }, { label: '隐藏', value: 2 }] },
  { key: 'remark', label: '等级说明', type: 'textarea', required: true, rows: 2 }
]

const {
  list, loading, total, page, pageSize, keyword,
  dialogVisible, editing, saving, form, formRef, formRules,
  reload, onPagerChange, openForm, save, remove
} = useCrudPage({
  listUrl: '/admin/userLevel/index',
  addUrl: '/admin/userLevel/add',
  editUrl: '/admin/userLevel/edit',
  delUrl: '/admin/userLevel/del',
  delMethod: 'query',
  searchKey: 'title',
  formFields: fields
})
</script>

<style scoped>
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
