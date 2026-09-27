import { u as useRoute, e as _export_sfc, h as useRouter, a as useAuth, _ as __nuxt_component_0$1, m as money, f as firstImage } from './server.mjs';
import { defineComponent, computed, mergeProps, unref, ref, withCtx, createTextVNode, toDisplayString, createVNode, openBlock, createBlock, Fragment, resolveComponent, withDirectives, vShow, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderSlot, ssrRenderStyle, ssrRenderClass, ssrInterpolate, ssrRenderAttr, ssrRenderList } from 'vue/server-renderer';
import { u as useCart } from './useCart-DyEamre3.mjs';
import { u as useSite } from './useSite-hHssm-K2.mjs';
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

const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "AppHeader",
  __ssrInlineRender: true,
  props: {
    variant: { default: "index" }
  },
  setup(__props) {
    useRouter();
    const route = useRoute();
    const { loggedIn, user } = useAuth();
    const { count: cartCount, amount: cartAmount } = useCart();
    const { hotlist, top } = useSite();
    const kw = ref("");
    const topClosed = ref(false);
    const lnxOpen = ref(false);
    const searchFocus = ref(false);
    const cartOpen = ref(false);
    const cartList = ref([]);
    const cpImgFail = ref({});
    function cpImg(c) {
      if (cpImgFail.value[c.id]) return "";
      return firstImage(c == null ? void 0 : c.images) || "";
    }
    function cpFail(id) {
      cpImgFail.value[id] = true;
    }
    const img = (n) => `/statics/home/default/image/${n}`;
    const hotPills = computed(
      () => (hotlist.value || []).filter((h) => String(h.word || "").trim()).map((h) => ({ id: h.id, word: String(h.word).trim(), to: hotLink(h) }))
    );
    function hotLink(h) {
      const raw = String(h.url || "").trim();
      const word = String(h.word || "").trim();
      if (raw) {
        if (/coupon/i.test(raw)) return "/coupon";
        const m = raw.match(/[?&]id=(\d+)/);
        if (m && /goods|detail/i.test(raw)) return `/goods/${m[1]}`;
        if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
      }
      return `/search?keyword=${encodeURIComponent(word)}`;
    }
    const navItems = [
      { label: "\u4EA7\u54C1\u76EE\u5F55", to: "/cate/cates" },
      { label: "\u4FC3\u9500\u4EA7\u54C1", to: "/seckill" },
      { label: "\u5BA3\u4F20\u680F", to: "/brand" },
      { label: "\u70ED\u9500\u54C1\u724C", to: "/store/type" },
      { label: "\u66FF\u4EE3\u578B\u53F7", to: "/replace" },
      { label: "\u4F9B\u5E94&\u6C42\u8D2D", to: "/supply", hot: true },
      { label: "BOM\u4F18\u5316\u914D\u5355", to: "/bom" },
      { label: "\u79EF\u5206\u5546\u57CE", to: "/integral" },
      { label: "\u65B0\u95FB\u8D44\u8BAF", to: "/article" }
    ];
    function isActive(n) {
      const p = route.path;
      return p === n.to || p.startsWith(`${n.to}/`);
    }
    const AUTH_PAGES = ["/login", "/register"];
    const backTo = computed(() => {
      const full = route.fullPath;
      if (AUTH_PAGES.includes(route.path)) return "/user";
      if (!full.startsWith("/") || full.startsWith("//")) return "/user";
      return full;
    });
    const loginTo = computed(() => `/login?redirect=${encodeURIComponent(backTo.value)}`);
    const registerTo = computed(() => `/register?redirect=${encodeURIComponent(backTo.value)}`);
    const orderTo = computed(
      () => loggedIn.value ? "/user/order" : `/login?redirect=${encodeURIComponent("/user/order")}`
    );
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0$1;
      _push(`<!--[-->`);
      if (__props.variant === "index" && unref(top) && Number(unref(top).status) === 1 && !unref(topClosed)) {
        _push(`<!--[--><div class="full" style="${ssrRenderStyle({ background: `url(${unref(top).pic_url}) no-repeat` })}" data-v-c767753e><div class="container rep" data-v-c767753e><span class="close" data-v-c767753e><i class="layui-icon" data-v-c767753e>\u1006</i></span></div></div><div class="clear" data-v-c767753e></div><!--]-->`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="${ssrRenderClass([{ "all-top-header": __props.variant === "user" }, "hd-top"])}" data-v-c767753e><div class="container hd-top__inner" data-v-c767753e><ul class="hd-top__left" data-v-c767753e><li class="hd-top__welcome" data-v-c767753e>`);
      if (unref(loggedIn)) {
        _push(`<!--[-->\u4F60\u597D\uFF0C`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "hd-top__link hd-top__me",
          to: "/user",
          target: "_blank",
          rel: "noopener"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            var _a, _b, _c, _d;
            if (_push2) {
              _push2(`${ssrInterpolate(((_a = unref(user)) == null ? void 0 : _a.nickname) || ((_b = unref(user)) == null ? void 0 : _b.name))}`);
            } else {
              return [
                createTextVNode(toDisplayString(((_c = unref(user)) == null ? void 0 : _c.nickname) || ((_d = unref(user)) == null ? void 0 : _d.name)), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<!--]-->`);
      } else {
        _push(`<!--[-->\u60A8\u597D\uFF0C\u6B22\u8FCE\u6765\u5230\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6\uFF01<!--]-->`);
      }
      _push(`</li>`);
      if (unref(loggedIn)) {
        _push(`<li data-v-c767753e><a class="hd-top__link" href="javascript:;" data-v-c767753e>\u9000\u51FA</a></li>`);
      } else {
        _push(`<!--[--><li data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "hd-top__link hd-top__link--primary",
          to: unref(loginTo)
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u767B\u5F55`);
            } else {
              return [
                createTextVNode("\u767B\u5F55")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</li><li class="hd-top__sep" data-v-c767753e>|</li><li data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "hd-top__link",
          to: unref(registerTo)
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u6CE8\u518C`);
            } else {
              return [
                createTextVNode("\u6CE8\u518C")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</li><!--]-->`);
      }
      _push(`</ul><ul class="hd-top__right" data-v-c767753e><li data-v-c767753e>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "hd-top__link",
        to: unref(orderTo)
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u6211\u7684\u8BA2\u5355`);
          } else {
            return [
              createTextVNode("\u6211\u7684\u8BA2\u5355")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li><li class="hd-top__lnx" data-v-c767753e><span class="hd-top__link" data-v-c767753e> \u4F9B\u5E94\u5546\u5408\u4F5C <svg class="${ssrRenderClass([{ "is-open": unref(lnxOpen) }, "hd-caret"])}" viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-c767753e></path></svg></span><div class="${ssrRenderClass([{ "is-open": unref(lnxOpen) }, "hd-top__drop"])}" data-v-c767753e><div class="hd-top__dropcard" data-v-c767753e>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "hd-top__dropitem",
        to: "/user/apply",
        target: "_blank"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<b class="hd-top__dropico" data-v-c767753e${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e${_scopeId}><path d="M4 9.5 5.6 4.5h12.8L20 9.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" data-v-c767753e${_scopeId}></path><path d="M4 9.5h16v9.2a1.3 1.3 0 0 1-1.3 1.3H5.3A1.3 1.3 0 0 1 4 18.7z" fill="none" stroke="currentColor" stroke-width="1.7" data-v-c767753e${_scopeId}></path><path d="M9.5 20v-5.6h5V20" fill="none" stroke="currentColor" stroke-width="1.7" data-v-c767753e${_scopeId}></path></svg></b><span class="hd-top__droptxt" data-v-c767753e${_scopeId}><em data-v-c767753e${_scopeId}>\u5546\u5BB6\u5165\u9A7B</em><i data-v-c767753e${_scopeId}>\u63D0\u4EA4\u8D44\u6599\uFF0C\u5F00\u901A\u4F9B\u5E94\u5546\u8D26\u53F7</i></span>`);
          } else {
            return [
              createVNode("b", { class: "hd-top__dropico" }, [
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M4 9.5 5.6 4.5h12.8L20 9.5",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.7",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }),
                  createVNode("path", {
                    d: "M4 9.5h16v9.2a1.3 1.3 0 0 1-1.3 1.3H5.3A1.3 1.3 0 0 1 4 18.7z",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.7"
                  }),
                  createVNode("path", {
                    d: "M9.5 20v-5.6h5V20",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.7"
                  })
                ]))
              ]),
              createVNode("span", { class: "hd-top__droptxt" }, [
                createVNode("em", null, "\u5546\u5BB6\u5165\u9A7B"),
                createVNode("i", null, "\u63D0\u4EA4\u8D44\u6599\uFF0C\u5F00\u901A\u4F9B\u5E94\u5546\u8D26\u53F7")
              ])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<a class="hd-top__dropitem" href="/merchant/#/login" target="_blank" data-v-c767753e><b class="hd-top__dropico" data-v-c767753e><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.7" data-v-c767753e></rect><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-c767753e></path></svg></b><span class="hd-top__droptxt" data-v-c767753e><em data-v-c767753e>\u4F9B\u5E94\u5546\u767B\u5F55</em><i data-v-c767753e>\u8FDB\u5165\u4F9B\u5E94\u5546\u4E2D\u5FC3\u540E\u53F0</i></span></a></div></div></li></ul></div></div>`);
      if (__props.variant === "index") {
        _push(`<header class="header-area hd" data-v-c767753e><div class="hd__bar" data-v-c767753e><div class="container hd__barinner" data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "hd__logo",
          to: "/",
          "aria-label": "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<img alt="\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6"${ssrRenderAttr("src", img("logo.png"))} data-v-c767753e${_scopeId}>`);
            } else {
              return [
                createVNode("img", {
                  alt: "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6",
                  src: img("logo.png")
                }, null, 8, ["src"])
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<div class="hd__search" data-v-c767753e><form class="${ssrRenderClass([{ "is-focus": unref(searchFocus) }, "hd-search"])}" data-v-c767753e><span class="hd-search__ico" aria-hidden="true" data-v-c767753e><svg viewBox="0 0 24 24" data-v-c767753e><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-c767753e></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-c767753e></path></svg></span><input${ssrRenderAttr("value", unref(kw))} class="hd-search__input" id="search-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u540D\u79F0 / \u578B\u53F7 / SKU / \u66FF\u4EE3\u578B\u53F7" data-v-c767753e><button class="hd-search__btn" type="submit" aria-label="\u641C\u7D22" data-v-c767753e><svg viewBox="0 0 24 24" data-v-c767753e><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="2.2" data-v-c767753e></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" data-v-c767753e></path></svg><span data-v-c767753e>\u641C\u7D22</span></button></form>`);
        if (unref(hotPills).length) {
          _push(`<div class="hd-hot" data-v-c767753e><span class="hd-hot__label" data-v-c767753e><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-c767753e></path></svg> \u70ED\u95E8 </span><!--[-->`);
          ssrRenderList(unref(hotPills), (h) => {
            _push(ssrRenderComponent(_component_NuxtLink, {
              key: h.id,
              class: "hd-hot__pill",
              to: h.to,
              target: "_blank"
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(h.word)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(h.word), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
          });
          _push(`<!--]--></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="hd__actions" data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "hd-ghost",
          to: "/bom"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e${_scopeId}><path d="M12 15.5V4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-c767753e${_scopeId}></path><path d="m7.5 8.5 4.5-4.5 4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-c767753e${_scopeId}></path><path d="M4.5 15v3.2A1.8 1.8 0 0 0 6.3 20h11.4a1.8 1.8 0 0 0 1.8-1.8V15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-c767753e${_scopeId}></path></svg><span data-v-c767753e${_scopeId}>\u4E0A\u4F20 BOM</span>`);
            } else {
              return [
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M12 15.5V4",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round"
                  }),
                  createVNode("path", {
                    d: "m7.5 8.5 4.5-4.5 4.5 4.5",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }),
                  createVNode("path", {
                    d: "M4.5 15v3.2A1.8 1.8 0 0 0 6.3 20h11.4a1.8 1.8 0 0 0 1.8-1.8V15",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round"
                  })
                ])),
                createVNode("span", null, "\u4E0A\u4F20 BOM")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<div class="hd-cart cartbox" data-v-c767753e><button class="hd-ghost hd-ghost--cart" type="button" data-v-c767753e><span class="hd-cart__ico" data-v-c767753e><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-c767753e></path><circle cx="10" cy="20" r="1.5" fill="currentColor" data-v-c767753e></circle><circle cx="17.5" cy="20" r="1.5" fill="currentColor" data-v-c767753e></circle></svg><span class="hd-cart__badge" style="${ssrRenderStyle(unref(cartCount) > 0 ? null : { display: "none" })}" data-v-c767753e>${ssrInterpolate(unref(cartCount))}</span></span><span data-v-c767753e>\u8D2D\u7269\u8F66</span></button><div class="${ssrRenderClass([{ active: unref(cartOpen) }, "cart-preview"])}" data-v-c767753e>`);
        if (unref(cartList).length) {
          _push(`<!--[--><header class="cp-head" data-v-c767753e><h3 data-v-c767753e>\u8D2D\u7269\u8F66<span class="cp-head__cnt" data-v-c767753e>${ssrInterpolate(unref(cartCount))} \u4EF6</span></h3>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "cp-head__more",
            to: "/cart"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u67E5\u770B\u5168\u90E8`);
              } else {
                return [
                  createTextVNode("\u67E5\u770B\u5168\u90E8")
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`</header><ul class="cp-list" data-v-c767753e><!--[-->`);
          ssrRenderList(unref(cartList), (c) => {
            _push(`<li class="cp-item" data-v-c767753e>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "cp-item__pic",
              to: `/goods/${c.goods_id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  if (cpImg(c)) {
                    _push2(`<img${ssrRenderAttr("src", cpImg(c))}${ssrRenderAttr("alt", c.title)} data-v-c767753e${_scopeId}>`);
                  } else {
                    _push2(`<span class="cp-item__ph" data-v-c767753e${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-c767753e${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-c767753e${_scopeId}></path></svg></span>`);
                  }
                } else {
                  return [
                    cpImg(c) ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: cpImg(c),
                      alt: c.title,
                      onError: ($event) => cpFail(c.id)
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "cp-item__ph"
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
                          "stroke-width": "1.5"
                        }),
                        createVNode("path", {
                          d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "1.5",
                          "stroke-linecap": "round"
                        })
                      ]))
                    ]))
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`<div class="cp-item__info" data-v-c767753e>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "cp-item__name",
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
            _push(`<span class="cp-item__sku sku" data-v-c767753e>${ssrInterpolate(c.sku || "\u2014")}</span></div><div class="cp-item__right" data-v-c767753e><span class="cp-item__price" data-v-c767753e><i data-v-c767753e>\xA5</i>${ssrInterpolate(unref(money)(c.price))}</span><span class="cp-item__num num" data-v-c767753e>\xD7 ${ssrInterpolate(c.goods_num)}</span></div><button class="cp-item__del" type="button" title="\u5220\u9664" data-v-c767753e><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e><path d="M5 7h14M10 7V5.4A1.4 1.4 0 0 1 11.4 4h1.2A1.4 1.4 0 0 1 14 5.4V7M7.5 7l.8 11.2A1.6 1.6 0 0 0 9.9 19.7h4.2a1.6 1.6 0 0 0 1.6-1.5L16.5 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-c767753e></path></svg></button></li>`);
          });
          _push(`<!--]--></ul><footer class="cp-foot" data-v-c767753e><span class="cp-foot__label" data-v-c767753e>\u5408\u8BA1</span><span class="cp-foot__amount num" data-v-c767753e><i data-v-c767753e>\xA5</i>${ssrInterpolate(unref(money)(unref(cartAmount)))}</span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "cp-foot__btn",
            to: "/cart"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u53BB\u7ED3\u7B97`);
              } else {
                return [
                  createTextVNode("\u53BB\u7ED3\u7B97")
                ];
              }
            }),
            _: 1
          }, _parent));
          _push(`</footer><!--]-->`);
        } else {
          _push(`<div class="cp-empty" data-v-c767753e><span class="cp-empty__ico" data-v-c767753e><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e><path d="M3 4h2.2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 7H6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" data-v-c767753e></path><circle cx="10" cy="20" r="1.4" fill="currentColor" data-v-c767753e></circle><circle cx="17.5" cy="20" r="1.4" fill="currentColor" data-v-c767753e></circle></svg></span><p data-v-c767753e>\u8D2D\u7269\u8F66\u4E2D\u8FD8\u6CA1\u6709\u5546\u54C1</p>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "cp-empty__btn",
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
          _push(`</div>`);
        }
        _push(`</div></div></div></div></div><nav class="hd__nav" data-v-c767753e><div class="container hd__navinner" data-v-c767753e><ul class="hd-nav" data-v-c767753e><li data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "hd-cats",
          to: "/cate/cates"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<svg class="hd-cats__burger" viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e${_scopeId}><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-c767753e${_scopeId}></path></svg><span data-v-c767753e${_scopeId}>\u5168\u90E8\u4EA7\u54C1\u5206\u7C7B</span>`);
            } else {
              return [
                (openBlock(), createBlock("svg", {
                  class: "hd-cats__burger",
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M4 7h16M4 12h16M4 17h16",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.9",
                    "stroke-linecap": "round"
                  })
                ])),
                createVNode("span", null, "\u5168\u90E8\u4EA7\u54C1\u5206\u7C7B")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</li><!--[-->`);
        ssrRenderList(navItems, (n) => {
          _push(`<li data-v-c767753e>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: ["hd-nav__link", { "is-active": isActive(n) }],
            to: n.to
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (n.hot) {
                  _push2(`<!--[--><svg class="hd-nav__flame" viewBox="0 0 24 24" aria-hidden="true" data-v-c767753e${_scopeId}><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-c767753e${_scopeId}></path></svg><em class="hd-nav__hot" data-v-c767753e${_scopeId}>${ssrInterpolate(n.label)}</em><!--]-->`);
                } else {
                  _push2(`<!--[-->${ssrInterpolate(n.label)}<!--]-->`);
                }
              } else {
                return [
                  n.hot ? (openBlock(), createBlock(Fragment, { key: 0 }, [
                    (openBlock(), createBlock("svg", {
                      class: "hd-nav__flame",
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.7",
                        "stroke-linejoin": "round"
                      })
                    ])),
                    createVNode("em", { class: "hd-nav__hot" }, toDisplayString(n.label), 1)
                  ], 64)) : (openBlock(), createBlock(Fragment, { key: 1 }, [
                    createTextVNode(toDisplayString(n.label), 1)
                  ], 64))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--><li data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["hd-nav__link", { "is-active": isActive({ to: "/journal" }) }],
          to: "/journal"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u884C\u4E1A\u671F\u520A`);
            } else {
              return [
                createTextVNode("\u884C\u4E1A\u671F\u520A")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</li><li data-v-c767753e>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["hd-nav__link", { "is-active": isActive({ to: "/store" }) }],
          to: "/store"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u54C1\u724C\u4E13\u533A`);
            } else {
              return [
                createTextVNode("\u54C1\u724C\u4E13\u533A")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</li></ul></div></nav></header>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--]-->`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AppHeader.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-c767753e"]]);
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "AppFooter",
  __ssrInlineRender: true,
  setup(__props) {
    const { loggedIn, user } = useAuth();
    const { config, cus, links, footlist, adv, conf } = useSite();
    const year = (/* @__PURE__ */ new Date()).getFullYear();
    const sidebarOpen = ref(false);
    const qrShow = ref(0);
    const img = (n) => `/statics/home/default/image/${n}`;
    const qrList = computed(() => cus.value.filter((c) => [2, 3].includes(Number(c.type))));
    const isStaff = computed(() => {
      var _a;
      return [1, 2].includes(Number(((_a = user.value) == null ? void 0 : _a.group_id) || 0));
    });
    const posterCount = computed(() => {
      var _a, _b;
      return Number(((_a = config.value) == null ? void 0 : _a.posterCount) || ((_b = user.value) == null ? void 0 : _b.poster_count) || 0);
    });
    const type2Cart = computed(() => {
      var _a;
      return Number(((_a = config.value) == null ? void 0 : _a.type2Cart) || 0);
    });
    const promises = [
      {
        text: "\u54C1\u79CD\u9F50\u5168\uFF0C\u8D2D\u7269\u8F7B\u677E",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
      },
      {
        text: "\u591A\u4ED3\u76F4\u53D1\uFF0C\u6781\u901F\u914D\u9001",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 7.5h10v8h-10z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12.5 10.5h4l3 3v2h-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="16.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
      },
      {
        text: "\u6B63\u54C1\u884C\u8D27\uFF0C\u7CBE\u81F4\u670D\u52A1",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      },
      {
        text: "\u5929\u5929\u4F4E\u4EF7\uFF0C\u7545\u9009\u65E0\u5FE7",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3H4.6a1.6 1.6 0 0 0-1.6 1.6V11l9.4 9.4a1.6 1.6 0 0 0 2.3 0l6.5-6.5a1.6 1.6 0 0 0 0-2.3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="7.6" cy="7.6" r="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
      }
    ];
    const footColumns = computed(() => (footlist.value || []).slice(0, 4));
    const telText = computed(() => {
      var _a;
      return String(((_a = conf.value) == null ? void 0 : _a.tel) || "").trim();
    });
    const telLink = computed(() => `tel:${telText.value.replace(/[^\d+]/g, "")}`);
    const emailText = computed(() => {
      var _a;
      return String(((_a = conf.value) == null ? void 0 : _a.email) || "").trim();
    });
    const addressText = computed(() => {
      var _a;
      return String(((_a = conf.value) == null ? void 0 : _a.address) || "").trim();
    });
    const qrPic = computed(() => {
      var _a;
      const wx = (cus.value || []).find((c) => Number(c.type) === 2 && String(c.img || "").trim());
      if (wx) return wx.img;
      const a = (_a = adv.value) == null ? void 0 : _a[5];
      return a && Number(a.status) === 1 ? a.pic_url : "";
    });
    const qrName = computed(() => {
      const wx = (cus.value || []).find((c) => Number(c.type) === 2 && String(c.img || "").trim());
      return (wx == null ? void 0 : wx.name) || "";
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0$1;
      const _component_font = resolveComponent("font");
      _push(`<!--[--><div class="ft-dock" data-v-516ce8b1>`);
      if (unref(loggedIn)) {
        _push(`<!--[-->`);
        if (unref(isStaff)) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ft-item",
            to: "/poster",
            title: "\u6211\u7684\u6D77\u62A5"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="ft-item__ico" data-v-516ce8b1${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1${_scopeId}><rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1${_scopeId}></rect><circle cx="9" cy="10" r="1.6" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1${_scopeId}></circle><path d="m4.5 17 4.6-4.2 3.4 3 3-2.6 4 3.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-516ce8b1${_scopeId}></path></svg></span><span class="ft-item__txt" data-v-516ce8b1${_scopeId}>\u6D77\u62A5</span><span class="ft-item__badge" style="${ssrRenderStyle(unref(posterCount) > 0 ? null : { display: "none" })}" data-v-516ce8b1${_scopeId}>`);
                _push2(ssrRenderComponent(_component_font, { id: "postercount" }, {
                  default: withCtx((_2, _push3, _parent3, _scopeId2) => {
                    if (_push3) {
                      _push3(`${ssrInterpolate(unref(posterCount))}`);
                    } else {
                      return [
                        createTextVNode(toDisplayString(unref(posterCount)), 1)
                      ];
                    }
                  }),
                  _: 1
                }, _parent2, _scopeId));
                _push2(`</span>`);
              } else {
                return [
                  createVNode("span", { class: "ft-item__ico" }, [
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("rect", {
                        x: "3.5",
                        y: "4.5",
                        width: "17",
                        height: "15",
                        rx: "2",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.6"
                      }),
                      createVNode("circle", {
                        cx: "9",
                        cy: "10",
                        r: "1.6",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.6"
                      }),
                      createVNode("path", {
                        d: "m4.5 17 4.6-4.2 3.4 3 3-2.6 4 3.8",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.6",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      })
                    ]))
                  ]),
                  createVNode("span", { class: "ft-item__txt" }, "\u6D77\u62A5"),
                  withDirectives(createVNode("span", { class: "ft-item__badge" }, [
                    createVNode(_component_font, { id: "postercount" }, {
                      default: withCtx(() => [
                        createTextVNode(toDisplayString(unref(posterCount)), 1)
                      ]),
                      _: 1
                    })
                  ], 512), [
                    [vShow, unref(posterCount) > 0]
                  ])
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<!---->`);
        }
        if (unref(isStaff)) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ft-item",
            to: "/cart?type=2",
            title: "\u4FE1\u606F\u5355"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="ft-item__ico" data-v-516ce8b1${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1${_scopeId}><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-516ce8b1${_scopeId}></path><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-516ce8b1${_scopeId}></path></svg></span><span class="ft-item__txt" data-v-516ce8b1${_scopeId}>\u4FE1\u606F\u5355</span><span class="ft-item__badge" style="${ssrRenderStyle(unref(type2Cart) > 0 ? null : { display: "none" })}" data-v-516ce8b1${_scopeId}>`);
                _push2(ssrRenderComponent(_component_font, { id: "cartType2Count" }, {
                  default: withCtx((_2, _push3, _parent3, _scopeId2) => {
                    if (_push3) {
                      _push3(`${ssrInterpolate(unref(type2Cart))}`);
                    } else {
                      return [
                        createTextVNode(toDisplayString(unref(type2Cart)), 1)
                      ];
                    }
                  }),
                  _: 1
                }, _parent2, _scopeId));
                _push2(`</span>`);
              } else {
                return [
                  createVNode("span", { class: "ft-item__ico" }, [
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M6.5 3.5h8l4 4v13h-12z",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.6",
                        "stroke-linejoin": "round"
                      }),
                      createVNode("path", {
                        d: "M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.6",
                        "stroke-linecap": "round"
                      })
                    ]))
                  ]),
                  createVNode("span", { class: "ft-item__txt" }, "\u4FE1\u606F\u5355"),
                  withDirectives(createVNode("span", { class: "ft-item__badge" }, [
                    createVNode(_component_font, { id: "cartType2Count" }, {
                      default: withCtx(() => [
                        createTextVNode(toDisplayString(unref(type2Cart)), 1)
                      ]),
                      _: 1
                    })
                  ], 512), [
                    [vShow, unref(type2Cart) > 0]
                  ])
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<!---->`);
        }
        _push(`<!--]-->`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button class="${ssrRenderClass([{ "is-on": unref(sidebarOpen) }, "ft-item"])}" type="button" title="\u5728\u7EBF\u5BA2\u670D" data-v-516ce8b1><span class="ft-item__ico" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M4.5 13v-1.2a7.5 7.5 0 0 1 15 0V13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-516ce8b1></path><rect x="3" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1></rect><rect x="17.6" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1></rect><path d="M19.3 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-516ce8b1></path></svg></span><span class="ft-item__txt" data-v-516ce8b1>\u5BA2\u670D</span></button><button class="ft-item" type="button" title="\u56DE\u5230\u9876\u90E8" data-v-516ce8b1><span class="ft-item__ico" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M12 19.5V5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-516ce8b1></path><path d="m6 10.5 6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-516ce8b1></path></svg></span><span class="ft-item__txt" data-v-516ce8b1>\u9876\u90E8</span></button></div><div class="${ssrRenderClass([{ show: unref(sidebarOpen) }, "ft-side"])}" data-v-516ce8b1><div class="ft-side__hd" data-v-516ce8b1><h3 data-v-516ce8b1>\u5FEB\u6377\u670D\u52A1</h3><button class="ft-side__close" type="button" aria-label="\u5173\u95ED" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-516ce8b1></path></svg></button></div><div class="ft-side__body" data-v-516ce8b1><a class="ft-svc" href="/addons/chat/index.index/index" target="_blank" rel="noopener" data-v-516ce8b1><span class="ft-svc__ico ft-svc__ico--chat" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M20 15.5a2 2 0 0 1-2 2H8l-4 3V5.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-516ce8b1></path><path d="M8.5 9h7M8.5 12.5h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-516ce8b1></path></svg></span><span class="ft-svc__info" data-v-516ce8b1><span class="ft-svc__ttl" data-v-516ce8b1>\u5728\u7EBF\u5BA2\u670D</span><span class="ft-svc__desc" data-v-516ce8b1>\u70B9\u51FB\u5F00\u59CB\u5728\u7EBF\u54A8\u8BE2</span></span><span class="ft-svc__arrow" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-516ce8b1></path></svg></span></a><!--[-->`);
      ssrRenderList(unref(cus), (c) => {
        _push(`<!--[-->`);
        if (Number(c.type) === 1) {
          _push(`<div class="ft-svc" data-v-516ce8b1><span class="ft-svc__ico ft-svc__ico--chat" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M20 15.5a2 2 0 0 1-2 2H8l-4 3V5.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-516ce8b1></path><path d="M8.5 9h7M8.5 12.5h4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-516ce8b1></path></svg></span><span class="ft-svc__info" data-v-516ce8b1><span class="ft-svc__ttl" data-v-516ce8b1>${ssrInterpolate(c.name)}</span><span class="ft-svc__desc" data-v-516ce8b1>\u70B9\u51FB\u5F00\u59CB\u5728\u7EBF\u54A8\u8BE2</span></span></div>`);
        } else if (Number(c.type) === 2) {
          _push(`<button class="ft-svc" type="button" data-v-516ce8b1><span class="ft-svc__ico ft-svc__ico--wx" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M9.3 4C5.3 4 2 6.7 2 10c0 1.9 1.1 3.6 2.9 4.7l-.7 2.2 2.5-1.3c.7.2 1.5.3 2.3.3h.5a5.3 5.3 0 0 1-.2-1.3c0-3 3-5.5 6.6-5.5h.5C15.7 6.4 12.8 4 9.3 4Zm-2.5 3.4a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Zm5 0a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-516ce8b1></path><path d="M22 15.1c0-2.8-2.8-5-6.2-5s-6.2 2.2-6.2 5 2.8 5 6.2 5c.7 0 1.4-.1 2-.3l2.1 1.1-.6-1.8c1.6-1 2.7-2.4 2.7-4Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-516ce8b1></path></svg></span><span class="ft-svc__info" data-v-516ce8b1><span class="ft-svc__ttl" data-v-516ce8b1>${ssrInterpolate(c.name)}</span><span class="ft-svc__desc" data-v-516ce8b1>\u626B\u7801\u6DFB\u52A0\u5FAE\u4FE1</span></span><span class="ft-svc__arrow" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-516ce8b1></path></svg></span></button>`);
        } else if (Number(c.type) === 3) {
          _push(`<button class="ft-svc" type="button" data-v-516ce8b1><span class="ft-svc__ico ft-svc__ico--qq" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M12 3.5c3.3 0 5.6 2.3 5.6 5.6 0 1.4.3 2 .9 3 .7 1.2 1.3 2.1 1.3 3.3 0 1.2-.7 1.8-1.6 1.8-.7 0-1.2-.3-1.6-.8-.4 1.1-1.4 2-2.6 2.4l.6 1.2h-5.2l.6-1.2c-1.2-.4-2.2-1.3-2.6-2.4-.4.5-.9.8-1.6.8-.9 0-1.6-.6-1.6-1.8 0-1.2.6-2.1 1.3-3.3.6-1 .9-1.6.9-3 0-3.3 2.3-5.6 5.6-5.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-516ce8b1></path></svg></span><span class="ft-svc__info" data-v-516ce8b1><span class="ft-svc__ttl" data-v-516ce8b1>${ssrInterpolate(c.name)}</span><span class="ft-svc__desc" data-v-516ce8b1>\u70B9\u51FB\u8054\u7CFB QQ \u5BA2\u670D</span></span><span class="ft-svc__arrow" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-516ce8b1></path></svg></span></button>`);
        } else if (Number(c.type) === 4) {
          _push(`<a class="ft-svc"${ssrRenderAttr("href", `tel:${c.url}`)} data-v-516ce8b1><span class="ft-svc__ico ft-svc__ico--tel" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M5.5 4h3l1.6 4-2 1.4a12 12 0 0 0 6.5 6.5l1.4-2 4 1.6v3a1.5 1.5 0 0 1-1.6 1.5C11.6 19.4 4.6 12.4 4 6.6A1.5 1.5 0 0 1 5.5 4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-516ce8b1></path></svg></span><span class="ft-svc__info" data-v-516ce8b1><span class="ft-svc__ttl" data-v-516ce8b1>${ssrInterpolate(c.name)}</span><span class="ft-svc__desc" data-v-516ce8b1>${ssrInterpolate(c.url)}</span></span></a>`);
        } else if (Number(c.type) === 5) {
          _push(`<a class="ft-svc"${ssrRenderAttr("href", `mailto:${c.url}`)} data-v-516ce8b1><span class="ft-svc__ico ft-svc__ico--mail" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.7" data-v-516ce8b1></rect><path d="m3.6 6.6 8.4 6.2 8.4-6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-516ce8b1></path></svg></span><span class="ft-svc__info" data-v-516ce8b1><span class="ft-svc__ttl" data-v-516ce8b1>${ssrInterpolate(c.name)}</span><span class="ft-svc__desc" data-v-516ce8b1>${ssrInterpolate(c.url)}</span></span></a>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--]-->`);
      });
      _push(`<!--]--></div><div class="ft-side__ft" data-v-516ce8b1>\u5DE5\u4F5C\u65F6\u95F4\uFF1A\u5468\u4E00\u81F3\u5468\u516D 8:30-18:00</div></div>`);
      if (unref(qrShow)) {
        _push(`<div class="ft-qr-mask" data-v-516ce8b1></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--[-->`);
      ssrRenderList(unref(qrList), (c) => {
        _push(`<div class="ft-qr" style="${ssrRenderStyle({ display: unref(qrShow) === c.id ? "block" : "none" })}" data-v-516ce8b1><button class="ft-qr__close" type="button" aria-label="\u5173\u95ED" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-516ce8b1></path></svg></button><h4 class="ft-qr__ttl" data-v-516ce8b1>${ssrInterpolate(Number(c.type) === 2 ? "\u5FAE\u4FE1\u5BA2\u670D" : "QQ \u5BA2\u670D")}</h4><div class="ft-qr__box" data-v-516ce8b1><img${ssrRenderAttr("src", c.img)}${ssrRenderAttr("alt", c.name)} data-v-516ce8b1></div><p class="ft-qr__tip" data-v-516ce8b1>${ssrInterpolate(Number(c.type) === 2 ? "\u626B\u7801\u6DFB\u52A0\u5FAE\u4FE1\u5BA2\u670D" : "\u626B\u7801\u6DFB\u52A0 QQ \u5BA2\u670D")}</p>`);
        if (Number(c.type) === 3 && c.url) {
          _push(`<p class="ft-qr__sub" data-v-516ce8b1>\u6216\u76F4\u63A5\u6DFB\u52A0 QQ\uFF1A${ssrInterpolate(c.url)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      });
      _push(`<!--]--><div class="clear" data-v-516ce8b1></div><footer class="dk-foot" data-v-516ce8b1><div class="dk-foot__band" data-v-516ce8b1><div class="container dk-band" data-v-516ce8b1><!--[-->`);
      ssrRenderList(promises, (s) => {
        var _a;
        _push(`<span class="dk-band__item" data-v-516ce8b1><span class="dk-band__ico" data-v-516ce8b1>${(_a = s.icon) != null ? _a : ""}</span><em class="dk-band__text" data-v-516ce8b1>${ssrInterpolate(s.text)}</em></span>`);
      });
      _push(`<!--]--></div></div><div class="container dk-foot__main" data-v-516ce8b1><div class="dk-foot__grid" data-v-516ce8b1><div class="dk-brand" data-v-516ce8b1>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/",
        class: "dk-brand__logo",
        "aria-label": "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<img${ssrRenderAttr("src", img("logo.png"))} alt="\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" data-v-516ce8b1${_scopeId}>`);
          } else {
            return [
              createVNode("img", {
                src: img("logo.png"),
                alt: "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6"
              }, null, 8, ["src"])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<p class="dk-brand__slogan" data-v-516ce8b1>\u5168\u7403\u8FDE\u63A5\u5668\u73B0\u8D27\u6781\u901F\u4EA4\u4ED8</p><a class="dk-brand__tel"${ssrRenderAttr("href", unref(telLink))} data-v-516ce8b1>${ssrInterpolate(unref(telText))}</a><p class="dk-brand__telcap" data-v-516ce8b1>\u5168\u56FD\u670D\u52A1\u70ED\u7EBF</p><ul class="dk-brand__meta" data-v-516ce8b1><li data-v-516ce8b1><span class="dk-brand__ico" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1></circle><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-516ce8b1></path></svg></span><span class="dk-brand__label" data-v-516ce8b1>\u5DE5\u4F5C\u65F6\u95F4</span><span class="dk-brand__val" data-v-516ce8b1>\u5468\u4E00\u81F3\u5468\u516D 8:30-18:00</span></li><li data-v-516ce8b1><span class="dk-brand__ico" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1></rect><path d="m3.6 6.6 8.4 6.2 8.4-6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-516ce8b1></path></svg></span><span class="dk-brand__label" data-v-516ce8b1>\u90AE\u7BB1</span><a class="dk-brand__val dk-brand__val--link"${ssrRenderAttr("href", `mailto:${unref(emailText)}`)} data-v-516ce8b1>${ssrInterpolate(unref(emailText))}</a></li><li data-v-516ce8b1><span class="dk-brand__ico" data-v-516ce8b1><svg viewBox="0 0 24 24" aria-hidden="true" data-v-516ce8b1><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-516ce8b1></path><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6" data-v-516ce8b1></circle></svg></span><span class="dk-brand__label" data-v-516ce8b1>\u5730\u5740</span><span class="dk-brand__val" data-v-516ce8b1>${ssrInterpolate(unref(addressText))}</span></li></ul></div><!--[-->`);
      ssrRenderList(unref(footColumns), (ft) => {
        _push(`<nav class="dk-links" data-v-516ce8b1><h3 class="dk-links__title" data-v-516ce8b1>${ssrInterpolate(ft.name)}</h3><ul class="dk-links__list" data-v-516ce8b1><!--[-->`);
        ssrRenderList(ft.list, (fts) => {
          _push(`<li data-v-516ce8b1>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/article/${fts.id}`,
            title: fts.title,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(fts.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(fts.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul></nav>`);
      });
      _push(`<!--]--><div class="dk-qr" data-v-516ce8b1><div class="dk-qr__box" data-v-516ce8b1>`);
      if (unref(qrPic)) {
        _push(`<img${ssrRenderAttr("src", unref(qrPic))}${ssrRenderAttr("alt", unref(qrName) || "\u4E13\u5C5E\u5BA2\u670D\u4E8C\u7EF4\u7801")} loading="lazy" data-v-516ce8b1>`);
      } else {
        _push(`<span class="dk-qr__ph" data-v-516ce8b1>\u6682\u65E0\u4E8C\u7EF4\u7801</span>`);
      }
      if (unref(qrPic)) {
        _push(`<span class="dk-qr__wechat" aria-hidden="true" data-v-516ce8b1><svg viewBox="0 0 32 32" data-v-516ce8b1><path fill="currentColor" d="M12.4 5C7.2 5 3 8.4 3 12.6c0 2.4 1.4 4.5 3.6 5.9l-.9 2.7 3.1-1.6c.9.3 1.9.4 2.9.4h.6a6.6 6.6 0 0 1-.2-1.6c0-3.8 3.7-6.9 8.3-6.9h.6C20.3 8 16.7 5 12.4 5Zm-3.1 4.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm6.2 0a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z" data-v-516ce8b1></path><path fill="currentColor" d="M29 19.1c0-3.5-3.5-6.3-7.8-6.3s-7.8 2.8-7.8 6.3 3.5 6.3 7.8 6.3c.9 0 1.7-.1 2.5-.3l2.6 1.4-.7-2.3c1.9-1.2 3.4-3 3.4-5.1Zm-10.4-1a.9.9 0 1 1 0-1.9.9.9 0 0 1 0 1.9Zm5.2 0a.9.9 0 1 1 0-1.9.9.9 0 0 1 0 1.9Z" data-v-516ce8b1></path></svg></span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div><p class="dk-qr__tip" data-v-516ce8b1>\u626B\u7801\u6DFB\u52A0\u4E13\u5C5E\u5BA2\u670D</p><p class="dk-qr__sub" data-v-516ce8b1>\u4E00\u5BF9\u4E00\u9009\u578B \xB7 \u73B0\u8D27\u62A5\u4EF7</p></div></div></div><div class="dk-foot__bottom" data-v-516ce8b1><div class="container" data-v-516ce8b1>`);
      if (unref(links).length) {
        _push(`<div class="dk-friend" data-v-516ce8b1><span class="dk-friend__label" data-v-516ce8b1>\u53CB\u60C5\u94FE\u63A5</span><!--[-->`);
        ssrRenderList(unref(links), (l) => {
          _push(`<a${ssrRenderAttr("href", l.url)}${ssrRenderAttr("target", Number(l.target) === 1 ? "_blank" : "_self")} rel="noopener" data-v-516ce8b1>${ssrInterpolate(l.name)}</a>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="dk-legal" data-v-516ce8b1><p class="dk-legal__copy" data-v-516ce8b1><span data-v-516ce8b1>Copyright \xA9 ${ssrInterpolate(unref(year))} ${ssrInterpolate(unref(conf).website_title || "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6")}</span>`);
      if (unref(conf).icp_no) {
        _push(`<a href="http://beian.miit.gov.cn" target="_blank" rel="noopener" data-v-516ce8b1>${ssrInterpolate(unref(conf).icp_no)}</a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</p><div class="dk-cert" data-v-516ce8b1><!--[-->`);
      ssrRenderList(["1.png", "2.png", "3.png", "4.png"], (n) => {
        _push(`<img${ssrRenderAttr("src", img(n))} alt="\u8D44\u8D28\u8BA4\u8BC1" loading="lazy" data-v-516ce8b1>`);
      });
      _push(`<!--]--></div></div></div></div></footer><!--]-->`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AppFooter.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-516ce8b1"]]);
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "default",
  __ssrInlineRender: true,
  setup(__props) {
    const route = useRoute();
    const headerVariant = computed(() => route.path.startsWith("/user") ? "user" : "index");
    return (_ctx, _push, _parent, _attrs) => {
      const _component_AppHeader = __nuxt_component_0;
      const _component_AppFooter = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "site" }, _attrs))}>`);
      _push(ssrRenderComponent(_component_AppHeader, { variant: unref(headerVariant) }, null, _parent));
      _push(`<main class="site-main">`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</main>`);
      _push(ssrRenderComponent(_component_AppFooter, null, null, _parent));
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("layouts/default.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=default-BNzXD_eX.mjs.map
