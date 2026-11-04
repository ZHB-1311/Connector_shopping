<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    height="calc(100vh - 250px)" empty-text="暂无搜索记录" @change="onPagerChange">
    <template #toolbar>
      <div class="sr-head">
        <span class="sr-title">搜索记录</span>
        <span class="sr-count">共 {{ total }} 条</span>
      </div>
      <div class="sr-filters">
        <el-date-picker v-model="filters.time" type="daterange" value-format="YYYY-MM-DD"
          range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" style="width:260px" />
        <el-input v-model="filters.word" placeholder="搜索词（模糊）" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="resetFilters">重置</el-button>
      </div>
    </template>

    <el-table-column prop="id" label="ID" width="90" />
    <el-table-column prop="word" label="搜索词" min-width="220" show-overflow-tooltip />
    <el-table-column prop="user_id" label="用户ID" width="110" />
    <el-table-column prop="create_time" label="创建时间" width="180" />
    <el-table-column label="搜索结果" width="110" align="center">
      <template #default="{ row }">
        <el-tag :type="Number(row.has_result) === 1 ? 'success' : 'info'" effect="plain" size="small">
          {{ Number(row.has_result) === 1 ? 1 : 0 }}
        </el-tag>
      </template>
    </el-table-column>
  </DataTable>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = reactive({ time: [], word: '' })

// buildParams：把时间/关键词/分页整理成 GET query，空值不传给后端
function buildParams() {
  const params = { page: page.value, limit: pageSize.value }
  const word = String(filters.word || '').trim()
  if (word) params.word = word
  if (Array.isArray(filters.time) && filters.time.length === 2 && filters.time[0] && filters.time[1]) {
    params.time = filters.time
  }
  return params
}

// loadRecords：拉取搜索记录明细分页；首次进入、查询、重置、翻页都会触发
async function loadRecords() {
  loading.value = true
  try {
    const res = await request.get('/addons/census/admin.census/index', { params: buildParams() })
    list.value = Array.isArray(res?.list) ? res.list : []
    total.value = Number(res?.total) || 0
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// reload：点「查询」或清空搜索词时触发，回到第 1 页重新加载
function reload() {
  page.value = 1
  loadRecords()
}

// resetFilters：点「重置」时清空时间与关键词，并重新加载
function resetFilters() {
  filters.time = []
  filters.word = ''
  reload()
}

// onPagerChange：DataTable 翻页或改每页条数时触发，更新页码后重新加载
function onPagerChange(p, size) {
  page.value = p
  pageSize.value = size
  loadRecords()
}

onMounted(loadRecords)
</script>

<style scoped>
.sr-head { display: flex; align-items: baseline; gap: 12px; width: 100%; }
.sr-title { font-size: 16px; font-weight: 600; color: #303133; }
.sr-count { font-size: 12.5px; color: #909399; }
.sr-filters { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; width: 100%; }
</style>
