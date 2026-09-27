import { e as _export_sfc, u as useRoute, a as useAuth, d as useHead, _ as __nuxt_component_0, m as money, c as apiGet } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, watch, mergeProps, withCtx, createTextVNode, unref, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderStyle, ssrRenderAttr, ssrRenderList } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useCart } from './useCart-DyEamre3.mjs';
import { u as useAsyncData } from './asyncData-CD3ub0C-.mjs';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'unhead/plugins';
import 'vue-router';
import './useSite-hHssm-K2.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("seckill-detail");
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    useAuth();
    useCart();
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`seckill-${id.value}`, async () => {
      try {
        return await apiGet("/api/webSeckill/goods", { seckill_id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const activity = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.activity;
    });
    const content = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.content) || "";
    });
    const goodsRuleMap = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.goodsRuleMap) || [];
    });
    const hotSale = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.hotSale) || [];
    });
    const pdf = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.pdf) || "";
    });
    const ext = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.ext) || "";
    });
    const first = computed(() => goodsRuleMap.value[0] || {});
    const mainImg = ref("");
    watch(
      goodsRuleMap,
      (v) => {
        if (v.length && !mainImg.value) mainImg.value = v[0].image;
      },
      { immediate: true }
    );
    const num = ref(1);
    computed(() => {
      var _a;
      return Number(((_a = activity.value) == null ? void 0 : _a.once_buy_num) || 1);
    });
    useHead(() => {
      var _a;
      return { title: `${((_a = activity.value) == null ? void 0 : _a.name) || "\u79D2\u6740"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` };
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "seckill-detail-page" }, _attrs))} data-v-9895434d><div class="breadcrumb-bar" data-v-9895434d><div class="container breadcrumb-bar-div" data-v-9895434d><span class="breadcrumb-home" data-v-9895434d>\u9996\u9875</span><span class="breadcrumb-separator" data-v-9895434d>&gt;&gt;</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/seckill",
        class: "breadcrumb-current"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u9650\u65F6\u79D2\u6740`);
          } else {
            return [
              createTextVNode("\u9650\u65F6\u79D2\u6740")
            ];
          }
        }),
        _: 1
      }, _parent));
      if ((_a = unref(activity)) == null ? void 0 : _a.name) {
        _push(`<!--[--><span class="breadcrumb-separator" data-v-9895434d>&gt;&gt;</span><span class="breadcrumb-current" data-v-9895434d>${ssrInterpolate(unref(activity).name)}</span><!--]-->`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div>`);
      if (!unref(activity)) {
        _push(`<div class="seckill-ended" data-v-9895434d><i class="layui-icon" data-v-9895434d>\uE65C</i><p data-v-9895434d>\u8BE5\u79D2\u6740\u6D3B\u52A8\u5DF2\u7ED3\u675F\u6216\u4E0D\u5B58\u5728</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/seckill",
          class: "seckill-ended-btn"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u79D2\u6740\u9996\u9875`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u79D2\u6740\u9996\u9875")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="container main-content-wrapper" data-v-9895434d><div class="row content-row" data-v-9895434d><div class="col-md-12 main-content" data-v-9895434d><div class="row product-display-area" style="${ssrRenderStyle({ "min-height": "530px" })}" data-v-9895434d><div class="col-md-5 product-images-section" data-v-9895434d><div class="main-image-carousel" data-v-9895434d>`);
        if (unref(goodsRuleMap).length) {
          _push(`<img${ssrRenderAttr("src", unref(mainImg))} class="main-product-image" width="380px" height="380px" data-v-9895434d>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="thumbnail-images-wrapper" data-v-9895434d><div class="swiper thumbnail-swiper" style="${ssrRenderStyle({ "height": "100%", "width": "100%" })}" data-v-9895434d><div class="swiper-wrapper" data-v-9895434d><!--[-->`);
        ssrRenderList(unref(goodsRuleMap), (vo, i) => {
          _push(`<div class="swiper-slide thumbnail-slide" data-v-9895434d><img${ssrRenderAttr("src", vo.image)} class="thumbnail-image" data-v-9895434d></div>`);
        });
        _push(`<!--]--></div><div class="swiper-button-next thumbnail-next" data-v-9895434d></div><div class="swiper-button-prev thumbnail-prev" data-v-9895434d></div></div></div></div><div class="col-md-7 product-info-section" data-v-9895434d><div class="product-title" data-v-9895434d>${ssrInterpolate((_b = unref(activity)) == null ? void 0 : _b.name)}</div><div class="row price-section" style="${ssrRenderStyle({ "width": "98%" })}" data-v-9895434d><div class="col-md-8 price-wrapper" data-v-9895434d><span class="original-price-label" data-v-9895434d>\u539F\u4EF7\uFF1A</span><del class="original-price" id="del-price" data-v-9895434d>\uFFE5${ssrInterpolate((_c = unref(first)) == null ? void 0 : _c.goods_price)}</del><div class="current-price" data-v-9895434d> \uFFE5 <span class="price-amount" id="price" data-v-9895434d>${ssrInterpolate((_d = unref(first)) == null ? void 0 : _d.seckill_price)}</span></div></div><div class="col-md-4 stock-info" data-v-9895434d><span class="stock-label" data-v-9895434d>\u5E93\u5B58\uFF1A</span><span class="stock-count" id="stock-count" data-v-9895434d>${ssrInterpolate((_e = unref(first)) == null ? void 0 : _e.stock)}</span>\u4EF6 </div></div><div class="purchase-quantity-section" data-v-9895434d><div class="quantity-control-item" data-v-9895434d><ul class="quantity-control-wrapper" data-v-9895434d><li data-v-9895434d><span class="quantity-label" data-v-9895434d>\u6570\u91CF</span></li><li data-v-9895434d><ul class="quantity-input-group" data-v-9895434d><li data-v-9895434d><span id="num-jian" class="quantity-decrease" data-v-9895434d>-</span></li><li data-v-9895434d><input${ssrRenderAttr("value", unref(num))} type="number" class="quantity-input" id="input-num" min="1" data-v-9895434d></li><li data-v-9895434d><span id="num-jia" class="quantity-increase" data-v-9895434d>+</span></li></ul></li><li data-v-9895434d><span class="stock-display" data-v-9895434d>\uFF08\u5E93\u5B58:<span id="stock" data-v-9895434d>${ssrInterpolate((_f = unref(first)) == null ? void 0 : _f.stock)}</span>\uFF09</span></li></ul></div></div><div class="action-buttons-section" style="${ssrRenderStyle({ "margin-top": "50px", "position": "relative" })}" data-v-9895434d><button class="primary-action-btn btn-buy-now" style="${ssrRenderStyle({ "margin-left": "10px" })}" id="buyNow" data-v-9895434d>\u7ACB\u5373\u62A2\u8D2D</button><button class="secondary-action-btn btn-sold-out" style="${ssrRenderStyle({ "margin-left": "10px", "display": "none" })}" id="cannot" data-v-9895434d>\u5DF2\u552E\u7F44</button></div></div></div><div class="product-detail-section" style="${ssrRenderStyle({ "margin-bottom": "80px" })}" data-v-9895434d><div class="detail-tab-header" data-v-9895434d><div class="tab-active-item" data-v-9895434d>\u4EA7\u54C1\u8BE6\u60C5</div></div><div class="detail-content tab-content" id="tab-0" data-v-9895434d>`);
        if (unref(ext) == "pdf") {
          _push(`<div class="pdf-viewer-container" id="pdfshows" data-v-9895434d><a${ssrRenderAttr("href", unref(pdf))} target="_blank" class="product-image-link" data-v-9895434d>\u67E5\u770B\u5546\u54C1\u8BE6\u60C5 PDF</a></div>`);
        } else {
          _push(`<!--[-->`);
          if (unref(pdf)) {
            _push(`<a${ssrRenderAttr("href", unref(pdf))} target="_blank" class="product-image-link" data-v-9895434d><img${ssrRenderAttr("src", unref(pdf))} class="detail-image" data-v-9895434d></a>`);
          } else {
            _push(`<!---->`);
          }
          _push(`<!--]-->`);
        }
        _push(`<div class="product-description" data-v-9895434d>${(_g = unref(content)) != null ? _g : ""}</div></div></div></div><div class="col-md-2 sidebar-section" style="${ssrRenderStyle({ "border": "1px solid #efefef", "display": "none" })}" data-v-9895434d><div class="sidebar-title" data-v-9895434d><span data-v-9895434d>\u70ED\u9500\u63A8\u8350</span></div><div class="recommendation-list" data-v-9895434d><!--[-->`);
        ssrRenderList(unref(hotSale), (vo) => {
          _push(`<div class="recommendation-item" data-v-9895434d><div class="recommendation-image" data-v-9895434d><img${ssrRenderAttr("src", vo.img)} class="hot-product-image" data-v-9895434d></div><div class="recommendation-content" data-v-9895434d><div class="product-name" data-v-9895434d>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/goods/${vo.id}`,
            class: "hot-product-link"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(vo.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(vo.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</div><div class="recommendation-footer" data-v-9895434d><div class="hot-price" data-v-9895434d> \uFFE5<span class="price-value" data-v-9895434d>${ssrInterpolate(Number(vo.price) > 1e3 ? ("money" in _ctx ? _ctx.money : unref(money))(vo.price) : vo.price)}</span></div><div class="sales-count" data-v-9895434d>\u9500\u91CF ${ssrInterpolate(vo.sales)}</div></div></div></div>`);
        });
        _push(`<!--]--></div></div></div></div>`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/seckill/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-9895434d"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-B5eDe6Dx.mjs.map
