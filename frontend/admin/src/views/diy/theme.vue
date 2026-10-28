<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">主题风格</span>
      <div class="ops">
        <el-button :icon="Refresh" @click="load">刷新</el-button>
      </div>
    </div>
    <el-table v-loading="loading" :data="list" border stripe height="calc(100vh - 230px)">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="主题名称" min-width="200" show-overflow-tooltip />
      <el-table-column prop="thumb" label="预览图" width="120">
        <template #default="{ row }">
          <el-image v-if="row.thumb" :src="row.thumb" style="width:80px;height:48px" fit="cover"
            :preview-src-list="[row.thumb]" preview-teleported />
          <span v-else style="color:#909399">-</span>
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="创建时间" width="170" />
      <template #empty><el-empty description="暂无数据" :image-size="70" /></template>
    </el-table>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    const res = await request.get('/addons/diy/admin.diy/theme')
    const arr = Array.isArray(res) ? res : (res?.data || res?.list || res?.rows || [])
    list.value = arr
  } catch (e) { list.value = [] } finally { loading.value = false }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16.5px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
