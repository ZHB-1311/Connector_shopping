<template>
  <el-card shadow="never">
    <div class="bar">
      <span class="title">用户协议</span>
      <div class="ops">
        <el-button type="primary" :icon="Refresh" @click="load">重新加载</el-button>
        <el-button type="success" :loading="saving" @click="save">保存</el-button>
      </div>
    </div>
    <el-form v-loading="loading" ref="formRef" :model="form" label-width="120px">
      <el-form-item label="用户协议">
        <el-input v-model="form['1']" type="textarea" :rows="10" />
      </el-form-item>
      <el-form-item label="隐私政策">
        <el-input v-model="form['2']" type="textarea" :rows="10" />
      </el-form-item>
      <el-form-item label="其它协议">
        <el-input v-model="form['3']" type="textarea" :rows="10" />
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const saving = ref(false)
const form = reactive({ '1': '', '2': '', '3': '' })

async function load() {
  loading.value = true
  try {
    const res = await request.get('/admin/system/agreement')
    if (res && typeof res === 'object') {
      for (const k of Object.keys(form)) delete form[k]
      Object.assign(form, { '1': '', '2': '', '3': '' }, res)
    }
  } catch (e) {} finally { loading.value = false }
}

async function save() {
  saving.value = true
  try {
    // 协议是按 type 单条保存：这里循环三次提交（与后端 findOne+upsert 一致）
    for (const t of ['1', '2', '3']) {
      await request.post('/admin/system/agreement', { type: Number(t), content: form[t] })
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
