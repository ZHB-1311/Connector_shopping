<template>
  <div class="seckill-page" style="background: #f9f9f9">
    <div class="seckill-banner">
      <img :src="img('kill.jpg')" />
    </div>
    <div class="clear"></div>
    <div class="container box-height">
      <div class="seckill-div">
        <div class="container">
          <!-- 标签页切换 -->
          <div class="seckill-tabs" style="margin-top: 20px">
            <ul class="nav nav-tabs" id="seckillTabs" role="tablist">
              <a
                v-for="t in times"
                :key="t.id"
                class="nav-link"
                :class="timeClass(t)"
                role="tab"
                @click.prevent="setTime(t.id)"
              >
                <span class="time-range">{{ timeRange(t) }}</span>
                <span class="status-text">{{ statusText(t) }}</span>
              </a>
            </ul>

            <div class="tab-content" id="seckillContent"></div>
          </div>

          <!-- 商品列表 -->
          <div class="row" style="margin-top: 30px">
            <div class="col-lg-12">
              <div class="row" id="goods-content">
                <div v-for="(item, index) in list" :key="item.id" class="owl-item active" :style="cardStyle(index)">
                  <div class="single-products">
                    <div class="product-img" style="height: 200px">
                      <NuxtLink :to="`/seckill/${item.id}`">
                        <img :src="item.pic" alt="Image" />
                      </NuxtLink>
                    </div>
                    <div class="product-content" style="background: #fff; width: 306px">
                      <NuxtLink :to="`/seckill/${item.id}`" class="title">{{ item.name }}</NuxtLink>
                      <ul class="products-rating">
                        <li>限量 {{ item.stock }}件</li>
                      </ul>
                      <ul class="products-price">
                        <li>
                          ￥ {{ item.seckill_price }}
                          <del>￥ {{ item.original_price }}</del>
                        </li>
                      </ul>
                      <div class="row">
                        <div class="col-lg-9" style="padding-top: 8px">
                          <div class="layui-progress layui-progress-big" lay-showpercent="yes">
                            <div class="layui-progress-bar layui-bg-red" :style="{ width: percent(item) + '%' }"></div>
                          </div>
                        </div>
                        <div class="col-lg-3">
                          <NuxtLink :to="`/seckill/${item.id}`" class="layui-btn layui-btn-danger layui-btn-sm">抢购</NuxtLink>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <p v-if="!list.length" class="seckill-empty">本场次暂无秒杀商品，请切换其它场次</p>
              </div>
            </div>
            <div id="pages" style="text-align: center; margin-top: 50px">
              <Pagination v-if="lastPage > 1" :page="page" :last-page="lastPage" @change="goPage" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('seckill')
useHead({ title: '限时秒杀 - 电子元器件之家' })

const route = useRoute()
const router = useRouter()

const img = (n: string) => `/statics/home/default/image/${n}`
const limit = 40

const times = ref<any[]>([])
const list = ref<any[]>([])
const total = ref(0)
const activeId = ref(0)
const page = computed(() => Number(route.query.page || 1))
const lastPage = computed(() => Math.max(1, Math.ceil(total.value / limit)))

function pad(n: number) {
  return String(n).padStart(2, '0')
}
function timeRange(t: any) {
  const start = Number(t.start_hour || 0)
  const end = start + Number(t.continue_hour || 0)
  return `${pad(start)}:00 - ${pad(end)}:00`
}
function timeStatus(t: any) {
  const now = new Date().getHours()
  const start = Number(t.start_hour || 0)
  const end = start + Number(t.continue_hour || 0)
  if (now >= start && now < end) return 2
  if (now >= end) return 3
  return 1
}
function statusText(t: any) {
  const s = timeStatus(t)
  return s === 2 ? '进行中' : s === 3 ? '已结束' : '未开始'
}
function timeClass(t: any) {
  const s = timeStatus(t)
  return {
    active: activeId.value === t.id,
    ongoing: s === 2,
    ended: s === 3,
    future: s === 1
  }
}
function cardStyle(index: number) {
  const style: Record<string, string> = { width: '306px' }
  if (index > 3) style['margin-top'] = '20px'
  if (index % 4 !== 0) style['margin-left'] = '15px'
  return style
}
function percent(item: any) {
  const stock = Number(item.stock || 0)
  if (!stock) return 0
  return Math.min(100, Math.round((Number(item.sales || 0) / stock) * 100))
}

async function loadTimes() {
  try {
    const d = await apiGet<any>('/api/webSeckill/index')
    times.value = d?.seckill_time || d?.data?.seckill_time || []
    const ongoing = times.value.find((t: any) => timeStatus(t) === 2)
    activeId.value = ongoing?.id || times.value[0]?.id || 0
  } catch {
    times.value = []
  }
}
async function loadList() {
  if (!activeId.value) return
  try {
    const d = await apiGet<any>('/api/webSeckill/list', {
      seckill_time_id: activeId.value,
      limit,
      page: page.value
    })
    list.value = d?.list || []
    total.value = Number(d?.total || 0)
  } catch {
    list.value = []
  }
}
function setTime(id: number) {
  activeId.value = id
  if (route.query.page) router.replace({ query: {} })
  loadList()
}
function goPage(p: number) {
  router.push({ query: { ...route.query, page: p } })
}

await loadTimes()
await loadList()
watch(page, loadList)
</script>

<style scoped>
.seckill-empty {
  width: 100%;
  padding: 90px 0;
  text-align: center;
  color: var(--c-label);
  font-size: 15px;
}
</style>
