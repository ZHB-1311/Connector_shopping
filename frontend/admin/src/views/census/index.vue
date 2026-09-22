<template>
  <div class="census">
    <!-- 概览 + 走势 -->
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
          <div class="item-body">{{ formatVal(m) }}</div>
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

    <!-- 商品排行 -->
    <el-card shadow="never" style="margin-top:10px" v-loading="rankLoading">
      <template #header><span>商品排行</span></template>
      <el-form :model="rankForm" inline class="filter" style="justify-content:flex-end">
        <el-form-item label="统计类型">
          <el-select v-model="rankForm.type" style="width:140px">
            <el-option v-for="t in rankTypes" :key="t.value" :label="t.label" :value="t.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="时间筛选">
          <el-date-picker v-model="rankForm.time" type="daterange" value-format="YYYY-MM-DD"
            range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="loadRank">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rankList" style="width:100%">
        <el-table-column label="商品图片" width="100">
          <template #default="{ row }">
            <el-image v-if="row.img" :src="row.img" style="height:50px;width:50px" fit="cover"
              :preview-src-list="[row.img]" preview-teleported />
          </template>
        </el-table-column>
        <el-table-column prop="goods_name" label="商品名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="views" label="浏览量" width="90" />
        <el-table-column prop="visitor_num" label="访客数" width="90" />
        <el-table-column prop="add_cart_num" label="加购件数" width="100" />
        <el-table-column prop="order_num" label="下单件数" width="100" />
        <el-table-column prop="pay_num" label="支付件数" width="100" />
        <el-table-column prop="pay_amount" label="支付金额" width="110" />
        <el-table-column prop="gross_margin" label="毛利额(%)" width="110" />
        <el-table-column prop="collection_num" label="收藏数" width="90" />
        <el-table-column prop="visitor_pay_ratio" label="访客-支付转化率(%)" width="150" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, markRaw, onMounted } from 'vue'
import {
  Search, View, User, ShoppingCart, Tickets, List, Money, Refresh
} from '@element-plus/icons-vue'
import request from '@/utils/request'
import EChart from '@/components/EChart.vue'

// 商品统计：概览指标 + 走势图 + 商品排行。接口 /admin/census/goods、/admin/census/rank。
const loading = ref(false)
const rankLoading = ref(false)
const searchForm = reactive({ time: [] })
const rankForm = reactive({ time: [], type: 'views' })
const censusData = ref({})
const grow = ref({})
const chartOption = ref({})
const rankList = ref([])

const metrics = [
  { key: 'goods_views', label: '商品浏览量', color: '#1890ff', icon: markRaw(View), suffix: '' },
  { key: 'visitor_num', label: '商品访客数', color: '#00c050', icon: markRaw(User), suffix: '' },
  { key: 'add_cart_num', label: '加购件数', color: '#ffab2b', icon: markRaw(ShoppingCart), suffix: '' },
  { key: 'order_num', label: '下单件数', color: '#b37feb', icon: markRaw(Tickets), suffix: '' },
  { key: 'pay_num', label: '支付件数', color: '#1890ff', icon: markRaw(List), suffix: '' },
  { key: 'pay_amount', label: '支付金额', color: '#1890ff', icon: markRaw(Money), suffix: '' },
  { key: 'cost_amount', label: '成本金额', color: '#00c050', icon: markRaw(Money), suffix: '' },
  { key: 'refund_amount', label: '退款金额', color: '#ffab2b', icon: markRaw(Money), suffix: '' },
  { key: 'refund_num', label: '退款件数', color: '#b37feb', icon: markRaw(Tickets), suffix: '' },
  { key: 'visitor_pay_ratio', label: '访客-支付转化率', color: '#1890ff', icon: markRaw(Refresh), suffix: '%' }
]

const rankTypes = [
  { label: '浏览量', value: 'views' },
  { label: '访客数', value: 'visitor_num' },
  { label: '加购数', value: 'add_cart_num' },
  { label: '下单数', value: 'order_num' },
  { label: '支付数', value: 'pay_num' },
  { label: '支付金额', value: 'pay_amount' },
  { label: '毛利额', value: 'gross_margin' },
  { label: '收藏数', value: 'collection_num' }
]

function formatVal(m) {
  const v = censusData.value[m.key]
  return (v ?? 0) + m.suffix
}

function buildChart(lineData) {
  const ld = lineData || {}
  return {
    legend: { data: ['商品浏览量', '商品访客量', '支付金额', '退款金额'] },
    grid: { left: '2%', right: '2%', bottom: '3%', containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
    xAxis: { type: 'category', data: ld.timeLine || [], axisLine: { show: false } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false } },
    series: [
      { name: '商品浏览量', type: 'line', smooth: true, data: ld.goodsViews || [], tooltip: { valueFormatter: (v) => '商品浏览量：' + v + '次' } },
      { name: '商品访客量', type: 'line', smooth: true, data: ld.goodsVisit || [], tooltip: { valueFormatter: (v) => '商品访客量：' + v + '人' } },
      { name: '支付金额', type: 'line', smooth: true, data: ld.payAmount || [], tooltip: { valueFormatter: (v) => '支付金额：' + v + '元' } },
      { name: '退款金额', type: 'line', smooth: true, data: ld.refundAmount || [], tooltip: { valueFormatter: (v) => '退款金额：' + v + '元' } }
    ]
  }
}

async function load() {
  loading.value = true
  try {
    const res = await request.get('/addons/census/admin.census/goods', { params: { time: searchForm.time } })
    const sd = res.selectData || {}
    searchForm.time = sd.time || []
    censusData.value = sd.returnData || {}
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
    const res = await request.get('/addons/census/admin.census/goodsRank', { params: { time: rankForm.time, type: rankForm.type } })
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
.census-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
.census-item { border: 1px solid #ebeef5; border-radius: 6px; padding: 12px; }
.item-title { display: flex; align-items: center; gap: 6px; color: #606266; font-size: 14px; }
.item-body { font-size: 24px; font-weight: 600; color: #303133; margin: 10px 0; }
.item-footer { font-size: 12px; color: #909399; }
.up { color: #F56C6C; }
.down { color: #67C23A; }
.chart-wrap { margin-top: 16px; }
</style>
