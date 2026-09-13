<template>
  <div class="home" v-loading="loading">
    <!-- 数据概览 -->
    <el-row :gutter="15">
      <el-col v-for="c in cards" :key="c.title" :lg="6">
        <el-card class="box-card" shadow="false">
          <template #header>
            <div class="clearfix">
              <span>{{ c.title }}</span>
              <el-tag type="success" style="float:right;margin-top:-4px">今日</el-tag>
            </div>
          </template>
          <div class="data-content">
            <div class="number">{{ c.data.yesterdayData }}</div>
            <div class="grow-percent">
              日环比：{{ c.data.dayRatio }}%
              <i v-if="Number(c.data.dayRatio) > 0" class="el-icon-caret-top up" />
              <i v-if="Number(c.data.dayRatio) < 0" class="el-icon-caret-bottom down" />
              周环比：{{ c.data.weekRatio }}%
              <i v-if="Number(c.data.weekRatio) > 0" class="el-icon-caret-top up" />
              <i v-if="Number(c.data.weekRatio) < 0" class="el-icon-caret-bottom down" />
            </div>
          </div>
          <div class="card-footer">
            本月{{ c.title }}<span class="footer-val">{{ c.data.monthData }}{{ c.unit }}</span>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 快捷入口 -->
    <el-row :gutter="15">
      <el-col v-for="q in quickLinks" :key="q.path" :lg="3">
        <div class="function-card">
          <router-link :to="q.path">
            <el-icon :size="28" :color="q.color" style="margin-top:20px"><component :is="q.icon" /></el-icon>
            <p>{{ q.label }}</p>
          </router-link>
        </div>
      </el-col>
    </el-row>

    <!-- 图表 -->
    <el-row :gutter="15" style="margin-top:20px">
      <el-col :lg="24">
        <el-card shadow="never" style="width:100%">
          <e-chart :option="orderOption" height="300px" />
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="15" style="margin-top:20px">
      <el-col :lg="24">
        <el-card shadow="never" style="width:100%">
          <e-chart :option="userOption" height="300px" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, markRaw, onMounted } from 'vue'
import {
  UserFilled, Cloudy, ShoppingCart, List, Cellphone, Collection, Money, ChatDotSquare
} from '@element-plus/icons-vue'
import request from '@/utils/request'
import EChart from '@/components/EChart.vue'

// 首页概览：数据概览 + 快捷入口 + 近15天订单/注册图表，数据来自 /admin/index/home。
const loading = ref(false)
const cards = reactive([
  { title: '销售额', unit: '元', data: {} },
  { title: '用户访问量', unit: 'PV', data: {} },
  { title: '订单量', unit: '单', data: {} },
  { title: '新增用户', unit: '人', data: {} }
])

const quickLinks = [
  { path: '/user/index', label: '用户管理', color: '#66b1ff', icon: markRaw(UserFilled) },
  { path: '/system/store', label: '存储引擎', color: '#67c23a', icon: markRaw(Cloudy) },
  { path: '/goods/index', label: '商品管理', color: '#f56c6c', icon: markRaw(ShoppingCart) },
  { path: '/order/index', label: '订单管理', color: '#f56c6c', icon: markRaw(List) },
  { path: '/system/miniapp', label: '小程序配置', color: '#e6a23c', icon: markRaw(Cellphone) },
  { path: '/refund/index', label: '售后订单', color: '#67c23a', icon: markRaw(Collection) },
  { path: '/system/pay', label: '支付设置', color: '#f56c6c', icon: markRaw(Money) },
  { path: '/system/sms', label: '短信设置', color: '#f56c6c', icon: markRaw(ChatDotSquare) }
]

const orderOption = ref({})
const userOption = ref({})

function buildOrderOption(timeLine, numberData, amountData) {
  return {
    title: { show: true, text: '近15天订单数据' },
    legend: { data: ['订单金额', '订单笔数'] },
    color: ['#F56C6C', '#66B1FF'],
    grid: { left: '2%', right: '2%', bottom: '3%', containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
    xAxis: { type: 'category', data: timeLine, axisLine: { show: false } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false } },
    series: [
      {
        name: '订单金额', data: amountData, type: 'line', smooth: true,
        lineStyle: { width: 3 },
        tooltip: { valueFormatter: (v) => '订单金额：' + v + '元' }
      },
      {
        name: '订单笔数', data: numberData, type: 'bar', barWidth: '40%',
        itemStyle: { opacity: 0.8 },
        tooltip: { valueFormatter: (v) => '订单笔数：' + v + '单' }
      }
    ]
  }
}

function buildUserOption(timeLine, regData) {
  return {
    title: { show: true, text: '近15天用户注册' },
    color: ['#66B1FF'],
    grid: { left: '2%', right: '2%', bottom: '3%', containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
    xAxis: { type: 'category', data: timeLine, axisLine: { show: false } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false } },
    series: [
      {
        data: regData, type: 'line', smooth: true, symbol: 'none',
        lineStyle: { width: 3 },
        tooltip: { valueFormatter: (v) => '注册数：' + v + '人' },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1, global: false,
            colorStops: [{ offset: 0, color: '#B3D8FF' }, { offset: 1, color: '#8CC5FF' }]
          }
        }
      }
    ]
  }
}

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/index/home')
    cards[0].data = res.sellData || {}
    cards[1].data = res.pvData || {}
    cards[2].data = res.orderData || {}
    cards[3].data = res.userData || {}
    const oc = res.orderChartsData || {}
    orderOption.value = buildOrderOption(oc.timeLine || [], oc.numData || [], oc.amountData || [])
    const rd = res.regData || {}
    userOption.value = buildUserOption(rd.timeLine || oc.timeLine || [], rd.numData || [])
  } catch (e) { /* 拦截器已提示 */ } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.home { padding: 0; }
.box-card { margin-bottom: 0; }
.clearfix { display: flex; justify-content: space-between; align-items: center; }
.data-content { min-height: 60px; }
.number { font-size: 26px; font-weight: 600; color: #303133; }
.grow-percent { font-size: 12px; color: #909399; margin-top: 6px; }
.up { color: #F56C6C; }
.down { color: #67C23A; }
.card-footer { border-top: 1px solid #ebeef5; margin-top: 12px; padding-top: 8px; font-size: 13px; color: #606266; display: flex; justify-content: space-between; }
.footer-val { color: #303133; }
.function-card { text-align: center; border: 1px solid #ebeef5; border-radius: 6px; padding: 10px 0; margin-top: 15px; transition: all .2s; }
.function-card:hover { border-color: #409EFF; box-shadow: 0 2px 12px 0 rgba(0,0,0,.1); }
.function-card a { display: block; color: #606266; text-decoration: none; }
.function-card p { margin: 8px 0 6px; font-size: 14px; }
</style>
