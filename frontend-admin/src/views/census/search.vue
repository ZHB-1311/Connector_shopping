<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">搜索统计</span>
      <div class="ops">
        <el-date-picker v-model="dateRange" type="daterange" range-separator="至" start-placeholder="开始日期"
          end-placeholder="结束日期" value-format="YYYY-MM-DD" clearable style="width:260px"
          @change="load" />
        <el-button type="primary" :icon="Search" @click="load">查询</el-button>
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="keyword" label="搜索词" min-width="200" show-overflow-tooltip />
      <el-table-column prop="count" label="搜索次数" width="120" />
      <el-table-column prop="user_count" label="搜索人数" width="120" />
      <el-table-column prop="create_time" label="时间" width="170" />
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const dateRange = ref([])

async function load() {
  loading.value = true
  try {
    const body = {}
    if (Array.isArray(dateRange.value) && dateRange.value.length === 2) {
      body.start = dateRange.value[0]
      body.end = dateRange.value[1]
    }
    const res = await request.get('/addons/census/admin.census/search', { params: body })
    list.value = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
  } catch (e) { list.value = [] } finally { loading.value = false }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
