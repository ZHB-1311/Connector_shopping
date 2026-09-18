<template>
  <div v-if="detail" class="gd-page">
    <!-- 面包屑 -->
    <div class="bar">
      <div class="container bar-div">
        首页 &gt;
        <NuxtLink to="/cate/cates"> 分类目录</NuxtLink> &gt;
        <span>{{ detail.name }}</span>
      </div>
    </div>

    <div class="container gd-wrap" id="p1" :data-gid="detail.id">
      <!-- 盖楼导航：同一盖楼码(glm)下的商品按楼层排列，仅当存在多层时展示 -->
      <nav v-if="hasFloors" class="gd-floors" aria-label="同款楼层">
        <span class="gd-floors__cap">同款<br>楼层</span>
        <NuxtLink
          v-for="f in floorList"
          :key="f.id"
          class="gd-floors__item"
          :class="{ 'is-active': f.id === detail.id }"
          :to="`/goods/${f.id}`"
          :title="`${f.floor}F · ${f.name}`"
        >{{ f.floor }}F</NuxtLink>
      </nav>

      <!-- ============ 上半部分：主从分层 ============ -->
      <div class="gd-top">
        <!-- 左：沉浸式图廊 -->
        <div class="gd-gallery">
          <div class="gd-gallery__thumbs" :class="{ 'is-single': images.length <= 1 }">
            <button
              v-for="(img, i) in images"
              :key="i"
              type="button"
              class="gd-thumb"
              :class="{ 'is-active': i === activeImg }"
              @click="activeImg = i"
            >
              <img :src="img" :alt="`${detail.name}-${i + 1}`" @error="onThumbError">
            </button>
          </div>

          <div
            class="gd-gallery__stage"
            :class="{ 'is-zoom': zoomOn && !!mainImg && !mainImgFailed }"
            title="点击查看大图"
            @mouseenter="zoomOn = true"
            @mouseleave="zoomOn = false"
            @mousemove="onZoomMove"
            @click="openViewer"
          >
            <span v-if="Number(detail.is_discount) === 1" class="gd-gallery__promo">促销</span>
            <img
              v-if="mainImg && !mainImgFailed"
              class="gd-gallery__img"
              :src="mainImg"
              :alt="detail.name"
              :style="{ transformOrigin: zoomOrigin }"
              @error="onMainImgError"
            >
            <span v-else class="gd-gallery__ph">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.2" /><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" /></svg>
              <em>暂无图片</em>
            </span>

            <span v-if="images.length > 1" class="gd-gallery__idx num">{{ activeImg + 1 }} / {{ images.length }}</span>
            <span class="gd-gallery__tip">图片仅供参考，以实物为准</span>
          </div>
        </div>

        <!-- 右：核心信息与操作 -->
        <div class="gd-info">
          <!-- 楼层角标：盖楼码相同即为同一「楼」，此处显示当前是第几层 -->
          <span v-if="hasFloors" class="gd-info__floor num">{{ currentFloor }}F</span>

          <h1 class="gd-info__title">{{ detail.name }}</h1>

          <!-- 楼层条（窄屏时替代左侧固定楼层导航） -->
          <div v-if="hasFloors" class="gd-floors-inline">
            <span class="gd-floors-inline__cap">同款楼层</span>
            <NuxtLink
              v-for="f in floorList"
              :key="f.id"
              class="gd-floors-inline__item"
              :class="{ 'is-active': f.id === detail.id }"
              :to="`/goods/${f.id}`"
              :title="f.name"
            >{{ f.floor }}F</NuxtLink>
          </div>


          <!-- 料号 / 编号 / 品牌 -->
          <div class="gd-codes">
            <button class="gd-code gd-code--copy" type="button" @click="copyText(detail.sku, 'sku')">
              <span class="gd-code__k">商品料号</span>
              <span class="gd-code__v sku">{{ detail.sku || '—' }}</span>
              <span class="gd-code__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M15 9V5.8A1.8 1.8 0 0 0 13.2 4H5.8A1.8 1.8 0 0 0 4 5.8v7.4A1.8 1.8 0 0 0 5.8 15H9" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
              </span>
              <span class="gd-code__tip" :class="{ 'is-show': copiedKey === 'sku' }">复制成功</span>
            </button>

            <button class="gd-code gd-code--copy" type="button" @click="copyText(detail.pcode, 'pcode')">
              <span class="gd-code__k">商品编号</span>
              <span class="gd-code__v sku">{{ detail.pcode || '—' }}</span>
              <span class="gd-code__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" /><path d="M15 9V5.8A1.8 1.8 0 0 0 13.2 4H5.8A1.8 1.8 0 0 0 4 5.8v7.4A1.8 1.8 0 0 0 5.8 15H9" fill="none" stroke="currentColor" stroke-width="1.6" /></svg>
              </span>
              <span class="gd-code__tip" :class="{ 'is-show': copiedKey === 'pcode' }">复制成功</span>
            </button>

            <NuxtLink
              v-if="Number(detail.is_open) === 1 && Number(detail.is_copy) !== 1 && (detail.sellername || detail.bname)"
              class="gd-code gd-code--link"
              :to="storeUrl"
              target="_blank"
            >
              <span class="gd-code__k">品牌</span>
              <span class="gd-code__v">{{ detail.sellername || detail.bname }}</span>
              <span class="gd-code__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
              </span>
            </NuxtLink>
          </div>

          <!-- 参数 Bento -->
          <div class="gd-specs">
            <div v-for="s in specCards" :key="s.k" class="gd-spec">
              <span class="gd-spec__k">{{ s.k }}</span>
              <span class="gd-spec__v">{{ s.v }}</span>
            </div>
          </div>

          <!-- 价格 / 库存 -->
          <div class="gd-price">
            <div class="gd-price__main">
              <div class="gd-price__left">
                <span class="gd-price__label">当前单价 · {{ activeTierNum }}</span>
                <span class="gd-price__cur">
                  <i>¥</i><b class="num">{{ unitPrice > 0 ? money(unitPrice) : '面议' }}</b>
                  <em v-if="detail.unit">/ {{ detail.unit }}</em>
                </span>
                <span v-if="origPrice" class="gd-price__orig num">原价 ¥{{ origPrice }}</span>
              </div>
              <div class="gd-price__stock">
                <span class="gd-stock">
                  <i class="gd-stock__dot" :class="{ 'is-out': stock <= 0 }"></i>
                  广东仓 <b class="num">{{ fmtNum(stock) }}</b> 个
                </span>
                <span class="gd-stock__state" :class="{ 'is-out': stock <= 0 }">
                  {{ stock > 0 ? '现货充足' : '暂无库存' }}
                </span>
              </div>
            </div>

            <!-- 阶梯价 -->
            <div v-if="listprice.length" class="gd-tiers">
              <button
                v-for="(p, i) in listprice"
                :key="i"
                type="button"
                class="gd-tier"
                :class="{ 'is-hit': Number(p.number) <= qty, 'is-active': i === activeTierIndex }"
                @click="qty = Number(p.number)"
              >
                <span class="gd-tier__qty num">{{ p.num }}</span>
                <span class="gd-tier__price num">{{ Number(p.price) > 0 ? '¥' + money(p.price) : '面议' }}</span>
              </button>
            </div>
          </div>

          <!-- 操作舱 -->
          <div class="gd-act">
            <div class="gd-act__row">
              <div class="gd-qty">
                <span class="gd-qty__label">
                  购买数量
                  <em v-if="detail.bzs">（{{ detail.bzs }}个/{{ detail.bzdw }}）</em>
                </span>
                <div class="gd-step">
                  <button type="button" aria-label="减少" @click="changeQty(-1)">−</button>
                  <input v-model.number="qty" type="text" class="num" @change="onQtyInput">
                  <button type="button" aria-label="增加" @click="changeQty(1)">+</button>
                </div>
                <span class="gd-qty__moq">起订 {{ moq }} 个</span>
              </div>

              <div class="gd-sum">
                <span class="gd-sum__label">合计</span>
                <span class="gd-sum__val num"><i>¥</i>{{ money(shownTotal) }}</span>
              </div>
            </div>

            <div class="gd-actions">
              <template v-if="Number(detail.price) > 0">
                <button type="button" class="gd-btn gd-btn--primary" :disabled="adding" @click="buyNow">立即购买</button>
                <button type="button" class="gd-btn gd-btn--ghost" :disabled="adding" @click="addCart">加入购物车</button>
              </template>
              <template v-else>
                <button type="button" class="gd-btn gd-btn--primary" @click="consult">在线咨询</button>
              </template>

              <a v-if="dataSheetUrl" class="gd-doc" :href="dataSheetUrl" target="_blank">
                <span class="gd-doc__ico">PDF</span>
                <span class="gd-doc__txt">
                  <b>数据手册</b>
                  <em>Datasheet</em>
                </span>
              </a>
            </div>

            <div class="gd-mini">
              <button type="button" class="gd-mini__tag" @click="collect">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7 3c0 5-7 9.4-7 9.4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /></svg>
                收藏
              </button>
              <button type="button" class="gd-mini__tag" @click="showReplaceTip">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h11l-3-3M20 15H9l3 3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" /></svg>
                替代品
              </button>
              <div class="gd-mini__more" @mouseenter="moreOps = true" @mouseleave="moreOps = false">
                <button type="button" class="gd-mini__tag">
                  更多操作
                  <svg class="gd-mini__caret" :class="{ 'is-open': moreOps }" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                </button>
                <ul class="gd-mini__menu" :class="{ 'is-show': moreOps }">
                  <li><a href="javascript:;" @click="addInfoSheet">加入信息单</a></li>
                  <li><NuxtLink to="/poster">加入海报</NuxtLink></li>
                </ul>
              </div>
              <span class="gd-mini__sales">近期成交 <b class="num">{{ detail.sales || 0 }}</b> 单</span>
            </div>
          </div>

          <!-- 替换型号 -->
          <div v-if="rskus.length" class="gd-rsku">
            <span class="gd-rsku__label">替换型号</span>
            <div class="gd-rsku__list">
              <span v-for="(p, i) in rskus" :key="i" class="gd-rsku__tag" :title="p">{{ p }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- ============ 下半部分：数据网格 ============ -->
      <div class="gd-bottom">
        <!-- Pin 位分类 -->
        <section v-if="pins.length" class="gd-block">
          <header class="gd-block__head">
            <h2>按 Pin 位 / 脚位分类</h2>
          </header>
          <div class="gd-pins">
            <button
              v-for="(pin, i) in pins"
              :key="i"
              type="button"
              class="gd-pin"
              :class="{ 'is-active': selectedPin && selectedPin.name === pin.name }"
              @click="selectPin(pin)"
            >{{ pin.name }}</button>
          </div>
        </section>

        <!-- 技术参数 -->
        <section class="gd-block">
          <header class="gd-block__head">
            <h2>技术参数</h2>
            <span v-if="attrs.length" class="gd-block__cnt num">{{ attrs.length }}</span>
          </header>

          <table v-if="attrs.length" class="gd-attr">
            <tbody>
              <tr v-for="(row, ri) in attrRows" :key="ri">
                <template v-for="(a, ai) in row" :key="ai">
                  <th scope="row">{{ a.name }}</th>
                  <td>{{ a.value }}</td>
                </template>
                <template v-if="row.length < 2">
                  <th scope="row" class="is-empty" />
                  <td class="is-empty" />
                </template>
              </tr>
            </tbody>
          </table>

          <div v-else class="gd-spec-empty">
            <div class="gd-spec-empty__hint">
              <span class="gd-spec-empty__ico">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h7L19 9v11.5H6.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M13 3.5V9h6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><path d="M9.5 13h6M9.5 16.5h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
              </span>
              <div class="gd-spec-empty__txt">
                <b>该型号参数完善中</b>
                <em>可下载数据手册查看完整规格，或参考下列替代型号</em>
              </div>
              <a v-if="dataSheetUrl" class="gd-spec-empty__btn" :href="dataSheetUrl" target="_blank">下载数据手册</a>
            </div>

            <div v-if="recommend.length" class="gd-alt">
              <p class="gd-alt__label">推荐替代型号</p>
              <div class="gd-alt__row">
                <NuxtLink v-for="r in recommend.slice(0, 6)" :key="r.id" class="gd-alt__item" :to="`/goods/${r.id}`">
                  <span class="gd-alt__pic">
                    <img v-if="!altFail[r.id]" :src="firstImage(r.slider_image)" :alt="r.name" @error="altFail[r.id] = true">
                    <span v-else class="gd-alt__ph">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.3" /></svg>
                    </span>
                  </span>
                  <span class="gd-alt__name" :title="r.name">{{ r.name }}</span>
                  <span class="gd-alt__price num">¥{{ money(r.price) }}</span>
                </NuxtLink>
              </div>
            </div>
          </div>
        </section>

        <!-- 资料 / 详情 Tab -->
        <section id="detail_tabSec" class="gd-block gd-tabs">
          <h1 class="detailHd-tab">
            <a
              href="javascript:;"
              class="detailHd_cap"
              :class="{ 'is-active': activeTab === 5 }"
              @click.prevent="activeTab = 5"
            >PDF工程图</a>
            <a
              href="javascript:;"
              class="detailHd_cap"
              :class="{ 'is-active': activeTab === 1 }"
              @click.prevent="activeTab = 1"
            >资料下载</a>
            <a
              href="javascript:;"
              class="detailHd_cap"
              :class="{ 'is-active': activeTab === 2 }"
              @click.prevent="activeTab = 2"
            >产品详情</a>
            <a
              v-if="isAdmin"
              href="javascript:;"
              class="detailHd_cap edit-tab"
              :class="{ 'is-active': activeTab === 9 }"
              title="商品信息修改"
              @click.prevent="activeTab = 9"
            ><i class="layui-icon layui-icon-edit"></i></a>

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
              <p v-else class="gd-tabs__empty">该型号暂未上传工程图</p>
            </div>

            <div
              data-section="1"
              class="detailQues detailTab_itm"
              :class="{ 'is-active': activeTab === 1 }"
            >
              <div v-if="hasDownloads" class="gd-dl">
                <a v-if="detail.ppdf" class="gd-dl__item" :href="detail.ppdf" target="_blank" download>
                  <span class="gd-dl__ico">PDF</span><b>PDF产品图</b><em>点击下载</em>
                </a>
                <a v-if="detail.img2d" class="gd-dl__item" :href="detail.img2d" target="_blank" download>
                  <span class="gd-dl__ico">2D</span><b>2D 图</b><em>点击下载</em>
                </a>
                <a v-if="detail.img3d" class="gd-dl__item" :href="detail.img3d" target="_blank" download>
                  <span class="gd-dl__ico">3D</span><b>3D 图</b><em>点击下载</em>
                </a>
                <a v-for="(li, i) in img3dlist" :key="`i3d${i}`" class="gd-dl__item" :href="li" target="_blank" download>
                  <span class="gd-dl__ico">3D</span><b>{{ fileName(li) }}</b><em>点击下载</em>
                </a>
                <a v-if="detail.sgsimg" class="gd-dl__item" :href="detail.sgsimg" target="_blank" download>
                  <span class="gd-dl__ico">SGS</span><b>完整 SGS</b><em>点击下载</em>
                </a>
                <a v-if="detail.comimg" class="gd-dl__item" :href="detail.comimg" target="_blank" download>
                  <span class="gd-dl__ico">DOC</span><b>完整承认书</b><em>点击下载</em>
                </a>
                <a v-for="(p, i) in mediaPdfs" :key="`mp${i}`" class="gd-dl__item" :href="p.url" target="_blank" download>
                  <span class="gd-dl__ico">PDF</span><b>{{ p.name }}</b><em>点击下载</em>
                </a>
              </div>
              <p v-else class="gd-tabs__empty">该型号暂无可下载资料</p>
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
                  <label class="edit-item"><span>公司名称</span><input v-model="editForm.company" type="text"></label>
                  <label class="edit-item"><span>公司别名</span><input v-model="editForm.company1" type="text"></label>
                  <label class="edit-item edit-col2"><span>公司地址</span><input v-model="editForm.address" type="text"></label>
                  <label class="edit-item"><span>官网</span><input v-model="editForm.web" type="text"></label>
                  <label class="edit-item"><span>公司编码</span><input v-model="editForm.code" type="text"></label>
                  <label class="edit-item"><span>联系人1</span><input v-model="editForm.contacts" type="text"></label>
                  <label class="edit-item"><span>电话1</span><input v-model="editForm.phone" type="text"></label>
                  <label class="edit-item"><span>联系人2</span><input v-model="editForm.contacts1" type="text"></label>
                  <label class="edit-item"><span>电话2</span><input v-model="editForm.phone1" type="text"></label>
                  <label class="edit-item"><span>固话</span><input v-model="editForm.tel" type="text"></label>
                  <label class="edit-item"><span>传真</span><input v-model="editForm.fax" type="text"></label>
                  <label class="edit-item"><span>QQ</span><input v-model="editForm.qq" type="text"></label>
                  <label class="edit-item"><span>邮箱</span><input v-model="editForm.email" type="text"></label>
                </div>

                <h3 class="edit-h3">商品信息</h3>
                <div class="edit-grid">
                  <label class="edit-item edit-col2"><span>商品名称</span><input v-model="editForm.name" type="text"></label>
                  <label class="edit-item"><span>商品料号</span><input v-model="editForm.sku" type="text"></label>
                  <label class="edit-item"><span>原厂料号</span><input v-model="editForm.osku" type="text"></label>
                  <label class="edit-item"><span>单价</span><input v-model="editForm.price" type="text"></label>
                  <label class="edit-item"><span>原价</span><input v-model="editForm.original_price" type="text"></label>
                  <label class="edit-item"><span>产能/交期</span><input v-model="editForm.cost_price" type="text"></label>
                  <label class="edit-item"><span>销量</span><input v-model="editForm.sales" type="text"></label>
                  <label class="edit-item"><span>库存</span><input v-model="editForm.stock" type="text"></label>
                  <label class="edit-item"><span>最小起订量</span><input v-model="editForm.moq" type="text"></label>
                  <label class="edit-item"><span>生产起订量</span><input v-model="editForm.scmoq" type="text"></label>
                  <label class="edit-item"><span>最小包装数</span><input v-model="editForm.bzs" type="text"></label>
                  <label class="edit-item">
                    <span>包装方式</span>
                    <select v-model="editForm.bzdw">
                      <option v-for="u in bzdwOptions" :key="u" :value="u">{{ u }}</option>
                    </select>
                  </label>
                  <label class="edit-item"><span>配件材质</span><input v-model="editForm.caizhi" type="text"></label>
                  <label class="edit-item"><span>商品重量(g)</span><input v-model="editForm.weight" type="text"></label>
                </div>
                <div class="edit-checks">
                  <label><input v-model="editForm.is_hot" type="checkbox"> 热卖</label>
                  <label><input v-model="editForm.is_recommend" type="checkbox"> 推荐</label>
                  <label><input v-model="editForm.is_new" type="checkbox"> 新品</label>
                  <label><input v-model="editForm.is_free" type="checkbox"> 免费赠送</label>
                  <label><input v-model="editForm.is_discount" type="checkbox"> 促销打折</label>
                </div>
                <div class="edit-item edit-col2">
                  <span>备注</span>
                  <textarea v-model="editForm.beizhu" rows="2" />
                </div>

                <h3 class="edit-h3">替代料号</h3>
                <div class="edit-rsku">
                  <div v-for="(r, i) in editForm.rskuRows" :key="i" class="rsku-row">
                    <label class="rsku-show"><input v-model="r.hidden" type="checkbox"> 隐藏</label>
                    <input v-model="r.model" type="text" placeholder="请输入替代料号">
                    <button type="button" class="rsku-del" @click="editForm.rskuRows.splice(i, 1)">删除</button>
                  </div>
                  <button type="button" class="rsku-add" @click="editForm.rskuRows.push({ model: '', hidden: false })">
                    + 添加型号
                  </button>
                  <label class="edit-checks"><input v-model="editForm.is_rsku" type="checkbox"> 全部替换（同步到同系列商品）</label>
                </div>

                <template v-if="ruleItems.length">
                  <h3 class="edit-h3">规格参数</h3>
                  <table class="edit-rule">
                    <tbody>
                      <tr v-for="it in ruleItems" :key="it.id">
                        <th>{{ it.title }}</th>
                        <td>
                          <label v-for="v in it.values" :key="v.id" class="rule-opt">
                            <input v-model="editForm.ruleChecked[v.id]" type="checkbox"> {{ v.value }}
                          </label>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </template>

                <h3 class="edit-h3">多图（imglist）</h3>
                <div class="edit-imgs">
                  <div v-for="(im, i) in editForm.imglist" :key="i" class="img-row">
                    <input v-model="editForm.imglist[i]" type="text">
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
        </section>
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
              <img :src="firstImage(r.slider_image)" :alt="r.name">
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

  <!-- 悬浮操作舱：主操作区滚出视口后出现 -->
  <Transition name="gd-dock">
    <div v-if="detail && showDock" class="gd-dock">
      <span class="gd-dock__name" :title="detail.name">{{ detail.name }}</span>
      <span class="gd-dock__meta sku">{{ detail.sku || '—' }}</span>
      <span class="gd-dock__price num">
        <i>¥</i>{{ unitPrice > 0 ? money(unitPrice) : '面议' }}
      </span>
      <button type="button" class="gd-dock__btn" :disabled="adding" @click="buyNow">立即购买</button>
    </div>
  </Transition>

  <!-- 站内轻提示 -->
  <Teleport to="body">
    <Transition name="gd-toast">
      <div v-if="toast" class="gd-toast" role="status">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <span>{{ toast }}</span>
        <NuxtLink class="gd-toast__link" to="/cart">去购物车</NuxtLink>
      </div>
    </Transition>
  </Teleport>

  <!-- 图片查看器：点击图廊放大，支持缩放 / 旋转 / 拖拽 -->
  <Teleport to="body">
    <div v-if="viewerOpen" class="gd-viewer" @click="closeViewer">
      <button type="button" class="gd-viewer__close" aria-label="关闭" @click.stop="closeViewer">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg>
      </button>

      <div
        class="gd-viewer__stage"
        :class="{ 'is-grabbing': viewerDragging }"
        @click.stop
        @wheel.prevent="onViewerWheel"
        @mousedown="onViewerDown"
        @mousemove="onViewerMove"
        @mouseup="onViewerUp"
        @mouseleave="onViewerUp"
        @dblclick="resetViewer"
      >
        <img
          v-if="mainImg && !mainImgFailed"
          class="gd-viewer__img"
          :src="mainImg"
          :alt="detail.name"
          :style="viewerStyle"
          draggable="false"
        >
        <span v-else class="gd-viewer__ph">暂无图片</span>
      </div>

      <div class="gd-viewer__bar" @click.stop>
        <button type="button" class="gd-viewer__act" aria-label="缩小" :disabled="viewerZoom <= 0.25" @click="zoomViewer(-0.25)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="M7.6 11h6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          <span>缩小</span>
        </button>

        <span class="gd-viewer__zoom num">{{ Math.round(viewerZoom * 100) }}%</span>

        <button type="button" class="gd-viewer__act" aria-label="放大" :disabled="viewerZoom >= 5" @click="zoomViewer(0.25)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" /><path d="M7.6 11h6.8M11 7.6v6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /></svg>
          <span>放大</span>
        </button>

        <span class="gd-viewer__sep" />

        <button type="button" class="gd-viewer__act" aria-label="向左旋转" @click="rotateViewer(-90)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 5 10l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /><path d="M5 10h8.8a5.4 5.4 0 0 1 0 10.8H9.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
          <span>左旋转</span>
        </button>

        <button type="button" class="gd-viewer__act" aria-label="向右旋转" @click="rotateViewer(90)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 19 10l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /><path d="M19 10H10.2a5.4 5.4 0 0 0 0 10.8h4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
          <span>右旋转</span>
        </button>

        <span class="gd-viewer__sep" />

        <button type="button" class="gd-viewer__act" aria-label="复位" @click="resetViewer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 1 0-2.6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" /><path d="M20 6v5.5h-5.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" /></svg>
          <span>复位</span>
        </button>

        <span class="gd-viewer__sku">
          <b>商品料号</b>
          <em class="sku">{{ detail.sku || '—' }}</em>
        </span>
      </div>

      <p class="gd-viewer__hint">滚轮缩放 · 按住拖动 · 双击复位 · Esc 关闭</p>
    </div>
  </Teleport>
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
/* storage/public/<型号目录> 匹配到的图片/PDF 素材（后端实时匹配） */
const mediaImages = computed<string[]>(() => {
  const list = (detail.value as any)?.mediaImages
  return Array.isArray(list) ? list.map((m: any) => m?.url).filter(Boolean) : []
})
const mediaPdfs = computed<any[]>(() => {
  const list = (detail.value as any)?.mediaPdfs
  return Array.isArray(list) ? list : []
})
const images = computed<string[]>(() => {
  const base = imageList(detail.value?.slider_image)
  const extra = mediaImages.value.filter((u) => u && !base.includes(u))
  return [...base, ...extra]
})
const attrs = computed<any[]>(() => detail.value?.goodsAttr || data.value?.res?.goodsAttr || [])
const contentHtml = computed(() => detail.value?.goodsContent?.content || '<p class="muted">暂无详情</p>')
const listprice = computed<any[]>(() => detail.value?.listprice || [])
const pins = computed<any[]>(() => (Array.isArray(detail.value?.pin) ? detail.value.pin : []))
const rskus = computed<string[]>(() => (Array.isArray(detail.value?.rskus) ? detail.value.rskus : []))
/* 盖楼：同一盖楼码(glm)下的商品集合。1 层时不展示任何楼层信息 */
const floorList = computed<any[]>(() => (Array.isArray(data.value?.res?.floorList) ? data.value!.res.floorList : []))
const hasFloors = computed(() => floorList.value.length > 1)
const currentFloor = computed(() => {
  const hit = floorList.value.find((f: any) => Number(f.id) === id)
  return Number(hit?.floor) || 1
})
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

/* ---------- 图廊：放大镜 / 图片兜底 ---------- */
const zoomOn = ref(false)
const zoomOrigin = ref('50% 50%')
const mainImgFailed = ref(false)
const altFail = ref<Record<number, boolean>>({})
watch(mainImg, () => {
  mainImgFailed.value = false
})
function onMainImgError() {
  // 历史商品图可能 404（storage/Product 已缺失）：自动切到下一张可用图，
  // 全部失败才显示占位。
  if (activeImg.value < images.value.length - 1) {
    activeImg.value += 1
    return
  }
  mainImgFailed.value = true
}
function onThumbError(e: Event) {
  const img = e.target as HTMLImageElement
  const btn = img.closest('.gd-thumb') as HTMLElement | null
  if (btn) btn.style.display = 'none'
  else img.style.visibility = 'hidden'
}
function onZoomMove(e: MouseEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))
  const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100))
  zoomOrigin.value = `${x}% ${y}%`
}

