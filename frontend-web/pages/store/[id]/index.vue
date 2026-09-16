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
          <div class="ab-li"><span>简介：</span>{{ info?.desc || '暂无' }}</div>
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

    <!-- 右栏（旧 about.html） -->
    <div class="right-index">
      <section class="featured-section66">
        <div class="section-title66"><h2>公司介绍</h2></div>
        <div v-if="info?.desc" class="abt-cont" v-html="info.desc" />
        <div v-else class="abt-empty">暂无介绍</div>
      </section>

      <section class="featured-section66 mt20">
        <div class="section-title66"><h2>荣誉资质</h2></div>
        <div v-if="honors.length" class="abt-cont" id="layer-photos-demo">
          <div v-for="(img, i) in honors" :key="i" class="abt-cont-li">
            <img :src="img" class="corp-intro__honor-image" alt="荣誉资质" />
          </div>
        </div>
        <div v-else class="abt-empty">暂无资质</div>
        <div class="clear"></div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('store')
const route = useRoute()
const id = computed(() => Number(route.params.id))

const { data } = await useAsyncData(`store-about-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/about', { id: id.value })
  } catch {
    return {}
  }
})

const info = computed(() => data.value?.info)
const clist = computed<any[]>(() => data.value?.clist || [])
const honors = computed<string[]>(() => {
  const h = info.value?.honor
  if (Array.isArray(h)) return h.filter(Boolean)
  if (typeof h === 'string' && h) return [h]
  return []
})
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
.abt-cont { line-height: 1.9; color: #444; }
.abt-empty { color: #999; font-size: 13px; padding: 6px 0; }
.abt-cont :deep(img) { max-width: 100%; }
.abt-cont-li { display: inline-block; margin: 0 10px 10px 0; }
.corp-intro__honor-image { max-width: 180px; max-height: 130px; object-fit: contain; }
.mt20 { margin-top: 20px; }
@media (max-width: 992px) {
  .dual-column-section { float: none; width: 100%; margin-right: 0; }
}
</style>
