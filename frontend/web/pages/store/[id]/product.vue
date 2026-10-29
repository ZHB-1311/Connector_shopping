<template>
  <div />
</template>

<script setup lang="ts">
// 产品中心已并入「商家目录」页（/store/:id 现在就是 desc 式产品目录）。
// 保留 /store/:id/product 旧地址：带上原查询参数（分类/关键词）直接跳过去。
definePageMeta({ middleware: 'staff' })

const route = useRoute()
await navigateTo({ path: `/store/${route.params.id}`, query: route.query }, { redirectCode: 301, replace: true })
</script>
