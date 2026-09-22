<template>
  <!-- 未选择 BOM：上传 / 查询 -->
  <div v-if="!bom" class="replace">
    <div class="rep-ban ban-bgimg">
      <div class="container rep" style="display: none">
        <div class="message-div">
          <h2 style="color: #fff">BOM智能配单，给您最优的选择，一键下单</h2>
          <p><span><img :src="img('new_pic01.c11a3fc9.png')"></span>海量现货库存，一站式配单</p>
          <p><span><img :src="img('new_pic02.dbb22caf.png')"></span>智能推荐，优先保证现货与低价，省时省力</p>
          <p><span><img :src="img('new_pic03.c12acd62.png')"></span>随意切换搜索条件，快速同步匹配结果</p>
        </div>
      </div>
    </div>
    <div class="container rep">
      <div class="rep-box bbbm">
        <div class="rep-form">
          <NuxtLink class="manage-bom" to="/user/bom">管理BOM列表</NuxtLink>
          <form id="allProjectFrom" name="allProjectFrom" action="#" method="post" @submit.prevent="loadCode">
            <div class="upload-div">
              <div class="upload-wrapper">
                <div class="layui-col-md12">
                  <div class="layui-card">
                    <div class="layui-card-body">
                      <div id="test-upload-drag" class="layui-upload-drag" @click="fileInput?.click()">
                        <span class="bombnt">上传BOM表</span>
                        <p>点击或将EXCEL文件拖拽到此处</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="require">
                <p>要求： <i class="icontwo icon-wenjian"></i><a href="/statics/excel/bom.xlsx" class="download-bom">下载BOM表模版</a> </p>
                <p>文件必须是xls、xlsx、csv格式</p>
                <p>文件大小必须小于4MB</p>
                <p>支持电子元件之家的商品编号精确搜索</p>
                <p>为了获得更好的BOM搜索体验，您可以参考模板修改</p>
              </div>
            </div>
          </form>
          <input ref="fileInput" type="file" accept=".xls,.xlsx,.csv" style="display: none" @change="onFile">
          <div class="rep-code" style="margin-top: 16px;">
            <input v-model.trim="bomCode" class="layui-input inp" placeholder="或输入BOM编号查询" @keyup.enter="loadCode">
            <span class="ser" @click="loadCode">查询</span>
          </div>
          <p v-if="uploadMsg" class="muted" style="margin-top: 10px;">{{ uploadMsg }}</p>
          <div class="clear"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- BOM 明细 -->
  <div v-else class="bomRes">
    <div class="bomHdPos">
      <div class="bomHd" :style="loggedIn ? {} : { background: '#c9c9c9' }">
        <div class="container bomHdCon">
          <h1 class="bomHdCap">
            <span>{{ bomData?.name }}</span>
            <i class="iconfont icon-bianji2"></i>
          </h1>
          <div class="progress-bar is-show">BOM编号：<span id="bom">{{ bomData?.bh }}</span></div>
          <button id="bom_export" class="fr btn btn-default ft"><i class="layui-icon">&#xe61e;</i>导出报价结果</button>
          <button id="reuplaod" class="fr btn btn-default ft" @click="fileInput?.click()"><i class="layui-icon">&#xe681;</i> 重新上传BOM</button>
          <div v-if="!loggedIn" class="noLogin onLogin">登陆后，查看所有</div>
        </div>
      </div>
    </div>
    <input ref="fileInput" type="file" accept=".xls,.xlsx,.csv" style="display: none" @change="onFile">
    <p v-if="error" class="text-danger" style="padding: 12px 0;">{{ error }}</p>
    <div v-if="!loggedIn" class="ovfHide"></div>

    <div class="bomLst">
      <div class="bomLst_hd" style="width: 100%;">
        <table>
          <tbody>
            <tr>
              <td class="filtrate-td" style="display: none">
                <label class="m-radio is-checked"><input name="matching" type="radio" value="0"><span>&nbsp;库存优先匹配</span></label>
                <label class="m-radio"><input name="matching" type="radio" value="1"><span>&nbsp;价格优先匹配</span></label>
                <button class="btn btn-default" type="button">重新匹配 </button>
              </td>
              <td></td>
              <td class="is-nbr" style="text-align: right;">
                已选择<span class="text-warning" id="onum">{{ selected.length }}</span>件
                &nbsp;&nbsp;
                总价：<span class="text-danger">￥<em class="fs-18 text-bold" id="oprice">{{ selectedTotal }}</em></span>
                &nbsp;&nbsp;
                <button class="btn btn-warning bomRes_add" :class="{ onLogin: !loggedIn }" @click="addSelected">加入购物车</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="table-tab">
        <table>
          <tbody>
            <tr>
              <td>
                <ul class="bomTabs">
                  <li class="is-active">全部元件(<em>{{ count }}</em>)</li>
                  <li style="cursor: text; display: none">推荐商品(<em>{{ tcount }}</em>)</li>
                  <li style="cursor: text; display: none">无法匹配(<em>{{ nocount }}</em>)</li>
                  <li style="cursor: text; display: none">库存不足(<em>0</em>)</li>
                  <li style="cursor: text; display: none">起订量限制(<em>0</em>)</li>
                </ul>
              </td>
              <td style="text-align: right; float:right; margin-top: 10px; font-size: 14px;">
                <a class="operation-btn editNum" href="javascript:" style="display: none;"><i class="layui-icon">&#xe6b2;</i>修改采购数量<span></span></a>
                <a class="operation-btn" href="javascript:"><i class="layui-icon">&#xe654;</i>新增物料</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <table class="bomLstTab" cellpadding="0" cellspacing="0">
        <thead>
          <tr>
            <th width="60">#</th>
            <th width="300"><div class="bomLstTab_th is-chk" style="max-width: 280px;"><h2>需求型号/参数</h2></div></th>
            <th width="75">需求品牌</th>
            <th width="80"><div class="bomLstTab_th" style="width: 80px;"><h2>需求数量</h2></div></th>
            <th class="orange-th orange-left" width="180">推荐商品</th>
            <th class="orange-th" width="360">参数</th>
            <th class="orange-th" width="100">购买数量</th>
            <th class="orange-th" width="80">起订量</th>
            <th class="orange-th" width="110">单价</th>
            <th class="orange-th">小计</th>
            <th class="orange-th" width="180">操作</th>
            <th class="orange-th" width="80">结果</th>
          </tr>
        </thead>
        <tbody id="bomLstTbody">
          <tr v-for="c in list" :id="`o${c.keys}`" :key="c.keys">
            <td class="v1">
              {{ c.keys }}
              <input v-if="c.list && c.list.id" :id="`che${c.keys}`" v-model="selected" type="checkbox" :data-key="c.keys" :data-match="c.match === 1 ? 1 : 0" class="ckOrder" :data-id="c.list.id" :value="c.list.id">
            </td>
            <td class="v2" style="position: relative;">
              <div class="bomLst_ky">
                <span>{{ c.cont?.sku }} {{ c.cont?.arr }}</span>
                <br>
                <i class="layui-icon icon-xiugai" :data-id="c.keys" title="修改需求">&#xe642;</i>
              </div>
            </td>
            <td class="v3"><div style="word-break: break-all;">{{ c.cont?.brand }}</div></td>
            <td class="not-match v4"><p class="request-number" style="word-break: break-all;">{{ c.cont?.num }}</p></td>

            <template v-if="c.isn === 1">
              <td class="orange-left" style="position: relative;">
                <div class="bomLstTd_pro" style="width: 150px;">
                  <a class="sname" href="javascript:void(0);"><span :class="{ rednote: c.match !== 1 }">{{ c.list?.sku }}</span></a>
                  <br><p class="text-ellipsis sbrand"><span>{{ c.list?.brandname }}</span></p>
                </div>
              </td>
              <td><div class="bomLstTd_attr"><div :class="{ rednote: c.match !== 1 }">{{ c.list?.rule }}</div></div></td>
              <td class="lstock">
                <div style="width: 100px;">
                  <input :id="`cnum${c.keys}`" v-model.number="qty[c.keys]" :data-price="c.list?.cprice" :data-key="c.keys" class="form-control input-sm text-center count-input" type="text">
                  <span class="stock">库存: <em>{{ c.list?.stock }}</em></span><br>
                  <span class="rnote">{{ c.list?.stocknote }}</span>
                </div>
              </td>
              <td>
                <div style="width: 80px;">
                  <span class="moqs"><em>{{ c.list?.moq }}</em></span><br>
                  <span class="rnote">{{ c.list?.moqnote }}</span>
                </div>
              </td>
              <td class="cprice">
                <div style="width: auto; white-space: nowrap;">
                  <span class="text-warning">￥{{ c.list?.cprice }}</span>
                  <div class="proTriTable--hide">
                    <i class="layui-icon">&#xe65e;</i>
                    <div class="_priCon">
                      <span class="caret--top is-empty"></span>
                      <table>
                        <thead><tr><th>阶梯</th><th>单价</th></tr></thead>
                        <tbody>
                          <tr v-for="(pr, i) in (c.list?.listprice || [])" :key="i">
                            <td>{{ pr.num }}：</td>
                            <td><span class="text-warning">￥{{ pr.price }}</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </td>
              <td class="zprice"><span class="text-warning" style="white-space: nowrap;">￥<i :id="`price${c.keys}`">{{ rowTotal(c) }}</i></span></td>
              <td class="moq">
                <div class="bomLst_opbox" style="white-space: nowrap;">
                  <a class="iconfont icon-replace" href="javascript:" :data-brand="c.cont?.brand" :data-arr="c.cont?.arr" :data-id="c.keys" :data-sku="c.cont?.sku" :data-num="c.cont?.num" @click="openReplace(c)">替换产品 </a>
                  <button class="iconfont icon-delete" @click="removeRow(c)"><i class="layui-icon">&#xe640;</i></button>
                </div>
              </td>
              <td class="matchres">
                <i v-if="c.match !== 1" class="layui-icon color-red">&#x1007;</i>
                <i v-else class="layui-icon color-green">&#x1005;</i>
              </td>
            </template>
            <template v-else>
              <td class="orange-left" colspan="6">
                <div class="clearfix"><p style="line-height: 54px;"><span class="fl text-danger">无法匹配型号，</span><a class="fl" href="javascript:">请修改需求型号/参数</a></p></div>
              </td>
              <td class="moq">
                <div class="bomLst_opbox" style="white-space: nowrap;">
                  <button class="iconfont icon-delete" @click="removeRow(c)"><i class="layui-icon">&#xe640;</i></button>
                </div>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 替换商品 -->
    <div class="com-diaBg" :style="{ display: replaceOpen ? 'block' : 'none' }">
      <div class="bomProDia">
        <a class="com-diaClose icon-x iconfont" href="javascript:void(0);" @click="replaceOpen = false"><i class="layui-icon">&#x1006;</i></a>
        <h1>替换商品</h1>
        <div class="bomProDia_con">
          <div class="text-center">
            <div class="bomProDia_srh">
              <input id="searchKey" v-model.trim="searchKey" placeholder="请输入产品型号或相关信息" type="text" @keyup.enter="doSearch">
              <button id="searchBnt" type="button" @click="doSearch">搜索</button>
            </div>
          </div>
          <div class="bomProDia_wrp">
            <table class="c-table-pro is-dia">
              <thead>
                <tr>
                  <th style="text-align: center;" width="216">推荐商品</th>
                  <th style="text-align: center;" width="336">参数</th>
                  <th style="text-align: center;">库存</th>
                  <th style="text-align: center;">单价</th>
                  <th style="text-align: center;">起订量</th>
                  <th style="text-align: center;">结果</th>
                  <th style="text-align: center;">操作</th>
                </tr>
              </thead>
              <tbody id="searchBody">
                <tr v-for="(r, i) in searchList" :key="i">
                  <td style="text-align: center;">{{ r.sku }}</td>
                  <td style="text-align: center;">{{ r.rule }}</td>
                  <td style="text-align: center;">{{ r.stock }}</td>
                  <td style="text-align: center;">￥{{ r.cprice }}</td>
                  <td style="text-align: center;">{{ r.moq }}</td>
                  <td style="text-align: center;">
                    <i v-if="r.match !== 1" class="layui-icon color-red">&#x1007;</i>
                    <i v-else class="layui-icon color-green">&#x1005;</i>
                  </td>
                  <td style="text-align: center;"><a href="javascript:;">替换</a></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('bom')