/* ---------- 图片查看器：点击放大 + 缩放 + 左右旋转 + 拖拽平移 ---------- */
const viewerOpen = ref(false)
const viewerRotate = ref(0)
const viewerZoom = ref(1)
const viewerPanX = ref(0)
const viewerPanY = ref(0)
const viewerDragging = ref(false)
const ZOOM_MIN = 0.25
const ZOOM_MAX = 5
/* 旋转 90/270 度时图片被转置，先按 0.66 缩一档避免超出舞台 */
const viewerFit = computed(() => (Math.abs(viewerRotate.value) % 180 === 90 ? 0.66 : 1))
const viewerStyle = computed(() => ({
  transform: `translate(${viewerPanX.value}px, ${viewerPanY.value}px) rotate(${viewerRotate.value}deg) scale(${viewerFit.value * viewerZoom.value})`
}))

function openViewer() {
  if (!mainImg.value || mainImgFailed.value) return
  resetViewer()
  viewerOpen.value = true
}
function closeViewer() {
  viewerOpen.value = false
  resetViewer()
}
function rotateViewer(deg: number) {
  viewerRotate.value += deg
}
function zoomViewer(delta: number) {
  const next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number((viewerZoom.value + delta).toFixed(2))))
  viewerZoom.value = next
  if (next <= 1) {
    viewerPanX.value = 0
    viewerPanY.value = 0
  }
}
function resetViewer() {
  viewerRotate.value = 0
  viewerZoom.value = 1
  viewerPanX.value = 0
  viewerPanY.value = 0
  viewerDragging.value = false
}
function onViewerWheel(e: WheelEvent) {
  zoomViewer(e.deltaY < 0 ? 0.2 : -0.2)
}
let dragStart: { x: number; y: number; px: number; py: number } | null = null
function onViewerDown(e: MouseEvent) {
  if (e.button !== 0) return
  dragStart = { x: e.clientX, y: e.clientY, px: viewerPanX.value, py: viewerPanY.value }
  viewerDragging.value = true
}
function onViewerMove(e: MouseEvent) {
  if (!dragStart) return
  viewerPanX.value = dragStart.px + (e.clientX - dragStart.x)
  viewerPanY.value = dragStart.py + (e.clientY - dragStart.y)
}
function onViewerUp() {
  dragStart = null
  viewerDragging.value = false
}
function onViewerKey(e: KeyboardEvent) {
  if (!viewerOpen.value) return
  if (e.key === 'Escape') closeViewer()
  else if (e.key === 'ArrowLeft') rotateViewer(-90)
  else if (e.key === 'ArrowRight') rotateViewer(90)
  else if (e.key === '+' || e.key === '=') zoomViewer(0.25)
  else if (e.key === '-' || e.key === '_') zoomViewer(-0.25)
  else if (e.key === '0') resetViewer()
}

