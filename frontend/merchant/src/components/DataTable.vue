<template>
  <div class="dt m-card">
    <header v-if="$slots.toolbar" class="dt__bar">
      <slot name="toolbar" />
    </header>

    <div class="dt__body">
      <el-table v-loading="loading" :data="data" :border="border" :stripe="stripe" :height="height">
        <slot />
        <template #empty>
          <slot name="empty">
            <el-empty :description="emptyText" :image-size="80" />
          </slot>
        </template>
      </el-table>
    </div>

    <footer v-if="showPager" class="dt__ft">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        :page-size="pageSize"
        :current-page="page"
        :page-sizes="pageSizes"
        @size-change="onSize"
        @current-change="onCurrent"
      />
    </footer>
  </div>
</template>

<script setup>
const props = defineProps({
  data: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  total: { type: Number, default: 0 },
  page: { type: Number, default: 1 },
  pageSize: { type: Number, default: 20 },
  pageSizes: { type: Array, default: () => [10, 20, 50, 100] },
  height: { type: String, default: 'calc(100vh - 288px)' },
  border: { type: Boolean, default: false },
  stripe: { type: Boolean, default: true },
  showPager: { type: Boolean, default: true },
  emptyText: { type: String, default: '暂无数据' }
})
const emit = defineEmits(['change'])

// 统一分页事件：无论翻页还是改每页条数，都回调 (page, pageSize)
function onCurrent(p) {
  emit('change', p, props.pageSize)
}
function onSize(s) {
  emit('change', 1, s)
}
</script>

<style scoped>
.dt {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.dt__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 14px 18px;
  border-bottom: 1px solid var(--m-line-2);
}
.dt__body {
  padding: 0 6px;
}
.dt__ft {
  display: flex;
  justify-content: flex-end;
  padding: 12px 18px;
  border-top: 1px solid var(--m-line-2);
}
</style>
