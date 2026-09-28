<template>
  <el-dialog :model-value="modelValue" title="商品操作日志" width="920px" destroy-on-close
    @update:model-value="(v) => emit('update:modelValue', v)">
    <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
      height="52vh" empty-text="暂无消息" @change="onPagerChange">
      <template #toolbar>
        <span class="unread">未读：{{ unread }}</span>
        <div class="ops">
          <el-button size="small" @click="markAll">全部已读</el-button>
          <el-dropdown size="small" @command="clean">
            <el-button size="small">清理日志<el-icon><ArrowDown /></el-icon></el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :command="1">清理 30 天前</el-dropdown-item>
                <el-dropdown-item :command="3">清理 90 天前</el-dropdown-item>
                <el-dropdown-item :command="6">清理 180 天前</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </template>

      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="seller_name" label="商户" width="120" show-overflow-tooltip />
      <el-table-column prop="goods_name" label="商品" min-width="160" show-overflow-tooltip />
      <el-table-column prop="sku" label="SKU" width="130" show-overflow-tooltip />
      <el-table-column prop="content" label="变动内容" min-width="200" show-overflow-tooltip />
      <el-table-column prop="type" label="类型" width="70" />
      <el-table-column label="时间" width="170">
        <template #default="{ row }">{{ fmtTime(row.ctime) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.is_new ? 'danger' : 'info'" size="small">{{ row.is_new ? '未读' : '已读' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.is_new" link type="primary" @click="markOne(row)">已读</el-button>
          <el-button link type="danger" @click="removeOne(row)">删除</el-button>
        </template>
      </el-table-column>
    </DataTable>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import request from '@/utils/request'
import DataTable from '@/components/DataTable.vue'

// 商品操作日志弹窗（seller_log）。可被商品页复用。
const props = defineProps({
  modelValue: { type: Boolean, default: false }
})
const emit = defineEmits(['update:modelValue'])

const list = ref([])
const total = ref(0)
const unread = ref(0)
const loading = ref(false)
const page = ref(1)
const pageSize = ref(20)

function fmtTime(t) {
  if (!t) return '-'
  const d = new Date(Number(t) * 1000)
  if (isNaN(d.getTime())) return t
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

async function load() {
  loading.value = true
  try {
    const res = await request.post('/admin/goods/listlog', { page: page.value, limit: pageSize.value })
    list.value = res?.list || res?.data || []
    total.value = Number(res?.total || list.value.length)
    unread.value = Number(res?.unread_count || 0)
  } catch (e) { list.value = []; total.value = 0 } finally { loading.value = false }
}

function onPagerChange(p, s) { page.value = p; pageSize.value = s; load() }

async function markOne(row) {
  try { await request.post('/admin/goods/markAsRead', { id: row.id }); load() } catch (e) {}
}
async function markAll() {
  try { await request.post('/admin/goods/markAllAsRead', {}); ElMessage.success('已全部标记已读'); load() } catch (e) {}
}
async function removeOne(row) {
  try { await ElMessageBox.confirm('确定删除该条日志？', '提示', { type: 'warning' }) } catch (e) { return }
  try { await request.post('/admin/goods/batchDeleteMessages', { ids: [row.id] }); load() } catch (e) {}
}
async function clean(range) {
  const label = { 1: '30 天前', 3: '90 天前', 6: '180 天前' }[range]
  try { await ElMessageBox.confirm(`确定清理 ${label} 的日志？`, '危险操作', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/goods/deleteMessagesByTime', { time_range: range })
    ElMessage.success('清理完成')
    page.value = 1
    load()
  } catch (e) {}
}

watch(() => props.modelValue, (v) => { if (v) { page.value = 1; load() } })
</script>

<style scoped>
.unread { font-size: 14px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
