<template>
  <div class="max-w-4xl mx-auto px-6 py-14">
    <div class="text-center mb-12">
      <h1 class="text-3xl font-bold text-slate-900">关于我们</h1>
      <p class="text-slate-500 mt-3">专注电子元器件供应链的专业采购平台</p>
    </div>

    <div class="bg-white border border-slate-200 rounded-2xl p-8 space-y-4 text-slate-600 leading-relaxed">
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

    <div class="grid md:grid-cols-3 gap-5 mt-8">
      <div v-for="c in cards" :key="c.t" class="bg-white border border-slate-200 rounded-2xl p-6 text-center">
        <div class="text-3xl mb-3">{{ c.i }}</div>
        <div class="font-semibold text-slate-900">{{ c.t }}</div>
        <div class="text-sm text-slate-500 mt-1">{{ c.d }}</div>
      </div>
    </div>

    <div class="mt-10 text-center">
      <router-link to="/purchase" class="inline-block px-8 py-3 bg-brand text-white rounded-xl font-medium hover:bg-brand-dark transition-colors">
        开始合作
      </router-link>
    </div>
  </div>
</template>

<script setup>
const cards = [
  { i: '🏭', t: '厂家直供', d: '源头厂商合作' },
  { i: '🔧', t: '替代方案', d: '专业替代料查询' },
  { i: '🤝', t: '深度服务', d: 'BOM 询价与定制' },
]
</script>
