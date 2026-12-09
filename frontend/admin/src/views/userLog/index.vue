<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">用户日志</span>
      <span class="hint">按用户查看购物车、资料下载与浏览历史；勾选记录可批量加入信息单</span>
      <div class="ops">
        <el-button type="primary" :icon="DocumentAdd" :disabled="!selectedRows.length || addingInfo"
          :loading="addingInfo" @click="addInfoSheet">
          加入信息单{{ selectedRows.length ? '（' + selectedRows.length + '）' : '' }}
        </el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="tabs" @tab-change="onTabChange">
      <el-tab-pane label="购物车" name="cart" />
      <el-tab-pane label="下载记录" name="down" />
      <el-tab-pane label="浏览历史" name="footprint" />
    </el-tabs>

    <div class="filters">
      <el-input v-model="filters.userId" placeholder="用户ID（精确）" clearable style="width:150px"
        @keyup.enter="reload" @clear="reload" />
      <el-input v-model="filters.keyword" placeholder="昵称 / 手机号 / 用户名" clearable style="width:210px"
        @keyup.enter="reload" @clear="reload" />
      <el-input v-model="filters.goodsId" placeholder="商品ID（精确）" clearable style="width:150px"
        @keyup.enter="reload" @clear="reload" />
      <el-date-picker v-model="filters.time" type="datetimerange" value-format="YYYY-MM-DD HH:mm:ss"
        range-separator="~" start-placeholder="开始时间" end-placeholder="结束时间" style="width:330px" />
      <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
      <el-button :icon="Refresh" @click="resetFilters">重置</el-button>
    </div>

    <el-table :key="activeTab" v-loading="loading" :data="list" border stripe height="calc(100vh - 330px)"
      @selection-change="onSelectionChange">
      <el-table-column type="selection" width="50" />
      <template v-if="activeTab === 'cart'">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="user_id" label="用户ID" width="90" />
        <el-table-column prop="nickname" label="昵称" width="130" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="商品" min-width="260">
          <template #default="{ row }">
            <div class="cell-goods">
              <el-image v-if="row.images" :src="row.images" :preview-src-list="[row.images]"
                fit="cover" class="thumb" />
              <div>
                <div>{{ row.title || '-' }}</div>
                <div class="sub">商品ID {{ row.goods_id }} · {{ row.sku || '无料号' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="rule_text" label="规格" width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ row.rule_text || '-' }}</template>
        </el-table-column>
        <el-table-column prop="price" label="单价" width="100">
          <template #default="{ row }">¥{{ row.price || 0 }}</template>
        </el-table-column>
        <el-table-column prop="goods_num" label="数量" width="80" />
        <el-table-column prop="total_amount" label="小计" width="110">
          <template #default="{ row }">¥{{ row.total_amount || 0 }}</template>
        </el-table-column>
        <el-table-column prop="type" label="单据类型" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="cartTypeTag(row.type)">{{ cartTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="pin" label="PIN" width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.pin || '-' }}</template>
        </el-table-column>
        <el-table-column prop="create_time" label="加购时间" width="170" />
        <el-table-column prop="update_time" label="更新时间" width="170" />
      </template>

      <template v-else-if="activeTab === 'down'">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="user_id" label="用户ID" width="90" />
        <el-table-column prop="nickname" label="昵称" width="130" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="pid" label="商品ID" width="90" />
        <el-table-column prop="goods_name" label="商品名称" min-width="240" show-overflow-tooltip>
          <template #default="{ row }">{{ row.goods_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="proid" label="资料类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ downTypeLabel(row.proid) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="time_text" label="下载时间" width="180">
          <template #default="{ row }">{{ row.time_text || '-' }}</template>
        </el-table-column>
      </template>

      <template v-else>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="user_id" label="用户ID" width="90" />
        <el-table-column prop="nickname" label="昵称" width="130" show-overflow-tooltip />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column label="商品" min-width="260">
          <template #default="{ row }">
            <div class="cell-goods">
              <el-image v-if="firstImage(row.goods_image)" :src="firstImage(row.goods_image)"
                :preview-src-list="[firstImage(row.goods_image)]" fit="cover" class="thumb" />
              <div>
                <div>{{ row.goods_name || ('商品ID ' + row.goods_id) }}</div>
                <div class="sub">商品ID {{ row.goods_id }} · ¥{{ row.goods_price || 0 }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="count" label="访问次数" width="100" />
        <el-table-column prop="ip" label="IP" width="130" />
        <el-table-column prop="date" label="访问日期" width="120" />
        <el-table-column prop="create_time" label="首次访问" width="170" />
        <el-table-column prop="update_time" label="最近访问" width="170" />
      </template>

      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>

    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="onSizeChange" @current-change="onPageChange" />
  </el-card>
</template>

<script setup>
// 引入 Vue 的响应式 API 与挂载钩子，页面状态和初始化都靠它们
import { ref, reactive, onMounted } from 'vue'
// 引入 Element Plus 的查询/重置/加入信息单图标，按钮上显示
import { Search, Refresh, DocumentAdd } from '@element-plus/icons-vue'
// 引入消息提示与确认弹窗，批量加入前要二次确认、完成后要反馈结果
import { ElMessage, ElMessageBox } from 'element-plus'
// 引入统一请求封装：拦截器已剥掉外层 code/data，只返回业务数据
import request from '@/utils/request'
// 引入列表解析工具，兼容后端分页的多种嵌套形态
import { pickList, pickTotal } from '@/utils/list'

// 当前选中的日志类型：cart=购物车 / down=下载记录 / footprint=浏览足迹
const activeTab = ref('cart')
// 表格数据，每次查询成功后整体替换
const list = ref([])
// 表格加载状态，防止重复点击查询
const loading = ref(false)
// 数据总条数，后端分页返回
const total = ref(0)
// 当前页码，切筛选条件或 Tab 时重置为 1
const page = ref(1)
// 每页条数，可切换 10/20/50/100
const pageSize = ref(20)
// 表格里勾选的行，用于批量加入信息单；切 Tab/翻页/重查时清空
const selectedRows = ref([])
// 批量加入请求中，防止重复点击
const addingInfo = ref(false)
// 筛选条件对象，四个字段分别对应四种输入控件
const filters = reactive({
  // 用户ID，精确匹配三类日志的用户字段
  userId: '',
  // 用户关键词，模糊匹配昵称/手机号/用户名
  keyword: '',
  // 商品ID，精确匹配三类日志的商品字段
  goodsId: '',
  // 时间范围，Element Plus 返回长度为 2 的字符串数组
  time: []
})

// buildBody：把当前筛选条件拼成 URLSearchParams，后端才能按 param 读取
function buildBody() {
  // 用 URLSearchParams 而非普通对象，request 拦截器就不会二次转换它
  const body = new URLSearchParams()
  // 页码
  body.append('page', page.value)
  // 每页条数
  body.append('limit', pageSize.value)
  // 日志类型，决定后端查哪张表
  body.append('type', activeTab.value)
  // 填了用户ID才传，避免空串进 SQL
  if (filters.userId) body.append('user_id', filters.userId)
  // 填了关键词才传
  if (filters.keyword) body.append('keyword', filters.keyword)
  // 填了商品ID才传
  if (filters.goodsId) body.append('goods_id', filters.goodsId)
  // 时间范围选满两端才传
  if (Array.isArray(filters.time) && filters.time.length === 2) {
    // 用方括号形式，PHP 才会解析成 time[0] / time[1]
    body.append('time[0]', filters.time[0])
    // 结束时间
    body.append('time[1]', filters.time[1])
  }
  // 返回拼好的请求体
  return body
}

// load：按当前 Tab 与筛选条件请求后端，结果写入表格和分页
async function load() {
  // 打开加载遮罩
  loading.value = true
  // 重查后旧行对象已失效，先清空勾选，避免误加到别的记录上
  selectedRows.value = []
  // try/finally 保证请求失败时也能关掉遮罩
  try {
    // 发 POST 请求，URLSearchParams 会被 axios 原样发送为表单编码
    const res = await request.post('/admin/userLog/index', buildBody())
    // 用工具函数取列表，兼容后端嵌套分页
    list.value = pickList(res)
    // 用工具函数取总数，取不到时用当前页条数兜底
    total.value = pickTotal(res, list.value.length)
  } catch (e) {
    // 失败时清空列表，避免展示上一次筛选的旧数据
    list.value = []
    // 总数也清零
    total.value = 0
  } finally {
    // 关闭加载遮罩
    loading.value = false
  }
}

// onSelectionChange：表格勾选变化时记录当前选中的行，供批量加入信息单使用
function onSelectionChange(rows) {
  // el-table 回传的是行对象数组，直接保存引用即可
  selectedRows.value = rows
}

// addInfoSheet：把勾选的日志记录批量加入对应用户的信息单；先去重再二次确认，防止重复写入
async function addInfoSheet() {
  // 没勾选任何行就直接提示，不发请求
  if (!selectedRows.value.length) return ElMessage.warning('请先勾选要加入的记录')
  // 按「用户ID+商品ID」去重：同一用户多次浏览同一商品只加一次
  const seen = new Set()
  // 整理成后端需要的 {user_id, goods_id} 数组
  const items = []
  // 遍历勾选的行
  for (const row of selectedRows.value) {
    // 用户ID和商品ID缺一就跳过，避免后端写入脏数据
    if (!row.user_id || !row.goods_id) continue
    // 拼出去重用的键
    const key = row.user_id + '_' + row.goods_id
    // 已出现过就跳过
    if (seen.has(key)) continue
    // 记下这个键
    seen.add(key)
    // 收集一条待加购项
    items.push({ user_id: Number(row.user_id), goods_id: Number(row.goods_id) })
  }
  // 去重后没有有效项就提示
  if (!items.length) return ElMessage.warning('勾选的记录缺少商品ID')
  // 一次最多 100 条，和后端限制保持一致
  if (items.length > 100) return ElMessage.warning('一次最多加入 100 个商品，请缩小勾选范围')
  // 二次确认，避免误操作往用户账号里写数据
  try {
    // 弹确认框说明写入范围：信息单会同时写入样品单/采购单
    await ElMessageBox.confirm(
      `将 ${items.length} 个商品加入对应用户的信息单？（按系统规则会同时写入样品单和采购单）`,
      '确认加入信息单',
      { type: 'warning' }
    )
  } catch (e) {
    // 用户点取消就直接退出，不发请求
    return
  }
  // 打开提交中状态
  addingInfo.value = true
  // try/finally 保证失败也能恢复按钮
  try {
    // 发批量加入请求，items 用 JSON 字符串传（后台接口是表单编码）
    const res = await request.post('/admin/userLog/addInfoSheet', {
      // 序列化成 JSON，后端再解码
      items: JSON.stringify(items)
    })
    // 成功条数
    const ok = res?.ok || 0
    // 失败条数
    const fail = res?.fail || 0
    // 只要有成功就提示成功数，失败一并带出来
    if (ok) ElMessage.success(`已加入 ${ok} 个商品${fail ? '，' + fail + ' 个失败' : ''}`)
    // 全失败就给警告，并带上第一条失败原因
    else ElMessage.warning(`加入失败${fail ? '：' + (res?.errors?.[0] || fail + ' 个') : ''}`)
    // 成功后清空勾选，避免重复点击再次写入
    if (ok) selectedRows.value = []
  } catch (e) {
    // 拦截器已经提示过错误，这里不重复弹
  } finally {
    // 恢复按钮可点
    addingInfo.value = false
  }
}

// reload：点查询或清空输入框时调用，回到第 1 页再查
function reload() {
  // 重置页码
  page.value = 1
  // 重新加载
  load()
}

// resetFilters：点重置时把四个筛选条件清空并重新查询
function resetFilters() {
  // 清用户ID
  filters.userId = ''
  // 清关键词
  filters.keyword = ''
  // 清商品ID
  filters.goodsId = ''
  // 清时间范围
  filters.time = []
  // 回到第 1 页重新查
  reload()
}

// onTabChange：切换 Tab 时回到第 1 页并重查，避免新 Tab 停在上个 Tab 的页码
function onTabChange() {
  // 重置页码
  page.value = 1
  // 按新类型加载
  load()
}

// onSizeChange：改每页条数时回到第 1 页再查
function onSizeChange(size) {
  // 写入新的每页条数
  pageSize.value = size
  // 回到第 1 页
  page.value = 1
  // 重新加载
  load()
}

// onPageChange：翻页时只改页码并加载
function onPageChange(p) {
  // 写入新页码
  page.value = p
  // 重新加载
  load()
}

// cartTypeLabel：把购物车的 type 数字翻成运营看得懂的单据类型
function cartTypeLabel(t) {
  // 用对象映射，未命中就显示「其他」
  return ({ 1: '商品单', 2: '报价单', 3: '样品单', 4: '采购单' })[t] || '其他'
}

// cartTypeTag：按单据类型返回 element-plus 标签配色
function cartTypeTag(t) {
  // 商品单用主色，报价/样品/采购用不同颜色便于区分
  return ({ 1: 'primary', 2: 'warning', 3: 'success', 4: 'info' })[t] || 'info'
}

// downTypeLabel：把下载记录的 proid 代码翻成资料名称
function downTypeLabel(p) {
  // 前端写死映射，和商品下载接口里的 type 取值一致
  return ({ ppdf: '产品图PDF', '2d': '2D图', '3d': '3D图', sgs: 'SGS报告', comimg: '承诺书' })[p] || p || '-'
}

// firstImage：从轮播图 JSON 字符串里取第一张，给足迹列表做缩略图
function firstImage(raw) {
  // 空值直接返回空串，el-image 不会渲染
  if (!raw) return ''
  // 用 try 包住，老数据可能不是合法 JSON
  try {
    // 解析成数组
    const arr = JSON.parse(raw)
    // 是数组且有元素就取第一张
    return Array.isArray(arr) && arr.length ? arr[0] : ''
  } catch (e) {
    // 不是 JSON 就按逗号分隔取第一段兜底（整行是一个兜底意图）
    return String(raw).split(',')[0] || ''
  }
}

// 页面挂载后立即加载第一页购物车数据
onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.title { font-size: 16.5px; font-weight: 600; }
.hint { font-size: 12.5px; color: #909399; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.tabs { margin-top: 4px; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.cell-goods { display: flex; align-items: center; gap: 8px; }
.thumb { width: 40px; height: 40px; flex: none; border-radius: 4px; }
.sub { font-size: 12px; color: #909399; }
</style>
