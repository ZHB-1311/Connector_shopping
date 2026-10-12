import { e as _export_sfc, u as useRoute, h as useRouter, i as useNuxtApp, a as useAuth, d as useHead, _ as __nuxt_component_0, f as firstImage, c as apiGet, n as navigateTo } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, toDisplayString, openBlock, createBlock, createCommentVNode, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderStyle, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderClass, ssrRenderAttr } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useCart } from './useCart-DyEamre3.mjs';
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
  __name: "search",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("search", "goods_cate");
    const route = useRoute();
    const router = useRouter();
    const nuxtApp = useNuxtApp();
    const keyword = computed(() => String(route.query.keyword || route.query.keywords || "").trim());
    const cid = computed(() => Number(route.query.cid || 0));
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const total = ref(0);
    const lastPage = ref(1);
    const cateList = ref([]);
    const fname = ref("");
    const showMoreCates = ref(false);
    const viewMode = ref("grid");
    const qty = reactive({});
    function priceOf(g) {
      var _a, _b;
      const n = Number((_b = (_a = g == null ? void 0 : g.pricex) != null ? _a : g == null ? void 0 : g.price) != null ? _b : 0);
      return Number.isFinite(n) ? n : 0;
    }
    function stockLevel(g) {
      const s = Number(g == null ? void 0 : g.stock);
      if (!Number.isFinite(s) || s <= 0) return "is-out";
      return s < 100 ? "is-low" : "is-in";
    }
    function stockText(g) {
      const lv = stockLevel(g);
      return lv === "is-in" ? "\u73B0\u8D27" : lv === "is-low" ? "\u7D27\u5F20" : "\u65E0\u8D27";
    }
    const topCateList = computed(() => cateList.value.slice(0, 10));
    const moreCates = computed(() => cateList.value.slice(10));
    computed(() => {
      const last = lastPage.value || 1;
      const cur = page.value;
      let start = Math.max(1, cur - 3);
      const end = Math.min(last, start + 6);
      start = Math.max(1, end - 6);
      const arr = [];
      for (let i = start; i <= end; i++) arr.push(i);
      return arr;
    });
    async function load() {
      if (!keyword.value) {
        list.value = [];
        total.value = 0;
        lastPage.value = 1;
        return;
      }
      let d;
      try {
        d = await apiGet("/api/webCate/search", {
          keywords: keyword.value,
          cid: cid.value,
          limit: 42,
          page: page.value
        });
      } catch {
        list.value = [];
        total.value = 0;
        lastPage.value = 1;
        return;
      }
      if (d == null ? void 0 : d.goods_id) return nuxtApp.runWithContext(() => navigateTo(`/goods/${d.goods_id}`));
      if (d == null ? void 0 : d.seller_id) return nuxtApp.runWithContext(() => navigateTo(`/store/${d.seller_id}`));
      const p = d == null ? void 0 : d.goods_list;
      list.value = (p == null ? void 0 : p.data) || [];
      total.value = (p == null ? void 0 : p.total) || 0;
      lastPage.value = (p == null ? void 0 : p.last_page) || 1;
      cateList.value = (d == null ? void 0 : d.cate_list) || [];
      fname.value = (d == null ? void 0 : d.fname) || "";
      for (const g of list.value) {
        if (qty[g.id] == null) qty[g.id] = Number(g.moq || 1);
      }
    }
    function go(p) {
      if (p < 1 || p > (lastPage.value || 1)) return;
      router.push({ query: { ...route.query, page: p } });
    }
    useAuth();
    useCart();
    useHead(() => ({ title: keyword.value ? `${keyword.value} - \u641C\u7D22\u7ED3\u679C` : "\u641C\u7D22" }));
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.fullPath, load);
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container box-height goods_cate" }, _attrs))} data-v-496595f4><div class="goods-cate-menu" style="${ssrRenderStyle({ "margin-top": "10px", "position": "relative" })}" data-v-496595f4>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u9996\u9875`);
          } else {
            return [
              createTextVNode("\u9996\u9875")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(` &gt; \u641C\u7D22\u5173\u952E\u5B57&gt; <b class="red" data-v-496595f4>${ssrInterpolate(unref(keyword))}</b></div>`);
      if (unref(total) > 0) {
        _push(`<!--[--><div class="goods_cate_detail" style="${ssrRenderStyle({ "margin-top": "10px" })}" data-v-496595f4>`);
        if ((_a = unref(fname)) == null ? void 0 : _a.name) {
          _push(`<div class="shopbox" data-v-496595f4><div class="name" data-v-496595f4>${ssrInterpolate(unref(fname).name)}</div><div class="txt" data-v-496595f4>\u5171<p data-v-496595f4>${ssrInterpolate(unref(total))}</p>\u4EF6\u5546\u54C1</div></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="catelist" data-v-496595f4><ul class="oneul act" data-v-496595f4><span class="lm" data-v-496595f4>\u7C7B\u76EE\uFF1A</span><!--[-->`);
        ssrRenderList(unref(topCateList), (l) => {
          _push(`<li class="${ssrRenderClass({ active: l.is_current || l.is_parent })}" data-v-496595f4>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: { path: "/search", query: { keyword: unref(keyword), cid: l.id } }
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(l.name)} `);
                if (l.children && l.children.length) {
                  _push2(`<i style="${ssrRenderStyle({ "display": "none" })}" class="layui-icon" data-v-496595f4${_scopeId}>\uE61A</i>`);
                } else {
                  _push2(`<!---->`);
                }
              } else {
                return [
                  createTextVNode(toDisplayString(l.name) + " ", 1),
                  l.children && l.children.length ? (openBlock(), createBlock("i", {
                    key: 0,
                    style: { "display": "none" },
                    class: "layui-icon"
                  }, "\uE61A")) : createCommentVNode("", true)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]-->`);
        if (unref(moreCates).length) {
          _push(`<!--[--><div class="lmpos" data-v-496595f4><span class="all" data-v-496595f4>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: { path: "/search", query: { keyword: unref(keyword) } }
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u5168\u90E8`);
              } else {
                return [
                  createTextVNode("\u5168\u90E8")
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`</span><span class="${ssrRenderClass([{ cls: !unref(showMoreCates) }, "zk"])}" data-v-496595f4>${ssrInterpolate(unref(showMoreCates) ? "\u6536\u8D77" : "\u5C55\u5F00")} <i class="${ssrRenderClass([unref(showMoreCates) ? "layui-icon-up" : "layui-icon-down", "layui-icon"])}" data-v-496595f4></i></span></div><div class="xfl" style="${ssrRenderStyle(unref(showMoreCates) ? null : { display: "none" })}" data-v-496595f4><!--[-->`);
          ssrRenderList(unref(moreCates), (l) => {
            _push(`<li class="${ssrRenderClass({ active: l.is_current || l.is_parent })}" data-v-496595f4>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              to: { path: "/search", query: { keyword: unref(keyword), cid: l.id } }
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(l.name)} `);
                  if (l.children && l.children.length) {
                    _push2(`<i style="${ssrRenderStyle({ "display": "none" })}" class="layui-icon" data-v-496595f4${_scopeId}>\uE61A</i>`);
                  } else {
                    _push2(`<!---->`);
                  }
                } else {
                  return [
                    createTextVNode(toDisplayString(l.name) + " ", 1),
                    l.children && l.children.length ? (openBlock(), createBlock("i", {
                      key: 0,
                      style: { "display": "none" },
                      class: "layui-icon"
                    }, "\uE61A")) : createCommentVNode("", true)
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</li>`);
          });
          _push(`<!--]--></div><!--]-->`);
        } else {
          _push(`<!---->`);
        }
        _push(`</ul></div><div class="sr-bar" data-v-496595f4><div class="sr-bar__count" data-v-496595f4>\u5171 <b class="num" data-v-496595f4>${ssrInterpolate(unref(total))}</b> \u6761</div><div class="ct-seg" role="group" aria-label="\u89C6\u56FE\u5207\u6362" data-v-496595f4><button type="button" class="${ssrRenderClass([{ "is-on": unref(viewMode) === "grid" }, "ct-seg__btn"])}" aria-label="\u56FE\u7247\u89C6\u56FE" data-v-496595f4><svg viewBox="0 0 24 24" aria-hidden="true" data-v-496595f4><rect x="3.5" y="3.5" width="7" height="7" rx="1.6" data-v-496595f4></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.6" data-v-496595f4></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.6" data-v-496595f4></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.6" data-v-496595f4></rect></svg></button><button type="button" class="${ssrRenderClass([{ "is-on": unref(viewMode) === "table" }, "ct-seg__btn"])}" aria-label="\u5217\u8868\u89C6\u56FE" data-v-496595f4><svg viewBox="0 0 24 24" aria-hidden="true" data-v-496595f4><path d="M4 6h16M4 12h16M4 18h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-496595f4></path></svg></button></div></div>`);
        if (unref(viewMode) === "table") {
          _push(`<div class="ct-list" data-v-496595f4><!--[-->`);
          ssrRenderList(unref(list), (g) => {
            var _a2, _b;
            _push(`<article class="ct-row" data-v-496595f4>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ct-row__media",
              to: `/goods/${g.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`<img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image))}${ssrRenderAttr("alt", g.name)} loading="lazy" data-v-496595f4${_scopeId}>`);
                } else {
                  return [
                    createVNode("img", {
                      src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image),
                      alt: g.name,
                      loading: "lazy"
                    }, null, 8, ["src", "alt"])
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`<div class="ct-row__info" data-v-496595f4>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ct-row__title",
              to: `/goods/${g.id}`
            }, null, _parent));
            _push(`<p class="ct-row__sku" data-v-496595f4>\u6599\u53F7\uFF1A<span data-v-496595f4>${(_a2 = g.sku || "\u2014") != null ? _a2 : ""}</span></p>`);
            if ((g.arrs || []).length) {
              _push(`<div class="ct-row__attrs" data-v-496595f4><!--[-->`);
              ssrRenderList((g.arrs || []).slice(0, 4), (a, i) => {
                _push(`<span class="ct-attr" data-v-496595f4>${ssrInterpolate(a.value || a.name)}</span>`);
              });
              _push(`<!--]--></div>`);
            } else {
              _push(`<!---->`);
            }
            _push(`</div><div class="ct-row__price" data-v-496595f4><div class="ct-price" data-v-496595f4><span class="ct-price__cur" data-v-496595f4>\xA5</span><b class="num" data-v-496595f4>${ssrInterpolate(priceOf(g).toFixed(2))}</b><span class="ct-price__from" data-v-496595f4>\u8D77</span></div><p class="ct-row__moq" data-v-496595f4>\u8D77\u8BA2\u91CF ${ssrInterpolate(g.moq || 1)}</p></div><div class="ct-row__stock" data-v-496595f4><span class="${ssrRenderClass([stockLevel(g), "ct-stock"])}" data-v-496595f4><i data-v-496595f4></i>${ssrInterpolate(stockText(g))}</span><span class="ct-row__stocknum num" data-v-496595f4>${ssrInterpolate((_b = g.stock) != null ? _b : "--")}</span></div><div class="ct-row__qty" data-v-496595f4><div class="ct-stepper" data-v-496595f4><button type="button" aria-label="\u51CF\u5C11" data-v-496595f4>\u2212</button><input${ssrRenderAttr("value", unref(qty)[g.id])} type="text" data-v-496595f4><button type="button" aria-label="\u589E\u52A0" data-v-496595f4>+</button></div></div><div class="ct-row__acts" data-v-496595f4><button type="button" class="ct-btn ct-btn--primary" data-v-496595f4>\u52A0\u5165\u8D2D\u7269\u8F66</button><button type="button" class="ct-btn ct-btn--ghost" data-v-496595f4>\u7ACB\u5373\u91C7\u8D2D</button></div></article>`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<div class="ct-grid" data-v-496595f4><!--[-->`);
          ssrRenderList(unref(list), (g) => {
            var _a2;
            _push(`<article class="ct-card" data-v-496595f4>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ct-card__media",
              to: `/goods/${g.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  if (Number(g.low) > 1) {
                    _push2(`<span class="ct-card__low" data-v-496595f4${_scopeId}>${ssrInterpolate(g.low)}</span>`);
                  } else {
                    _push2(`<!---->`);
                  }
                  _push2(`<img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image))}${ssrRenderAttr("alt", g.name)} loading="lazy" data-v-496595f4${_scopeId}>`);
                } else {
                  return [
                    Number(g.low) > 1 ? (openBlock(), createBlock("span", {
                      key: 0,
                      class: "ct-card__low"
                    }, toDisplayString(g.low), 1)) : createCommentVNode("", true),
                    createVNode("img", {
                      src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(g.slider_image),
                      alt: g.name,
                      loading: "lazy"
                    }, null, 8, ["src", "alt"])
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`<div class="ct-card__body" data-v-496595f4>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ct-card__title",
              to: `/goods/${g.id}`
            }, null, _parent));
            _push(`<p class="ct-card__sku" data-v-496595f4>${(_a2 = g.sku || "\u2014") != null ? _a2 : ""}</p>`);
            if ((g.arrs || []).length) {
              _push(`<div class="ct-card__attrs" data-v-496595f4><!--[-->`);
              ssrRenderList((g.arrs || []).slice(0, 3), (a, i) => {
                _push(`<span class="ct-attr" data-v-496595f4>${ssrInterpolate(a.value || a.name)}</span>`);
              });
              _push(`<!--]--></div>`);
            } else {
              _push(`<!---->`);
            }
            _push(`<div class="ct-card__meta" data-v-496595f4><span class="${ssrRenderClass([stockLevel(g), "ct-stock"])}" data-v-496595f4><i data-v-496595f4></i>${ssrInterpolate(stockText(g))}</span><span class="ct-card__sales num" data-v-496595f4>${ssrInterpolate(g.sales || 0)} \u4EF6</span></div></div><div class="ct-card__foot" data-v-496595f4><div class="ct-price" data-v-496595f4><span class="ct-price__cur" data-v-496595f4>\xA5</span><b class="num" data-v-496595f4>${ssrInterpolate(priceOf(g).toFixed(2))}</b><span class="ct-price__from" data-v-496595f4>\u8D77</span></div><div class="ct-stepper ct-stepper--sm" data-v-496595f4><button type="button" aria-label="\u51CF\u5C11" data-v-496595f4>\u2212</button><input${ssrRenderAttr("value", unref(qty)[g.id])} type="text" data-v-496595f4><button type="button" aria-label="\u589E\u52A0" data-v-496595f4>+</button></div></div><div class="ct-card__hover" data-v-496595f4><button type="button" class="ct-btn ct-btn--primary" data-v-496595f4>\u52A0\u5165\u8D2D\u7269\u8F66</button></div></article>`);
          });
          _push(`<!--]--></div>`);
        }
        _push(`</div>`);
        _push(ssrRenderComponent(_component_Pagination, {
          page: unref(page),
          "last-page": unref(lastPage),
          onChange: go
        }, null, _parent));
        _push(`<div class="pc-more-goods" data-v-496595f4></div><!--]-->`);
      } else {
        _push(`<div class="no-jres" data-v-496595f4><div class="no-box" data-v-496595f4><span data-v-496595f4>\u8BE5\u7ED3\u679C\u4E3A\u7A7A\uFF0C\u8BF7\u91CD\u65B0\u641C\u7D22</span></div></div>`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/search.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const search = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-496595f4"]]);

export { search as default };
//# sourceMappingURL=search-BG0E9aRH.mjs.map
