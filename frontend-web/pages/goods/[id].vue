<template>
  <div v-if="detail" class="goods-detail-page">
    <!-- 面包屑 -->
    <div class="bar">
      <div class="container bar-div">
        首页 &gt;
        <NuxtLink to="/cate/cates"> 分类目录</NuxtLink> &gt;
        <span>{{ detail.name }}</span>
      </div>
    </div>

    <div class="container box-height products pro-active" id="p1" :data-gid="detail.id">
      <div class="detail clearfix">
        <!-- 左侧：图 + 资料 -->
        <div class="pro-left" id="lh1">
          <div class="detailMn">
            <div class="detailSec">
              <div class="detailInfo">
                <div class="detailInfo_l is-multiImg">
                  <div class="detailImg">
                    <div class="slide">
                      <ul class="slide_imgs">
                        <li style="display: list-item">
                          <div v-if="Number(detail.is_discount) === 1" class="tagimg">促销</div>
                          <img class="js-img" :src="mainImg" :alt="detail.name" />
                        </li>
                      </ul>
                      <div class="slide_ftr">
                        <a class="prev" href="javascript:;" @click.prevent="prevImg">
                          <i class="slide_prev layui-icon">&#xe603;</i>
                        </a>
                        <i class="slide_next layui-icon next" @click="nextImg">&#xe602;</i>

                        <div class="slide_page">
                          <ul class="page-box">
                            <li
                              v-for="(img, i) in images"
                              :key="i"
                              :data-index="i"
                              :class="{ 'is-active': i === activeImg }"
                              @click="activeImg = i"
                            >
                              <div><img :src="img" /></div>
                            </li>
                          </ul>
                        </div>

                        <div class="picts">温馨提醒：图片仅供参考，商品以实物为准</div>
                      </div>

                      <div class="left-bnt">
                        <button type="button" style="float: left" class="btn btn-primary bjdbnt coll" @click="collect">
                          <i class="fas fa-star"></i> 收藏
                        </button>
                        <button type="button" style="float: left" title="替代品叠层" class="btn btn-primary bjdbnt replace-bnt" @click="showReplaceTip">
                          <i class="fas fa-deaf"></i> 替代品叠层
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- 商品资料 -->
                <div class="detailKys">
                  <h1 class="detailHd" style="padding: 0">
                    <span class="detailHd_cap" @click="copyText(detail.name)">{{ detail.name }}</span>
                    <span class="copytxt">点击复制</span>
                  </h1>

                  <table id="detail_kyTab">
                    <tbody>
                      <tr>
                        <th width="80">商品料号</th>
                        <td class="ty">
                          <span @click="copyText(detail.sku)">{{ detail.sku || '--' }}</span>
                          <i
                            v-if="loggedIn"
                            title="点击复制"
                            class="layui-icon copy-sku"
                            style="margin: 0 5px; cursor: pointer"
                            @click="copyText(detail.sku)"
                            >&#xe630;</i
                          >
                        </td>
                      </tr>

                      <tr v-if="Number(detail.is_open) === 1 && Number(detail.is_copy) !== 1">
                        <th width="80">品牌名称</th>
                        <td>
                          <NuxtLink :to="storeUrl" target="_blank">{{ detail.sellername || detail.bname }}</NuxtLink>
                        </td>
                      </tr>

                      <tr>
                        <th width="80">商品编号</th>
                        <td>{{ detail.pcode || '--' }}</td>
                      </tr>
                      <tr>
                        <th width="80">包装方式</th>
                        <td>{{ packaging }}</td>
                      </tr>
                      <tr>
                        <th width="80">商品重量</th>
                        <td>{{ detail.weight ? detail.weight + '克' : '---' }}</td>
                      </tr>
                    </tbody>
                  </table>

                  <textarea style="width: 1px; height: 1px" :value="copyTextValue" readonly />

                  <div class="pdf2">
                    <a v-if="dataSheetUrl" target="_blank" class="pdf" :href="dataSheetUrl">
                      <i class="fas fa-file-pdf"></i>数据手册
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pin 位分类 -->
          <div v-if="pins.length" class="detailSec2">
            <div class="pintitle">按Pin位/脚位分类</div>
            <div class="pinbox">
              <ul>
                <li
                  v-for="(pin, i) in pins"
                  :key="i"
                  class="addpin"
                  :data-name="pin.name"
                  :data-no="pin.no"
                  :class="{ 'is-active': selectedPin && selectedPin.name === pin.name }"
                  @click="selectPin(pin)"
                >
                  <a href="javascript:;" class="">{{ pin.name }}</a>
                </li>
              </ul>
            </div>
            <div class="clear"></div>
          </div>

          <!-- 参数信息 -->
          <div class="detailSec2">
            <div class="pintitle">参数信息</div>
            <div class="picsbx">
              <template v-if="attrs.length">
                <table class="mt10 picbx1" :style="attrs.length <= 6 ? 'width:92%' : ''">
                  <thead>
                    <tr>
                      <th width="240" class="is-1">参数</th>
                      <th class="is-2">参数值</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(a, i) in attrs.slice(0, 6)" :key="i">
                      <th class="is-1">{{ a.name }}</th>
                      <td class="is-2">{{ a.value }}</td>
                    </tr>
                  </tbody>
                </table>

                <table v-if="attrs.length > 6" class="mt10 picbx1">
                  <thead>
                    <tr>
                      <th width="240" class="is-1">参数</th>
                      <th class="is-2">参数值</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(a, i) in attrs.slice(6)" :key="i">
                      <th class="is-1">{{ a.name }}</th>
                      <td class="is-2">{{ a.value }}</td>
                    </tr>
                  </tbody>
                </table>
              </template>

              <div v-else class="noarr">
                <div class="txt"><i class="fas fa-gift"></i> <span>参数完善中</span></div>
              </div>
            </div>
            <div class="clear"></div>
          </div>
        </div>

        <!-- 右侧：价格 / 库存 / 购买 -->
        <div class="detailSide" id="ph1">
          <div class="detailSec">
            <div class="mintitle">最新价格</div>
            <div class="detailPri">
              <table>
                <thead>
                  <tr>
                    <th class="td-num">价格梯度</th>
                    <th class="td-num1">{{ Number(detail.zhekou) > 1 ? '折扣价' : '单价' }}</th>
                    <th v-if="Number(detail.zhekou) > 1 || Number(detail.is_discount) === 1" class="td-num22">原价</th>
                  </tr>
                </thead>
                <tbody class="kprice">
                  <tr
                    v-for="(p, i) in listprice"
                    :key="i"
                    :data-step="p.number"
                    :data-price="p.price"
                    :class="{ 'text-warning': Number(p.number) <= qty }"
                  >
                    <td class="td-num">
                      <a href="javascript:void(0);" class="text-bold" :data-pristep="p.number">{{ p.num }}</a>
                    </td>
                    <td>{{ Number(p.price) > 0 ? '￥' + p.price : '面议' }}</td>
                    <td v-if="Number(detail.zhekou) > 1" style="text-decoration: line-through; color: #888">
                      {{ Number(p.price) > 0 ? Number(detail.zhekou) * Number(p.price) : '' }}
                    </td>
                    <td
                      v-else-if="Number(detail.is_discount) === 1"
                      style="text-decoration: line-through; color: #888"
                    >
                      {{ Number(p.price) > 0 ? '￥' + Number(p.price) * 1.5 : '' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="mintitle">库存数量</div>
            <div class="detailPri">
              <table>
                <thead>
                  <tr>
                    <th class="td-num2">信息</th>
                    <th class="td-num3" style="color: #69788a">数值（个）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td class="text-right td-num2">广东仓</td>
                    <td class="td-num3">{{ stock || 0 }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="mintitle mt20">
              购买数量<span v-if="detail.bzs">({{ detail.bzs }}个/{{ detail.bzdw }},最小购买起订量{{ moq }}个)</span
              ><span v-else>(最小购买起订量{{ moq }}个)</span>
            </div>

            <div class="detailAdd" id="detailAdd_hasPrice" style="display: block">
              <table>
                <tbody>
                  <tr>
                    <td>
                      <div class="detailAdd_box">
                        <div class="c-toolTip" style="display: none"></div>
                        <input type="hidden" :value="moq" />
                        <input type="hidden" :value="stock" />
                        <input v-model.number="qty" type="text" class="detailAdd_num" @change="onQtyInput" />
                        <button type="button" class="detailAdd_add" @click="changeQty(1)">+</button>
                        <button type="button" class="detailAdd_minus" @click="changeQty(-1)">-</button>
                      </div>
                    </td>
                    <td style="width: 100%">
                      <div class="detailAdd_ky">
                        <p>
                          <em class="text-muted">单价：</em
                          ><span class="text-bold text-warning"
                            >￥<em>{{ unitPrice > 0 ? money(unitPrice) : '面议' }}</em></span
                          >
                        </p>
                        <p>
                          <em class="text-muted">总价：</em
                          ><span
                            >￥<em>{{ unitPrice > 0 ? money(qty * unitPrice) : '面议' }}</em></span
                          >
                        </p>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div class="numikx">
                <span class="bb1">购买起订量:{{ moq }}个</span>
                <span v-if="detail.bzs" class="bb2">{{ detail.bzs }}个/{{ detail.bzdw }}</span>
              </div>

              <div v-if="Number(detail.price) > 0" class="detailAdd_op clearfix">
                <button type="button" class="btn btn-primary is-add addCart" :disabled="adding" @click="addCart">
                  加入购物车
                </button>
                <button type="button" class="btn btn-primary-bd is-buy" :disabled="adding" @click="buyNow">
                  立即购买
                </button>
              </div>
              <div v-else class="detailAdd_op clearfix">
                <button type="button" class="btn btn-primary is-add" @click="consult">在线咨询</button>
                <button type="button" class="btn btn-primary-bd is-buy" @click="consult">在线咨询</button>
              </div>
            </div>

            <div class="right-note">
              <i class="fas fa-volume-up"></i> 近期成交 <span>{{ detail.sales || 0 }}</span> 单
            </div>

            <div class="viewbnt"></div>
          </div>

          <!-- 替换型号 -->
          <div v-if="rskus.length" class="detailSec2">
            <div class="pintitle2">替换型号</div>
            <div class="pinbox" style="padding: 10px 0 0 10px">
              <div class="tag-cloud">
                <ul>
                  <li v-for="(p, i) in rskus" :key="i" class="rlist" :title="p">{{ p }}</li>
                </ul>
              </div>
            </div>
            <div class="clear"></div>
          </div>
        </div>
      </div>

      <!-- 底部 Tab -->
      <div id="detail_tabSec" class="detailSec" style="width: 100%; float: left">
        <h1 class="detailHd-tab">
          <a
            href="javascript:;"
            class="detailHd_cap"
            :class="{ 'is-active': activeTab === 5 }"
            @click.prevent="activeTab = 5"
            >PDF工程图</a
          >
          <a
            href="javascript:;"
            class="detailHd_cap"
            :class="{ 'is-active': activeTab === 1 }"
            @click.prevent="activeTab = 1"
            >资料下载</a
          >
          <a
            href="javascript:;"
            class="detailHd_cap"
            :class="{ 'is-active': activeTab === 2 }"
            @click.prevent="activeTab = 2"
            >产品详情</a
          >
          <a
            v-if="isAdmin"
            href="javascript:;"
            class="detailHd_cap edit-tab"
            :class="{ 'is-active': activeTab === 9 }"
            title="商品信息修改"
            @click.prevent="activeTab = 9"
            ><i class="layui-icon layui-icon-edit"></i></a
          >
          <a href="javascript:;" class="detailHd_cap" style="display: none">累计评价</a>

          <div v-if="activeTab === 5 && pdfUrl" class="bnt-pdf">
            <a :href="pdfUrl" target="_blank">放大查看</a>
          </div>
        </h1>

        <div class="detailTab" id="similar">
          <div
            data-section="5"
            class="detailQues detailTab_itm"
            :class="{ 'is-active': activeTab === 5 }"
            style="min-height: 300px"
          >
            <template v-if="pdfUrl">
              <iframe v-if="isPdf" :src="pdfUrl" class="pdf-frame" />
              <a v-else :href="pdfUrl" target="_blank"><img :src="pdfUrl" style="max-width: 100%" /></a>
            </template>
          </div>

          <div
            data-section="1"
            class="detailQues detailTab_itm"
            :class="{ 'is-active': activeTab === 1 }"
          >
            <div class="detailMedia">
              <table>
                <tbody>
                  <tr v-if="detail.ppdf">
                    <th width="70">PDF产品图</th>
                    <td><a :href="detail.ppdf" target="_blank" download>下载</a></td>
                  </tr>
                  <tr v-if="detail.img2d">
                    <th width="70">2D图</th>
                    <td><a :href="detail.img2d" target="_blank" download>下载</a></td>
                  </tr>
                  <tr v-if="detail.img3d">
                    <th width="70">3D图</th>
                    <td><a :href="detail.img3d" target="_blank" download>下载</a></td>
                  </tr>
                  <tr v-if="img3dlist.length">
                    <th width="70">3D多图</th>
                    <td>
                      <a
                        v-for="(li, i) in img3dlist"
                        :key="i"
                        :href="li"
                        target="_blank"
                        download
                        style="float: left; margin-bottom: 2px; margin-right: 3px"
                        >{{ fileName(li) }}</a
                      >
                    </td>
                  </tr>
                  <tr v-if="detail.sgsimg">
                    <th width="70">完整SGS</th>
                    <td><a :href="detail.sgsimg" target="_blank" download>下载</a></td>
                  </tr>
                  <tr v-if="detail.comimg">
                    <th width="70">完整承认书</th>
                    <td><a :href="detail.comimg" target="_blank" download>下载</a></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div
            data-section="2"
            class="detailSpec detailTab_itm"
            :class="{ 'is-active': activeTab === 2 }"
            v-html="contentHtml"
          ></div>

          <!-- 商品信息修改（仅管理员可见） -->
          <div
            v-if="isAdmin"
            data-section="9"
            class="detailQues detailTab_itm edit-panel"
            :class="{ 'is-active': activeTab === 9 }"
          >
            <div class="edit-form">
              <h3 class="edit-h3">供应商信息</h3>
              <div class="edit-grid">
                <label class="edit-item"><span>公司名称</span><input v-model="editForm.company" type="text" /></label>
                <label class="edit-item"><span>公司别名</span><input v-model="editForm.company1" type="text" /></label>
                <label class="edit-item edit-col2"><span>公司地址</span><input v-model="editForm.address" type="text" /></label>
                <label class="edit-item"><span>官网</span><input v-model="editForm.web" type="text" /></label>
                <label class="edit-item"><span>公司编码</span><input v-model="editForm.code" type="text" /></label>
                <label class="edit-item"><span>联系人1</span><input v-model="editForm.contacts" type="text" /></label>
                <label class="edit-item"><span>电话1</span><input v-model="editForm.phone" type="text" /></label>
                <label class="edit-item"><span>联系人2</span><input v-model="editForm.contacts1" type="text" /></label>
                <label class="edit-item"><span>电话2</span><input v-model="editForm.phone1" type="text" /></label>
                <label class="edit-item"><span>固话</span><input v-model="editForm.tel" type="text" /></label>
                <label class="edit-item"><span>传真</span><input v-model="editForm.fax" type="text" /></label>
                <label class="edit-item"><span>QQ</span><input v-model="editForm.qq" type="text" /></label>
                <label class="edit-item"><span>邮箱</span><input v-model="editForm.email" type="text" /></label>
              </div>

              <h3 class="edit-h3">商品信息</h3>
              <div class="edit-grid">
                <label class="edit-item edit-col2"><span>商品名称</span><input v-model="editForm.name" type="text" /></label>
                <label class="edit-item"><span>商品料号</span><input v-model="editForm.sku" type="text" /></label>
                <label class="edit-item"><span>原厂料号</span><input v-model="editForm.osku" type="text" /></label>
                <label class="edit-item"><span>单价</span><input v-model="editForm.price" type="text" /></label>
                <label class="edit-item"><span>原价</span><input v-model="editForm.original_price" type="text" /></label>
                <label class="edit-item"><span>产能/交期</span><input v-model="editForm.cost_price" type="text" /></label>
                <label class="edit-item"><span>销量</span><input v-model="editForm.sales" type="text" /></label>
                <label class="edit-item"><span>库存</span><input v-model="editForm.stock" type="text" /></label>
                <label class="edit-item"><span>最小起订量</span><input v-model="editForm.moq" type="text" /></label>
                <label class="edit-item"><span>生产起订量</span><input v-model="editForm.scmoq" type="text" /></label>
                <label class="edit-item"><span>最小包装数</span><input v-model="editForm.bzs" type="text" /></label>
                <label class="edit-item">
                  <span>包装方式</span>
                  <select v-model="editForm.bzdw">
                    <option v-for="u in bzdwOptions" :key="u" :value="u">{{ u }}</option>
                  </select>
                </label>
                <label class="edit-item"><span>配件材质</span><input v-model="editForm.caizhi" type="text" /></label>
                <label class="edit-item"><span>商品重量(g)</span><input v-model="editForm.weight" type="text" /></label>
              </div>
              <div class="edit-checks">
                <label><input v-model="editForm.is_hot" type="checkbox" /> 热卖</label>
                <label><input v-model="editForm.is_recommend" type="checkbox" /> 推荐</label>
                <label><input v-model="editForm.is_new" type="checkbox" /> 新品</label>
                <label><input v-model="editForm.is_free" type="checkbox" /> 免费赠送</label>
                <label><input v-model="editForm.is_discount" type="checkbox" /> 促销打折</label>
              </div>
              <div class="edit-item edit-col2">
                <span>备注</span>
                <textarea v-model="editForm.beizhu" rows="2" />
              </div>

              <h3 class="edit-h3">替代料号</h3>
              <div class="edit-rsku">
                <div v-for="(r, i) in editForm.rskuRows" :key="i" class="rsku-row">
                  <label class="rsku-show"><input v-model="r.hidden" type="checkbox" /> 隐藏</label>
                  <input v-model="r.model" type="text" placeholder="请输入替代料号" />
                  <button type="button" class="rsku-del" @click="editForm.rskuRows.splice(i, 1)">删除</button>
                </div>
                <button type="button" class="rsku-add" @click="editForm.rskuRows.push({ model: '', hidden: false })">
                  + 添加型号
                </button>
                <label class="edit-checks"><input v-model="editForm.is_rsku" type="checkbox" /> 全部替换（同步到同系列商品）</label>
              </div>

              <template v-if="ruleItems.length">
                <h3 class="edit-h3">规格参数</h3>
                <table class="edit-rule">
                  <tbody>
                    <tr v-for="it in ruleItems" :key="it.id">
                      <th>{{ it.title }}</th>
                      <td>
                        <label v-for="v in it.values" :key="v.id" class="rule-opt">
                          <input v-model="editForm.ruleChecked[v.id]" type="checkbox" /> {{ v.value }}
                        </label>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </template>

              <h3 class="edit-h3">多图（imglist）</h3>
              <div class="edit-imgs">
                <div v-for="(im, i) in editForm.imglist" :key="i" class="img-row">
                  <input v-model="editForm.imglist[i]" type="text" />
                  <button type="button" class="rsku-del" @click="editForm.imglist.splice(i, 1)">删除</button>
                </div>
                <button type="button" class="rsku-add" @click="editForm.imglist.push('')">+ 添加图片地址</button>
              </div>

              <div class="edit-actions">
                <button type="button" class="btn btn-primary" :disabled="saving" @click="submitEdit">
                  {{ saving ? '提交中...' : '确定修改' }}
                </button>
              </div>

              <h3 class="edit-h3">产品详情内容</h3>
              <textarea v-model="editForm.content" class="edit-content" rows="12" placeholder="支持 HTML" />
              <div class="edit-actions">
                <button type="button" class="btn btn-primary" :disabled="saving" @click="submitContent">
                  {{ saving ? '提交中...' : '保存详情内容' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 推荐产品浮层 -->
    <div v-if="recommend.length" class="c-tlBox_list" id="c-tlBox_his" :class="{ 'is-show': panel === 'rec' }">
      <h2>
        <i class="iconfont icon-arr-dr layui-icon" @click="panel = null">&#xe65a;</i>
        <span>推荐产品</span>
      </h2>
      <ul id="c-tlBox_hisLst">
        <li v-for="r in recommend" :key="r.id">
          <div class="c-tlBox_pro">
            <div class="c-tlBox_proImg">
              <img :src="firstImage(r.slider_image)" :alt="r.name" />
            </div>
            <div class="c-tlBox_proInfo">
              <p><NuxtLink :to="`/goods/${r.id}`">{{ r.name }}</NuxtLink></p>
              <p><span class="text-muted">价格：</span><span class="text-danger">￥{{ r.price }}</span></p>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <template v-if="recommend.length">
      <span v-show="hiddenToolbox" class="zhankai" @click="hiddenToolbox = false">展<br>开</span>
      <div v-show="!hiddenToolbox" class="toolbox-unfold">
        <span class="js-hideIcn toolbox_hideIcn" @click="hiddenToolbox = true"><i class="layui-icon">&#x1006;</i></span>
        <div class="toolbox-funs">
          <a href="javascript:;" class="js-showZuji toolbox-funsItm" rel="nofollow" @click="panel = 'rec'">
            <i class="iconfont icon-history layui-icon c5">&#xe857;</i>
            <p>推荐产品</p>
          </a>
        </div>
      </div>
    </template>
  </div>

  <div v-else class="no-jres">
    <div class="no-box"><span>商品不存在</span></div>
  </div>
</template>

<script setup lang="ts">
usePageCss('goods', 'viewer')
import { apiGet, apiPost, firstImage, imageList, money } from '~/composables/useApi'

const route = useRoute()
const id = Number(route.params.id || 0)

const { loggedIn } = useAuth()
const { refresh: refreshCart } = useCart()

const { data, refresh } = await useAsyncData(`goods-${id}`, async () => {
  const res = await apiGet<any>('/api/goods/detail', { id })
  let recommend: any[] = []
  try {
    recommend = await apiGet<any[]>('/api/goods/getRecommendGoods')
  } catch {
    /* ignore */
  }
  return { res, recommend }
})

const detail = computed(() => data.value?.res?.goodsDetail || null)
const recommend = computed<any[]>(() => data.value?.recommend || [])
const images = computed<string[]>(() => imageList(detail.value?.slider_image))
const attrs = computed<any[]>(() => detail.value?.goodsAttr || data.value?.res?.goodsAttr || [])
const contentHtml = computed(() => detail.value?.goodsContent?.content || '<p class="muted">暂无详情</p>')
const listprice = computed<any[]>(() => detail.value?.listprice || [])
const pins = computed<any[]>(() => (Array.isArray(detail.value?.pin) ? detail.value.pin : []))
const rskus = computed<string[]>(() => (Array.isArray(detail.value?.rskus) ? detail.value.rskus : []))
const img3dlist = computed<string[]>(() => (Array.isArray(detail.value?.img3dlist) ? detail.value.img3dlist : []))

const moq = computed(() => Number(detail.value?.moq || 1))
const stock = computed(() => Number(detail.value?.stock || 0))

const activeImg = ref(0)
const activeTab = ref(5)
const qty = ref(moq.value)
const selectedPin = ref<any>(null)
const adding = ref(false)
const panel = ref<string | null>(null)
const hiddenToolbox = ref(false)

const mainImg = computed(() => images.value[activeImg.value] || firstImage(detail.value?.slider_image))

const storeUrl = computed(() => `/store/${detail.value?.seller_id || 0}`)

const pdfUrl = computed(() => {
  const d = detail.value || {}
  return loggedIn.value ? d.ppdf || '' : d.epdf || ''
})
const dataSheetUrl = computed(() => pdfUrl.value)
const isPdf = computed(() => {
  const ext = String(detail.value?.ext || '').toLowerCase()
  return ext === 'pdf' || /\.pdf($|\?)/i.test(pdfUrl.value)
})

const packaging = computed(() => {
  const d = detail.value || {}
  if (d.bzdw) return (d.bzs ? `${d.bzs}PCS/` : '') + d.bzdw
  return d.bzfs || '--'
})

const copyTextValue = computed(() => {
  const d = detail.value || {}
  return [
    `名称: ${d.name || ''}`,
    '',
    `料号: ${d.sku || ''}`,
    '',
    `最小起订：${d.moq || ''}`,
    '',
    `交期：${d.original_price || ''}`,
    '',
    `包装方式：${packaging.value}`,
    '',
    `含税价格: ${d.price || ''}`
  ].join('\n')
})

// 数量对应的阶梯单价（取满足数量的最高档）
const unitPrice = computed(() => {
  let p = 0
  for (const t of listprice.value) {
    if (Number(t.number) <= qty.value) p = Number(t.price)
  }
  if (!p) p = Number(detail.value?.price || 0)
  return p
})

function prevImg() {
  if (!images.value.length) return
  activeImg.value = (activeImg.value - 1 + images.value.length) % images.value.length
}
function nextImg() {
  if (!images.value.length) return
  activeImg.value = (activeImg.value + 1) % images.value.length
}

function selectPin(pin: any) {
  selectedPin.value = selectedPin.value && selectedPin.value.name === pin.name ? null : pin
}

function changeQty(delta: number) {
  const next = Number(qty.value || moq.value) + delta
  qty.value = Math.max(moq.value, stock.value > 0 ? Math.min(next, stock.value) : next)
}
function onQtyInput(e: any) {
  let n = Number(e?.target?.value) || moq.value
  if (n < moq.value) n = moq.value
  if (stock.value > 0 && n > stock.value) n = stock.value
  qty.value = n
}

async function copyText(text: any) {
  if (!import.meta.client || !text) return
  try {
    await navigator.clipboard.writeText(String(text))
  } catch {
    /* ignore */
  }
}

async function collect() {
  if (!loggedIn.value) return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
  try {
    await apiPost('/api/userCollect/add', { goods_id: id })
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '收藏失败')
  }
}

function showReplaceTip() {
  if (import.meta.client) alert('替代品叠层功能正在完善，可在“替代型号”页面查询替代料')
}


function validateQty(): boolean {
  if (qty.value < moq.value) {
    if (import.meta.client) alert(`购买数量不可小于起订量 ${moq.value}`)
    return false
  }
  if (stock.value > 0 && qty.value > stock.value) {
    if (import.meta.client) alert('购买数量超过库存，请重新选择')
    return false
  }
  return true
}

async function submitCart(): Promise<boolean> {
  if (!loggedIn.value) {
    await navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`)
    return false
  }
  if (!detail.value || !validateQty()) return false
  adding.value = true
  try {
    await apiPost('/api/cart/add', {
      goods_id: detail.value.id,
      num: qty.value,
      name: selectedPin.value?.name || ''
    })
    await refreshCart()
    return true
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '加入购物车失败')
    return false
  } finally {
    adding.value = false
  }
}

async function addCart() {
  if (await submitCart()) await navigateTo('/cart')
}

async function buyNow() {
  if (await submitCart()) await navigateTo('/cart')
}

function consult() {
  if (import.meta.client) alert('请联系客服')
}

function fileName(path: string) {
  if (!path) return ''
  const parts = String(path).split('/')
  return parts[parts.length - 1]
}

// ===== 管理员：商品信息修改 =====
const adminToken = useCookie('admin_token')
const isAdmin = computed(() => !!adminToken.value)

const bzdwOptions = ['编带', '吸塑盘', '袋装', '管装', '盒装', '箱装', '捆', '卷', '本', '--']

const editForm = reactive<any>({
  seller_id: 0,
  brand_id: 0,
  company: '', company1: '', address: '', web: '', code: '',
  contacts: '', phone: '', contacts1: '', phone1: '', tel: '', fax: '', qq: '', email: '',
  name: '', sku: '', osku: '', beizhu: '',
  price: '', original_price: '', cost_price: '', sales: '', stock: '', moq: '', scmoq: '',
  bzs: '', bzdw: '', caizhi: '', weight: '',
  is_hot: false, is_recommend: false, is_new: false, is_free: false, is_discount: false,
  is_rsku: true,
  gid: 0,
  imglist: [] as string[],
  rskuRows: [] as { model: string; hidden: boolean }[],
  ruleChecked: {} as Record<string, boolean>,
  content: ''
})

const ruleItems = computed<any[]>(() => {
  const d: any = detail.value || {}
  const out: any[] = []
  for (const rd of [d.ruleData, d.ruleData1]) {
    if (rd && Array.isArray(rd.items)) out.push(...rd.items)
  }
  return out
})

function syncEditForm() {
  const d: any = detail.value
  if (!d) return
  const s = d.sellerInfo || {}
  Object.assign(editForm, {
    seller_id: s.id || d.seller_id || 0,
    brand_id: d.brand_id || 0,
    company: s.name || '', company1: s.name1 || '', address: s.address || '', web: s.web || '', code: s.code || '',
    contacts: s.contacts || '', phone: s.phone || '', contacts1: s.contacts1 || '', phone1: s.phone1 || '',
    tel: s.tel || '', fax: s.fax || '', qq: s.qq || '', email: s.email || '',
    name: d.name || '', sku: d.sku || '', osku: d.osku || '', beizhu: d.beizhu || '',
    price: d.price || '', original_price: d.original_price || '', cost_price: d.cost_price || '',
    sales: d.sales || '', stock: d.stock || '', moq: d.moq || '', scmoq: d.scmoq || '',
    bzs: d.bzs || '', bzdw: d.bzdw || '', caizhi: d.caizhi || '', weight: d.weight || '',
    is_hot: Number(d.is_hot) === 1, is_recommend: Number(d.is_recommend) === 1,
    is_new: Number(d.is_new) === 1, is_free: Number(d.is_free) === 1, is_discount: Number(d.is_discount) === 1,
    gid: Number(d.gid_stored) || 0,
    imglist: Array.isArray(d.imglist) ? d.imglist.slice() : [],
    rskuRows: Array.isArray(d.rsku_list) ? d.rsku_list.map((r: any) => ({ model: r.model, hidden: !!r.hidden })) : [],
    content: d.goodsContent?.content || ''
  })
  const ca = d.checkarray || {}
  const rc: Record<string, boolean> = {}
  for (const it of ruleItems.value) {
    const arr = ca[it.id] || []
    for (const v of it.values || []) {
      if (arr.includes(v.value)) rc[v.id] = true
    }
  }
  editForm.ruleChecked = rc
}

watch(detail, syncEditForm, { immediate: true })

const saving = ref(false)

async function submitEdit() {
  if (!isAdmin.value) return
  if (import.meta.client && !confirm('确定修改该商品信息？')) return
  saving.value = true
  try {
    const rule: Record<string, string> = {}
    for (const it of ruleItems.value) {
      for (const v of it.values || []) {
        if (editForm.ruleChecked[v.id]) rule[v.id] = v.value
      }
    }
    const payload: any = {
      id,
      seller_id: editForm.seller_id,
      brand_id: editForm.brand_id,
      company: editForm.company, company1: editForm.company1, address: editForm.address,
      web: editForm.web, code: editForm.code,
      contacts: editForm.contacts, phone: editForm.phone, contacts1: editForm.contacts1, phone1: editForm.phone1,
      tel: editForm.tel, fax: editForm.fax, qq: editForm.qq, email: editForm.email,
      name: editForm.name, sku: editForm.sku, osku: editForm.osku, beizhu: editForm.beizhu,
      price: editForm.price, original_price: editForm.original_price, cost_price: editForm.cost_price,
      sales: editForm.sales, stock: editForm.stock, moq: editForm.moq, scmoq: editForm.scmoq,
      bzs: editForm.bzs, bzdw: editForm.bzdw, caizhi: editForm.caizhi, weight: editForm.weight,
      is_hot: editForm.is_hot ? 1 : 2,
      is_recommend: editForm.is_recommend ? 1 : 2,
      is_new: editForm.is_new ? 1 : 2,
      is_free: editForm.is_free ? 1 : 0,
      is_discount: editForm.is_discount ? 1 : 0,
      gid: editForm.gid,
      imglist: editForm.imglist.filter((x: string) => !!x),
      rsku: editForm.rskuRows.map((r: any) => r.model).filter((x: string) => !!x),
      rsku_hidden: editForm.rskuRows.filter((r: any) => r.hidden).map((r: any) => r.model).filter((x: string) => !!x),
      rule
    }
    if (editForm.is_rsku) payload.is_rsku = 1
    await apiPost('/api/goods/ajaxsubmit', payload)
    if (import.meta.client) alert('商品信息修改成功')
    await refresh()
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '修改失败')
  } finally {
    saving.value = false
  }
}

async function submitContent() {
  if (!isAdmin.value) return
  saving.value = true
  try {
    await apiPost('/api/goods/ajaxsubmitcont', { id, cont: editForm.content })
    if (import.meta.client) alert('详情内容修改成功')
    await refresh()
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '修改失败')
  } finally {
    saving.value = false
  }
}

useHead(() => ({
  title: detail.value ? `${detail.value.seo_title || detail.value.name} - 电子元器件之家` : '商品详情',
  meta: [
    { name: 'description', content: detail.value?.seo_desc || detail.value?.name || '' },
    {
      name: 'keywords',
      content: [rskus.value.join(','), detail.value?.sku, detail.value?.seo_keywords || detail.value?.name]
        .filter(Boolean)
        .join(',')
    }
  ]
}))
</script>

<style scoped>
.pdf-frame {
  width: 100%;
  height: 900px;
  border: 0;
}
/* 仅限制图文详情内图片，勿影响主图（.slide_imgs>li>img 需保持 max-width:94%） */
.detailSpec :deep(img) {
  max-width: 100%;
}
/* 收藏按钮：小描边样式（对齐旧站），避免被主题放大成整行大按钮 */
.left-bnt :deep(.btn.bjdbnt) {
  display: inline-block;
  width: auto;
  min-width: 96px;
  height: 36px;
  padding: 0 18px;
  line-height: 34px;
  background: #fff;
  border: 1px solid #dcdcdc;
  color: #666;
  border-radius: 4px;
  font-size: 14px;
}
.left-bnt :deep(.btn.bjdbnt:hover) {
  border-color: #0094e8;
  color: #0094e8;
  background: #fff;
}

/* 管理员商品信息修改 */
.edit-tab .layui-icon {
  font-size: 16px;
}
.edit-panel {
  padding: 16px 18px;
}
.edit-form {
  max-width: 1100px;
}
.edit-h3 {
  margin: 18px 0 10px;
  padding-left: 8px;
  border-left: 3px solid #0094e8;
  font-size: 15px;
  color: #333;
}
.edit-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 18px;
}
.edit-item {
  display: flex;
  align-items: center;
  gap: 8px;
}
.edit-item > span {
  flex: 0 0 96px;
  text-align: right;
  color: #666;
  font-size: 13px;
}
.edit-item input[type='text'],
.edit-item select,
.edit-item textarea,
.edit-col2 textarea {
  flex: 1;
  height: 32px;
  line-height: 30px;
  padding: 0 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 13px;
}
.edit-item textarea,
.edit-col2 textarea {
  height: auto;
  line-height: 1.5;
  padding: 6px 8px;
  resize: vertical;
}
.edit-col2 {
  grid-column: 1 / -1;
  align-items: flex-start;
}
.edit-checks {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin: 12px 0;
  font-size: 13px;
  color: #555;
}
.edit-rsku,
.edit-imgs {
  margin-bottom: 8px;
}
.rsku-row,
.img-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.rsku-row input[type='text'],
.img-row input[type='text'] {
  flex: 1;
  max-width: 420px;
  height: 30px;
  padding: 0 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 13px;
}
.rsku-show {
  flex: 0 0 64px;
  font-size: 13px;
  color: #666;
}
.rsku-del {
  padding: 0 8px;
  height: 26px;
  font-size: 12px;
  color: #ff4d4f;
  background: #fff;
  border: 1px solid #ff4d4f;
  border-radius: 3px;
  cursor: pointer;
}
.rsku-add {
  padding: 0 10px;
  height: 28px;
  font-size: 12px;
  color: #409eff;
  background: #fff;
  border: 1px dashed #409eff;
  border-radius: 3px;
  cursor: pointer;
}
.edit-rule {
  width: 100%;
  border-collapse: collapse;
}
.edit-rule th,
.edit-rule td {
  border: 1px solid #eee;
  padding: 8px 10px;
  font-size: 13px;
  text-align: left;
  vertical-align: top;
}
.edit-rule th {
  width: 140px;
  background: #fafafa;
  font-weight: normal;
  color: #666;
}
.rule-opt {
  display: inline-block;
  margin: 0 14px 6px 0;
}
.edit-actions {
  margin: 16px 0 6px;
}
.edit-content {
  width: 100%;
  padding: 8px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 13px;
  font-family: monospace;
  resize: vertical;
}

/* 侧边工具栏：收起后仍保留「展开」入口（goods_cate.css 里 .zhankai 是 display:none） */
.zhankai { display: block; }
.zhankai:hover { background: #0079c2; }
.toolbox-unfold { left: 0; border-radius: 0 12px 12px 0; }
.toolbox-funsItm { border-radius: 0 10px 10px 0; }
</style>
