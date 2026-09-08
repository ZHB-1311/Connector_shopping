<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">站内信模板</span>
      <div class="ops">
        <el-button type="primary" :icon="Refresh" @click="load">重新加载</el-button>
        <el-button type="success" :loading="saving" @click="saveAll">保存全部</el-button>
      </div>
    </div>
    <el-form v-loading="loading" ref="formRef" :model="form" label-width="160px">
      <el-form-item v-for="t in types" :key="t.type" :label="t.label">
        <el-input v-model="form[t.type].title" placeholder="标题" style="margin-bottom:6px">
          <template #prepend>标题</template>
        </el-input>
        <el-input v-model="form[t.type].content" type="textarea" :rows="4" placeholder="内容（支持变量占位符）" />
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const types = [
  { type: 1, label: '注册欢迎' },
  { type: 2, label: '订单通知' },
  { type: 3, label: '支付成功' },
  { type: 4, label: '发货通知' },
  { type: 5, label: '退款通知' },
  { type: 6, label: '积分变更' },
  { type: 7, label: '系统公告' }
]

const loading = ref(false)
const saving = ref(false)
const form = reactive({})
for (const t of types) form[t.type] = { title: '', content: '' }

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/system/temp')
    if (res && typeof res === 'object') {
      for (const t of types) {
        const v = res[t.type] || {}
        form[t.type] = { title: v.title || '', content: v.content || '' }
      }
    }
  } catch (e) {} finally { loading.value = false }
}

async function saveAll() {
  saving.value = true
  try {
    for (const t of types) {
      await request.post('/admin/system/temp', {
        type: t.type,
        title: form[t.type].title,
        content: form[t.type].content
      })
    }
    ElMessage.success('保存成功')
  } catch (e) {} finally { saving.value = false }
}

onMounted(load)
</script>

<style scoped>
.bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 600; }
.ops { margin-left: auto; display: flex; gap: 8px; }
</style>
