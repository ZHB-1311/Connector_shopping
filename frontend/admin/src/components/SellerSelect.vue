<template>
  <el-select :model-value="modelValue" filterable clearable placeholder="选择商家" style="width:180px"
    @update:model-value="$emit('update:modelValue', $event)">
    <el-option v-for="s in sellers" :key="s.id" :label="s.name" :value="s.id" />
  </el-select>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import request from '@/utils/request'
import { pickList } from '@/utils/list'

defineProps({ modelValue: { type: [Number, String, null], default: '' } })
defineEmits(['update:modelValue'])

const sellers = ref([])
onMounted(async () => {
  try {
    const res = await request.get('/admin/seller/list')
    sellers.value = pickList(res)
  } catch (e) { sellers.value = [] }
})
</script>
