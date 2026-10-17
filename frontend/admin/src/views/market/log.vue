<template>
  <div class="lg-page">
    <el-card shadow="never">
      <div class="bar">
        <el-select v-model="filters.biz_type" placeholder="业务类型" clearable style="width: 140px" @change="reload">
          <el-option label="出售" :value="1" />
          <el-option label="求购" :value="2" />
          <el-option label="用户" :value="3" />
          <el-option label="分类" :value="4" />
          <el-option label="清仓" :value="5" />
        </el-select>
        <el-select v-model="filters.action" placeholder="动作" clearable style="width: 150px" @change="reload">
          <el-option v-for="a in actions" :key="a" :label="a" :value="a" />
        </el-select>
        <el-input v-model="filters.biz_id" placeholder="对象ID" clearable style="width: 120px" @keyup.enter="reload" />
        <el-input v-model="filters.operator_id" placeholder="操作人ID" clearable style="width: 120px" @keyup.enter="reload" />
        <el-date-picker v-model="dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始" end-placeholder="结束" style="width: 240px" @change="reload" />
        <el-button type="primary" @click="reload">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </div>

      <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 210px)">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="操作人" width="150">
          <template #default="{ row }">#{{ row.operator_id }} <span class="sub">{{ row.operator_type_text }}</span></template>
        </el-table-column>
        <el-table-column label="业务" width="130">
          <template #default="{ row }">{{ row.biz_type_text }} #{{ row.biz_id }}</template>
        </el-table-column>
        <el-table-column prop="action" label="动作" width="130" />
        <el-table-column prop="reason" label="原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="result" label="结果 / 备注" min-width="180" show-overflow-tooltip />
        <el-table-column prop="created_at" label="时间" width="170" />
      </el-table>

      <el-pagination class="pager" v-model:current-page="page" v-model:page-size="pageSize"
        :total="total" :page-sizes="[20, 50, 100]" layout="total, sizes, prev, pager, next"
        @size-change="load" @current-change="load" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import request from '@/utils/request'

const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const loading = ref(false)
const filters = reactive({ biz_type: '', action: '', biz_id: '', operator_id: '' })
const dateRange = ref([])
const actions = ['create', 'edit', 'off', 'restore', 'relist', 'sold', 'mark_sold', 'mark_done', 'penalty', 'ban', 'unban', 'force_delete']

async function load() {
  loading.value = true
  try {
    const d = await request.get('/admin/market/log', {
      params: {
        page: page.value,
        limit: pageSize.value,
        ...filters,
        date_from: dateRange.value?.[0] || '',
        date_to: dateRange.value?.[1] || '',
      },
    })
    list.value = d.list || []
    total.value = Number(d.total || 0)
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}
function reload() {
  page.value = 1
  load()
}
function reset() {
  Object.assign(filters, { biz_type: '', action: '', biz_id: '', operator_id: '' })
  dateRange.value = []
  reload()
}

onMounted(load)
</script>

<style scoped>
.lg-page { padding: 0; }
.bar { display: flex; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
.sub { color: #909399; font-size: 12px; }
.pager { margin-top: 12px; justify-content: flex-end; }
</style>
