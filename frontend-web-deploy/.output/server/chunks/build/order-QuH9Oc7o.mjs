import { e as _export_sfc, b as useState, a as useAuth, d as useHead, n as navigateTo, c as apiGet, _ as __nuxt_component_0, m as money, o as apiPost, f as firstImage } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, mergeProps, withCtx, createTextVNode, unref, createVNode, openBlock, createBlock, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderClass, ssrRenderAttr, ssrIncludeBooleanAttr } from 'vue/server-renderer';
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
  __name: "order",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("order");
    const checkoutState = useState("checkout", () => null);
    const { loggedIn } = useAuth();
    useCart();
    const items = computed(() => checkoutState.value || []);
    const addresses = ref([]);
    const address = ref(null);
    const payWay = ref("wechat_pay");
    const trial = ref(null);
    const submitting = ref(false);
    const payWayMap = ref({});
    const imgFail = ref({});
    const hasPayWay = computed(
      () => ["wechat_pay", "alipay", "balance_pay"].some((k) => Number(payWayMap.value[k]) === 1)
    );
    const subtotal = computed(() => items.value.reduce((s, g) => s + Number(g.price) * g.num, 0).toFixed(2));
    const goodsNum = computed(() => items.value.reduce((s, g) => s + Number(g.num || 0), 0));
    function picOf(g) {
      return firstImage(g == null ? void 0 : g.image) || "";
    }
    function lineTotal(g) {
      return (Number(g.price) * Number(g.num || 0)).toFixed(2);
    }
    async function loadAddress() {
      try {
        const d = await apiGet("/api/address/getUserAddress");
        addresses.value = Array.isArray(d) ? d : (d == null ? void 0 : d.list) || [];
        address.value = addresses.value.find((a) => a.is_default == 1) || addresses.value[0] || null;
      } catch {
        addresses.value = [];
      }
    }
    async function runTrial() {
      var _a;
      if (!items.value.length) return;
      try {
        const d = await apiPost("/api/order/trail", {
          goods: items.value.map((g) => ({ goods_id: g.id, rule_id: g.rule_id, num: g.num, pinname: g.pinname || "" })),
          address_id: ((_a = address.value) == null ? void 0 : _a.id) || 0,
          seller_coupon: [],
          platform_coupon: "",
          useIntegral: false
        });
        trial.value = d;
      } catch {
      }
    }
    useHead({ title: "\u586B\u5199\u8BA2\u5355\u4FE1\u606F - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    if (!loggedIn.value) {
      [__temp, __restore] = withAsyncContext(() => navigateTo("/login?redirect=/cart")), await __temp, __restore();
    } else if (!items.value.length) {
      [__temp, __restore] = withAsyncContext(() => navigateTo("/cart")), await __temp, __restore();
    }
    [__temp, __restore] = withAsyncContext(() => loadAddress()), await __temp, __restore();
    try {
      const conf = ([__temp, __restore] = withAsyncContext(() => apiGet("/api/order/getPayConf")), __temp = await __temp, __restore(), __temp);
      if (conf == null ? void 0 : conf.config) payWayMap.value = conf.config;
    } catch {
      payWayMap.value = { wechat_pay: 1, alipay: 1, balance_pay: 1 };
    }
    [__temp, __restore] = withAsyncContext(() => runTrial()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "od-page" }, _attrs))} data-v-cd7ccec6><div class="od-bar" data-v-cd7ccec6><div class="container od-bar__in" data-v-cd7ccec6>`);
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
      _push(`<span class="od-bar__sep" data-v-cd7ccec6>&gt;</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/cart" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u8D2D\u7269\u8F66`);
          } else {
            return [
              createTextVNode("\u8D2D\u7269\u8F66")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<span class="od-bar__sep" data-v-cd7ccec6>&gt;</span><span class="od-bar__cur" data-v-cd7ccec6>\u786E\u8BA4\u8BA2\u5355</span></div></div><div class="container od-wrap" data-v-cd7ccec6><header class="od-hero" data-v-cd7ccec6><div class="od-hero__txt" data-v-cd7ccec6><p class="od-hero__eyebrow" data-v-cd7ccec6>CHECKOUT</p><h1 class="od-hero__ttl" data-v-cd7ccec6>\u786E\u8BA4\u8BA2\u5355</h1></div><ol class="od-steps" data-v-cd7ccec6><li class="od-step is-on" data-v-cd7ccec6><b data-v-cd7ccec6>1</b><span data-v-cd7ccec6>\u586B\u5199\u8BA2\u5355\u4FE1\u606F</span></li><li class="od-step" data-v-cd7ccec6><b data-v-cd7ccec6>2</b><span data-v-cd7ccec6>\u652F\u4ED8</span></li><li class="od-step" data-v-cd7ccec6><b data-v-cd7ccec6>3</b><span data-v-cd7ccec6>\u5B8C\u6210</span></li></ol></header><div class="od-grid" data-v-cd7ccec6><div class="od-main" data-v-cd7ccec6><section class="od-sec" data-v-cd7ccec6><header class="od-sec__hd" data-v-cd7ccec6><span class="od-sec__ico" data-v-cd7ccec6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-cd7ccec6></path><circle cx="12" cy="10.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-cd7ccec6></circle></svg></span><h2 class="od-sec__ttl" data-v-cd7ccec6>\u6536\u8D27\u5730\u5740</h2><span class="od-sec__hint" data-v-cd7ccec6>\u5171 ${ssrInterpolate(unref(addresses).length)} \u4E2A\u53EF\u7528\u5730\u5740</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "od-sec__more",
        to: "/user/address"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u7BA1\u7406\u5730\u5740`);
          } else {
            return [
              createTextVNode("\u7BA1\u7406\u5730\u5740")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header><div class="od-addr" data-v-cd7ccec6><!--[-->`);
      ssrRenderList(unref(addresses), (a) => {
        var _a2;
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": a.id === ((_a2 = unref(address)) == null ? void 0 : _a2.id) }, "od-addr__item"])}" data-v-cd7ccec6><span class="od-addr__radio" data-v-cd7ccec6></span><span class="od-addr__body" data-v-cd7ccec6><span class="od-addr__top" data-v-cd7ccec6><b data-v-cd7ccec6>${ssrInterpolate(a.real_name)}</b><em class="num" data-v-cd7ccec6>${ssrInterpolate(a.phone)}</em>`);
        if (a.is_default == 1) {
          _push(`<i class="od-addr__tag" data-v-cd7ccec6>\u9ED8\u8BA4</i>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</span><span class="od-addr__txt" data-v-cd7ccec6>${ssrInterpolate(a.province)} ${ssrInterpolate(a.city)} ${ssrInterpolate(a.county)} ${ssrInterpolate(a.detail)}</span></span></button>`);
      });
      _push(`<!--]-->`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "od-addr__add",
        to: "/user/address"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span class="od-addr__addico" data-v-cd7ccec6${_scopeId}>+</span><span data-v-cd7ccec6${_scopeId}>\u6DFB\u52A0\u65B0\u5730\u5740</span>`);
          } else {
            return [
              createVNode("span", { class: "od-addr__addico" }, "+"),
              createVNode("span", null, "\u6DFB\u52A0\u65B0\u5730\u5740")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><section class="od-sec" data-v-cd7ccec6><header class="od-sec__hd" data-v-cd7ccec6><span class="od-sec__ico" data-v-cd7ccec6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6><path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-cd7ccec6></path><path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-cd7ccec6></path></svg></span><h2 class="od-sec__ttl" data-v-cd7ccec6>\u5546\u54C1\u6E05\u5355</h2><span class="od-sec__hint" data-v-cd7ccec6>${ssrInterpolate(unref(items).length)} \u79CD / \u5171 ${ssrInterpolate(unref(goodsNum))} \u4EF6</span></header><ul class="od-goods" data-v-cd7ccec6><!--[-->`);
      ssrRenderList(unref(items), (g, i) => {
        _push(`<li class="od-goods__item" data-v-cd7ccec6>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "od-goods__pic",
          to: `/goods/${g.id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              if (picOf(g) && !unref(imgFail)[i]) {
                _push2(`<img${ssrRenderAttr("src", picOf(g))}${ssrRenderAttr("alt", g.title)} data-v-cd7ccec6${_scopeId}>`);
              } else {
                _push2(`<span class="od-goods__ph" data-v-cd7ccec6${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-cd7ccec6${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-cd7ccec6${_scopeId}></path></svg></span>`);
              }
            } else {
              return [
                picOf(g) && !unref(imgFail)[i] ? (openBlock(), createBlock("img", {
                  key: 0,
                  src: picOf(g),
                  alt: g.title,
                  onError: ($event) => unref(imgFail)[i] = true
                }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                  key: 1,
                  class: "od-goods__ph"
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
        _push(`<div class="od-goods__info" data-v-cd7ccec6>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "od-goods__name",
          to: `/goods/${g.id}`,
          title: g.title
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(g.title)}`);
            } else {
              return [
                createTextVNode(toDisplayString(g.title), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`<div class="od-goods__meta" data-v-cd7ccec6><span class="od-goods__sku sku" data-v-cd7ccec6>${ssrInterpolate(g.sku || "\u2014")}</span>`);
        if (g.pinname) {
          _push(`<span class="od-goods__tag" data-v-cd7ccec6>${ssrInterpolate(g.pinname)}</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div><div class="od-goods__col" data-v-cd7ccec6><span class="od-goods__colk" data-v-cd7ccec6>\u5355\u4EF7</span><span class="od-goods__colv" data-v-cd7ccec6><i data-v-cd7ccec6>\xA5</i>${ssrInterpolate(unref(money)(g.price))}</span></div><div class="od-goods__col" data-v-cd7ccec6><span class="od-goods__colk" data-v-cd7ccec6>\u6570\u91CF</span><span class="od-goods__colv num" data-v-cd7ccec6>\xD7 ${ssrInterpolate(g.num)}</span></div><div class="od-goods__col is-sum" data-v-cd7ccec6><span class="od-goods__colk" data-v-cd7ccec6>\u5C0F\u8BA1</span><span class="od-goods__colv" data-v-cd7ccec6><i data-v-cd7ccec6>\xA5</i>${ssrInterpolate(lineTotal(g))}</span></div></li>`);
      });
      _push(`<!--]--></ul></section><section class="od-sec" data-v-cd7ccec6><header class="od-sec__hd" data-v-cd7ccec6><span class="od-sec__ico" data-v-cd7ccec6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-cd7ccec6></rect><path d="M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6" data-v-cd7ccec6></path><circle cx="16.5" cy="14.2" r="1.1" fill="currentColor" data-v-cd7ccec6></circle></svg></span><h2 class="od-sec__ttl" data-v-cd7ccec6>\u652F\u4ED8\u65B9\u5F0F</h2></header><div class="od-pay" data-v-cd7ccec6>`);
      if (unref(payWayMap).wechat_pay == 1) {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(payWay) === "wechat_pay" }, "od-pay__item pay_way"])}" data-way="wechat_pay" data-v-cd7ccec6><span class="od-pay__ico is-wechat" data-v-cd7ccec6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6><path d="M9.4 4.2c-3.5 0-6.3 2.3-6.3 5.1 0 1.6.8 3 2.1 3.9l-.6 1.9 2.2-1.1c.6.2 1.2.3 1.9.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-cd7ccec6></path><path d="M20.9 14.4c0-2.4-2.3-4.4-5.2-4.4s-5.2 2-5.2 4.4 2.3 4.4 5.2 4.4c.6 0 1.1-.1 1.7-.3l1.8.9-.5-1.6c1.4-.8 2.2-2 2.2-3.4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-cd7ccec6></path></svg></span><span class="od-pay__txt" data-v-cd7ccec6><b data-v-cd7ccec6>\u5FAE\u4FE1\u652F\u4ED8</b><em data-v-cd7ccec6>\u626B\u7801\u5373\u65F6\u5230\u8D26</em></span><span class="od-pay__radio" data-v-cd7ccec6></span></button>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(payWayMap).alipay == 1) {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(payWay) === "alipay" }, "od-pay__item pay_way"])}" data-way="alipay" data-v-cd7ccec6><span class="od-pay__ico is-alipay" data-v-cd7ccec6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="1.6" data-v-cd7ccec6></rect><path d="M6.5 9.2h11M12 6.2v3M8.4 13.4c1.6 1.6 3.8 2.5 6.1 2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-cd7ccec6></path></svg></span><span class="od-pay__txt" data-v-cd7ccec6><b data-v-cd7ccec6>\u652F\u4ED8\u5B9D</b><em data-v-cd7ccec6>\u62C5\u4FDD\u4EA4\u6613\u66F4\u5B89\u5FC3</em></span><span class="od-pay__radio" data-v-cd7ccec6></span></button>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(payWayMap).balance_pay == 1) {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(payWay) === "balance" }, "od-pay__item pay_way"])}" data-way="balance" data-v-cd7ccec6><span class="od-pay__ico is-balance" data-v-cd7ccec6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-cd7ccec6><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-cd7ccec6></rect><path d="M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6" data-v-cd7ccec6></path><circle cx="16.5" cy="14.2" r="1.1" fill="currentColor" data-v-cd7ccec6></circle></svg></span><span class="od-pay__txt" data-v-cd7ccec6><b data-v-cd7ccec6>\u4F59\u989D\u652F\u4ED8</b><em data-v-cd7ccec6>\u8D26\u6237\u53EF\u7528\u4F59\u989D\u62B5\u6263</em></span><span class="od-pay__radio" data-v-cd7ccec6></span></button>`);
      } else {
        _push(`<!---->`);
      }
      if (!unref(hasPayWay)) {
        _push(`<p class="od-pay__none" data-v-cd7ccec6> \u6682\u65E0\u53EF\u7528\u7684\u652F\u4ED8\u65B9\u5F0F\uFF0C\u8BF7\u8054\u7CFB\u7535\u8BDD\u6216\u70B9\u51FB\u53F3\u4FA7\u5728\u7EBF\u5BA2\u670D </p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></section></div><aside class="od-side" data-v-cd7ccec6><div class="od-sum" data-v-cd7ccec6><h2 class="od-sum__ttl" data-v-cd7ccec6>\u8D39\u7528\u660E\u7EC6</h2><dl class="od-sum__list" data-v-cd7ccec6><div class="od-sum__row" data-v-cd7ccec6><dt data-v-cd7ccec6>\u5546\u54C1\u4EF6\u6570</dt><dd class="num" data-v-cd7ccec6>${ssrInterpolate(unref(goodsNum))} \u4EF6</dd></div><div class="od-sum__row" data-v-cd7ccec6><dt data-v-cd7ccec6>\u5546\u54C1\u603B\u4EF7</dt><dd class="num" data-v-cd7ccec6><i data-v-cd7ccec6>\xA5</i>${ssrInterpolate((_b = (_a = unref(trial)) == null ? void 0 : _a.total_amount) != null ? _b : unref(subtotal))}</dd></div><div class="od-sum__row" data-v-cd7ccec6><dt data-v-cd7ccec6>\u8FD0\u8D39</dt><dd class="num" data-v-cd7ccec6><i data-v-cd7ccec6>\xA5</i>${ssrInterpolate((_d = (_c = unref(trial)) == null ? void 0 : _c.total_postage) != null ? _d : 0)}</dd></div><div class="od-sum__row is-total" data-v-cd7ccec6><dt data-v-cd7ccec6>\u5E94\u4ED8\u603B\u989D</dt><dd class="num" data-v-cd7ccec6><i data-v-cd7ccec6>\xA5</i><b id="goods-real-pay" data-v-cd7ccec6>${ssrInterpolate((_f = (_e = unref(trial)) == null ? void 0 : _e.total_real_pay) != null ? _f : unref(subtotal))}</b></dd></div></dl><div class="od-sum__addr" data-v-cd7ccec6><span class="od-sum__addrk" data-v-cd7ccec6>\u5BC4\u9001\u81F3</span>`);
      if (unref(address)) {
        _push(`<!--[--><p class="od-sum__addrtop" data-v-cd7ccec6><b data-v-cd7ccec6>${ssrInterpolate(unref(address).real_name)}</b><em class="num" data-v-cd7ccec6>${ssrInterpolate(unref(address).phone)}</em></p><p class="od-sum__addrtxt" data-v-cd7ccec6>${ssrInterpolate(unref(address).province)} ${ssrInterpolate(unref(address).city)} ${ssrInterpolate(unref(address).county)} ${ssrInterpolate(unref(address).detail)}</p><!--]-->`);
      } else {
        _push(`<p class="od-sum__addrno" data-v-cd7ccec6>\u5C1A\u672A\u9009\u62E9\u6536\u8D27\u5730\u5740</p>`);
      }
      _push(`</div><button class="od-submit" type="button"${ssrIncludeBooleanAttr(unref(submitting)) ? " disabled" : ""} data-v-cd7ccec6>${ssrInterpolate(unref(submitting) ? "\u63D0\u4EA4\u4E2D..." : "\u7ACB\u5373\u4E0B\u5355")}</button><p class="od-sum__note" data-v-cd7ccec6>\u63D0\u4EA4\u8BA2\u5355\u5373\u8868\u793A\u5DF2\u9605\u8BFB\u5E76\u540C\u610F\u300A\u7528\u6237\u534F\u8BAE\u300B\u4E0E\u300A\u9690\u79C1\u653F\u7B56\u300B</p></div></aside></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/order.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const order = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-cd7ccec6"]]);

export { order as default };
//# sourceMappingURL=order-QuH9Oc7o.mjs.map
