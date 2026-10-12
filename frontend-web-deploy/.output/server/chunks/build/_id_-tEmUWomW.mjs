import { e as _export_sfc, u as useRoute, d as useHead, _ as __nuxt_component_0, c as apiGet, f as firstImage } from './server.mjs';
import { defineComponent, computed, withAsyncContext, unref, mergeProps, withCtx, createTextVNode, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderClass, ssrRenderComponent, ssrRenderList, ssrRenderAttr } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useCart } from './useCart-DyEamre3.mjs';
import { u as useAsyncData } from './asyncData-CyA6CRcC.mjs';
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
    usePageCss("user");
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    useCart();
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`order-${id.value}`, async () => {
      try {
        return await apiGet("/api/userOrder/detail", { id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const order = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.order;
    });
    const goodsInfo = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.goodsInfo) || [];
    });
    const refundList = computed(() => {
      var _a, _b;
      return ((_a = data.value) == null ? void 0 : _a.rlist) || ((_b = data.value) == null ? void 0 : _b.refundList) || [];
    });
    useHead(() => ({ title: `\u8BA2\u5355\u8BE6\u60C5 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` }));
    const steps = computed(() => {
      var _a, _b, _c, _d, _e;
      return [
        { label: "\u63D0\u4EA4\u8BA2\u5355", time: (_a = order.value) == null ? void 0 : _a.create_time },
        { label: "\u5B8C\u6210\u4ED8\u6B3E", time: (_b = order.value) == null ? void 0 : _b.pay_time },
        { label: "\u5546\u5BB6\u53D1\u8D27", time: (_c = order.value) == null ? void 0 : _c.delivery_time },
        { label: "\u4EA4\u6613\u6210\u529F", time: (_d = order.value) == null ? void 0 : _d.received_time },
        { label: "\u5B8C\u6210\u8BC4\u4EF7", time: (_e = order.value) == null ? void 0 : _e.user_comments_time }
      ];
    });
    function statusText(s) {
      return ["\u5F85\u4ED8\u6B3E", "\u5F85\u53D1\u8D27", "\u5F85\u6536\u8D27", "\u5DF2\u5B8C\u6210"][s] || "";
    }
    function badgeOf(s) {
      if (s === 0) return "uc-badge--wait";
      if (s === 3) return "uc-badge--ok";
      return "uc-badge--info";
    }
    function refundStatusText(s) {
      return { 1: "\u5F85\u5BA1\u6279", 2: "\u901A\u8FC7", 3: "\u62D2\u7EDD", 4: "\u53D6\u6D88" }[s] || "\u672A\u77E5";
    }
    function refundBadge(s) {
      if (s === 2) return "uc-badge--ok";
      if (s === 3) return "uc-badge--hot";
      if (s === 1) return "uc-badge--wait";
      return "uc-badge--muted";
    }
    function goodsImg(g) {
      return firstImage(g.logo || g.slider_image || g.image);
    }
    function goodsName(g) {
      return String(g.goods_name || g.name || "");
    }
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
      const _component_NuxtLink = __nuxt_component_0;
      if (unref(order)) {
        _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-d4d90aab><section class="uc-head" data-v-d4d90aab><div class="uc-head__txt" data-v-d4d90aab><h1 class="uc-head__ttl" data-v-d4d90aab>\u8BA2\u5355\u8BE6\u60C5</h1><p class="uc-head__sub" data-v-d4d90aab> \u8BA2\u5355\u53F7 <b class="uc-num" data-v-d4d90aab>${ssrInterpolate(unref(order).order_no)}</b></p></div><div class="uc-head__acts" data-v-d4d90aab><span class="${ssrRenderClass([badgeOf(unref(order).status), "uc-badge"])}" data-v-d4d90aab>${ssrInterpolate(unref(order).status_txt || statusText(unref(order).status))}</span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/user/order"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u8BA2\u5355\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u8BA2\u5355\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></section><section class="uc-card" data-v-d4d90aab><header class="uc-card__hd" data-v-d4d90aab><h2 data-v-d4d90aab>\u8BA2\u5355\u8FDB\u5EA6</h2></header><div class="uc-card__bd" data-v-d4d90aab><ol class="od-steps" data-v-d4d90aab><!--[-->`);
        ssrRenderList(unref(steps), (s) => {
          _push(`<li class="${ssrRenderClass([{ "is-done": s.time }, "od-step"])}" data-v-d4d90aab><span class="od-step__dot" aria-hidden="true" data-v-d4d90aab></span><div class="od-step__body" data-v-d4d90aab><span class="od-step__label" data-v-d4d90aab>${ssrInterpolate(s.label)}</span><time class="od-step__time" data-v-d4d90aab>${ssrInterpolate(s.time || "\u2014")}</time></div></li>`);
        });
        _push(`<!--]--></ol><p class="od-express" data-v-d4d90aab><span class="uc-muted" data-v-d4d90aab>\u7269\u6D41\u516C\u53F8</span><b data-v-d4d90aab>${ssrInterpolate(unref(order).delivery_name || "\u2014")}</b><span class="uc-muted" data-v-d4d90aab>\u8FD0\u5355\u53F7</span><b class="uc-num" data-v-d4d90aab>${ssrInterpolate(unref(order).delivery_no || "\u2014")}</b></p></div></section><section class="uc-card" data-v-d4d90aab><header class="uc-card__hd" data-v-d4d90aab><h2 data-v-d4d90aab>\u5546\u54C1\u6E05\u5355</h2><span class="uc-cnt" data-v-d4d90aab>${ssrInterpolate(unref(goodsInfo).length)} \u4EF6</span></header><div class="uc-card__bd" data-v-d4d90aab><!--[-->`);
        ssrRenderList(unref(goodsInfo), (g) => {
          _push(`<div class="uc-goods" data-v-d4d90aab>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-thumb",
            to: `/goods/${g.goods_id || g.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-d4d90aab${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-d4d90aab${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-d4d90aab${_scopeId}></path></svg><img${ssrRenderAttr("src", goodsImg(g))}${ssrRenderAttr("alt", goodsName(g))} data-v-d4d90aab${_scopeId}>`);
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
                    src: goodsImg(g),
                    alt: goodsName(g)
                  }, null, 8, ["src", "alt"])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="uc-goods__main" data-v-d4d90aab>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-goods__name",
            to: `/goods/${g.goods_id || g.id}`,
            target: "_blank",
            title: goodsName(g)
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(goodsName(g))}`);
              } else {
                return [
                  createTextVNode(toDisplayString(goodsName(g)), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="uc-goods__meta" data-v-d4d90aab>`);
          if (g.rule) {
            _push(`<span class="sku" data-v-d4d90aab>${ssrInterpolate(String(g.rule).replace("\u203B", " "))}</span>`);
          } else {
            _push(`<!---->`);
          }
          if (g.apply_refund_num) {
            _push(`<span class="uc-badge uc-badge--info" data-v-d4d90aab>${ssrInterpolate(g.apply_refund_num)} \u4EF6\u9000\u6B3E\u4E2D</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div><div class="uc-goods__price" data-v-d4d90aab><div class="uc-money" data-v-d4d90aab><i data-v-d4d90aab>\xA5</i>${ssrInterpolate(g.price)}</div><div class="uc-muted uc-num" data-v-d4d90aab>\xD7 ${ssrInterpolate(g.cart_num || g.num)}</div></div></div>`);
        });
        _push(`<!--]--></div></section><section class="od-cols" data-v-d4d90aab><div class="uc-card" data-v-d4d90aab><header class="uc-card__hd" data-v-d4d90aab><h3 data-v-d4d90aab>\u6536\u8D27\u4FE1\u606F</h3></header><div class="uc-card__bd" data-v-d4d90aab><dl class="od-info" data-v-d4d90aab><div class="od-info__row" data-v-d4d90aab><dt data-v-d4d90aab>\u6536\u8D27\u4EBA</dt><dd data-v-d4d90aab>${ssrInterpolate(unref(order).real_name || ((_a = unref(order).address) == null ? void 0 : _a.user_name) || "\u2014")}</dd></div><div class="od-info__row" data-v-d4d90aab><dt data-v-d4d90aab>\u8054\u7CFB\u7535\u8BDD</dt><dd class="uc-num" data-v-d4d90aab>${ssrInterpolate(unref(order).phone || ((_b = unref(order).address) == null ? void 0 : _b.phone) || "\u2014")}</dd></div><div class="od-info__row" data-v-d4d90aab><dt data-v-d4d90aab>\u6536\u8D27\u5730\u5740</dt><dd data-v-d4d90aab>${ssrInterpolate(unref(order).province || ((_c = unref(order).address) == null ? void 0 : _c.province))}${ssrInterpolate(unref(order).city || ((_d = unref(order).address) == null ? void 0 : _d.city))}${ssrInterpolate(unref(order).county || ((_e = unref(order).address) == null ? void 0 : _e.county))}${ssrInterpolate(unref(order).detail || ((_f = unref(order).address) == null ? void 0 : _f.detail))}</dd></div></dl></div></div><div class="uc-card" data-v-d4d90aab><header class="uc-card__hd" data-v-d4d90aab><h3 data-v-d4d90aab>\u652F\u4ED8\u65B9\u5F0F</h3></header><div class="uc-card__bd" data-v-d4d90aab><dl class="od-info" data-v-d4d90aab><div class="od-info__row" data-v-d4d90aab><dt data-v-d4d90aab>\u652F\u4ED8\u65B9\u5F0F</dt><dd data-v-d4d90aab>${ssrInterpolate(unref(order).pay_txt || unref(order).pay_way_txt || "\u2014")}</dd></div></dl></div></div></section>`);
        if (unref(refundList).length) {
          _push(`<section class="uc-card" data-v-d4d90aab><header class="uc-card__hd" data-v-d4d90aab><h3 data-v-d4d90aab>\u9000\u6B3E\u8BB0\u5F55</h3><span class="uc-cnt" data-v-d4d90aab>${ssrInterpolate(unref(refundList).length)} \u6761</span></header><div class="uc-card__bd uc-card__bd--flush" data-v-d4d90aab><table class="uc-table" data-v-d4d90aab><thead data-v-d4d90aab><tr data-v-d4d90aab><th data-v-d4d90aab>\u7533\u8BF7\u65F6\u95F4</th><th data-v-d4d90aab>\u72B6\u6001</th><th data-v-d4d90aab>\u64CD\u4F5C</th></tr></thead><tbody data-v-d4d90aab><!--[-->`);
          ssrRenderList(unref(refundList), (r) => {
            _push(`<tr data-v-d4d90aab><td class="uc-num" data-v-d4d90aab>${ssrInterpolate(r.create_time)}</td><td data-v-d4d90aab><span class="${ssrRenderClass([refundBadge(r.status), "uc-badge"])}" data-v-d4d90aab>${ssrInterpolate(refundStatusText(r.status))}</span></td><td data-v-d4d90aab>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "u-btn",
              to: `/user/refund/${r.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`\u67E5\u770B\u9000\u6B3E\u8BE6\u60C5`);
                } else {
                  return [
                    createTextVNode("\u67E5\u770B\u9000\u6B3E\u8BE6\u60C5")
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</td></tr>`);
          });
          _push(`<!--]--></tbody></table></div></section>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<section class="uc-card" data-v-d4d90aab><div class="uc-card__bd od-total" data-v-d4d90aab><div class="od-total__list" data-v-d4d90aab><div class="od-total__row" data-v-d4d90aab><span class="uc-muted" data-v-d4d90aab>\u5546\u54C1\u603B\u4EF7</span><span class="uc-num" data-v-d4d90aab>\xA5${ssrInterpolate((_g = unref(order).order_price) != null ? _g : unref(order).total_price)}</span></div><div class="od-total__row" data-v-d4d90aab><span class="uc-muted" data-v-d4d90aab>\u8FD0\u8D39</span><span class="uc-num" data-v-d4d90aab>\xA5${ssrInterpolate((_i = (_h = unref(order).pay_postage) != null ? _h : unref(order).freight_price) != null ? _i : 0)}</span></div></div><div class="od-total__pay" data-v-d4d90aab><span class="uc-muted" data-v-d4d90aab>\u5B9E\u4ED8\u91D1\u989D</span><span class="uc-money od-total__num" data-v-d4d90aab><i data-v-d4d90aab>\xA5</i>${ssrInterpolate(unref(order).pay_price)}</span></div></div><footer class="uc-card__ft" data-v-d4d90aab>`);
        if (unref(order).status === 0) {
          _push(`<button class="u-btn" type="button" data-v-d4d90aab>\u53D6\u6D88\u8BA2\u5355</button>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(order).status === 0) {
          _push(`<button class="u-btn is-primary" type="button" data-v-d4d90aab>\u53BB\u652F\u4ED8</button>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(order).status === 2) {
          _push(`<button class="u-btn" type="button" data-v-d4d90aab>\u67E5\u770B\u7269\u6D41</button>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(order).status === 2) {
          _push(`<button class="u-btn is-primary" type="button" data-v-d4d90aab>\u786E\u8BA4\u6536\u8D27</button>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(order).status === 3) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "u-btn is-primary",
            to: `/user/appraise?order_id=${unref(order).id}&order_detail_id=${((_j = unref(goodsInfo)[0]) == null ? void 0 : _j.id) || 0}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u8BC4\u4EF7`);
              } else {
                return [
                  createTextVNode("\u8BC4\u4EF7")
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<!---->`);
        }
        _push(`</footer></section></div>`);
      } else {
        _push(`<!---->`);
      }
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/order/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d4d90aab"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-tEmUWomW.mjs.map