const route = useRoute()
const router = useRouter()
const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const img = (n: string) => `/statics/home/default/image/${n}`

const bom = computed(() => String(route.query.bom || ''))
const bomCode = ref('')
const bomData = ref<any>(null)
const list = ref<any[]>([])
const count = ref(0)
const nocount = ref(0)
const tcount = ref(0)
const error = ref('')
const uploadMsg = ref('')
const selected = ref<number[]>([])
const qty = reactive<Record<string, number>>({})
const replaceOpen = ref(false)
const searchKey = ref('')
const searchList = ref<any[]>([])

function loadCode() {
  if (!bomCode.value) return
  router.push({ query: { bom: bomCode.value } })
}

async function loadBom() {
  error.value = ''
  try {
    const d = await apiGet<any>('/api/webBom/detail', { bom: bom.value })
    bomData.value = d.bomData || null
    list.value = d.list || []
    count.value = d.count || 0
    nocount.value = d.nocount || 0
    tcount.value = d.tcount || 0
    selected.value = []
    for (const c of list.value) {
      if (c?.list?.id) qty[c.keys] = Number(c.list.goods_num || c.list.moq || 1)
    }
  } catch (e: any) {
    error.value = e?.message || 'BOM 查询失败'
    list.value = []
  }
}

function rowTotal(c: any) {
  const unit = Number(c?.list?.cprice || 0)
  const n = Number(qty[c.keys] ?? c?.list?.goods_num ?? 0)
  return (unit * n).toFixed(2)
}
const selectedTotal = computed(() => {
  let sum = 0
  for (const c of list.value) {
    if (c?.list?.id && selected.value.includes(c.list.id)) sum += Number(c.list.cprice || 0) * Number(qty[c.keys] ?? 1)
  }
  return sum.toFixed(2)
})

