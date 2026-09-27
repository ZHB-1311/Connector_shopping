import { e as _export_sfc, u as useRoute, a as useAuth, b as useState, c as apiGet, d as useHead, _ as __nuxt_component_0, m as money, f as firstImage } from './server.mjs';
import { defineComponent, computed, reactive, ref, watch, mergeProps, unref, withCtx, createTextVNode, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrIncludeBooleanAttr, ssrLooseContain, ssrRenderList, ssrRenderAttr, ssrRenderClass, ssrLooseEqual } from 'vue/server-renderer';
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
  __name: "cart",
  __ssrInlineRender: true,
  setup(__props) {
    usePageCss("cart");
    const route = useRoute();
    const cartType = computed(() => Number(route.query.type || 1));
    const pageName = computed(() => {
      if (cartType.value === 2) return "\u62A5\u4EF7\u5355\u4FE1\u606F";
      if (cartType.value === 3) return "\u6837\u54C1\u5355\u4FE1\u606F";
      if (cartType.value === 4) return "\u91C7\u8D2D\u5355\u4FE1\u606F";
      return "\u8D2D\u7269\u8F66";
    });
    const shortName = computed(() => cartType.value === 2 ? "\u62A5\u4EF7\u5355" : cartType.value === 3 ? "\u6837\u54C1\u5355" : "\u91C7\u8D2D\u5355");
    const form = reactive({
      name: "",
      po: "",
      username: "",
      tel: "",
      fax: "",
      address: "",
      address1: "",
      address2: "",
      tax: "",
      pay: "",
      ctype: 1
    });
    const companyHits = ref([]);
    watch(cartType, () => {
      selected.value = [];
      load();
    });
    const { loggedIn } = useAuth();
    useCart();
    useState("checkout", () => null);
    const list = ref([]);
    const selected = ref([]);
    const failMap = ref({});
    const copied = ref("");
    const all = computed({
      get: () => list.value.length > 0 && selected.value.length === list.value.length,
      set: (v) => {
        selected.value = v ? list.value.map((c) => c.id) : [];
      }
    });
    const selectedRows = computed(() => list.value.filter((c) => selected.value.includes(c.id)));
    const selectedCount = computed(() => selectedRows.value.reduce((s, c) => s + Number(c.goods_num || 0), 0));
    const selectedTotal = computed(
      () => selectedRows.value.reduce((s, c) => s + Number(c.price) * Number(c.goods_num || 0), 0).toFixed(2)
    );
    function picOf(c) {
      if (failMap.value[c.id]) return "";
      return firstImage(c.images) || "";
    }
    function markFail(id) {
      failMap.value[id] = true;
    }
    async function load() {
      if (!loggedIn.value) return;
      try {
        const d = await apiGet("/api/cart/list", { limit: 100, type: cartType.value });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || [];
      } catch {
        list.value = [];
      }
    }
    useHead(() => ({ title: `${pageName.value} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` }));
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "cart-detail-page" }, _attrs))} data-v-fdf206c8><div class="bar" data-v-fdf206c8><div class="container bar-div" data-v-fdf206c8>\u9996\u9875 &gt;&gt; ${ssrInterpolate(unref(pageName))}</div></div>`);
      if (unref(cartType) !== 1) {
        _push(`<div class="container ct-tabs" data-v-fdf206c8>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["ct-tab", { "is-on": unref(cartType) === 2 }],
          to: { path: "/cart", query: { type: 2 } }
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u62A5\u4EF7\u5355\u4FE1\u606F`);
            } else {
              return [
                createTextVNode("\u62A5\u4EF7\u5355\u4FE1\u606F")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["ct-tab", { "is-on": unref(cartType) === 3 }],
          to: { path: "/cart", query: { type: 3 } }
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u6837\u54C1\u5355\u4FE1\u606F`);
            } else {
              return [
                createTextVNode("\u6837\u54C1\u5355\u4FE1\u606F")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["ct-tab", { "is-on": unref(cartType) === 4 }],
          to: { path: "/cart", query: { type: 4 } }
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u91C7\u8D2D\u5355\u4FE1\u606F`);
            } else {
              return [
                createTextVNode("\u91C7\u8D2D\u5355\u4FE1\u606F")
              ];
            }
          }),
          _: 1
        }, _parent));
        if (unref(list).length) {
          _push(`<button class="ct-delall" type="button" data-v-fdf206c8>\u5168\u90E8\u6E05\u7A7A</button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="container ct-wrap" data-v-fdf206c8><div class="ct-main" data-v-fdf206c8><header class="ct-main__head" data-v-fdf206c8><h1 class="ct-main__ttl" data-v-fdf206c8>${ssrInterpolate(unref(cartType) === 2 ? "\u4FE1\u606F\u5355" : "\u8D2D\u7269\u8F66")} <span class="ct-count" data-v-fdf206c8>${ssrInterpolate(unref(list).length)} \u4EF6\u5546\u54C1</span></h1><div class="ct-main__acts" data-v-fdf206c8>`);
      if (unref(list).length) {
        _push(`<label class="ct-checkall" data-v-fdf206c8><input${ssrIncludeBooleanAttr(Array.isArray(unref(all)) ? ssrLooseContain(unref(all), null) : unref(all)) ? " checked" : ""} type="checkbox" data-v-fdf206c8><span data-v-fdf206c8>\u5168\u9009</span></label>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(selected).length) {
        _push(`<button class="ct-batch" type="button" data-v-fdf206c8> \u5220\u9664\u9009\u4E2D\uFF08${ssrInterpolate(unref(selected).length)}\uFF09 </button>`);
      } else {
        _push(`<!---->`);
      }
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "ct-continue",
        to: "/cate/cates"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u7EE7\u7EED\u8D2D\u7269`);
          } else {
            return [
              createTextVNode("\u7EE7\u7EED\u8D2D\u7269")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></header>`);
      if (unref(list).length) {
        _push(`<ul class="ct-list" data-v-fdf206c8><!--[-->`);
        ssrRenderList(unref(list), (c) => {
          _push(`<li class="ct-card" data-v-fdf206c8><label class="ct-card__check" data-v-fdf206c8><input${ssrIncludeBooleanAttr(Array.isArray(unref(selected)) ? ssrLooseContain(unref(selected), c.id) : unref(selected)) ? " checked" : ""} type="checkbox"${ssrRenderAttr("value", c.id)} data-v-fdf206c8></label>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-card__pic",
            to: `/goods/${c.goods_id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (picOf(c)) {
                  _push2(`<img${ssrRenderAttr("src", picOf(c))}${ssrRenderAttr("alt", c.title)} data-v-fdf206c8${_scopeId}>`);
                } else {
                  _push2(`<span class="ct-card__ph" data-v-fdf206c8${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-fdf206c8${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-fdf206c8${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-fdf206c8${_scopeId}></path></svg></span>`);
                }
              } else {
                return [
                  picOf(c) ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: picOf(c),
                    alt: c.title,
                    onError: ($event) => markFail(c.id)
                  }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                    key: 1,
                    class: "ct-card__ph"
                  }, [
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
                        "stroke-width": "1.4"
                      }),
                      createVNode("path", {
                        d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.4",
                        "stroke-linecap": "round"
                      })
                    ]))
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="ct-card__info" data-v-fdf206c8>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-card__name",
            to: `/goods/${c.goods_id}`,
            title: c.title
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(c.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(c.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="ct-card__meta" data-v-fdf206c8><span class="ct-sku sku" data-v-fdf206c8>${ssrInterpolate(c.sku || "\u2014")}</span>`);
          if (c.sku) {
            _push(`<button class="ct-copy" type="button"${ssrRenderAttr("title", unref(copied) === c.sku ? "\u5DF2\u590D\u5236" : "\u590D\u5236\u6599\u53F7")} data-v-fdf206c8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-fdf206c8><rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-fdf206c8></rect><path d="M15 9V5.8A1.8 1.8 0 0 0 13.2 4H5.8A1.8 1.8 0 0 0 4 5.8v7.4A1.8 1.8 0 0 0 5.8 15H9" fill="none" stroke="currentColor" stroke-width="1.6" data-v-fdf206c8></path></svg><span class="${ssrRenderClass([{ "is-show": unref(copied) === c.sku }, "ct-copy__tip"])}" data-v-fdf206c8>\u590D\u5236\u6210\u529F</span></button>`);
          } else {
            _push(`<!---->`);
          }
          if (c.pin) {
            _push(`<span class="ct-tag" data-v-fdf206c8>${ssrInterpolate(c.pin)}</span>`);
          } else {
            _push(`<!---->`);
          }
          if (c.rule_text) {
            _push(`<span class="ct-tag" data-v-fdf206c8>${ssrInterpolate(c.rule_text)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div><div class="ct-card__price" data-v-fdf206c8><span class="ct-price" data-v-fdf206c8><i data-v-fdf206c8>\xA5</i>${ssrInterpolate(unref(money)(c.price))}</span><span class="ct-price__label" data-v-fdf206c8>\u5355\u4EF7</span></div><div class="ct-card__qty" data-v-fdf206c8>`);
          if (unref(cartType) === 1) {
            _push(`<div class="ct-step" data-v-fdf206c8><button type="button" aria-label="\u51CF\u5C11" data-v-fdf206c8>\u2212</button><input type="number"${ssrRenderAttr("value", c.goods_num)} data-v-fdf206c8><button type="button" aria-label="\u589E\u52A0" data-v-fdf206c8>+</button></div>`);
          } else {
            _push(`<span class="ct-qty-ro num" data-v-fdf206c8>${ssrInterpolate(c.goods_num)}</span>`);
          }
          _push(`</div><div class="ct-card__total" data-v-fdf206c8><span class="ct-total num" data-v-fdf206c8>\xA5${ssrInterpolate(unref(money)(Number(c.price) * c.goods_num))}</span></div><button class="ct-card__del" type="button" title="\u5220\u9664" data-v-fdf206c8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-fdf206c8><path d="M5 7h14M10 7V5.4A1.4 1.4 0 0 1 11.4 4h1.2A1.4 1.4 0 0 1 14 5.4V7M7.5 7l.8 11.2A1.6 1.6 0 0 0 9.9 19.7h4.2a1.6 1.6 0 0 0 1.6-1.5L16.5 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-fdf206c8></path></svg><span class="ct-card__del-tip" data-v-fdf206c8>\u5220\u9664</span></button></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<div class="ct-empty" data-v-fdf206c8><span class="ct-empty__ico" data-v-fdf206c8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-fdf206c8><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-fdf206c8></path><circle cx="10" cy="20" r="1.4" fill="currentColor" data-v-fdf206c8></circle><circle cx="17.5" cy="20" r="1.4" fill="currentColor" data-v-fdf206c8></circle></svg></span><p data-v-fdf206c8>${ssrInterpolate(unref(cartType) === 2 ? "\u4FE1\u606F\u5355\u4E3A\u7A7A" : "\u8D2D\u7269\u8F66\u4E3A\u7A7A")}</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ct-empty__btn",
          to: "/cate/cates"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u53BB\u9009\u8D2D\u5546\u54C1`);
            } else {
              return [
                createTextVNode("\u53BB\u9009\u8D2D\u5546\u54C1")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      }
      _push(`</div>`);
      if (unref(cartType) === 1) {
        _push(`<aside class="ct-side" data-v-fdf206c8><h2 class="ct-side__ttl" data-v-fdf206c8>\u7ED3\u7B97\u4FE1\u606F</h2><div class="ct-side__row" data-v-fdf206c8><span class="ct-side__label" data-v-fdf206c8>\u5DF2\u9009\u4EF6\u6570</span><b class="ct-side__val num" data-v-fdf206c8>${ssrInterpolate(unref(selectedCount))}</b></div><div class="ct-side__row" data-v-fdf206c8><span class="ct-side__label" data-v-fdf206c8>\u7D2F\u8BA1\u91D1\u989D</span><b class="ct-side__amount num" data-v-fdf206c8><i data-v-fdf206c8>\xA5</i>${ssrInterpolate(unref(selectedTotal))}</b></div><button class="ct-side__btn" type="button"${ssrIncludeBooleanAttr(!unref(selected).length) ? " disabled" : ""} data-v-fdf206c8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-fdf206c8><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7" data-v-fdf206c8></rect><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-fdf206c8></path></svg> \u5B89\u5168\u7ED3\u7B97 </button><p class="ct-side__note" data-v-fdf206c8>\u5DF2\u9009 ${ssrInterpolate(unref(selected).length)} / ${ssrInterpolate(unref(list).length)} \u4EF6\u5546\u54C1</p></aside>`);
      } else {
        _push(`<aside class="ct-side ct-side--info" data-v-fdf206c8><h2 class="ct-side__ttl" data-v-fdf206c8>${ssrInterpolate(unref(pageName))}</h2><div class="ct-side__row" data-v-fdf206c8><span class="ct-side__label" data-v-fdf206c8>\u5DF2\u9009\u4EF6\u6570</span><b class="ct-side__val num" data-v-fdf206c8>${ssrInterpolate(unref(selectedCount))}</b></div><div class="ct-side__row" data-v-fdf206c8><span class="ct-side__label" data-v-fdf206c8>\u7D2F\u8BA1\u91D1\u989D</span><b class="ct-side__amount num" data-v-fdf206c8><i data-v-fdf206c8>\xA5</i>${ssrInterpolate(unref(selectedTotal))}</b></div><div class="ct-form" data-v-fdf206c8><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u516C\u53F8\u540D\u79F0</span><input${ssrRenderAttr("value", unref(form).name)} type="text" autocomplete="off" placeholder="\u8F93\u5165\u516C\u53F8\u540D\u641C\u7D22\u6216\u9009\u62E9" data-v-fdf206c8>`);
        if (unref(companyHits).length) {
          _push(`<div class="ct-field__hits" data-v-fdf206c8><!--[-->`);
          ssrRenderList(unref(companyHits), (h) => {
            _push(`<a href="javascript:;" data-v-fdf206c8>${ssrInterpolate(h.name)}</a>`);
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</label>`);
        if (unref(cartType) === 4) {
          _push(`<label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u8BA2\u5355\u7F16\u53F7</span><input${ssrRenderAttr("value", unref(form).po)} type="text" data-v-fdf206c8></label>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>${ssrInterpolate(unref(cartType) === 3 ? "\u7533\u8BF7\u4EBA" : "\u8054\u7CFB\u4EBA")}</span><input${ssrRenderAttr("value", unref(form).username)} type="text" data-v-fdf206c8></label><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u8054\u7CFB\u7535\u8BDD</span><input${ssrRenderAttr("value", unref(form).tel)} type="text" data-v-fdf206c8></label><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u4F20\u771F\u7535\u8BDD</span><input${ssrRenderAttr("value", unref(form).fax)} type="text" data-v-fdf206c8></label><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u8054\u7CFB\u5730\u5740</span><textarea rows="2" data-v-fdf206c8>${ssrInterpolate(unref(form).address)}</textarea></label>`);
        if (unref(cartType) !== 4) {
          _push(`<label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u7F51\u7EDC\u8054\u7CFB\u65B9\u5F0F</span><input${ssrRenderAttr("value", unref(form).po)} type="text" data-v-fdf206c8></label>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(cartType) === 2) {
          _push(`<!--[--><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u4EA4\u8D27\u5730\u5740</span><textarea rows="2" data-v-fdf206c8>${ssrInterpolate(unref(form).address1)}</textarea></label><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u4ED8\u6B3E\u5730\u5740</span><textarea rows="2" data-v-fdf206c8>${ssrInterpolate(unref(form).address2)}</textarea></label><!--]-->`);
        } else {
          _push(`<!---->`);
        }
        if (unref(cartType) === 4) {
          _push(`<!--[--><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u7A0E\u52A1\u9009\u9879</span><select data-v-fdf206c8><option value="" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).tax) ? ssrLooseContain(unref(form).tax, "") : ssrLooseEqual(unref(form).tax, "")) ? " selected" : ""}>--\u8BF7\u9009\u62E9--</option><option value="1" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).tax) ? ssrLooseContain(unref(form).tax, "1") : ssrLooseEqual(unref(form).tax, "1")) ? " selected" : ""}>\u542B13%\u589E\u503C\u7A0E</option><option value="2" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).tax) ? ssrLooseContain(unref(form).tax, "2") : ssrLooseEqual(unref(form).tax, "2")) ? " selected" : ""}>\u672A\u7A0E</option><option value="3" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).tax) ? ssrLooseContain(unref(form).tax, "3") : ssrLooseEqual(unref(form).tax, "3")) ? " selected" : ""}>\u542B\u7A0E\u666E\u901A\u53D1\u7968</option></select></label><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u4ED8\u6B3E\u9009\u9879</span><select data-v-fdf206c8><option value="" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).pay) ? ssrLooseContain(unref(form).pay, "") : ssrLooseEqual(unref(form).pay, "")) ? " selected" : ""}>--\u8BF7\u9009\u62E9--</option><option value="1" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).pay) ? ssrLooseContain(unref(form).pay, "1") : ssrLooseEqual(unref(form).pay, "1")) ? " selected" : ""}>\u6B3E\u5230\u53D1\u8D27</option><option value="2" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).pay) ? ssrLooseContain(unref(form).pay, "2") : ssrLooseEqual(unref(form).pay, "2")) ? " selected" : ""}>\u8D27\u5230\u9A8C\u6536\u5408\u683C\u540E\u652F\u4ED8\u5168\u6B3E</option><option value="3" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).pay) ? ssrLooseContain(unref(form).pay, "3") : ssrLooseEqual(unref(form).pay, "3")) ? " selected" : ""}>\u5408\u540C\u751F\u6548\u540E3\u5929\u5185\u9884\u4ED870%\uFF0C\u9A8C\u6536\u540E7\u4E2A\u5DE5\u4F5C\u65E5\u5185\u4ED8\u5C3E\u6B3E</option><option value="4" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).pay) ? ssrLooseContain(unref(form).pay, "4") : ssrLooseEqual(unref(form).pay, "4")) ? " selected" : ""}>\u5176\u4ED6 \u6708\u7ED330\u5929</option><option value="5" data-v-fdf206c8${ssrIncludeBooleanAttr(Array.isArray(unref(form).pay) ? ssrLooseContain(unref(form).pay, "5") : ssrLooseEqual(unref(form).pay, "5")) ? " selected" : ""}>\u5176\u4ED6 \u6708\u7ED360\u5929</option></select></label><label class="ct-field" data-v-fdf206c8><span data-v-fdf206c8>\u6536\u8D27\u5730\u5740</span><textarea rows="2" data-v-fdf206c8>${ssrInterpolate(unref(form).address1)}</textarea></label><!--]-->`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="ct-tpl" data-v-fdf206c8><span data-v-fdf206c8>\u6A21\u677F\uFF1A</span><label data-v-fdf206c8><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).ctype, 1)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 1)} data-v-fdf206c8> \u6A21\u677F\u4E00</label><label data-v-fdf206c8><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).ctype, 2)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 2)} data-v-fdf206c8> \u6A21\u677F\u4E8C</label></div></div><button class="ct-side__btn" type="button" data-v-fdf206c8>\u751F\u6210${ssrInterpolate(unref(shortName))}</button><p class="ct-side__note" data-v-fdf206c8>\u5171 ${ssrInterpolate(unref(list).length)} \u6761\uFF0C\u5DF2\u9009 ${ssrInterpolate(unref(selected).length)} \u6761</p></aside>`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/cart.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const cart = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-fdf206c8"]]);

export { cart as default };
//# sourceMappingURL=cart-BJgzFPe2.mjs.map
