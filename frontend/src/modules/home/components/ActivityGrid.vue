<script setup>
// 活动专区：8 个运营位入口（浅色冷调科技）
import {
  IconPackage,
  IconReplace,
  IconBolt,
  IconTicket,
  IconArrowRight,
  IconLink,
  IconClipboardList,
  IconBuildingStore,
} from '@tabler/icons-vue'

const items = [
  { icon: IconPackage, label: '备货找料', desc: '海量常备货源', to: '/purchase', tint: 'text-tech-500 bg-tech-50' },
  { icon: IconReplace, label: '查替代料', desc: '精准替代选型', to: '/replace', tint: 'text-tech-600 bg-tech-50' },
  { icon: IconBolt, label: '爆款推荐', desc: '热销现货抢购', to: '/seckill', tint: 'text-tech-500 bg-tech-50' },
  { icon: IconTicket, label: '领券中心', desc: '优惠券免费领', to: '/coupon', tint: 'text-tech-600 bg-tech-50' },
  { icon: IconArrowRight, label: '采购询价', desc: '1小时快速报价', to: '/purchase', tint: 'text-tech-500 bg-tech-50' },
  { icon: IconLink, label: '供应链', desc: '厂家直供合作', to: '/supply', tint: 'text-tech-600 bg-tech-50' },
  { icon: IconClipboardList, label: 'BOM 配单', desc: '智能选型配单', to: '/bom', tint: 'text-tech-500 bg-tech-50' },
  { icon: IconBuildingStore, label: '品牌专区', desc: '国际大牌正品', to: '/brand', tint: 'text-tech-600 bg-tech-50' },
]
</script>

<template>
  <section class="container-px py-10">
    <div class="grid grid-cols-4 gap-3 sm:grid-cols-8">
      <RouterLink
        v-for="(a, i) in items"
        :key="a.label"
        :to="a.to"
        class="reveal group flex flex-col items-center gap-2 rounded-xl bg-night-3 px-2 py-4 text-center ring-1 ring-edge card-hover"
        :style="{ transitionDelay: `${i * 40}ms` }"
      >
        <span
          class="flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
          :class="a.tint"
        >
          <component :is="a.icon" :size="22" stroke="1.6" />
        </span>
        <span class="text-xs font-semibold text-snow">{{ a.label }}</span>
        <span class="hidden text-[10px] text-fog lg:block">{{ a.desc }}</span>
      </RouterLink>
    </div>
  </section>
</template>