/* ---------- 技术参数：两列键值对表格 ---------- */
const attrRows = computed<any[][]>(() => {
  const list = attrs.value
  const rows: any[][] = []
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2))
  return rows
})

/* ---------- 复制反馈 ---------- */
const copiedKey = ref('')
let copyTimer: ReturnType<typeof setTimeout> | null = null

/* ---------- 参数 Bento / 阶梯价 / 合计翻滚 ---------- */
const fmtNum = (n: any) => Number(n || 0).toLocaleString()

const specCards = computed(() => {
  const d: any = detail.value || {}
  return [
    { k: '包装方式', v: packaging.value },
    { k: '商品重量', v: Number(d.weight) > 0 ? `${d.weight} g` : '—' },
    { k: '计量单位', v: d.unit || 'PCS' },
    { k: '浏览次数', v: fmtNum(d.views) },
    { k: '近期成交', v: `${fmtNum(d.sales)} 单` },
    { k: '累计收藏', v: fmtNum(d.collects) }
  ]
})

const activeTierIndex = computed(() => {
  let idx = -1
  listprice.value.forEach((t: any, i: number) => {
    if (Number(t.number) <= qty.value) idx = i
  })
  return idx
})
const activeTierNum = computed(() => {
  const t = listprice.value[activeTierIndex.value]
  return t?.num || `${moq.value} 个起`
})

