<template>
  <DataTable :data="list" :loading="loading" :total="total" :page="page" :page-size="pageSize"
    @change="onPagerChange">
    <template #toolbar>
      <span class="title">海报列表</span>
      <div class="ops">
        <el-select v-model="query.jid" placeholder="全部期刊" clearable filterable style="width:220px" @change="reload">
          <el-option v-for="j in journals" :key="j.id" :label="j.name + ' (ID:' + j.id + ') 海报数：' + (j.poster_count || 0)" :value="j.id" />
        </el-select>
        <el-input v-model="query.name" placeholder="海报名称/公司名" clearable style="width:200px"
          @keyup.enter="reload" @clear="reload" />
        <el-button :type="query.dup === 'img' ? 'primary' : 'default'" @click="toggleDup('img')">图片重复</el-button>
        <el-button :type="query.dup === 'name' ? 'primary' : 'default'" @click="toggleDup('name')">名称重复</el-button>
        <el-button type="primary" :icon="Search" @click="reload">查询</el-button>
        <el-button :icon="Refresh" @click="reload">刷新</el-button>
      </div>
    </template>

    <el-table-column prop="jid" label="期刊ID" width="90" />
    <el-table-column prop="jname" label="期刊" min-width="180" show-overflow-tooltip />
    <el-table-column label="图片" width="100">
      <template #default="{ row }">
        <el-image v-if="row.img" :src="row.img" style="width:60px;height:60px" fit="cover"
          :preview-src-list="[row.img]" preview-teleported />
      </template>
    </el-table-column>
    <el-table-column prop="txt" label="名称" min-width="240" show-overflow-tooltip />
    <el-table-column label="时间" width="160">
      <template #default="{ row }">{{ fmtTime(row.time) }}</template>
    </el-table-column>
    <el-table-column label="操作" width="240" fixed="right">
      <template #default="{ row }">
        <el-button link type="primary" @click="renamePoster(row)">重命名</el-button>
        <el-button link type="warning" @click="openMove(row, 'mv')">移动</el-button>
        <el-button link type="success" @click="openMove(row, 'cp')">复制</el-button>
        <el-button link type="danger" @click="deletePoster(row)">删除</el-button>
      </template>
    </el-table-column>
  </DataTable>

  <el-dialog v-model="moveVisible" :title="moveMode === 'mv' ? '移动到其他期刊' : '复制到其他期刊'" width="420px">
    <el-select v-model="moveTarget" placeholder="请选择目标期刊" filterable style="width:100%">
      <el-option v-for="j in targetJournals" :key="j.id" :label="j.name + ' (ID:' + j.id + ')'" :value="j.id" />
    </el-select>
    <template #footer>
      <el-button @click="moveVisible = false">取消</el-button>
      <el-button type="primary" :loading="moving" @click="confirmMove">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import { pickList, pickTotal } from '@/utils/list'
import DataTable from '@/components/DataTable.vue'

const journals = ref([])
const list = ref([])
const loading = ref(false)
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const query = reactive({ jid: '', name: '', dup: '' })

const moveVisible = ref(false)
const moving = ref(false)
const moveMode = ref('mv')
const moveTarget = ref('')
const currentPoster = ref(null)
const targetJournals = computed(() => journals.value.filter((j) => Number(j.id) !== Number(currentPoster.value?.jid)))

async function loadJournals() {
  try {
    const res = await request.get('/admin/journal/cate')
    journals.value = pickList(res)
  } catch (e) {
    journals.value = []
  }
}

async function load() {
  loading.value = true
  try {
    const params = { page: page.value, limit: pageSize.value }
    if (query.jid !== '' && query.jid != null) params.jid = query.jid
    if (query.name) params.name = query.name
    if (query.dup) params.dup = query.dup
    const res = await request.get('/admin/journal/posterList', { params })
    list.value = pickList(res)
    total.value = Number(pickTotal(res, 0))
  } catch (e) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function reload() { page.value = 1; load() }
function onPagerChange(p, s) {
  if (s !== undefined && s !== null) pageSize.value = s
  page.value = p
  load()
}
function toggleDup(d) { query.dup = query.dup === d ? '' : d; reload() }
function fmtTime(t) {
  if (!t) return '-'
  const n = Number(t)
  if (!n) return String(t)
  const d = new Date(n * 1000)
  const p = (x) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

async function renamePoster(p) {
  let val
  try {
    const r = await ElMessageBox.prompt('请输入新的名称', '重命名海报', { inputValue: p.txt || '' })
    val = (r.value || '').trim()
  } catch (e) { return }
  if (!val) { ElMessage.warning('名称不能为空'); return }
  try {
    await request.post('/admin/journal/posterRename', { jid: p.jid, idx: p.idx, txt: val })
    ElMessage.success('已重命名')
    load()
  } catch (e) { /* ignore */ }
}

async function deletePoster(p) {
  try { await ElMessageBox.confirm('确定要删除该海报吗？', '提示', { type: 'warning' }) } catch (e) { return }
  try {
    await request.post('/admin/journal/posterDelete', { jid: p.jid, idx: p.idx })
    ElMessage.success('已删除')
    load()
  } catch (e) { /* ignore */ }
}

function openMove(p, mode) {
  currentPoster.value = p
  moveMode.value = mode
  moveTarget.value = ''
  moveVisible.value = true
}

async function confirmMove() {
  if (!moveTarget.value) { ElMessage.warning('请选择目标期刊'); return }
  moving.value = true
  try {
    const url = moveMode.value === 'mv' ? '/admin/journal/posterMove' : '/admin/journal/posterCopy'
    await request.post(url, { jid: currentPoster.value.jid, idx: currentPoster.value.idx, target_jid: moveTarget.value })
    ElMessage.success(moveMode.value === 'mv' ? '已移动' : '已复制')
    moveVisible.value = false
    load()
  } catch (e) { /* ignore */ } finally {
    moving.value = false
  }
}

onMounted(() => { loadJournals(); load() })
</script>

<style scoped>
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
