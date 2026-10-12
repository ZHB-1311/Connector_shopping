import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet, f as firstImage } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, openBlock, createBlock, createVNode, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderList, ssrRenderClass, ssrInterpolate, ssrRenderComponent, ssrRenderAttr } from 'vue/server-renderer';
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
  __name: "afterOrder",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const router = useRouter();
    const status = computed(() => route.query.status !== void 0 ? Number(route.query.status) : 0);
    const page = computed(() => Number(route.query.page || 1));
    const tabs = [
      { label: "\u5168\u90E8\u8BA2\u5355", value: 0 },
      { label: "\u7533\u8BF7\u4E2D", value: 1 },
      { label: "\u5DF2\u9000\u6B3E", value: 2 }
    ];
    const list = ref([]);
    const lastPage = ref(1);
    function statusText(s) {
      return { 1: "\u7533\u8BF7\u4E2D", 2: "\u5DF2\u9000\u6B3E", 3: "\u5DF2\u62D2\u7EDD", 4: "\u5DF2\u53D6\u6D88" }[s] || "";
    }
    function badgeOf(r) {
      const s = Number(r.status);
      if (s === 2) return "uc-badge--ok";
      if (s === 3) return "uc-badge--hot";
      if (s === 1) return "uc-badge--wait";
      return "uc-badge--muted";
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
        const d = await apiGet("/api/orderRefund/index", {
          page: page.value,
          limit: 10,
          status: status.value || void 0
        });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u9000\u6B3E/\u552E\u540E - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-19d06dd8><section class="uc-head" data-v-19d06dd8><div class="uc-head__txt" data-v-19d06dd8><h1 class="uc-head__ttl" data-v-19d06dd8>\u8BA2\u5355\u552E\u540E</h1><p class="uc-head__sub" data-v-19d06dd8>\u9000\u6B3E\u4E0E\u9000\u8D27\u7533\u8BF7\u7684\u5904\u7406\u8FDB\u5EA6</p></div></section><section class="uc-card" data-v-19d06dd8><header class="uc-card__hd" data-v-19d06dd8><div class="uc-tabs" data-v-19d06dd8><!--[-->`);
      ssrRenderList(tabs, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(status) === t.value }, "uc-tabs__btn"])}" data-v-19d06dd8>${ssrInterpolate(t.label)}</button>`);
      });
      _push(`<!--]--></div><span class="uc-cnt" data-v-19d06dd8>${ssrInterpolate(unref(list).length)} \u6761</span></header><div class="uc-card__bd" data-v-19d06dd8>`);
      if (!unref(list).length) {
        _push(`<div class="uc-empty" data-v-19d06dd8><span class="uc-empty__ico" data-v-19d06dd8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-19d06dd8><path d="M20 12a8 8 0 1 1-2.6-5.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-19d06dd8></path><path d="M20 4.5V9h-4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" data-v-19d06dd8></path></svg></span><p data-v-19d06dd8>\u6682\u65E0\u552E\u540E\u7533\u8BF7</p></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--[-->`);
      ssrRenderList(unref(list), (r) => {
        _push(`<article class="ao" data-v-19d06dd8><header class="ao__hd" data-v-19d06dd8><div class="ao__meta" data-v-19d06dd8><span data-v-19d06dd8>\u7533\u8BF7\u65F6\u95F4 ${ssrInterpolate(r.create_time)}</span><span class="ao__dot" data-v-19d06dd8>\xB7</span><span data-v-19d06dd8>\u8BA2\u5355\u53F7 <b class="uc-num" data-v-19d06dd8>${ssrInterpolate(r.order_no)}</b></span></div><span class="${ssrRenderClass([badgeOf(r), "uc-badge"])}" data-v-19d06dd8>${ssrInterpolate(r.status_txt || statusText(r.status))}</span></header><div class="ao__goods" data-v-19d06dd8><!--[-->`);
        ssrRenderList(r.goodsList || [], (g) => {
          _push(`<div class="uc-goods" data-v-19d06dd8>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-thumb",
            to: `/goods/${g.goods_id || g.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-19d06dd8${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-19d06dd8${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-19d06dd8${_scopeId}></path></svg><img${ssrRenderAttr("src", goodsImg(g))}${ssrRenderAttr("alt", goodsName(g))} data-v-19d06dd8${_scopeId}>`);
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
          _push(`<div class="uc-goods__main" data-v-19d06dd8>`);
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
          _push(`<div class="uc-goods__meta" data-v-19d06dd8>`);
          if (g.rule && g.rule != 0) {
            _push(`<span class="sku" data-v-19d06dd8>${ssrInterpolate(g.rule)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div><div class="uc-goods__price" data-v-19d06dd8><div class="uc-money" data-v-19d06dd8><i data-v-19d06dd8>\xA5</i>${ssrInterpolate(g.price)}</div><div class="uc-muted uc-num" data-v-19d06dd8>\xD7 ${ssrInterpolate(g.cart_num || g.num)}</div></div></div>`);
        });
        _push(`<!--]--></div><footer class="ao__ft" data-v-19d06dd8><div class="ao__total" data-v-19d06dd8><span class="uc-muted" data-v-19d06dd8>\u9000\u6B3E\u91D1\u989D</span><span class="uc-money ao__totalnum" data-v-19d06dd8><i data-v-19d06dd8>\xA5</i>${ssrInterpolate(r.refund_price)}</span></div><div class="ao__acts" data-v-19d06dd8>`);
        if (r.status === 1) {
          _push(`<button class="u-btn" type="button" data-v-19d06dd8>\u53D6\u6D88\u9000\u6B3E</button>`);
        } else {
          _push(`<!---->`);
        }
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn is-primary",
          to: `/user/refund/${r.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u9000\u6B3E\u8FDB\u5EA6`);
            } else {
              return [
                createTextVNode("\u9000\u6B3E\u8FDB\u5EA6")
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</div></footer></article>`);
      });
      _push(`<!--]--></div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-19d06dd8>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/afterOrder.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const afterOrder = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-19d06dd8"]]);

export { afterOrder as default };
//# sourceMappingURL=afterOrder-CmCkUEdw.mjs.map