const origPrice = computed(() => {
  const d: any = detail.value || {}
  const base = unitPrice.value
  if (!(base > 0)) return ''
  if (Number(d.zhekou) > 1) return money(base * Number(d.zhekou))
  if (Number(d.is_discount) === 1) return money(base * 1.5)
  return ''
})

const totalPrice = computed(() => (unitPrice.value > 0 ? qty.value * unitPrice.value : 0))
const shownTotal = ref(0)
const moreOps = ref(false)

/* 站内轻提示（加入购物车等操作后不再跳页，改用提示反馈） */
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null
function showToast(msg: string) {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 2200)
}
function addInfoSheet() {
  if (import.meta.client) showToast('已加入信息单（可在「用户中心 - 信息中心」查看）')
}

const hasDownloads = computed(() => {
  const d: any = detail.value || {}
  return !!(d.ppdf || d.img2d || d.img3d || d.sgsimg || d.comimg || img3dlist.value.length || mediaPdfs.value.length)
})

/* ---------- 悬浮操作舱：主操作区滚出视口后出现 ---------- */
const showDock = ref(false)
onMounted(() => {
  /* SSR 首屏渲染的图片若在 hydration 前就已加载失败，error 事件不会被 Vue 捕获，
     这里主动补发一次 error，让占位兜底生效（含延迟失败的情况） */
  const sweep = () => {
    document.querySelectorAll<HTMLImageElement>('.gd-gallery__img, .gd-thumb img, .gd-alt__pic img').forEach((el) => {
      if (el.complete && el.naturalWidth === 0) el.dispatchEvent(new Event('error'))
    })
  }
  sweep()
  setTimeout(sweep, 1500)
  setTimeout(sweep, 4000)

  window.addEventListener('keydown', onViewerKey)

  const el = document.querySelector('.gd-act')
  if (!el || !('IntersectionObserver' in window)) return
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) showDock.value = !e.isIntersecting && e.boundingClientRect.top < 0
    },
    { threshold: 0 }
  )
  io.observe(el)
})

