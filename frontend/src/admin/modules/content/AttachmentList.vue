<script setup>
// 附件上传（资源管理）
import { ref } from 'vue'
import { IconUpload, IconCheck, IconPhoto, IconFile } from '@tabler/icons-vue'
import { adminUpload } from '../../api'

const fileInput = ref(null)
const uploading = ref(false)
const results = ref([])

async function onUpload(e) {
  const files = e.target.files
  if (!files.length) return
  uploading.value = true
  try {
    for (const f of files) {
      try {
        const r = await adminUpload('/attachment/upload', f)
        const url = r.data?.url || r.url || ''
        results.value.unshift({ name: f.name, size: f.size, url, ok: true })
      } catch (err) {
        results.value.unshift({ name: f.name, size: f.size, url: '', ok: false, err: err.message })
      }
    }
  } finally { uploading.value = false }
  e.target.value = ''
}

function fmtSize(bytes) {
  if (!bytes) return '—'
  if (bytes > 1048576) return (bytes / 1048576).toFixed(2) + ' MB'
  if (bytes > 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return bytes + ' B'
}
function isImage(name) { return /\.(png|jpe?g|gif|webp|bmp|svg|ico)$/i.test(name) }
function copyUrl(u) { navigator.clipboard?.writeText(u); alert('已复制链接') }

function trigger() { fileInput.value?.click() }
</script>

<template>
  <div class="space-y-4">
    <!-- 上传区 -->
    <div class="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
      <div
        @click="trigger"
        class="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-surface/50 py-14 text-center transition-colors hover:border-brand-400 hover:bg-brand-50/30"
      >
        <IconUpload :size="40" class="text-ink-faint" />
        <p class="mt-3 text-sm font-medium text-ink">点击上传附件 / 图片</p>
        <p class="mt-1 text-xs text-ink-faint">支持图片、文件，可一次选择多个</p>
      </div>
      <input ref="fileInput" type="file" multiple class="hidden" @change="onUpload" />
    </div>

    <!-- 上传结果 -->
    <div v-if="results.length || uploading" class="rounded-2xl bg-white shadow-card ring-1 ring-line">
      <div class="border-b border-line/70 px-4 py-3"><span class="text-sm font-semibold text-ink">本次上传记录</span></div>
      <div class="grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4">
        <div v-for="(r, i) in results" :key="i" class="overflow-hidden rounded-xl ring-1 ring-line">
          <div class="flex h-32 items-center justify-center bg-surface-2">
            <img v-if="r.ok && isImage(r.name) && r.url" :src="r.url" class="h-full w-full object-cover" />
            <IconPhoto v-else-if="r.ok && r.url" :size="32" class="text-ink-faint" />
            <IconFile v-else :size="32" class="text-danger" />
          </div>
          <div class="p-3">
            <p class="truncate text-sm text-ink" :title="r.name">{{ r.name }}</p>
            <p class="mt-1 text-xs" :class="r.ok ? 'text-success' : 'text-danger'">
              {{ r.ok ? fmtSize(r.size) : (r.err || '上传失败') }}
            </p>
            <button v-if="r.ok && r.url" @click="copyUrl(r.url)" class="mt-2 inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600 hover:bg-brand-100"><IconCheck :size="13" /> 复制链接</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
