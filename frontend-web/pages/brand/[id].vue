<template>
  <div class="container">
    <div class="l-brand m-wrap clearfix">
      <div class="l-brand_side">
        <div class="brand_logo">
          <NuxtLink class="brand_logoImg" :to="`/brand/${id}`">
            <img v-if="info?.icon" :alt="info?.name" :src="info?.icon">
            <span v-else class="brand-logo-ph">{{ (info?.name || '?').charAt(0) }}</span>
          </NuxtLink>
          <NuxtLink :to="`/brand/${id}`">
            <p class="brand_logoTit">{{ info?.name || '品牌' }}<template v-if="info?.enname">({{ info.enname }})</template></p>
          </NuxtLink>
        </div>
        <NuxtLink class="brand_link is-active" data-page="home" :to="`/brand/${id}`">关于品牌<i class="iconfont icon-arr-r"></i></NuxtLink>
      </div>

      <div class="l-brand_main">
        <div class="brand_intro">
          <h2>品牌介绍</h2>
          <div class="brand_introWrd">
            <div class="info">
              <p>{{ info?.desc }}</p>
              <p v-if="!info" style="color: #999">品牌不存在或已删除</p>
            </div>
          </div>
          <div class="brand_introMr" style="display: none;">
            <a class="look-more" href="javascript:"><span>展开更多</span><i class="iconfont icon-arr-d"></i></a>
          </div>
        </div>
        <div class="brand_pros">
          <form id="filter_form" @submit.prevent>
            <div id="filter_params" style="height: 0;"></div>
            <div class="listHd_wrp" id="listHd_wrp">
              <div class="listHd" style="width: 948px;">
                <div class="listHd_rgt fr">
                  <div class="listSrh">
                    <input id="filter-keyword-input" v-model="keyword" placeholder="从结果中搜索" type="text">
                    <button class="iconfont icon-sou" type="submit"></button>
                  </div>
                  <span class="fl" style="vertical-align: middle;">共 <em class="fs-14" list-total-num="">{{ total }}</em> 条</span>
                </div>
              </div>
              <div class="listHd_fixH" style="width: 968px;">
                <div class="listScroll-fix" id="list_sclTable_fix">
                  <table class="listTable" id="list_table_fix"></table>
                </div>
              </div>
            </div>
          </form>
          <div class="listCon">
            <div class="listScroll" id="list_sclTable">
              <table class="listTable" id="list_table" style="width: 100%;">
                <thead id="list_thead">
                  <tr>
                    <th class="js-nr-td"><div class="listPro_th">图片</div></th>
                    <th class="js-nr-td"><div class="listPro_th">商品</div></th>
                    <th class="js-nr-td"><div class="listPro_th">描述</div></th>
                    <th class="js-nr-td"><div class="listPro_th">关键参数</div></th>
                    <th class="js-nr-td"><div class="listPro_th">单价(含税)</div></th>
                    <th class="js-nr-td"><div class="js-nr-td">库存</div></th>
                  </tr>
                </thead>
                <tbody id="list_tbody_list">
                  <tr v-for="g in filteredList" :key="g.id">
                    <td class="js-nr-td">
                      <div class="listPro_td is-img">
                        <div class="listPro_tdCon" href="javascript:;">
                          <NuxtLink :to="`/goods/${g.id}`" target="_blank">
                            <img width="100" height="100" :src="firstImage(g.slider_image)" :alt="g.name">
                          </NuxtLink>
                        </div>
                      </div>
                    </td>
                    <td class="js-nr-td">
                      <div class="listPro_td listPro_td_flex">
                        <div class="listPro_tdCon">
                          <NuxtLink class="listPro_code preText" :to="`/goods/${g.id}`" target="_blank">{{ g.name }}</NuxtLink>
                        </div>
                      </div>
                    </td>
                    <td class="js-nr-td">
                      <div class="listPro_td">
                        <div class="listPro_tdCon">
                          <div class="listPro_desc">{{ g.sku }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="js-nr-td">
                      <div class="listPro_td is-attrs is-similar">
                        <div class="listPro_tdCon">
                          <div class="c-attrs">
                            <div class="c-attrs_con"></div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td class="text-center js-nr-td">
                      <div class="listPro_td">
                        <div class="listPro_tdCon">
                          <div class="listPris">
                            <div>
                              <template v-if="g.listprice && g.listprice.length">
                                <table v-for="(im, i) in g.listprice" :key="i" data-index="0" list_prilist="">
                                  <tbody>
                                    <tr data-step="250" style="display: table-row;">
                                      <td class="text-right"> {{ im.num }}+：</td>
                                      <td class="text-left">¥{{ im.price }}</td>
                                    </tr>
                                  </tbody>
                                </table>
                              </template>
                              <font v-else style="color: #ff0000">￥{{ g.price }}</font>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td class="text-center js-nr-td">
                      <div class="listPro_td" style="width: 160px;">
                        <div class="listPro_tdCon">
                          库存： {{ g.stock }}
                          <br>
                          MPQ：{{ g.moq }} <br>
                          交期：{{ g.original_price }}
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="!list.length" class="no-jres">
            <div class="no-box"><span>该品牌暂无商品</span></div>
          </div>

          <div class="pc-more-goods">
            <div v-if="lastPage > 1" class="list_pagination" id="list_pageWrp">
              <div class="pagination" id="list_pagination">
                <ul class="pagination">
                  <li :class="{ disabled: page <= 1 }"><a href="javascript:;" @click="go(page - 1)">上一页</a></li>
                  <li v-for="p in pageList" :key="p" :class="{ active: p === page }"><a href="javascript:;" @click="go(p)">{{ p }}</a></li>
                  <li :class="{ disabled: page >= lastPage }"><a href="javascript:;" @click="go(page + 1)">下一页</a></li>
                </ul>
              </div>
              <div id="numData"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('brand')
import { firstImage } from '~/composables/useApi'

const route = useRoute()
const router = useRouter()
const id = computed(() => Number(route.params.id))
const page = computed(() => Number(route.query.page || 1))

const info = ref<any>(null)
const list = ref<any[]>([])
const total = ref(0)
const lastPage = ref(1)
const keyword = ref('')

const filteredList = computed<any[]>(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return list.value
  return list.value.filter((g) => String(g.name || '').toLowerCase().includes(k) || String(g.sku || '').toLowerCase().includes(k))
})

const pageList = computed<number[]>(() => {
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
    const d = await apiGet<any>('/api/webBrand/info', { id: id.value, limit: 40, order: 'id desc', page: page.value })
    info.value = d.info
    const p = d.list
    list.value = p?.data || []
    total.value = p?.total || 0
    lastPage.value = p?.last_page || 1
    useHead({ title: `${info.value?.name || '品牌'} - 电子元器件之家` })
  } catch {
    list.value = []
  }
}
function go(p: number) {
  if (p < 1 || p > (lastPage.value || 1)) return
  router.push({ query: { page: p } })
}
await load()
watch([id, page], load)
</script>

<style scoped>
.brand-logo-ph {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 96px;
  background: #eef4fa;
  color: #0094e8;
  font-size: 40px;
  font-weight: 700;
  border-radius: 4px;
}
</style>
