<script setup>
// 供应链中心
import { ref, onMounted } from 'vue'
import { IconTrophy, IconFlame, IconArrowRight, IconStar, IconTimeline, IconShieldCheck } from '@tabler/icons-vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import { useReveal } from '../../composables/useReveal'

const suppliers = ref([])
const categories = ref([])

const medal = ['bg-amber-400', 'bg-slate-300', 'bg-amber-700']

async function fetchJson(url) {
  try {
    const r = await fetch(url, { cache: 'no-store' })
    const text = await r.text()
    const j = JSON.parse(text.replace(/^\uFEFF/, ''))
    return j.code === 1 ? (j.data || []) : []
  } catch {
    return []
  }
}

useReveal()

onMounted(async () => {
  suppliers.value = await fetchJson('/index/supply/getSupplierRanking')
  categories.value = await fetchJson('/index/supply/getCategoryHotRank')
})
</script>

<template>
  <div>
    <PageHeader
      title="供应链中心"
      desc="优质供应商与热门品类一览，助您高效选型与采购"
      :crumbs="[{ label: '首页', to: '/' }, { label: '供应链' }]"
    />

    <div class="container-px py-12">
      <div class="grid gap-8 lg:grid-cols-2">
        <!-- 供应商排行榜 -->
        <section class="reveal rounded-3xl bg-white p-7 shadow-card ring-1 ring-line">
          <div class="mb-6 flex items-center justify-between">
            <h2 class="flex items-center gap-2.5 text-lg font-bold text-ink">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <IconTrophy :size="19" />
              </span>
              供应商排行榜
            </h2>
            <span class="text-xs text-ink-faint">按综合评分</span>
          </div>

          <div class="space-y-2">
            <div
              v-for="(s, i) in suppliers"
              :key="s.id"
              class="flex items-center gap-4 rounded-2xl p-3.5 transition-colors hover:bg-surface-2/60"
            >
              <div class="flex w-8 shrink-0 justify-center">
                <span v-if="i < 3" class="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-card" :class="medal[i]">
                  {{ i + 1 }}
                </span>
                <span v-else class="pt-1.5 font-medium text-ink-faint">{{ i + 1 }}</span>
              </div>
              <div class="min-w-0 flex-1">
                <div class="truncate font-semibold text-ink">{{ s.supplier_name }}</div>
                <div class="mt-1 flex items-center gap-3 text-xs text-ink-faint">
                  <span class="flex items-center gap-1">
                    <IconStar :size="13" class="text-warning" /> {{ s.avg_rating }}
                  </span>
                  <span class="flex items-center gap-1">
                    <IconTimeline :size="13" /> 响应 {{ s.avg_response_time }}min
                  </span>
                </div>
              </div>
              <div class="shrink-0 text-right">
                <div class="font-display text-lg font-bold text-brand-600">{{ s.credibility }}</div>
                <div class="text-xs text-ink-faint">信誉分</div>
              </div>
            </div>
          </div>
          <div v-if="!suppliers.length" class="py-12 text-center text-sm text-ink-faint">暂无数据</div>
        </section>

        <!-- 热门品类 -->
        <section class="reveal rounded-3xl bg-white p-7 shadow-card ring-1 ring-line" style="transition-delay: 100ms">
          <div class="mb-6 flex items-center justify-between">
            <h2 class="flex items-center gap-2.5 text-lg font-bold text-ink">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <IconFlame :size="19" />
              </span>
              热门品类
            </h2>
            <span class="text-xs text-ink-faint">按热度排序</span>
          </div>

          <div class="space-y-2">
            <div
              v-for="(c, i) in categories"
              :key="c.id"
              class="group flex items-center gap-4 rounded-2xl p-3.5 transition-colors hover:bg-surface-2/60"
            >
              <span class="w-8 shrink-0 text-center font-display font-bold" :class="i < 3 ? 'text-brand-600' : 'text-ink-faint'">
                {{ i + 1 }}
              </span>
              <div class="min-w-0 flex-1">
                <div class="truncate font-semibold text-ink">{{ c.name }}</div>
                <div class="mt-1 text-xs text-ink-faint">{{ c.supplier_count || 0 }} 家供应商</div>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <span v-if="c.growth" class="rounded-md px-2 py-0.5 text-[11px] font-semibold" :class="c.growth >= 0 ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'">
                  {{ c.growth >= 0 ? '+' : '' }}{{ c.growth }}%
                </span>
                <RouterLink :to="`/goods?cate=${c.id}`" class="flex items-center gap-0.5 text-sm font-semibold text-brand-600 transition-all group-hover:gap-1.5">
                  选购 <IconArrowRight :size="14" />
                </RouterLink>
              </div>
            </div>
          </div>
          <div v-if="!categories.length" class="py-12 text-center text-sm text-ink-faint">暂无数据</div>
        </section>
      </div>

      <!-- 供应链保障 -->
      <div class="reveal mt-8 grid gap-5 sm:grid-cols-3">
        <div v-for="g in ['资质审核', '货源验厂', '履约保障']" :key="g" class="flex items-center gap-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
          <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success">
            <IconShieldCheck :size="21" />
          </span>
          <div>
            <p class="font-semibold text-ink">{{ g }}</p>
            <p class="text-xs text-ink-soft">全链路供应商质量管理</p>
          </div>
        </div>
      </div>

      <!-- CTA -->
      <div class="reveal relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent p-10 text-center text-white shadow-lift">
        <div class="absolute inset-0 bg-grid opacity-20" />
        <div class="relative">
          <h3 class="text-2xl font-bold">需要对接优质供应商？</h3>
          <p class="mt-2 text-white/75">提交采购需求，我们为您匹配最合适的供应商</p>
          <RouterLink to="/purchase" class="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 font-semibold text-brand-700 shadow-lift transition-all hover:bg-brand-50 active:scale-95">
            立即询价 <IconArrowRight :size="16" />
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