function removeRow(c: any) {
  list.value = list.value.filter((x) => x !== c)
}

function openReplace(c: any) {
  replaceOpen.value = true
  searchKey.value = c?.cont?.sku || ''
  searchList.value = []
}

async function doSearch() {
  if (!searchKey.value) return
  try {
    const d: any = await apiGet('/api/webBom/search', { searchKty: searchKey.value, limit: 10 })
    searchList.value = d?.list || d?.data || []
  } catch {
    searchList.value = []
  }
}

const fileInput = ref<HTMLInputElement | null>(null)
async function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (!f) return
  uploadMsg.value = ''
  try {
    const fd = new FormData()
    fd.append('file', f)
    const res: any = await $fetch('/api/webBom/upload', { method: 'POST', body: fd, headers: { 'x-csrf-token': 'pc' } })
    if (res?.code === 0) {
      uploadMsg.value = '上传成功，正在解析...'
      const bh = res?.data?.bh
      if (bh) router.push({ query: { bom: bh } })
    } else {
      uploadMsg.value = res?.msg || '上传失败'
    }
  } catch (err: any) {
    uploadMsg.value = err?.data?.msg || err?.message || '上传失败'
  }
}

async function addSelected() {
  if (!loggedIn.value) {
    await navigateTo('/login?redirect=' + encodeURIComponent(route.fullPath))
    return
  }
  if (!selected.value.length) return
  try {
    await apiPost('/api/webBom/addCart', {
      pid: selected.value,
      num: selected.value.map((id) => {
        const c = list.value.find((x) => x?.list?.id === id)
        return Number(qty[c?.keys as string] ?? 1)
      })
    })
    await refreshCart()
    if (import.meta.client) alert('已加入购物车')
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '加入失败')
  }
}

