<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">客服工作台</span>
      <div class="ops">
        <el-input v-model="keyword" placeholder="关键词" clearable style="width:240px"
          @keyup.enter="reload" @clear="reload" />
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="customer_id" label="访客标识" min-width="180" show-overflow-tooltip />
      <el-table-column prop="customer_name" label="访客名称" min-width="140" show-overflow-tooltip />
      <el-table-column prop="customer_ip" label="IP" width="140" />
      <el-table-column prop="province" label="地区" width="140">
        <template #default="{ row }">{{ [row.province, row.city].filter(Boolean).join(' / ') || '-' }}</template>
      </el-table-column>
      <el-table-column prop="online_status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.online_status === 1 ? 'success' : 'info'">{{ row.online_status === 1 ? '在线' : '离线' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="首次访问" width="170" />
      <el-table-column prop="update_time" label="最近活跃" width="170" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openLog(row)">会话记录</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
    <el-pagination class="pager" background layout="total, sizes, prev, pager, next"
      :total="total" :page-size="pageSize" :current-page="page" :page-sizes="[10,20,50,100]"
      @size-change="(s)=>{pageSize=s; page=1; load()}" @current-change="(p)=>{page=p; load()}" />

    <el-dialog v-model="logVisible" title="会话记录" width="720px" destroy-on-close>
      <div class="chat-log">
        <div v-for="(m, i) in logs" :key="i" class="chat-item" :class="{ self: m.from_id !== currentId }">
          <div class="bubble">
            <div class="meta">{{ m.from_id }} · {{ m.time }}</div>
            <div class="content">{{ typeof m.content === 'string' ? m.content : JSON.stringify(m.content) }}</div>
          </div>
        </div>
        <el-empty v-if="!logs.length" description="暂无会话" :image-size="60" />
      </div>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { pickList, pickTotal } from '@/utils/list'
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')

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

const logVisible = ref(false)
const logs = ref([])
const currentId = ref('')
async function openLog(row) {
  currentId.value = row.customer_id
  logs.value = []
  logVisible.value = true
  try {
    const res = await request.get('/addons/chat/admin.index/log', { params: { customerId: row.customer_id, limit: 200 } })
    const arr = pickList(res)
    logs.value = Array.isArray(arr) ? arr : (arr?.data || [])
  } catch (e) {}
}

async function remove(row) {
  try { await ElMessageBox.confirm('确定删除该访客及其会话？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.get('/addons/chat/admin.index/del', { params: { id: row.id } })
    ElMessage.success('删除成功')
    load()
  } catch (e) {}
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
.chat-log { max-height: 460px; overflow-y: auto; padding: 8px; background: #f5f7fa; border-radius: 6px; }
.chat-item { display: flex; margin-bottom: 10px; }
.chat-item.self { justify-content: flex-end; }
.bubble { max-width: 70%; background: #fff; border-radius: 8px; padding: 8px 12px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
.chat-item.self .bubble { background: #d9ecff; }
.meta { font-size: 12px; color: #909399; margin-bottom: 4px; }
.content { font-size: 14px; color: #303133; white-space: pre-wrap; word-break: break-all; }
</style>