watch(viewerOpen, (v) => {
  if (import.meta.client) document.body.style.overflow = v ? 'hidden' : ''
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onViewerKey)
    document.body.style.overflow = ''
    if (toastTimer) clearTimeout(toastTimer)
  }
})

const storeUrl = computed(() => `/store/${detail.value?.seller_id || 0}`)

const pdfUrl = computed(() => {
  const d = detail.value || {}
  // 优先素材目录里的「工程图」（storage/public，线上存在且已做 URL 编码）
  const eng = mediaPdfs.value.find((p: any) => /工程图/.test(p.name || ''))
  if (eng?.url) return eng.url
  // 其次商品自带 PDF（ppdf/epdf，storage/Product）
  const own = loggedIn.value ? d.ppdf || '' : d.epdf || ''
  if (own) return own
  // 最后退到素材目录里的「产品图」或第一份
  const first = mediaPdfs.value.find((p: any) => /产品图/.test(p.name || '')) || mediaPdfs.value[0]
  return first?.url || ''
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

/* 合计数字翻滚（在 unitPrice 之后定义，避免 immediate watch 触发 TDZ） */
watch(
  totalPrice,
  (to, from) => {
    if (!import.meta.client) {
      shownTotal.value = Number(to || 0)
      return
    }
    const start = Number(from || 0)
    const end = Number(to || 0)
    if (start === end) {
      shownTotal.value = end
      return
    }
    const t0 = performance.now()
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 320)
      const e = 1 - Math.pow(1 - p, 3)
      shownTotal.value = start + (end - start) * e
      if (p < 1) requestAnimationFrame(step)
      else shownTotal.value = end
    }
    requestAnimationFrame(step)
  },
  { immediate: true }
)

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

