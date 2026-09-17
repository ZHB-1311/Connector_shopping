<template>
  <div class="workbench">
    <!-- 左侧：访客列表 -->
    <div class="side">
      <div class="side-head">
        <span class="title">客服工作台</span>
        <el-button :icon="Refresh" circle size="small" @click="load" />
      </div>
      <el-input v-model="keyword" placeholder="访客名称 / 标识" clearable size="default"
        @keyup.enter="reload" @clear="reload" style="margin-bottom:10px" />
      <el-scrollbar class="side-list">
        <div v-for="c in list" :key="c.id" class="cust" :class="{ active: current && current.id === c.id }"
          @click="selectCustomer(c)">
          <div class="cust-top">
            <span class="cust-name">{{ c.customer_name || c.customer_id }}</span>
            <el-tag size="small" :type="c.online_status === 1 ? 'success' : 'info'">
              {{ c.online_status === 1 ? '在线' : '离线' }}
            </el-tag>
          </div>
          <div class="cust-sub">{{ [c.province, c.city].filter(Boolean).join(' / ') || c.customer_ip || '-' }}</div>
          <div class="cust-sub">最近活跃：{{ c.update_time || '-' }}</div>
        </div>
        <el-empty v-if="!list.length" description="暂无访客" :image-size="60" />
      </el-scrollbar>
      <div class="side-foot">
        <el-pagination small background layout="prev, pager, next"
          :total="total" :page-size="pageSize" :current-page="page"
          @current-change="(p)=>{page=p; load()}" />
      </div>
    </div>

    <!-- 右侧：会话记录 -->
    <div class="main">
      <template v-if="current">
        <div class="main-head">
          <div class="main-title">
            {{ current.customer_name || current.customer_id }}
            <span class="ip">{{ current.customer_ip }}</span>
          </div>
          <div class="main-ops">
            <el-button :icon="Refresh" size="small" @click="loadLog">刷新会话</el-button>
            <el-button type="danger" plain size="small" @click="remove(current)">删除访客</el-button>
          </div>
        </div>
        <el-scrollbar ref="logScroll" class="chat-log" v-loading="logLoading">
          <div v-for="(m, i) in logs" :key="i" class="chat-item" :class="{ self: isSelf(m) }">
            <div class="bubble">
              <div class="meta">{{ isSelf(m) ? '客服' : '访客' }} · {{ msgTime(m) }}</div>
              <div class="content">{{ msgText(m) }}</div>
            </div>
          </div>
          <el-empty v-if="!logs.length" description="暂无会话记录" :image-size="70" />
        </el-scrollbar>
      </template>
      <el-empty v-else description="请从左侧选择访客查看会话" :image-size="90" />
    </div>
  </div>
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, nextTick, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')

const current = ref(null)
const logs = ref([])
const logLoading = ref(false)
const logScroll = ref()

async function load() {
  loading.value = true
  try {
    const body = { page: page.value, limit: pageSize.value }
    if (keyword.value) body.keyword = keyword.value
    const res = await request.post('/addons/chat/admin.index/index', body)
    const arr = pickList(res)
    list.value = arr
    total.value = pickTotal(res, arr.length)
  } catch (e) { list.value = [] } finally { loading.value = false }
}

function reload() { page.value = 1; load() }

function selectCustomer(c) {
  current.value = c
  loadLog()
}

function isSelf(m) {
  const v = m.from_id ?? m.from ?? m.type
  if (v === 'admin' || v === 'service' || v === 'kefu' || v === 'system_kefu') return true
  return Number(v) === 0
}
function msgTime(m) {
  return m.time || m.create_time || ''
}
function msgText(m) {
  const c = m.content
  if (c == null) return ''
  if (typeof c === 'string') {
    try {
      const o = JSON.parse(c)
      return o.content ?? o.text ?? c
    } catch { return c }
  }
  return c.content ?? c.text ?? JSON.stringify(c)
}

async function loadLog() {
  if (!current.value) return
  logLoading.value = true
  try {
    const res = await request.get('/addons/chat/admin.index/log', {
      params: { customerId: current.value.customer_id, limit: 200 }
    })
    const arr = pickList(res)
    logs.value = Array.isArray(arr) ? arr : (res?.data || [])
    await nextTick()
    if (logScroll.value) logScroll.value.setScrollTop(logScroll.value.wrapRef?.scrollHeight || 0)
  } catch (e) { logs.value = [] } finally { logLoading.value = false }
}

async function remove(row) {
  if (!row) return
  try { await ElMessageBox.confirm('确定删除该访客及其会话？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/addons/chat/admin.index/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    if (current.value && current.value.id === row.id) { current.value = null; logs.value = [] }
    load()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.workbench { display: flex; gap: 12px; height: calc(100vh - 130px); }
.side { width: 300px; flex-shrink: 0; display: flex; flex-direction: column; background: #fff; border-radius: 6px; padding: 12px; box-shadow: 0 1px 4px rgba(0,0,0,.06); }
.side-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.side-head .title { font-size: 16px; font-weight: 600; }
.side-list { flex: 1; }
.cust { padding: 10px 12px; border-radius: 6px; cursor: pointer; margin-bottom: 6px; border: 1px solid transparent; transition: all .15s; }
.cust:hover { background: #f5f7fa; }
.cust.active { background: #ecf5ff; border-color: #b3d8ff; }
.cust-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.cust-name { font-size: 14px; font-weight: 500; color: #303133; }
.cust-sub { font-size: 12px; color: #909399; line-height: 18px; }
.side-foot { padding-top: 8px; display: flex; justify-content: center; }
.main { flex: 1; display: flex; flex-direction: column; background: #fff; border-radius: 6px; box-shadow: 0 1px 4px rgba(0,0,0,.06); overflow: hidden; }
.main-head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid #ebeef5; }
.main-title { font-size: 15px; font-weight: 600; color: #303133; }
.main-title .ip { font-size: 12px; color: #909399; font-weight: 400; margin-left: 8px; }
.main-ops { display: flex; gap: 8px; }
.chat-log { flex: 1; padding: 16px; background: #f5f7fa; }
.chat-item { display: flex; margin-bottom: 12px; }
.chat-item.self { justify-content: flex-end; }
.bubble { max-width: 70%; background: #fff; border-radius: 8px; padding: 8px 12px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
.chat-item.self .bubble { background: #d9ecff; }
.meta { font-size: 12px; color: #909399; margin-bottom: 4px; }
.content { font-size: 14px; color: #303133; white-space: pre-wrap; word-break: break-word; }
</style>
