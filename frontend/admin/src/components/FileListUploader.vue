<template>
  <div class="file-list-uploader">
    <div v-for="(u, i) in list" :key="i" class="file-item">
      <el-image v-if="isImage(u)" :src="u" fit="cover" :preview-src-list="[u]" preview-teleported class="thumb" />
      <a v-else :href="u" target="_blank" class="file-link">{{ fileName(u) }}</a>
      <el-icon class="del" @click="remove(i)"><Close /></el-icon>
    </div>
    <el-upload v-if="!limit || list.length < limit" :show-file-list="false" :multiple="multiple"
      :http-request="doUpload" :accept="accept">
      <div class="add"><el-icon><Plus /></el-icon><span class="tip">{{ tip }}</span></div>
    </el-upload>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Close } from '@element-plus/icons-vue'
import request from '@/utils/request'

// 通用多文件上传：v-model 绑定 URL 数组，图片显示缩略图、其它类型显示文件链接。
// 走 /admin/attachment/upload，返回 { url }。与 FileUploader 的区别是支持多值与混合类型
// （如商品「3D图集」需要一次传多张图片/工程图）。
const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  accept: { type: String, default: 'image/*' },
  tip: { type: String, default: '上传' },
  multiple: { type: Boolean, default: true },
  limit: { type: Number, default: 0 }
})
const emit = defineEmits(['update:modelValue'])

const list = computed(() => props.modelValue || [])

const isImage = (u) => /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i.test(u || '')
const fileName = (u) => (u || '').substring(u.lastIndexOf('/') + 1) || u

async function doUpload({ file }) {
  const fd = new FormData()
  fd.append('file', file)
  try {
    const res = await request.post('/admin/attachment/upload', fd)
    const url = res?.url
    if (url) emit('update:modelValue', [...list.value, url])
    ElMessage.success('上传成功')
  } catch (e) { /* 拦截器已提示 */ }
}
function remove(i) {
  const next = list.value.slice()
  next.splice(i, 1)
  emit('update:modelValue', next)
}
</script>

<style scoped>
.file-list-uploader { display: flex; flex-wrap: wrap; gap: 8px; }
.file-item { position: relative; display: inline-flex; align-items: center; }
.thumb { width: 80px; height: 80px; border-radius: 4px; }
.file-link { color: #409eff; font-size: 13px; word-break: break-all; max-width: 220px; }
.del { position: absolute; top: -6px; right: -6px; background: #f56c6c; color: #fff;
  border-radius: 50%; padding: 2px; cursor: pointer; font-size: 12px; }
.add { width: 80px; height: 80px; padding: 0 8px; border: 1px dashed #dcdfe6; border-radius: 4px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  color: #909399; cursor: pointer; text-align: center; }
.add:hover { border-color: #409eff; color: #409eff; }
.tip { font-size: 12px; line-height: 1.2; }
</style>
