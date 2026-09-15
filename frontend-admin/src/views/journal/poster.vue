<template>
  <div class="poster-gen">
    <div class="bar">
      <span class="title">智能海报生成器</span>
      <el-select
        v-model="jid"
        placeholder="选择期刊（可选，用于定位素材）"
        clearable
        filterable
        style="width:260px"
        @change="reload"
      >
        <el-option v-for="j in journals" :key="j.id" :label="j.name" :value="j.id" />
      </el-select>
      <el-button :icon="Refresh" @click="reload">刷新</el-button>
      <el-button type="primary" :icon="TopRight" @click="openNew">新窗口打开</el-button>
    </div>
    <iframe :src="src" class="frame" frameborder="0" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Refresh, TopRight } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { pickList } from '@/utils/list'

const route = useRoute()
const jid = ref(route.query.jid ? Number(route.query.jid) : '')
const journals = ref([])

const src = computed(() => (jid.value ? `/poster?jid=${jid.value}` : '/poster'))

function reload() {
  // 修改 jid 后强制 iframe 重新加载
  const el = document.querySelector('.poster-gen .frame')
  if (el) el.setAttribute('src', src.value)
}

function openNew() {
  window.open(src.value, '_blank')
}

onMounted(async () => {
  try {
    const res = await request.get('/admin/journal/index', { params: { page: 1, limit: 200 } })
    journals.value = pickList(res)
  } catch (e) {
    /* ignore */
  }
})
</script>

<style scoped>
.poster-gen { display: flex; flex-direction: column; height: calc(100vh - 120px); }
.bar { display: flex; align-items: center; gap: 12px; padding: 0 4px 12px; }
.bar .title { font-size: 16px; font-weight: 600; }
.frame { flex: 1; width: 100%; border: 1px solid #ebeef5; border-radius: 6px; background: #fff; }
</style>
