import { e as _export_sfc, u as useRoute, d as useHead, _ as __nuxt_component_0, c as apiGet, f as firstImage } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, unref, mergeProps, withCtx, createTextVNode, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderClass, ssrRenderComponent, ssrRenderAttr, ssrRenderList } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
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

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`refund-${id.value}`, async () => {
      try {
        return await apiGet("/api/orderRefund/getDetail", { refund_id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const refund = computed(() => data.value);
    const refundImg = computed(() => {
      var _a;
      const v = (_a = refund.value) == null ? void 0 : _a.refund_img;
      if (Array.isArray(v)) return v;
      if (typeof v === "string" && v) {
        try {
          return JSON.parse(v);
        } catch {
          return [v];
        }
      }
      return [];
    });
    useHead({ title: "\u9000\u6B3E\u8BE6\u60C5 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const steps = computed(() => {
      var _a;
      if (((_a = refund.value) == null ? void 0 : _a.refund_type) == 2) return ["\u7533\u8BF7\u9000\u8D27\u9000\u6B3E", "\u5E73\u53F0\u5BA1\u6838", "\u7528\u6237\u9000\u8D27", "\u5E73\u53F0\u5BA1\u6838", "\u9000\u6B3E\u5B8C\u6BD5"];
      return ["\u7533\u8BF7\u4EC5\u9000\u6B3E", "\u5E73\u53F0\u5BA1\u6838", "\u9000\u6B3E\u5B8C\u6BD5"];
    });
    function statusText(s) {
      return { 1: "\u5F85\u5BA1\u6279", 2: "\u5DF2\u901A\u8FC7", 3: "\u5DF2\u62D2\u7EDD", 4: "\u5DF2\u53D6\u6D88" }[s] || "";
    }
    function badgeOf(s) {
      if (Number(s) === 2) return "uc-badge--ok";
      if (Number(s) === 3) return "uc-badge--hot";
      if (Number(s) === 1) return "uc-badge--wait";
      return "uc-badge--muted";
    }
    function goodsImg(g) {
      return firstImage(g.logo || g.slider_image || g.image);
    }
    const showExpress = ref(false);
    const expressName = ref("");
    const expressNo = ref("");
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      if (unref(refund)) {
        _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-4f852ccc><section class="uc-head" data-v-4f852ccc><div class="uc-head__txt" data-v-4f852ccc><h1 class="uc-head__ttl" data-v-4f852ccc>\u9000\u6B3E\u8FDB\u5EA6</h1><p class="uc-head__sub" data-v-4f852ccc>${ssrInterpolate(unref(refund).refund_type == 2 ? "\u9000\u8D27\u9000\u6B3E" : "\u4EC5\u9000\u6B3E")}</p></div><div class="uc-head__acts" data-v-4f852ccc><span class="${ssrRenderClass([badgeOf(unref(refund).status), "uc-badge"])}" data-v-4f852ccc>${ssrInterpolate(statusText(unref(refund).status))}</span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/user/afterOrder"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u552E\u540E\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u552E\u540E\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></section>`);
        if (unref(refund).order_detail) {
          _push(`<section class="uc-card" data-v-4f852ccc><header class="uc-card__hd" data-v-4f852ccc><h2 data-v-4f852ccc>\u9000\u6B3E\u5546\u54C1</h2></header><div class="uc-card__bd" data-v-4f852ccc><div class="uc-goods" data-v-4f852ccc>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-thumb",
            to: `/goods/${unref(refund).order_detail.goods_id || 0}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-4f852ccc${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-4f852ccc${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-4f852ccc${_scopeId}></path></svg><img${ssrRenderAttr("src", goodsImg(unref(refund).order_detail))}${ssrRenderAttr("alt", unref(refund).order_detail.goods_name || unref(refund).order_detail.name)} data-v-4f852ccc${_scopeId}>`);
              } else {
                return [
                  (openBlock(), createBlock("svg", {
                    viewBox: "0 0 24 24",
                    "aria-hidden": "true"
                  }, [
                    createVNode("rect", {
                      x: "6.5",
                      y: "6.5",
                      width: "11",
                      height: "11",
                      rx: "2",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.5"
                    }),
                    createVNode("path", {
                      d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.5",
                      "stroke-linecap": "round"
                    })
                  ])),
                  createVNode("img", {
                    src: goodsImg(unref(refund).order_detail),
                    alt: unref(refund).order_detail.goods_name || unref(refund).order_detail.name
                  }, null, 8, ["src", "alt"])
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`<div class="uc-goods__main" data-v-4f852ccc>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-goods__name",
            to: `/goods/${unref(refund).order_detail.goods_id || 0}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(unref(refund).order_detail.goods_name || unref(refund).order_detail.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(unref(refund).order_detail.goods_name || unref(refund).order_detail.name), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`<div class="uc-goods__meta" data-v-4f852ccc>`);
          if (unref(refund).order_detail.rule) {
            _push(`<span class="sku" data-v-4f852ccc>${ssrInterpolate(unref(refund).order_detail.rule)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div><div class="uc-goods__price" data-v-4f852ccc><div class="uc-money" data-v-4f852ccc><i data-v-4f852ccc>\xA5</i>${ssrInterpolate(unref(refund).order_detail.price)}</div><div class="uc-muted uc-num" data-v-4f852ccc>\xD7 ${ssrInterpolate(unref(refund).order_detail.cart_num || unref(refund).order_detail.num)}</div></div></div></div></section>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<section class="uc-card" data-v-4f852ccc><header class="uc-card__hd" data-v-4f852ccc><h2 data-v-4f852ccc>\u5904\u7406\u6D41\u7A0B</h2></header><div class="uc-card__bd" data-v-4f852ccc><ol class="rf-steps" data-v-4f852ccc><!--[-->`);
        ssrRenderList(unref(steps), (s, i) => {
          _push(`<li class="${ssrRenderClass([{ "is-done": (unref(refund).step || 0) >= i + 1 }, "rf-step"])}" data-v-4f852ccc><span class="rf-step__dot" aria-hidden="true" data-v-4f852ccc></span><span class="rf-step__label" data-v-4f852ccc>${ssrInterpolate(i + 1)}\u3001${ssrInterpolate(s)}</span></li>`);
        });
        _push(`<!--]--></ol>`);
        if (unref(refund).step == 3 && unref(refund).refund_type == 2) {
          _push(`<div class="rf-alert" data-v-4f852ccc><svg viewBox="0 0 24 24" aria-hidden="true" data-v-4f852ccc><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.6" data-v-4f852ccc></circle><path d="M12 7.6v5.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-4f852ccc></path><circle cx="12" cy="16.2" r="1.1" fill="currentColor" data-v-4f852ccc></circle></svg><span data-v-4f852ccc>\u7BA1\u7406\u5458\u5DF2\u786E\u8BA4\uFF0C\u8BF7\u5C3D\u5FEB\u5B8C\u6210\u9000\u8D27</span><button class="u-btn" type="button" data-v-4f852ccc>\u7ACB\u5373\u9000\u8D27</button></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></section><section class="uc-card" data-v-4f852ccc><header class="uc-card__hd" data-v-4f852ccc><h2 data-v-4f852ccc>\u7533\u8BF7\u4FE1\u606F</h2></header><div class="uc-card__bd" data-v-4f852ccc><dl class="rf-info" data-v-4f852ccc>`);
        if (unref(refund).status == 4) {
          _push(`<div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u7533\u8BF7\u72B6\u6001</dt><dd data-v-4f852ccc><span class="uc-badge uc-badge--muted" data-v-4f852ccc>\u4E3B\u52A8\u53D6\u6D88</span></dd></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u7533\u8BF7\u539F\u56E0</dt><dd data-v-4f852ccc>${ssrInterpolate(unref(refund).apply_refund_reason || unref(refund).reason || "\u2014")}</dd></div>`);
        if (unref(refundImg).length) {
          _push(`<div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u9000\u6B3E\u51ED\u8BC1</dt><dd data-v-4f852ccc><div class="rf-imgs" data-v-4f852ccc><!--[-->`);
          ssrRenderList(unref(refundImg), (img, i) => {
            _push(`<a${ssrRenderAttr("href", img)} target="_blank" class="rf-imgs__item" data-v-4f852ccc><img${ssrRenderAttr("src", img)} alt="\u9000\u6B3E\u51ED\u8BC1" data-v-4f852ccc></a>`);
          });
          _push(`<!--]--></div></dd></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u9000\u8D27\u6570\u91CF</dt><dd class="uc-num" data-v-4f852ccc>${ssrInterpolate(unref(refund).refund_num)}</dd></div><div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u7533\u8BF7\u9000\u6B3E\u91D1\u989D</dt><dd data-v-4f852ccc><span class="uc-money" data-v-4f852ccc><i data-v-4f852ccc>\xA5</i>${ssrInterpolate(unref(refund).refund_price)}</span></dd></div><div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u5B9E\u9645\u9000\u6B3E\u91D1\u989D</dt><dd data-v-4f852ccc><span class="uc-money" data-v-4f852ccc><i data-v-4f852ccc>\xA5</i>${ssrInterpolate(unref(refund).refunded_price)}</span></dd></div><div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u9000\u6B3E\u8BF4\u660E</dt><dd data-v-4f852ccc>${ssrInterpolate(unref(refund).remark || "\u2014")}</dd></div><div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u7533\u8BF7\u65F6\u95F4</dt><dd class="uc-num" data-v-4f852ccc>${ssrInterpolate(unref(refund).create_time)}</dd></div><div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u5904\u7406\u65F6\u95F4</dt><dd class="uc-num" data-v-4f852ccc>${ssrInterpolate(unref(refund).refunded_time || "\u2014")}</dd></div>`);
        if (unref(refund).unrefund_reason) {
          _push(`<div class="rf-info__row" data-v-4f852ccc><dt data-v-4f852ccc>\u62D2\u7EDD\u539F\u56E0</dt><dd class="rf-reject" data-v-4f852ccc>${ssrInterpolate(unref(refund).unrefund_reason)}</dd></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</dl></div>`);
        if (unref(refund).status === 1) {
          _push(`<footer class="uc-card__ft" data-v-4f852ccc><button class="u-btn" type="button" data-v-4f852ccc>\u64A4\u9500\u7533\u8BF7</button><button class="u-btn is-primary" type="button" data-v-4f852ccc>\u586B\u5199\u9000\u8D27\u7269\u6D41</button></footer>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</section>`);
        if (unref(showExpress)) {
          _push(`<section class="uc-card" data-v-4f852ccc><header class="uc-card__hd" data-v-4f852ccc><h3 data-v-4f852ccc>\u586B\u5199\u9000\u8D27\u7269\u6D41</h3></header><div class="uc-card__bd" data-v-4f852ccc><div class="uc-form" data-v-4f852ccc><div class="uc-field" data-v-4f852ccc><label class="uc-field__label" data-v-4f852ccc>\u5FEB\u9012\u540D\u79F0</label><div class="uc-field__body uc-field--sm" data-v-4f852ccc><input${ssrRenderAttr("value", unref(expressName))} class="uc-input" type="text" placeholder="\u5982\uFF1A\u987A\u4E30\u901F\u8FD0" data-v-4f852ccc></div></div><div class="uc-field" data-v-4f852ccc><label class="uc-field__label" data-v-4f852ccc>\u5FEB\u9012\u5355\u53F7</label><div class="uc-field__body uc-field--sm" data-v-4f852ccc><input${ssrRenderAttr("value", unref(expressNo))} class="uc-input" type="text" placeholder="\u8BF7\u8F93\u5165\u5FEB\u9012\u5355\u53F7" data-v-4f852ccc></div></div><div class="uc-form__acts" data-v-4f852ccc><button class="u-btn is-primary" type="button" data-v-4f852ccc>\u7ACB\u5373\u63D0\u4EA4</button><button class="u-btn" type="button" data-v-4f852ccc>\u53D6\u6D88</button></div></div></div></section>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/refund/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-4f852ccc"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-DD8AkLjc.mjs.map
