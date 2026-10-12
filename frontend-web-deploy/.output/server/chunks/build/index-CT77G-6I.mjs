import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet, f as firstImage } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderAttr, ssrRenderList, ssrRenderClass, ssrRenderComponent } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const router = useRouter();
    const status = computed(() => route.query.status !== void 0 ? Number(route.query.status) : -1);
    const page = computed(() => Number(route.query.page || 1));
    const keywords = ref(route.query.keywords || "");
    const tabs = [
      { label: "\u5168\u90E8\u8BA2\u5355", value: -1 },
      { label: "\u5F85\u652F\u4ED8", value: 0 },
      { label: "\u5F85\u53D1\u8D27", value: 1 },
      { label: "\u5F85\u6536\u8D27", value: 2 },
      { label: "\u5DF2\u5B8C\u6210", value: 3 }
    ];
    const list = ref([]);
    const lastPage = ref(1);
    const total = computed(() => list.value.length);
    function statusText(s) {
      return ["\u5F85\u4ED8\u6B3E", "\u5F85\u53D1\u8D27", "\u5F85\u6536\u8D27", "\u5DF2\u5B8C\u6210"][s] || "";
    }
    function badgeOf(s) {
      if (s === 0) return "uc-badge--wait";
      if (s === 3) return "uc-badge--ok";
      return "uc-badge--info";
    }
    function goodsImg(g) {
      return firstImage(g.logo || g.slider_image || g.image);
    }
    function goodsName(g) {
      const n = String(g.goods_name || g.name || "");
      const r = g.rule && g.rule != 0 ? String(g.rule) : "";
      return r ? `${n} ${r}` : n;
    }
    function go(p) {
      router.push({ query: { ...route.query, page: p } });
    }
    async function load() {
      try {
        const d = await apiGet("/api/userOrder/index", {
          status: status.value,
          page: page.value,
          limit: 10,
          keywords: keywords.value || void 0
        });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6211\u7684\u8BA2\u5355 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-6427d4e5><section class="uc-head" data-v-6427d4e5><div class="uc-head__txt" data-v-6427d4e5><h1 class="uc-head__ttl" data-v-6427d4e5>\u6211\u7684\u8BA2\u5355</h1><p class="uc-head__sub" data-v-6427d4e5> \u5171 <b class="uc-num" data-v-6427d4e5>${ssrInterpolate(unref(total))}</b> \u7B14\u8BA2\u5355\uFF0C\u53EF\u6309\u8BA2\u5355\u53F7\u68C0\u7D22 </p></div><div class="uc-head__acts" data-v-6427d4e5><div class="uo-search" data-v-6427d4e5><svg class="uo-search__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-6427d4e5><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-6427d4e5></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-6427d4e5></path></svg><input${ssrRenderAttr("value", unref(keywords))} type="text" placeholder="\u641C\u7D22\u8BA2\u5355\u53F7" autocomplete="off" data-v-6427d4e5>`);
      if (unref(keywords)) {
        _push(`<button type="button" class="uo-search__clear" aria-label="\u6E05\u7A7A" data-v-6427d4e5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-6427d4e5><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-6427d4e5></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><button class="u-btn" type="button" data-v-6427d4e5>\u641C\u7D22</button></div></section><section class="uc-card" data-v-6427d4e5><header class="uc-card__hd" data-v-6427d4e5><div class="uc-tabs" data-v-6427d4e5><!--[-->`);
      ssrRenderList(tabs, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(status) === t.value }, "uc-tabs__btn"])}" data-v-6427d4e5>${ssrInterpolate(t.label)}</button>`);
      });
      _push(`<!--]--></div><span class="uc-cnt" data-v-6427d4e5>${ssrInterpolate(unref(list).length)} \u6761</span></header><div class="uc-card__bd" data-v-6427d4e5>`);
      if (!unref(list).length) {
        _push(`<div class="uc-empty" data-v-6427d4e5><span class="uc-empty__ico" data-v-6427d4e5><svg viewBox="0 0 24 24" aria-hidden="true" data-v-6427d4e5><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-6427d4e5></rect><path d="M9 3.5h6v3H9z" fill="none" stroke="currentColor" stroke-width="1.4" data-v-6427d4e5></path><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-6427d4e5></path></svg></span><p data-v-6427d4e5>${ssrInterpolate(unref(keywords) ? "\u6CA1\u6709\u5339\u914D\u7684\u8BA2\u5355" : "\u6682\u65E0\u8BA2\u5355")}</p>`);
        if (!unref(keywords)) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "u-btn",
            to: "/cate/cates"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u53BB\u901B\u901B`);
              } else {
                return [
                  createTextVNode("\u53BB\u901B\u901B")
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--[-->`);
      ssrRenderList(unref(list), (o) => {
        _push(`<article class="uo" data-v-6427d4e5><header class="uo__hd" data-v-6427d4e5><div class="uo__meta" data-v-6427d4e5><span class="uo__no" data-v-6427d4e5>\u8BA2\u5355\u53F7 <b class="uc-num" data-v-6427d4e5>${ssrInterpolate(o.order_no)}</b></span><span class="uo__dot" data-v-6427d4e5>\xB7</span><span data-v-6427d4e5>${ssrInterpolate(o.create_time)}</span>`);
        if (o.pay_txt) {
          _push(`<span class="uc-badge uc-badge--muted" data-v-6427d4e5>${ssrInterpolate(o.pay_txt)}</span>`);
        } else {
          _push(`<!---->`);
        }
        if (o.ctype == 1) {
          _push(`<span class="uc-badge uc-badge--hot" data-v-6427d4e5>\u4F9B\u5E94\u4EA7\u54C1</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><span class="${ssrRenderClass([badgeOf(o.status), "uc-badge"])}" data-v-6427d4e5>${ssrInterpolate(o.status_txt || statusText(o.status))}</span></header><div class="uo__goods" data-v-6427d4e5><!--[-->`);
        ssrRenderList(o.detail || [], (g) => {
          _push(`<div class="uc-goods" data-v-6427d4e5>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-thumb",
            to: `/goods/${g.goods_id || g.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-6427d4e5${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-6427d4e5${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-6427d4e5${_scopeId}></path></svg><img${ssrRenderAttr("src", goodsImg(g))}${ssrRenderAttr("alt", goodsName(g))} data-v-6427d4e5${_scopeId}>`);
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
          _push(`<div class="uc-goods__main" data-v-6427d4e5>`);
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
          _push(`<div class="uc-goods__meta" data-v-6427d4e5>`);
          if (g.rule && g.rule != 0) {
            _push(`<span class="sku" data-v-6427d4e5>${ssrInterpolate(g.rule)}</span>`);
          } else {
            _push(`<!---->`);
          }
          if (o.refund_detail_id == g.id) {
            _push(`<span class="uc-badge uc-badge--info" data-v-6427d4e5>\u9000\u6B3E\u5BA1\u6279\u4E2D</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div><div class="uc-goods__price" data-v-6427d4e5><div class="uc-money" data-v-6427d4e5><i data-v-6427d4e5>\xA5</i>${ssrInterpolate(g.price)}</div><div class="uc-muted uc-num" data-v-6427d4e5>\xD7 ${ssrInterpolate(g.cart_num || g.num)}</div></div><div class="uo__gact" data-v-6427d4e5>`);
          if (o.status === 2) {
            _push(`<button class="u-btn" type="button" data-v-6427d4e5>\u7533\u8BF7\u9000\u6B3E</button>`);
          } else {
            _push(`<!---->`);
          }
          if (o.status === 3) {
            _push(`<button class="u-btn" type="button" data-v-6427d4e5>\u8BC4\u4EF7</button>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div>`);
        });
        _push(`<!--]--></div><footer class="uo__ft" data-v-6427d4e5><div class="uo__total" data-v-6427d4e5><span class="uc-muted" data-v-6427d4e5>\u5B9E\u4ED8\u91D1\u989D</span><span class="uc-money uo__totalnum" data-v-6427d4e5><i data-v-6427d4e5>\xA5</i>${ssrInterpolate(o.pay_price)}</span></div><div class="uo__acts" data-v-6427d4e5>`);
        if (o.status === 0) {
          _push(`<button class="u-btn" type="button" data-v-6427d4e5>\u53D6\u6D88\u8BA2\u5355</button>`);
        } else {
          _push(`<!---->`);
        }
        if (o.status === 0) {
          _push(`<button class="u-btn is-primary" type="button" data-v-6427d4e5>\u53BB\u652F\u4ED8</button>`);
        } else {
          _push(`<!---->`);
        }
        if (o.status === 2) {
          _push(`<button class="u-btn" type="button" data-v-6427d4e5>\u67E5\u770B\u7269\u6D41</button>`);
        } else {
          _push(`<!---->`);
        }
        if (o.status === 2) {
          _push(`<button class="u-btn is-primary" type="button" data-v-6427d4e5>\u786E\u8BA4\u6536\u8D27</button>`);
        } else {
          _push(`<!---->`);
        }
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: `/user/order/${o.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8BA2\u5355\u8BE6\u60C5`);
            } else {
              return [
                createTextVNode("\u8BA2\u5355\u8BE6\u60C5")
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</div></footer></article>`);
      });
      _push(`<!--]--></div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-6427d4e5>`);
        _push(ssrRenderComponent(_component_Pagination, {
          page: unref(page),
          "last-page": unref(lastPage),
          onChange: go
        }, null, _parent));
        _push(`</footer>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/order/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-6427d4e5"]]);

export { index as default };
//# sourceMappingURL=index-CT77G-6I.mjs.map
