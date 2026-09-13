<template>
  <div class="content_detail">
    <div class="layui-tab layui-tab-brief">
      <ul class="layui-tab-title">
        <li v-for="t in tabs" :key="t.value" :class="{ 'layui-this': status === t.value }" @click="status = t.value">
          {{ t.label }}
        </li>
      </ul>
      <div class="layui-tab-content">
        <div class="layui-tab-item layui-show">
          <div class="coupon-list" id="coupon-1">
            <div v-for="c in list" :key="c.id" class="coupon-item-list">
              <div class="coupon">
                <div class="coupon-inner">
                  <div class="title" :class="{ overdue: c.status != 1 }">
                    {{ c.type == 1 ? '满减券' : '折扣券' }}
                  </div>
                  <div class="content">
                    <span class="name" :class="{ 'overdue-txt': c.status != 1 }">
                      <span class="coupon-type" :class="{ overdue: c.status != 1 }">
                        {{ c.validity_type == 1 ? '通用券' : '商品券' }}
                      </span>
                      {{ c.name }}
                    </span><br />
                    <span class="date">有效期：{{ c.start_time }}至{{ c.end_time }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="!list.length" class="no-res">暂无优惠券</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('user')
const status = ref(1)
const tabs = [
  { label: '未使用', value: 1 },
  { label: '已使用', value: 2 },
  { label: '已过期', value: 3 }
]
const list = ref<any[]>([])

async function load() {
  try {
    const d = await apiGet<any>('/api/webCoupon/my', { status: status.value, limit: 50 })
    const p = d.list || d
    list.value = p?.data || (Array.isArray(p) ? p : [])
  } catch {
    list.value = []
  }
}
useHead({ title: '我的优惠券 - 电子元器件之家' })
await load()
watch(status, load)
</script>
