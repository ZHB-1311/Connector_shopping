<template>
  <div class="census">
    <el-card class="box-card" shadow="never" v-loading="loading">
      <el-form :model="searchForm" inline class="filter">
        <el-form-item label="时间筛选">
          <el-date-picker v-model="searchForm.time" type="daterange" value-format="YYYY-MM-DD"
            range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="load">查询</el-button>
        </el-form-item>
      </el-form>

      <div class="census-grid">
        <div v-for="m in metrics" :key="m.key" class="census-item">
          <div class="item-title">
            <el-icon :color="m.color"><component :is="m.icon" /></el-icon>
            <span>{{ m.label }}</span>
          </div>
          <div class="item-body">{{ data[m.key] ?? 0 }}{{ m.suffix }}</div>
          <div class="item-footer">
            环比增长：{{ grow[m.key + '_per'] ?? 0 }}%
            <i v-if="Number(grow[m.key + '_per']) > 0" class="el-icon-caret-top up" />
            <i v-else class="el-icon-caret-bottom down" />
          </div>
        </div>
      </div>

      <div class="chart-wrap">
        <e-chart :option="chartOption" height="400px" />
      </div>
    </el-card>

    <el-card shadow="never" style="margin-top:10px" v-loading="rankLoading">
      <template #header><span>搜索热词排行</span></template>
      <el-form :model="rankForm" inline class="filter" style="justify-content:flex-end">
        <el-form-item label="时间筛选">
          <el-date-picker v-model="rankForm.time" type="daterange" value-format="YYYY-MM-DD"
            range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadRank">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rankList" style="width:100%">
        <el-table-column type="index" label="排名" width="80">
          <template #default="{ $index }">
            <el-tag v-if="$index < 3" :type="['danger', 'warning', 'success'][$index]">{{ $index + 1 }}</el-tag>
            <span v-else>{{ $index + 1 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="word" label="搜索关键词" min-width="200" show-overflow-tooltip />
        <el-table-column prop="search_count" label="搜索次数" width="120" />
        <el-table-column prop="user_count" label="搜索用户数" width="120" />
        <el-table-column label="占比" width="200">
          <template #default="{ row }">
            <el-progress :percentage="Number(row.percentage)" :show-text="false" />
            <span style="margin-left:6px">{{ row.percentage }}%</span>
          </template>
        </el-table-column>
        <el-table-column label="趋势" width="120">
          <template #default="{ row }">
            <i v-if="row.trend > 0" class="el-icon-caret-top up" />
            <i v-else-if="row.trend < 0" class="el-icon-caret-bottom down" />
            <i v-else class="el-icon-minus" style="color:#909399" />
            <span :style="{ color: row.trend > 0 ? '#f56c6c' : row.trend < 0 ? '#67c23a' : '#909399' }">
              {{ row.trend > 0 ? '+' : '' }}{{ row.trend }}%
            </span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, markRaw, onMounted } from 'vue'
import { Search, View, User, Refresh, Star } from '@element-plus/icons-vue'
import request from '@/utils/request'
import EChart from '@/components/EChart.vue'

// 搜索统计：概览 + 走势 + 搜索热词排行。接口 /addons/census/admin.census/search、searchRank。
const loading = ref(false)
const rankLoading = ref(false)
const searchForm = reactive({ time: [] })
const rankForm = reactive({ time: [] })
const data = ref({})
const grow = ref({})
const chartOption = ref({})
const rankList = ref([])

const metrics = [
  { key: 'total_search', label: '总搜索量', color: '#1890ff', icon: markRaw(View), suffix: '' },
  { key: 'search_users', label: '搜索用户数', color: '#00c050', icon: markRaw(User), suffix: '' },
  { key: 'avg_search_per_user', label: '人均搜索次数', color: '#ffab2b', icon: markRaw(Refresh), suffix: '' },
  { key: 'hot_words_count', label: '搜索热词数量', color: '#b37feb', icon: markRaw(Star), suffix: '' }
]

function buildChart(ld) {
  const d = ld || {}
  return {
    legend: { data: ['搜索次数', '搜索用户数', '人均搜索次数'] },
    grid: { left: '2%', right: '2%', bottom: '3%', containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
    xAxis: { type: 'category', data: d.timeLine || [], axisLine: { show: false } },
    yAxis: [
      { type: 'value', name: '次数/人数', axisLine: { show: false }, axisTick: { show: false } },
      { type: 'value', name: '人均次数', axisLine: { show: false }, axisTick: { show: false } }
    ],
    series: [
      { name: '搜索次数', type: 'line', smooth: true, itemStyle: { color: '#1890ff' }, data: d.searchCount || [], tooltip: { valueFormatter: (v) => `搜索次数：${v}次` } },
      { name: '搜索用户数', type: 'line', smooth: true, itemStyle: { color: '#00c050' }, data: d.searchUsers || [], tooltip: { valueFormatter: (v) => `搜索用户数：${v}人` } },
      { name: '人均搜索次数', type: 'line', smooth: true, yAxisIndex: 1, itemStyle: { color: '#ffab2b' }, data: d.avgSearch || [], tooltip: { valueFormatter: (v) => `人均搜索次数：${v}次` } }
    ]
  }
}

async function load() {
  loading.value = true
  try {
    const res = await request.get('/addons/census/admin.census/search', { params: { time: searchForm.time } })
    const sd = res.selectData || {}
    searchForm.time = sd.time || []
    data.value = sd.returnData || {}
    grow.value = res.growData || {}
    chartOption.value = buildChart(sd.lineData)
    loadRank()
  } catch (e) { /* 拦截器已提示 */ } finally {
    loading.value = false
  }
}

async function loadRank() {
  rankLoading.value = true
  try {
    const res = await request.get('/addons/census/admin.census/searchRank', { params: { time: rankForm.time } })
    rankForm.time = res.time || []
    rankList.value = res.list || []
  } catch (e) { /* 拦截器已提示 */ } finally {
    rankLoading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.census { padding: 0; }
.filter { display: flex; flex-wrap: wrap; }
.census-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.census-item { border: 1px solid #ebeef5; border-radius: 6px; padding: 12px; }
.item-title { display: flex; align-items: center; gap: 6px; color: #606266; font-size: 14.5px; }
.item-body { font-size: 24.5px; font-weight: 600; color: #303133; margin: 10px 0; }
.item-footer { font-size: 12.5px; color: #909399; }
.up { color: #F56C6C; }
.down { color: #67C23A; }
.chart-wrap { margin-top: 16px; }
</style>
