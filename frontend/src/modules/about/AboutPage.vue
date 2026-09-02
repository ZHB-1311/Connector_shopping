<script setup>
// 关于我们
import { IconBuildingFactory, IconTool, IconHeartHandshake, IconTarget, IconEye, IconBulb } from '@tabler/icons-vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const cards = [
  { icon: IconBuildingFactory, t: '厂家直供', d: '源头厂商合作，价格透明' },
  { icon: IconTool, t: '替代方案', d: '专业替代料查询与匹配' },
  { icon: IconHeartHandshake, t: '深度服务', d: 'BOM 询价与定制化采购' },
]

const values = [
  { icon: IconTarget, t: '使命', d: '用数据与供应链能力，为企业降本增效' },
  { icon: IconEye, t: '愿景', d: '成为值得信赖的元器件供应链伙伴' },
  { icon: IconBulb, t: '价值观', d: '专业、透明、可靠、共赢' },
]

useReveal()
</script>

<template>
  <div>
    <PageHeader
      title="关于我们"
      desc="专注电子元器件供应链的专业采购平台"
      :crumbs="[{ label: '首页', to: '/' }, { label: '关于我们' }]"
    />

    <section class="container-px py-14 sm:py-16">
      <div class="mx-auto max-w-3xl">
        <div class="reveal rounded-3xl bg-white p-8 shadow-card ring-1 ring-line sm:p-10">
          <h2 class="flex items-center gap-3 text-lg font-bold text-ink">
            <span class="h-6 w-1 rounded-full bg-brand-500" />
            我们是谁
          </h2>
          <div class="mt-5 space-y-4 text-[15px] leading-relaxed text-ink-soft">
            <p>
              我们是一站式电子元器件 B2B 供应链平台，专注于连接器、TYPE-C、排针排母、USB、SIM 卡座等多品类元器件的供应与采购。
            </p>
            <p>
              平台连接源头厂商与采购方，提供厂家直供、一件代发、替代料查询、BOM 询价等专业服务，帮助客户降本增效。
            </p>
            <p>
              我们致力于用数据与供应链能力，为电子制造企业提供高效、透明、可靠的元器件采购体验。
            </p>
          </div>
        </div>

        <div class="mt-8 grid gap-5 sm:grid-cols-3">
          <div
            v-for="(c, i) in cards"
            :key="c.t"
            class="reveal rounded-2xl bg-white p-6 text-center shadow-card ring-1 ring-line card-hover"
            :style="{ transitionDelay: `${i * 80}ms` }"
          >
            <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-glow">
              <component :is="c.icon" :size="24" stroke="1.6" />
            </span>
            <div class="mt-4 font-semibold text-ink">{{ c.t }}</div>
            <div class="mt-1 text-sm text-ink-soft">{{ c.d }}</div>
          </div>
        </div>

        <div class="mt-8 grid gap-5 sm:grid-cols-3">
          <div
            v-for="(v, i) in values"
            :key="v.t"
            class="reveal rounded-2xl border border-line bg-surface-2/60 p-6 text-center"
            :style="{ transitionDelay: `${i * 80}ms` }"
          >
            <component :is="v.icon" :size="22" stroke="1.6" class="mx-auto text-brand-600" />
            <div class="mt-3 text-sm font-bold tracking-wide text-ink">{{ v.t }}</div>
            <div class="mt-1.5 text-xs leading-relaxed text-ink-soft">{{ v.d }}</div>
          </div>
        </div>

        <div class="reveal mt-12 text-center">
          <RouterLink
            to="/purchase"
            class="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-9 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
          >
            开始合作
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
