<template>
  <div class="container">
    <!-- 左栏（旧 public/store_left.html） -->
    <div class="dual-column-section left-index">
      <div class="index-about">
        <div class="catename">诚信档案</div>
        <div class="index-cont">
          <div class="ab-name">{{ info?.name }}</div>
          <div class="ab-li"><span>店铺类型：</span>{{ Number(info?.type_id) === 2 ? '企业用户' : '个人用户' }}</div>
          <div class="ab-li">
            <span>认证模式：</span>
            <div class="mode">
              <i class="fas fa-address-card"></i>
              {{ Number(info?.type_id) === 2 ? '已核验企业营业执照' : '已实名认证' }}
            </div>
          </div>
          <div class="ab-li"><span>地址：</span>{{ info?.address }}</div>
          <div class="ab-li"><span>简介：</span>{{ info?.desc }}</div>
        </div>
      </div>

      <div class="left-cate">
        <div class="catename">产品分类</div>
        <div v-for="vo in clist" :key="vo.cate_id" class="category-card">
          <NuxtLink class="category-link" :to="`/store/${id}/product?cate_id=${vo.cate_id}`">{{ vo.name }} （{{ vo.num }}）</NuxtLink>
        </div>
      </div>

      <div class="column66">
        <div class="left-column">
          <h2 class="title888">我们的优势</h2>
          <ul class="feature-list">
            <li>
              <div class="feature-icon"><i class="fas fa-award"></i></div>
              <div><h3>品质保证</h3><p>所有产品均通过ISO9001质量体系认证，严格把控生产流程</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-cogs"></i></div>
              <div><h3>专业制造</h3><p>20年行业经验，拥有先进生产设备和专业技术团队</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-shipping-fast"></i></div>
              <div><h3>快速交付</h3><p>常规产品72小时发货，紧急订单24小时加急处理</p></div>
            </li>
            <li>
              <div class="feature-icon"><i class="fas fa-headset"></i></div>
              <div><h3>专业服务</h3><p>7×24小时客服在线，一对一技术支持和售后服务</p></div>
            </li>
          </ul>
        </div>
      </div>

      <div class="column66">
        <div class="left-column">
          <h2 class="title888">联系我们</h2>
          <div class="contact-info">
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-map-marker-alt"></i></div>
              <div><h3>公司地址</h3><p>{{ info?.address }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-phone-alt"></i></div>
              <div><h3>联系电话</h3><p>{{ info?.phone || info?.tel }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-envelope"></i></div>
              <div><h3>电子邮箱</h3><p>{{ info?.email }}</p></div>
            </div>
            <div class="contact-item">
              <div class="contact-icon"><i class="fas fa-clock"></i></div>
              <div><h3>工作时间</h3><p>周一至周五: 9:00 - 18:00</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右栏（旧 journal.html） -->
    <div class="right-index">
      <section class="featured-section66" style="text-align: center">
        <div class="section-title66"><h2>期刊</h2></div>

        <div v-if="list.length" class="gallery">
          <div v-for="l in list" :key="l.id" class="card">
            <div class="card-img">
              <NuxtLink :to="`/journal/${l.id}`">
                <img :src="l.pic" :alt="l.name" />
              </NuxtLink>
            </div>
            <div class="card-content">
              <h3 class="card-title">
                <NuxtLink :to="`/journal/${l.id}`">{{ l.name }}</NuxtLink>
              </h3>
            </div>
          </div>

          <div class="pc-more-goods">
            <ul class="pagination">
              <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
              <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
              <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
            </ul>
          </div>
        </div>

        <div v-else class="no-res">暂无期刊</div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('store')
const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))

const list = ref<any[]>([])
const clist = ref<any[]>([])
const info = ref<any>(null)
const lastPage = ref(1)

const pageList = computed(() => {
  const last = lastPage.value || 1
  const cur = page.value
  let start = Math.max(1, cur - 3)
  const end = Math.min(last, start + 6)
  start = Math.max(1, end - 6)
  const arr: number[] = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

async function load() {
  try {
    const d = await apiGet<any>('/api/webStore/journal', { id: id.value, page: page.value })
    info.value = d.info
    clist.value = d.clist || []
    list.value = d.list?.data || []
    lastPage.value = d.list?.last_page || 1
  } catch {
    list.value = []
  }
}

function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { ...route.query, page: p } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

await load()
watch(() => route.query, load)
</script>

<style scoped>
.dual-column-section { float: left; width: 240px; margin-right: 20px; }
.right-index { overflow: hidden; }
.index-about,
.left-cate { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.catename { font-size: 16px; font-weight: 600; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 10px; }
.ab-name { font-size: 15px; font-weight: 600; margin-bottom: 8px; }
.ab-li { font-size: 13px; color: #555; line-height: 1.9; }
.ab-li > span { color: #999; }
.category-card { padding: 6px 0; font-size: 13px; }
.category-link { color: #555; }
.category-link:hover { color: var(--c-accent); }
.left-column { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.title888 { font-size: 15px; margin: 0 0 10px; }
.feature-list { list-style: none; margin: 0; padding: 0; }
.feature-list li { display: flex; gap: 10px; margin-bottom: 12px; }
.feature-list h3 { margin: 0; font-size: 14px; }
.feature-list p { margin: 2px 0 0; font-size: 12px; color: #888; }
.feature-icon { color: var(--c-accent); }
.contact-item { display: flex; gap: 10px; margin-bottom: 12px; }
.contact-item h3 { margin: 0; font-size: 14px; }
.contact-item p { margin: 2px 0 0; font-size: 12px; color: #888; }
.contact-icon { color: var(--c-accent); }
.featured-section66 { background: #fff; border-radius: var(--r-sm); padding: 18px; }
.section-title66 { border-bottom: 1px solid #eee; padding-bottom: 10px; margin-bottom: 14px; }
.section-title66 h2 { margin: 0; font-size: 18px; }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; text-align: left; }
.card { border: 1px solid var(--c-line); border-radius: var(--r-sm); overflow: hidden; background: #fff; }
.card-img { aspect-ratio: 3 / 4; background: var(--c-bg); }
.card-img img { width: 100%; height: 100%; object-fit: cover; }
.card-content { padding: 10px; }
.card-title { margin: 0; font-size: 14px; }
.card-title a { color: #333; }
.card-title a:hover { color: var(--c-accent); }
.pc-more-goods { grid-column: 1 / -1; }
.no-res { text-align: center; color: #999; padding: 40px 0; }
@media (max-width: 992px) {
  .dual-column-section { float: none; width: 100%; margin-right: 0; }
}
</style>
