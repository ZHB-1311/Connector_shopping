<script setup>
// 服务保障条：深色工业（紧凑图标条，等宽序号）
import { IconPackage, IconTruckDelivery, IconShieldCheck, IconCash } from '@tabler/icons-vue'

const items = [
  { icon: IconPackage, title: '海量现货', desc: '常用型号常备库存' },
  { icon: IconTruckDelivery, title: '闪电发货', desc: '当日出库快速送达' },
  { icon: IconShieldCheck, title: '严控渠道', desc: '原厂原装正品保障' },
  { icon: IconCash, title: '降低成本', desc: '厂家直供价格透明' },
]
</script>

<template>
  <section class="container-px py-6">
    <div class="rounded-2xl bg-night-3 px-4 py-5 ring-1 ring-edge">
      <div class="grid grid-cols-2 gap-y-5 lg:grid-cols-4">
        <div
          v-for="(a, i) in items"
          :key="a.title"
          class="flex items-center gap-3 px-3 lg:border-l lg:border-edge lg:first:border-0"
          :class="{ 'lg:pl-5': i > 0 }"
        >
          <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-tech-500/15 ring-1 ring-tech-400/30">
            <component :is="a.icon" :size="22" stroke="1.5" class="text-tech-400" />
          </span>
          <div>
            <p class="text-sm font-semibold text-snow">{{ a.title }}</p>
            <p class="mt-0.5 text-xs text-fog">{{ a.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