async function copyText(text: any, key = '') {
  if (!import.meta.client || !text) return
  try {
    await navigator.clipboard.writeText(String(text))
    if (key) {
      copiedKey.value = key
      if (copyTimer) clearTimeout(copyTimer)
      copyTimer = setTimeout(() => (copiedKey.value = ''), 1600)
    }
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

/* 加入购物车：留在当前页（旧逻辑会直接跳到购物车，属于误跳），只给一次轻提示 */
async function addCart() {
  if (!(await submitCart())) return
  if (import.meta.client) showToast('已加入购物车')
}

/* 立即购买：直接进购物车结算 */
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
  border-radius: var(--r-xs);
  font-size: 14px;
}
.left-bnt :deep(.btn.bjdbnt:hover) {
  border-color: var(--c-accent);
  color: var(--c-accent);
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
  border-left: 3px solid var(--c-accent);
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
  border-radius: var(--r-xs);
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
  border-radius: var(--r-xs);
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
  border-radius: var(--r-xs);
  cursor: pointer;
}
.rsku-add {
  padding: 0 10px;
  height: 28px;
  font-size: 12px;
  color: #409eff;
  background: #fff;
  border: 1px dashed #409eff;
  border-radius: var(--r-xs);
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
  background: var(--c-bg);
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
  border-radius: var(--r-xs);
  box-sizing: border-box;
  font-size: 13px;
  font-family: var(--font-mono);
  resize: vertical;
}

/* 侧边工具栏：收起后仍保留「展开」入口（goods_cate.css 里 .zhankai 是 display:none） */
.zhankai { display: block; }
.zhankai:hover { background: var(--c-accent-dark); }
.toolbox-unfold { left: 0; border-radius: 0 var(--r-sm) var(--r-sm) 0; }
.toolbox-funsItm { border-radius: 0 var(--r-sm) var(--r-sm) 0; }

/* ==================== 主从分层：沉浸式图廊 + 核心信息 ==================== */
.gd-page {
  padding-bottom: 40px;
}
.gd-wrap {
  padding-top: 18px;
}
.gd-top {
  display: grid;
  grid-template-columns: 40% minmax(0, 1fr);
  gap: 22px;
  align-items: stretch;
}

/* ---------- 左：图廊（高度对齐右侧核心信息） ---------- */
.gd-gallery {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 14px;
  padding: 18px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.gd-gallery__thumbs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 100%;
  overflow-y: auto;
}
.gd-gallery__thumbs.is-single {
  justify-content: flex-start;
}
.gd-gallery__thumbs::-webkit-scrollbar {
  width: 4px;
}
.gd-gallery__thumbs::-webkit-scrollbar-thumb {
  border-radius: 2px;
  background: var(--c-dark-ink);
}
.gd-thumb {
  flex: 0 0 auto;
  width: 72px;
  height: 72px;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gd-thumb:hover {
  border-color: #cfe4f7;
}
.gd-thumb.is-active {
  border-color: var(--c-accent);
  box-shadow: 0 0 0 3px rgba(0, 148, 232, 0.12);
}
.gd-gallery__stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--r-md);
  background: radial-gradient(circle at 50% 32%, #ffffff 0%, #f7fafd 58%, var(--c-accent-soft) 100%);
  cursor: zoom-in;
}
.gd-gallery__stage.is-zoom {
  cursor: zoom-in;
}
.gd-gallery__img {
  max-width: 92%;
  max-height: 92%;
  object-fit: contain;
  transition: transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: transform;
}
.gd-gallery__stage.is-zoom .gd-gallery__img {
  transform: scale(1.95);
}
.gd-gallery__ph {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--c-line);
}
.gd-gallery__ph svg {
  width: 54px;
  height: 54px;
}
.gd-gallery__ph em {
  font-size: 12.5px;
  font-style: normal;
}
.gd-gallery__promo {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
  padding: 2px 10px;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, #ff5a5f, #e6455a);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}
.gd-gallery__idx {
  position: absolute;
  left: 12px;
  bottom: 12px;
  padding: 2px 9px;
  border-radius: var(--r-pill);
  background: rgba(15, 23, 42, 0.06);
  color: var(--c-muted);
  font-size: 11.5px;
}
.gd-gallery__tip {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 2px 8px;
  border-radius: var(--r-xs);
  background: rgba(15, 23, 42, 0.04);
  color: var(--c-label);
  font-size: 10.5px;
  letter-spacing: 0.01em;
}

/* ---------- 右：核心信息 ---------- */
.gd-info {
  position: relative;
  min-width: 0;
  padding: 22px 24px 20px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
/* 楼层角标：盖楼码相同即为同一「楼」，此处显示当前是第几层 */
.gd-info__floor {
  position: absolute;
  left: -10px;
  top: -10px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  height: 32px;
  padding: 0 10px;
  border-radius: var(--r-sm) 0 var(--r-sm) 0;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 6px 16px rgba(220, 38, 38, 0.35);
}
/* 盖楼导航：固定在左侧，仅多层时出现 */
.gd-floors {
  position: fixed;
  left: 14px;
  top: 50%;
  z-index: 900;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  max-height: 74vh;
  padding: 8px 6px;
  overflow-y: auto;
  transform: translateY(-50%);
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.14);
}
.gd-floors::-webkit-scrollbar {
  width: 4px;
}
.gd-floors::-webkit-scrollbar-thumb {
  border-radius: 2px;
  background: var(--c-line);
}
.gd-floors__cap {
  padding: 2px 0 5px;
  color: var(--c-label);
  font-size: 10.5px;
  line-height: 1.25;
  text-align: center;
}
.gd-floors__item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 30px;
  border-radius: var(--r-pill);
  color: var(--c-muted);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  font-variant-numeric: tabular-nums;
  transition: background 0.2s ease, color 0.2s ease;
}
.gd-floors__item:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.gd-floors__item.is-active {
  background: var(--c-accent);
  color: #fff;
  box-shadow: 0 4px 12px rgba(10, 111, 214, 0.3);
}
@media (max-width: 1500px) {
  .gd-floors {
    display: none;
  }
}
/* 楼层条：窄屏时的楼层入口（宽屏用左侧固定导航） */
.gd-floors-inline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin: -4px 0 16px;
  padding: 8px 10px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.gd-floors-inline__cap {
  margin-right: 2px;
  color: var(--c-label);
  font-size: 12px;
}
.gd-floors-inline__item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  color: var(--c-muted);
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;
  font-variant-numeric: tabular-nums;
  transition: var(--ease);
}
.gd-floors-inline__item:hover {
  border-color: var(--c-accent);
  color: var(--c-accent);
}
.gd-floors-inline__item.is-active {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
@media (min-width: 1501px) {
  .gd-floors-inline {
    display: none;
  }
}
.gd-info__title {
  margin: 0 0 14px;
  color: var(--c-ink);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.36;
  letter-spacing: 0.01em;
}
.gd-codes {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.gd-code {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 158px;
  padding: 9px 12px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  text-align: left;
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
button.gd-code {
  cursor: pointer;
  font: inherit;
}
.gd-code--copy:hover,
.gd-code--link:hover {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
}
.gd-code__k {
  color: var(--c-label);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}
.gd-code__v {
  overflow: hidden;
  color: var(--c-ink);
  font-size: 13.5px;
  font-weight: 700;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.gd-code__ico {
  position: absolute;
  top: 10px;
  right: 10px;
  display: inline-flex;
  width: 14px;
  height: 14px;
  color: var(--c-line);
}
.gd-code__ico svg {
  width: 100%;
  height: 100%;
}
.gd-code--copy:hover .gd-code__ico,
.gd-code--link:hover .gd-code__ico {
  color: var(--c-accent);
}
.gd-code__tip {
  position: absolute;
  top: -26px;
  right: 8px;
  padding: 2px 9px;
  border-radius: var(--r-xs);
  background: rgba(15, 23, 42, 0.88);
  color: #fff;
  font-size: 11px;
  white-space: nowrap;
  opacity: 0;
  transform: translateY(4px);
  pointer-events: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-code__tip.is-show {
  opacity: 1;
  transform: translateY(0);
}

/* 参数 Bento */
.gd-specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 18px;
}
.gd-spec {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.gd-spec__k {
  color: var(--c-label);
  font-size: 10.5px;
  letter-spacing: 0.03em;
}
.gd-spec__v {
  overflow: hidden;
  color: var(--c-ink);
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* 价格 / 库存 */
.gd-price {
  padding: 16px 18px;
  margin-bottom: 18px;
  border-radius: var(--r-md);
  background: linear-gradient(135deg, #fff9f5, #fff5ee);
}
.gd-price__main {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.gd-price__left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.gd-price__label {
  color: #b98a6a;
  font-size: 11.5px;
  letter-spacing: 0.02em;
}
.gd-price__cur {
  display: flex;
  align-items: baseline;
  color: var(--c-price);
  font-weight: 700;
  line-height: 1.1;
}
.gd-price__cur i {
  margin-right: 2px;
  font-size: 16px;
  font-style: normal;
}
.gd-price__cur b {
  font-size: 34px;
  letter-spacing: -0.01em;
}
.gd-price__cur em {
  margin-left: 5px;
  color: #c08a5f;
  font-size: 12px;
  font-style: normal;
  font-weight: 500;
}
.gd-price__orig {
  color: var(--c-label);
  font-size: 12.5px;
  text-decoration: line-through;
}
.gd-price__stock {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.gd-stock {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-muted);
  font-size: 13px;
}
.gd-stock b {
  color: var(--c-ink);
  font-weight: 700;
}
.gd-stock__dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--c-green);
  box-shadow: 0 0 0 0 rgba(15, 157, 88, 0.5);
  animation: gd-pulse 1.9s ease-out infinite;
}
.gd-stock__dot.is-out {
  background: var(--c-line);
  animation: none;
  box-shadow: none;
}
@keyframes gd-pulse {
  0% { box-shadow: 0 0 0 0 rgba(15, 157, 88, 0.45); }
  70% { box-shadow: 0 0 0 7px rgba(15, 157, 88, 0); }
  100% { box-shadow: 0 0 0 0 rgba(15, 157, 88, 0); }
}
.gd-stock__state {
  color: var(--c-green);
  font-size: 11.5px;
  font-weight: 600;
}
.gd-stock__state.is-out {
  color: var(--c-label);
}
.gd-tiers {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed #f2ddcd;
}
.gd-tier {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 92px;
  padding: 7px 12px;
  border: 1px solid #f2e2d5;
  border-radius: var(--r-sm);
  background: #fff;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-tier__qty {
  color: var(--c-label);
  font-size: 11.5px;
}
.gd-tier__price {
  color: var(--c-muted);
  font-size: 14px;
  font-weight: 700;
}
.gd-tier:hover {
  transform: translateY(-1px);
  border-color: #f0b48a;
}
.gd-tier.is-hit {
  background: var(--c-price-soft);
  border-color: #ffd9c2;
}
.gd-tier.is-hit .gd-tier__price {
  color: var(--c-price);
}
.gd-tier.is-active {
  background: #fff;
  border-color: var(--c-price);
  box-shadow: 0 4px 14px rgba(230, 81, 0, 0.16);
}
.gd-tier.is-active .gd-tier__qty {
  color: var(--c-price);
}

/* ---------- 操作舱 ---------- */
.gd-act {
  padding: 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: 0 8px 26px rgba(15, 23, 42, 0.05);
}
.gd-act__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.gd-qty {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.gd-qty__label {
  color: var(--c-label);
  font-size: 12px;
}
.gd-qty__label em {
  color: var(--c-label);
  font-style: normal;
}
.gd-qty__moq {
  color: var(--c-label);
  font-size: 11.5px;
}
.gd-step {
  display: inline-flex;
  align-items: center;
  height: 40px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  overflow: hidden;
}
.gd-step button {
  width: 40px;
  height: 100%;
  border: 0;
  background: transparent;
  color: var(--c-muted);
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-step button:hover {
  background: var(--c-line-2);
  color: var(--c-accent);
}
.gd-step input {
  width: 76px;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--c-ink);
  font-size: 15px;
  font-weight: 700;
  text-align: center;
}
.gd-sum {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
.gd-sum__label {
  color: var(--c-label);
  font-size: 12px;
}
.gd-sum__val {
  color: var(--c-ink);
  font-size: 24px;
  font-weight: 700;
}
.gd-sum__val i {
  margin-right: 2px;
  font-size: 14px;
  font-style: normal;
}
.gd-actions {
  display: flex;
  align-items: stretch;
  gap: 10px;
  flex-wrap: wrap;
}
.gd-btn {
  flex: 1 1 140px;
  height: 48px;
  border-radius: var(--r-lg);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.gd-btn--primary {
  border: 0;
  background: linear-gradient(135deg, #1d6fe8, var(--c-accent));
  color: #fff;
  box-shadow: 0 8px 20px rgba(0, 148, 232, 0.3);
}
.gd-btn--primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 12px 26px rgba(0, 148, 232, 0.4);
}
.gd-btn--ghost {
  border: 1px solid var(--c-accent);
  background: transparent;
  color: var(--c-accent);
}
.gd-btn--ghost:hover:not(:disabled) {
  background: var(--c-accent-soft);
}
.gd-doc {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
  padding: 0 18px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-bg);
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-doc:hover {
  border-color: #ffc4c4;
  background: #fff6f6;
}
.gd-doc__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--r-sm);
  background: #fff0f0;
  color: #e6455a;
  font-size: 10.5px;
  font-weight: 700;
}
.gd-doc__txt {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.gd-doc__txt b {
  color: var(--c-ink-2);
  font-size: 13px;
}
.gd-doc__txt em {
  color: var(--c-label);
  font-size: 10.5px;
  font-style: normal;
}
.gd-mini {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--c-line);
}
.gd-mini__tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 13px;
  border: 0;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 12.5px;
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-mini__tag svg {
  width: 13px;
  height: 13px;
}
.gd-mini__tag:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}
.gd-mini__more {
  position: relative;
}
.gd-mini__caret {
  transition: transform 0.24s ease;
}
.gd-mini__caret.is-open {
  transform: rotate(180deg);
}
.gd-mini__menu {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  z-index: 20;
  min-width: 140px;
  margin: 0;
  padding: 6px;
  border-radius: var(--r-sm);
  background: #fff;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
  list-style: none;
  opacity: 0;
  visibility: hidden;
  transform: translateY(6px);
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-mini__menu.is-show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}
.gd-mini__menu a {
  display: block;
  padding: 8px 12px;
  border-radius: var(--r-sm);
  color: var(--c-muted);
  font-size: 13px;
  text-decoration: none;
}
.gd-mini__menu a:hover {
  background: var(--c-bg);
  color: var(--c-accent);
}
.gd-mini__sales {
  margin-left: auto;
  color: var(--c-label);
  font-size: 12px;
}
.gd-mini__sales b {
  color: var(--c-price);
  font-weight: 700;
}

/* 替换型号 */
.gd-rsku {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--c-line);
}
.gd-rsku__label {
  flex: 0 0 auto;
  color: var(--c-label);
  font-size: 12.5px;
  line-height: 26px;
}
.gd-rsku__list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.gd-rsku__tag {
  padding: 3px 11px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 12.5px;
  font-family: var(--font-mono, monospace);
  cursor: default;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-rsku__tag:hover {
  background: var(--c-accent-soft);
  color: var(--c-accent);
}

/* ---------- 下半部分：数据网格 ---------- */
.gd-bottom {
  margin-top: 20px;
}
.gd-block {
  padding: 20px 24px 22px;
  margin-bottom: 16px;
  border-radius: var(--r-md);
  background: #fff;
  box-shadow: var(--sh-soft, 0 4px 20px rgba(0, 0, 0, 0.04));
}
.gd-block__head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 14px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--c-line);
}
.gd-block__head h2 {
  margin: 0;
  color: var(--c-ink);
  font-size: 17px;
  font-weight: 700;
}
.gd-block__cnt {
  padding: 1px 9px;
  border-radius: var(--r-pill);
  background: var(--c-line-2);
  color: var(--c-muted);
  font-size: 11.5px;
}
.gd-pins {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.gd-pin {
  padding: 7px 16px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-bg);
  color: var(--c-muted);
  font-size: 13px;
  font-family: var(--font-mono, monospace);
  cursor: pointer;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-pin:hover {
  border-color: #cfe4f7;
  color: var(--c-accent);
}
.gd-pin.is-active {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
  color: var(--c-accent);
  font-weight: 600;
}

/* 技术参数：键值对表格（每行两组，窄屏自动降为单组） */
.gd-attr {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  overflow: hidden;
  font-size: 13.5px;
}
.gd-attr th,
.gd-attr td {
  padding: 10px 14px;
  border-right: 1px solid var(--c-line);
  border-bottom: 1px solid var(--c-line);
  text-align: left;
  vertical-align: top;
  word-break: break-all;
}
.gd-attr th {
  width: 16%;
  background: var(--c-bg);
  color: var(--c-label);
  font-weight: 500;
}
.gd-attr td {
  width: 34%;
  background: #fff;
  color: var(--c-ink-2);
}
.gd-attr tr:nth-child(even) td {
  background: #fcfdfe;
}
.gd-attr tr:nth-child(even) th {
  background: #f7f9fc;
}
.gd-attr tr:last-child th,
.gd-attr tr:last-child td {
  border-bottom: 0;
}
.gd-attr th:nth-child(4n),
.gd-attr td:nth-child(4n) {
  border-right: 0;
}
.gd-attr .is-empty {
  background: var(--c-bg);
}

/* 参数空态：数据手册引导 + 替代型号 */
.gd-spec-empty__hint {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 20px 22px;
  border: 1px dashed var(--c-line);
  border-radius: var(--r-md);
  background: var(--c-bg);
}
.gd-spec-empty__ico {
  display: inline-flex;
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  color: var(--c-label);
}
.gd-spec-empty__ico svg {
  width: 100%;
  height: 100%;
}
.gd-spec-empty__txt {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1 1 240px;
}
.gd-spec-empty__txt b {
  color: var(--c-ink-2);
  font-size: 14.5px;
}
.gd-spec-empty__txt em {
  color: var(--c-label);
  font-size: 12.5px;
  font-style: normal;
}
.gd-spec-empty__btn {
  flex: 0 0 auto;
  height: 38px;
  padding: 0 22px;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, #1d6fe8, var(--c-accent));
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 38px;
  text-decoration: none;
  box-shadow: 0 6px 16px rgba(0, 148, 232, 0.26);
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-spec-empty__btn:hover {
  transform: translateY(-1px);
}
.gd-alt {
  margin-top: 20px;
}
.gd-alt__label {
  margin: 0 0 12px;
  color: var(--c-label);
  font-size: 13px;
}
.gd-alt__row {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
}
.gd-alt__item {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 10px;
  border-radius: var(--r-sm);
  background: var(--c-bg);
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-alt__item:hover {
  background: #fff;
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.08);
  transform: translateY(-2px);
}
.gd-alt__pic {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: var(--r-sm);
  background: var(--c-bg);
}
.gd-alt__pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gd-alt__ph {
  display: inline-flex;
  width: 26px;
  height: 26px;
  color: var(--c-line);
}
.gd-alt__ph svg {
  width: 100%;
  height: 100%;
}
.gd-alt__name {
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 12.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.gd-alt__price {
  color: var(--c-price);
  font-size: 13px;
  font-weight: 700;
}

/* Tabs 区现代化 */
.gd-tabs {
  padding: 0 0 22px;
  overflow: hidden;
}
.gd-tabs :deep(.detailHd-tab) {
  display: flex;
  align-items: center;
  gap: 4px;
  height: auto;
  padding: 0 20px;
  margin: 0;
  border-bottom: 1px solid var(--c-line);
}
.gd-tabs :deep(.detailHd-tab .detailHd_cap) {
  float: none;
  padding: 15px 16px;
  border-bottom: 2px solid transparent;
  color: var(--c-muted);
  font-size: 14.5px;
  text-decoration: none;
}
.gd-tabs :deep(.detailHd-tab .detailHd_cap.is-active),
.gd-tabs :deep(.detailHd-tab .detailHd_cap:hover) {
  color: var(--c-accent);
  border-bottom-color: var(--c-accent);
}
.gd-tabs :deep(.detailTab) {
  padding: 22px 24px 4px;
}
.gd-tabs__empty {
  padding: 40px 0;
  margin: 0;
  color: var(--c-label);
  font-size: 13.5px;
  text-align: center;
}
.gd-dl {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}
.gd-dl__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--c-line);
  border-radius: var(--r-sm);
  background: var(--c-bg);
  text-decoration: none;
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-dl__item:hover {
  border-color: var(--c-accent);
  background: var(--c-accent-soft);
}
.gd-dl__ico {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  border-radius: var(--r-sm);
  background: var(--c-blue-soft);
  color: #1d6fe8;
  font-size: 10px;
  font-weight: 700;
}
.gd-dl__item b {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: var(--c-ink-2);
  font-size: 13px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.gd-dl__item em {
  flex: 0 0 auto;
  color: var(--c-label);
  font-size: 11.5px;
  font-style: normal;
}

/* ---------- 悬浮操作舱 ---------- */
.gd-dock {
  position: fixed;
  left: 50%;
  bottom: 22px;
  z-index: 90;
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: 760px;
  padding: 10px 12px 10px 20px;
  border-radius: var(--r-pill);
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 16px 44px rgba(15, 23, 42, 0.18);
  backdrop-filter: saturate(1.6) blur(12px);
  transform: translateX(-50%);
}
.gd-dock__name {
  overflow: hidden;
  max-width: 260px;
  color: var(--c-ink);
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.gd-dock__meta {
  flex: 0 0 auto;
  font-size: 12px;
}
.gd-dock__price {
  flex: 0 0 auto;
  margin-left: auto;
  color: var(--c-price);
  font-size: 20px;
  font-weight: 700;
}
.gd-dock__price i {
  margin-right: 1px;
  font-size: 12px;
  font-style: normal;
}
.gd-dock__btn {
  flex: 0 0 auto;
  height: 40px;
  padding: 0 26px;
  border: 0;
  border-radius: var(--r-pill);
  background: linear-gradient(135deg, #1d6fe8, var(--c-accent));
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(0, 148, 232, 0.3);
  transition: var(--ease, all 0.2s ease-in-out);
}
.gd-dock__btn:hover:not(:disabled) {
  transform: translateY(-1px);
}
.gd-dock__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.gd-dock-enter-active,
.gd-dock-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}
.gd-dock-enter-from,
.gd-dock-leave-to {
  opacity: 0;
  transform: translate(-50%, 16px);
}

/* ---------- 图片查看器 ---------- */
.gd-viewer {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 32px;
  background: rgba(8, 14, 24, 0.92);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}
.gd-viewer__close {
  position: absolute;
  top: 22px;
  right: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid rgba(226, 232, 240, 0.24);
  border-radius: 50%;
  background: rgba(248, 250, 252, 0.08);
  color: #e2e8f0;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease;
}
.gd-viewer__close:hover {
  background: var(--c-accent);
  border-color: var(--c-accent);
  color: #fff;
}
.gd-viewer__close svg {
  width: 17px;
  height: 17px;
}
.gd-viewer__stage {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  overflow: hidden;
  cursor: zoom-in;
  user-select: none;
}
.gd-viewer__stage.is-grabbing {
  cursor: grabbing;
}
.gd-viewer__img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  transition: transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: transform;
}
/* 拖拽过程中去掉过渡，避免跟手延迟 */
.gd-viewer__stage.is-grabbing .gd-viewer__img {
  transition: none;
}
.gd-viewer__ph {
  color: rgba(148, 163, 184, 0.9);
  font-size: 14px;
}
.gd-viewer__bar {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 0 0 auto;
  padding: 8px 14px;
  border: 1px solid rgba(226, 232, 240, 0.16);
  border-radius: var(--r-pill);
  background: rgba(15, 23, 42, 0.6);
}
.gd-viewer__act {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 16px;
  border: 1px solid rgba(226, 232, 240, 0.2);
  border-radius: var(--r-pill);
  background: transparent;
  color: #dbe6f0;
  font-family: inherit;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}
.gd-viewer__act:hover:not(:disabled) {
  border-color: var(--c-accent);
  background: var(--c-accent);
  color: #fff;
}
.gd-viewer__act:disabled {
  opacity: 0.38;
  cursor: not-allowed;
}
.gd-viewer__act svg {
  width: 16px;
  height: 16px;
}
.gd-viewer__zoom {
  min-width: 52px;
  color: #fff;
  font-size: 13.5px;
  font-weight: 600;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.gd-viewer__sep {
  width: 1px;
  height: 20px;
  background: rgba(226, 232, 240, 0.2);
}
.gd-viewer__hint {
  flex: 0 0 auto;
  margin: 0;
  color: rgba(148, 163, 184, 0.85);
  font-size: 12px;
  letter-spacing: 0.02em;
}
.gd-viewer__sku {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
  padding: 0 8px;
  white-space: nowrap;
}
.gd-viewer__sku b {
  color: rgba(148, 163, 184, 0.9);
  font-size: 12px;
  font-weight: 400;
}
.gd-viewer__sku em {
  color: #fff;
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
}

/* ---------- 站内轻提示 ---------- */
.gd-toast {
  position: fixed;
  left: 50%;
  top: 96px;
  z-index: 3200;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px 12px 14px;
  transform: translateX(-50%);
  border: 1px solid var(--c-line);
  border-radius: var(--r-pill);
  background: var(--c-card);
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
  color: var(--c-ink);
  font-size: 13.5px;
  font-weight: 500;
}
.gd-toast > svg {
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  color: var(--c-green);
}
.gd-toast__link {
  padding-left: 10px;
  border-left: 1px solid var(--c-line);
  color: var(--c-accent);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
.gd-toast__link:hover {
  text-decoration: underline;
}
.gd-toast-enter-active,
.gd-toast-leave-active {
  transition: opacity 0.24s ease, transform 0.24s ease;
}
.gd-toast-enter-from,
.gd-toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-10px);
}

@media (max-width: 1400px) {
  .gd-top {
    grid-template-columns: minmax(0, 1fr);
  }
  .gd-gallery__stage {
    aspect-ratio: 16 / 11;
  }
  .gd-alt__row {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 900px) {
  .gd-specs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .gd-attr th:nth-child(3),
  .gd-attr td:nth-child(3),
  .gd-attr th:nth-child(4),
  .gd-attr td:nth-child(4) {
    display: none;
  }
  .gd-attr th {
    width: 34%;
  }
  .gd-attr td {
    width: 66%;
  }
  .gd-alt__row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .gd-dock {
    left: 12px;
    right: 12px;
    max-width: none;
    transform: none;
    border-radius: var(--r-md);
  }
  .gd-dock-enter-from,
  .gd-dock-leave-to {
    transform: translateY(16px);
  }
}
</style>
