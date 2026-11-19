<template>
  <!-- 商品新增/编辑整页：作为后台顶部页签打开，切到别的页签再回来靠 layout 的 keep-alive 保住数据 -->
  <div class="goods-edit-route">
    <!-- key 用 reloadKey：保存成功后再进同一商品时强制重挂编辑器，避免 keep-alive 复用旧表单 -->
    <GoodsEditor :key="reloadKey" :row="row" @close="onEditorClose" />
  </div>
</template>

<script setup>
// defineOptions：固定组件名，供 layout 的 keep-alive include 按名字缓存这个路由页
defineOptions({ name: 'GoodsEditRoute' })
import { computed, ref, onActivated } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GoodsEditor from './components/GoodsEditor.vue'

// route/router：从查询参数取商品 id，返回时跳回商品管理页签
const route = useRoute()
const router = useRouter()

// row：带 id 时是编辑，没带是新增；用 computed 让同一页签改 query 时编辑器能重新加载
const row = computed(() => {
  // 取查询参数 id，空串当 0
  const id = Number(route.query.id) || 0
  // 新增时传 null，编辑时传只含 id 的对象（编辑器自己按 id 拉详情）
  return id ? { id } : null
})

// reloadKey：编辑器实例的 key，自增一次就让 GoodsEditor 重新挂载（重新拉详情）
const reloadKey = ref(0)
// needReload：保存成功后置 true，等本页从 keep-alive 恢复时再重载，保证「回到列表」这一步不闪
let needReload = false

// goBack：点「返回」或保存成功后跳回商品管理页签。
// 商品列表不在 keep-alive 里，每次进入都会重新拉数据，所以不用带刷新标记
function goBack() {
  // 回到商品管理；PageTabs 按 fullPath 去重，会复用已有的商品管理页签
  router.push('/goods/index')
}

// onEditorClose：编辑器「返回」或保存成功时触发；保存过就记下，等重新进入本页时丢弃旧缓存
function onEditorClose(payload) {
  // payload.saved 由 GoodsEditor 在保存成功后带出，返回按钮不带
  needReload = !!(payload && payload.saved)
  // 无论是否保存都回列表
  goBack()
}

// onActivated：keep-alive 页面被重新激活时触发（首次挂载后也会触发一次）
onActivated(() => {
  // 只有「上次是保存后退出的」才需要丢掉旧表单，否则保留未保存的编辑内容
  if (!needReload) return
  // 标记先清掉，避免下次未保存返回也被重载
  needReload = false
  // 自增 key 让 GoodsEditor 重新挂载，onMounted 里会重新拉一次商品详情
  reloadKey.value += 1
})

</script>

<style scoped>
.goods-edit-route {
  /* 路由页内容区：撑满父级高度，让内部编辑器自己滚动 */
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
}
</style>