useHead({ title: 'BOM配单 - 电子元器件之家' })
if (bom.value) await loadBom()
watch(bom, (v) => {
  if (v) loadBom()
})
</script>

<style scoped>
/* 平板：BOM 明细大表外层横向滚动，弹窗表格同样可滚动 */
@media (max-width: 980px) {
  .bomLst {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .bomLstTab {
    min-width: 900px;
  }
  .bomProDia {
    width: 94%;
    max-width: 94%;
  }
  .bomProDia_wrp {
    overflow-x: auto;
  }
  .c-table-pro.is-dia {
    min-width: 720px;
  }
}
/* 窄屏：上传区竖排、页头按钮不再右浮动、标题字号收小 */
@media (max-width: 760px) {
  .upload-div {
    display: flex;
    flex-direction: column;
  }
  .bomHdCap {
    font-size: 18px;
  }
  .bomHdCon {
    padding-left: 12px;
    padding-right: 12px;
  }
  .bomHd .ft {
    float: none;
    display: inline-block;
    margin: 6px 8px 0 0;
  }
  .bomTabs {
    flex-wrap: wrap;
  }
}
/* 手机：表格再收窄，查询输入框占满整行 */
@media (max-width: 480px) {
  .bomLstTab {
    min-width: 780px;
  }
  .bomHdCap {
    font-size: 16px;
  }
  .rep-code .inp {
    width: 100%;
  }
}
</style>
