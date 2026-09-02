<template>
  <div class="p-6 max-w-6xl mx-auto">
    <div class="flex items-center gap-2 mb-5">
      <IconFileImport class="text-brand-600" :size="22" />
      <h2 class="text-lg font-semibold">商品批量导入</h2>
    </div>

    <!-- 步骤指示 -->
    <div class="flex items-center gap-3 mb-6 text-sm">
      <span :class="step>=1?'bg-brand-600 text-white':'bg-gray-200 text-gray-600'" class="px-3 py-1 rounded-full">1. 上传文件</span>
      <span :class="step>=2?'bg-brand-600 text-white':'bg-gray-200 text-gray-600'" class="px-3 py-1 rounded-full">2. 预览数据</span>
      <span :class="step>=3?'bg-green-600 text-white':'bg-gray-200 text-gray-600'" class="px-3 py-1 rounded-full">3. 确认导入</span>
    </div>

    <!-- 上传区 -->
    <div class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6">
      <input ref="fileInput" type="file" accept=".xlsx,.xls" class="hidden" @change="onFileChange" />
      <button class="px-5 py-2 bg-brand-600 text-white rounded hover:bg-brand-700" @click="fileInput.click()" :disabled="uploading">
        {{ uploading ? '上传中…' : (selectedFile ? '重新选择' : '选择 Excel 文件') }}
      </button>
      <p v-if="selectedFile" class="mt-3 text-sm text-gray-600">{{ selectedFile.name }}</p>
      <p class="mt-2 text-xs text-gray-400">支持 .xlsx / .xls，需包含表头行</p>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="mb-4 px-4 py-2 bg-red-50 text-red-600 rounded text-sm">{{ error }}</div>

    <!-- 预览区 -->
    <div v-if="preview.rows && preview.rows.length" class="mb-6">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm text-gray-600">共 {{ preview.count }} 行数据，预览前 20 行</span>
        <span class="text-xs text-gray-400">import_id: {{ preview.import_id }}</span>
      </div>
      <div class="overflow-auto border rounded max-h-96">
        <table class="min-w-full text-xs">
          <thead class="bg-gray-50 sticky top-0">
            <tr>
              <th v-for="col in preview.columns" :key="col.key" class="px-3 py-2 text-left font-medium text-gray-700 border-b whitespace-nowrap">{{ col.title }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in preview.rows.slice(0,20)" :key="i" class="even:bg-gray-50">
              <td v-for="col in preview.columns" :key="col.key" class="px-3 py-1.5 border-b text-gray-600 whitespace-nowrap">{{ row[col.key] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div v-if="step>=2" class="flex gap-3">
      <button class="px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50" :disabled="confirming" @click="confirmImport">
        {{ confirming ? '导入中…' : '确认导入' }}
      </button>
      <button class="px-5 py-2 border rounded hover:bg-gray-50" @click="resetAll">重新上传</button>
    </div>

    <!-- 导入结果 -->
    <div v-if="result" class="mt-6 p-4 bg-gray-50 rounded text-sm">
      <p class="font-medium mb-2">导入结果</p>
      <p>成功：<span class="text-green-600 font-medium">{{ result.success_count }}</span> 条</p>
      <p>新增：{{ result.created_count }} 条 ｜ 更新：{{ result.updated_count }} 条</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { IconFileImport } from '@tabler/icons-vue'
import { adminUpload, adminPost } from '../../api.js'

const fileInput = ref(null)
const selectedFile = ref(null)
const uploading = ref(false)
const confirming = ref(false)
const error = ref('')
const step = ref(1)
const preview = reactive({ import_id: '', columns: [], rows: [], count: 0 })
const result = ref(null)

const fileFields = ['goods_name','cate_str','code','seller_id','stock','moq','price','original_price','unit','slider_image','desc']

function onFileChange(e) {
  const f = e.target.files[0]
  if (!f) return
  selectedFile.value = f
  error.value = ''
  result.value = null
  uploadFile()
}

async function uploadFile() {
  if (!selectedFile.value) return
  uploading.value = true
  error.value = ''
  try {
    const data = await adminUpload('/import/uploadExcel', selectedFile.value)
    preview.import_id = data.import_id || ''
    // 列映射：后端返回 columns 为 [{key,title}] 或原始字段数组
    const cols = data.columns || fileFields.map(k => ({ key: k, title: k }))
    preview.columns = cols.map(c => typeof c === 'string' ? { key: c, title: c } : c)
    preview.rows = data.preview || data.rows || []
    preview.count = data.count || preview.rows.length
    step.value = preview.rows.length ? 2 : 1
  } catch (err) {
    error.value = err.message || '上传失败'
  } finally {
    uploading.value = false
  }
}

async function confirmImport() {
  if (!preview.import_id) { error.value = '请先上传文件'; return }
  confirming.value = true
  error.value = ''
  try {
    const data = await adminPost('/import/confirmImport', { import_id: preview.import_id, confirm: 1 })
    result.value = {
      success_count: data.success_count ?? 0,
      created_count: data.created_count ?? 0,
      updated_count: data.updated_count ?? 0,
    }
    step.value = 3
  } catch (err) {
    error.value = err.message || '导入失败'
  } finally {
    confirming.value = false
  }
}

function resetAll() {
  selectedFile.value = null
  preview.import_id = ''
  preview.columns = []
  preview.rows = []
  preview.count = 0
  result.value = null
  step.value = 1
  if (fileInput.value) fileInput.value.value = ''
}
</script>
