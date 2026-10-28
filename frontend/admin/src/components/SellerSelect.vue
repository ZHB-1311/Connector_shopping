<template>
  <el-select
    :model-value="modelValue"
    filterable
    clearable
    :filter-method="filterMethod"
    placeholder="选择商家"
    style="width:180px"
    popper-class="seller-select-popper"
    @update:model-value="$emit('update:modelValue', $event)"
    @visible-change="onVisible"
  >
    <el-option v-for="s in shown" :key="s.id" :label="s.name" :value="s.id">
      <span class="ss-name">{{ s.name }}</span>
      <span class="ss-code">{{ s.code || '--' }}</span>
    </el-option>
  </el-select>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import request from '@/utils/request'
import { pickList } from '@/utils/list'

defineProps({ modelValue: { type: [Number, String, null], default: '' } })
defineEmits(['update:modelValue'])

const sellers = ref([])
const keyword = ref('')

// 商户名 + 简码都能搜到（默认 filterable 只按 label=商户名 匹配）
const shown = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return sellers.value
  return sellers.value.filter(
    (s) =>
      String(s.name || '').toLowerCase().includes(kw) ||
      String(s.code || '').toLowerCase().includes(kw)
  )
})

function filterMethod(kw) {
  keyword.value = kw
}
// 关闭下拉后清掉关键字，避免下次打开还带着上次的过滤结果
function onVisible(open) {
  if (!open) keyword.value = ''
}

onMounted(async () => {
  try {
    const res = await request.get('/admin/seller/list')
    sellers.value = pickList(res)
  } catch (e) { sellers.value = [] }
})
</script>

<style>
/* 下拉里「商户名 …… 简码」两列 */
.seller-select-popper .el-select-dropdown__item {
  display: flex;
  align-items: center;
  gap: 12px;
}
.seller-select-popper .ss-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.seller-select-popper .ss-code {
  flex: none;
  min-width: 44px;
  text-align: right;
  color: #909399;
  font-size: 12.5px;
}
.seller-select-popper .el-select-dropdown__item.is-selected .ss-code,
.seller-select-popper .el-select-dropdown__item.hover .ss-code {
  color: #606266;
}
</style>
