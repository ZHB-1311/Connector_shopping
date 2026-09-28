<template>
  <el-dialog
    v-model="visible"
    title="批量导入商户"
    width="480px"
    :close-on-click-modal="false"
    destroy-on-close
    @closed="reset"
  >
    <el-upload
      ref="uploadRef"
      drag
      :auto-upload="false"
      :limit="1"
      accept=".xls,.xlsx"
      :on-change="onChange"
      :on-exceed="onExceed"
      :on-remove="onRemove"
    >
      <el-icon class="upload-ico"><UploadFilled /></el-icon>
      <div class="upload-text">将 Excel 文件拖到此处，或<em>点击选择</em></div>
      <template #tip>
        <div class="upload-tip">支持 .xls/.xlsx 文件；账号=简码，初始密码=123456</div>
      </template>
    </el-upload>

    <el-alert
      class="result"
      :title="resultText"
      :type="resultType"
      :closable="false"
      show-icon
      v-if="resultText"
    />

    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :disabled="!file" :loading="importing" @click="confirmImport">导 入</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import request from '@/utils/request'

const emit = defineEmits(['success', 'closed'])

const visible = ref(false)
const importing = ref(false)
const file = ref(null)
const uploadRef = ref()
const resultText = ref('')
const resultType = ref('success')

function open() {
  visible.value = true
}
function reset() {
  file.value = null
  resultText.value = ''
  uploadRef.value?.clearFiles()
}
function onChange(uploadFile) {
  file.value = uploadFile.raw || null
  resultText.value = ''
}
function onRemove() {
  file.value = null
}
function onExceed() {
  ElMessage.warning('一次只能导入一个文件')
}

async function confirmImport() {
  if (!file.value) {
    ElMessage.warning('请先选择 Excel 文件')
    return
  }
  importing.value = true
  try {
    const fd = new FormData()
    fd.append('file', file.value)
    const res = await request.post('/admin/seller/importConfirm', fd)
    const ok = Number(res?.success || 0)
    const fail = Array.isArray(res?.failed) ? res.failed.length : 0
    resultType.value = fail > 0 ? 'warning' : 'success'
    resultText.value = `成功导入 ${ok} 家${fail > 0 ? `，失败 ${fail} 家` : ''}`
    ElMessage.success(resultText.value)
    emit('success')
  } catch (e) {
    resultType.value = 'error'
    resultText.value = '导入失败'
  } finally {
    importing.value = false
  }
}

defineExpose({ open })
</script>

<style scoped>
.upload-ico {
  font-size: 44px;
  color: var(--el-color-primary);
}
.upload-text {
  color: var(--el-text-color-regular);
  font-size: 14px;
}
.upload-text em {
  color: var(--el-color-primary);
  font-style: normal;
}
.upload-tip {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.result {
  margin-top: 14px;
}
</style>
