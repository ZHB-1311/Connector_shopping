<template>
  <div class="rich-editor">
    <div class="re-toolbar">
      <button type="button" title="加粗" @click="cmd('bold')"><b>B</b></button>
      <button type="button" title="斜体" @click="cmd('italic')"><i>I</i></button>
      <button type="button" title="下划线" @click="cmd('underline')"><u>U</u></button>
      <button type="button" title="删除线" @click="cmd('strikeThrough')"><s>S</s></button>
      <span class="sep" />
      <button type="button" title="标题" @click="cmd('formatBlock', 'h2')">H2</button>
      <button type="button" title="小标题" @click="cmd('formatBlock', 'h3')">H3</button>
      <button type="button" title="正文" @click="cmd('formatBlock', 'p')">正文</button>
      <span class="sep" />
      <button type="button" title="无序列表" @click="cmd('insertUnorderedList')">• 列表</button>
      <button type="button" title="有序列表" @click="cmd('insertOrderedList')">1. 列表</button>
      <span class="sep" />
      <button type="button" title="左对齐" @click="cmd('justifyLeft')">左</button>
      <button type="button" title="居中" @click="cmd('justifyCenter')">中</button>
      <button type="button" title="右对齐" @click="cmd('justifyRight')">右</button>
      <span class="sep" />
      <button type="button" title="插入链接" @click="insertLink">链接</button>
      <button v-if="image" type="button" title="插入图片" @click="pickImage">图片</button>
      <span class="sep" />
      <button type="button" title="清除格式" @click="cmd('removeFormat')">清除格式</button>
      <button type="button" :class="{ active: sourceMode }" title="HTML 源码" @click="toggleSource">&lt;/&gt;</button>
    </div>
    <textarea v-if="sourceMode" v-model="sourceText" class="re-source" :style="{ height: height + 'px' }"
      @input="onSourceInput" />
    <div v-else ref="bodyRef" class="re-body" contenteditable="true" :style="{ height: height + 'px' }"
      @input="onInput" @blur="onInput" />
    <input v-if="image" ref="fileRef" type="file" accept="image/*" class="hidden-file" @change="onFileChange">
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

// 轻量富文本：contenteditable + document.execCommand，不引入额外依赖。
// v-model 绑定 HTML 字符串（前台协议页用 v-html 渲染）。
const props = defineProps({
  modelValue: { type: String, default: '' },
  height: { type: Number, default: 420 },
  // 关闭图片按钮（公告本期不支持图片上传）
  image: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])

const bodyRef = ref()
const fileRef = ref()
const sourceMode = ref(false)
const sourceText = ref('')

function currentHtml() {
  return bodyRef.value ? bodyRef.value.innerHTML : ''
}

onMounted(() => {
  if (bodyRef.value) bodyRef.value.innerHTML = props.modelValue || ''
})

// 外部换数据（重新加载/切换 tab）时才回写，避免输入过程中光标跳动
watch(() => props.modelValue, (v) => {
  const val = v || ''
  if (sourceMode.value) {
    if (sourceText.value !== val) sourceText.value = val
    return
  }
  if (bodyRef.value && bodyRef.value.innerHTML !== val) bodyRef.value.innerHTML = val
})

function onInput() {
  emit('update:modelValue', currentHtml())
}

function onSourceInput() {
  emit('update:modelValue', sourceText.value)
  if (bodyRef.value) bodyRef.value.innerHTML = sourceText.value
}

function cmd(command, arg) {
  if (sourceMode.value) return
  if (bodyRef.value) bodyRef.value.focus()
  document.execCommand(command, false, arg || null)
  onInput()
}

function insertLink() {
  if (sourceMode.value) return
  const url = window.prompt('请输入链接地址（含 http:// 或 https://）', 'https://')
  if (!url) return
  cmd('createLink', url)
}

function pickImage() {
  if (sourceMode.value) return
  fileRef.value?.click()
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return
  const fd = new FormData()
  fd.append('file', file)
  try {
    // 编辑器插图同样放宽到 10 分钟：大图在弱上行下会超过全局 30 秒
    const res = await request.post('/admin/attachment/upload', fd, { timeout: 10 * 60 * 1000 })
    if (res?.url) cmd('insertHTML', `<img src="${res.url}" style="max-width:100%" />`)
  } catch (err) { /* 拦截器已提示 */ }
}

async function toggleSource() {
  if (!sourceMode.value) {
    sourceText.value = currentHtml()
    sourceMode.value = true
    return
  }
  sourceMode.value = false
  await nextTick()
  if (bodyRef.value) bodyRef.value.innerHTML = sourceText.value
  emit('update:modelValue', sourceText.value)
}
</script>

<style scoped>
.rich-editor { border: 1px solid #dcdfe6; border-radius: 4px; width: 100%; max-width: 900px; background: #fff; }
.re-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 6px 8px;
  border-bottom: 1px solid #ebeef5; background: #fafafa; }
.re-toolbar button { min-width: 28px; height: 26px; padding: 0 7px; border: 1px solid transparent;
  border-radius: 3px; background: transparent; color: #606266; font-size: 12.5px; cursor: pointer; }
.re-toolbar button:hover { background: #ecf5ff; border-color: #b3d8ff; color: #409eff; }
.re-toolbar button.active { background: #409eff; border-color: #409eff; color: #fff; }
.sep { width: 1px; height: 16px; margin: 0 5px; background: #dcdfe6; }
.re-body { padding: 10px 12px; overflow-y: auto; outline: none; font-size: 14.5px; line-height: 1.7; color: #303133; }
.re-body :deep(img) { max-width: 100%; }
.re-source { display: block; width: 100%; box-sizing: border-box; padding: 10px 12px; border: 0;
  outline: none; resize: vertical; font-family: Consolas, Monaco, monospace; font-size: 12.5px; line-height: 1.6; }
.hidden-file { display: none; }
</style>
