<template>
  <div class="container mb-20">
    <!-- 公司信息 + 联系方式（旧 photos.html sidebar） -->
    <div class="sidebar">
      <div class="sidebar-shop-info">
        <div class="sidebar-shop-info-bd">
          <div class="sidebar-tit"><span>公司介绍</span></div>

          <div class="sidebar-banner">
            <div id="slideBox" class="slideBox">
              <div class="bd">
                <ul>
                  <li v-for="(img, i) in photos" :key="i">
                    <a href="javascript:;" target="_blank"><img :src="img" alt="" /></a>
                  </li>
                  <li v-if="!photos.length"><a href="javascript:;"><img :src="noPic" alt="" /></a></li>
                </ul>
              </div>
              <a class="prev" href="javascript:;"></a>
              <a class="next" href="javascript:;"></a>
            </div>
          </div>

          <div class="sidebar-new-info">
            <h3 class="mt-0" :title="info?.name">{{ info?.name }}</h3>
          </div>
        </div>
      </div>

      <div class="panel sidebar-contact">
        <div class="sidebar-tit"><span>联系方式</span></div>
        <div class="panel-bd pr-0">
          <ul>
            <li>
              <span class="contact-tit">电 话：</span>
              <div><div class="text-truncate">{{ info?.tel }}<span>&nbsp; {{ info?.contacts }}</span></div></div>
            </li>
            <li>
              <span class="contact-tit">手 机：</span>
              <div class="fz-12">{{ info?.phone }}</div>
            </li>
            <li>
              <span class="contact-tit">Q&nbsp;&nbsp;Q：</span>
              <div class="fz-12">{{ info?.qq }}<span class="icon-qds"></span>{{ info?.contacts }}</div>
            </li>
            <li>
              <span class="contact-tit">地 址：</span>
              <div :title="info?.address">{{ info?.address }}</div>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 相册 -->
    <div class="main">
      <div class="panel radius-5 mb-20">
        <div class="mb-20">
          <div class="panel-tit"><span>公司</span></div>
          <div class="panel-bd pt-0">
            <ul class="photo-list clearfix" id="photoList">
              <li v-for="(img, i) in photos" :key="i" data="">
                <div class="imgbox"><img :src="img" alt="" /></div>
              </li>
            </ul>
            <div v-if="!photos.length" class="no-res">暂无相册</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('store')
const route = useRoute()
const id = computed(() => Number(route.params.id))
const noPic = '/statics/home/default/image/no-pic.jpg'

const { data } = await useAsyncData(`store-photos-${id.value}`, async () => {
  try {
    return await apiGet<any>('/api/webStore/photos', { id: id.value })
  } catch {
    return {}
  }
})

const info = computed(() => data.value?.info)
const photos = computed<string[]>(() => {
  const s = info.value?.spics
  if (Array.isArray(s) && s.length) return s.filter(Boolean)
  const p = info.value?.shop_pic
  if (Array.isArray(p) && p.length) return p.filter(Boolean)
  if (typeof p === 'string' && p) return [p]
  return []
})
</script>

<style scoped>
.sidebar { float: left; width: 240px; margin-right: 20px; }
.main { overflow: hidden; }
.sidebar-shop-info,
.sidebar-contact { background: #fff; border-radius: var(--r-sm); padding: 14px; margin-bottom: 16px; }
.sidebar-tit { font-size: 16px; font-weight: 600; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 10px; }
.sidebar-banner img { width: 100%; display: block; }
.sidebar-new-info h3 { font-size: 15px; margin: 10px 0 0; }
.sidebar-contact ul { list-style: none; margin: 0; padding: 0; }
.sidebar-contact li { display: flex; font-size: 13px; line-height: 2; color: #555; }
.contact-tit { color: #999; flex: none; }
.panel-tit { font-size: 16px; font-weight: 600; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-bottom: 10px; }
.photo-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.photo-list .imgbox { width: 100%; aspect-ratio: 1 / 1; overflow: hidden; background: var(--c-bg); border-radius: var(--r-xs); }
.photo-list .imgbox img { width: 100%; height: 100%; object-fit: cover; }
.no-res { text-align: center; color: #999; padding: 40px 0; }
@media (max-width: 992px) {
  .sidebar { float: none; width: 100%; margin-right: 0; }
}
</style>
