import { e as _export_sfc, d as useHead, a as useAuth, c as apiGet, _ as __nuxt_component_0, m as money } from './server.mjs';
import { defineComponent, ref, withAsyncContext, computed, mergeProps, unref, withCtx, createTextVNode, createVNode, toDisplayString, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrInterpolate, ssrRenderComponent, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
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
    var _a;
    let __temp, __restore;
    usePageCss("user");
    useHead({ title: "\u4E2A\u4EBA\u4E2D\u5FC3 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const { user, fetchUser } = useAuth();
    const data = ref(null);
    try {
      data.value = ([__temp, __restore] = withAsyncContext(() => apiGet("/api/user/index")), __temp = await __temp, __restore(), __temp);
      if ((_a = data.value) == null ? void 0 : _a.userInfo) user.value = data.value.userInfo;
    } catch {
      [__temp, __restore] = withAsyncContext(() => fetchUser()), await __temp, __restore();
    }
    const info = computed(() => {
      var _a2;
      return ((_a2 = data.value) == null ? void 0 : _a2.userInfo) || user.value || {};
    });
    const nickname = computed(() => info.value.nickname || info.value.phone || "\u4F1A\u5458");
    const avatar = computed(() => info.value.avatar || "/statics/home/default/image/avatar.jpeg");
    const group = computed(() => {
      var _a2;
      return ((_a2 = data.value) == null ? void 0 : _a2.group) || "\u666E\u901A\u4F1A\u5458";
    });
    const levelText = computed(() => {
      const v = Number(info.value.vip_level || 0);
      return v > 0 ? `VIP ${v}` : "\u666E\u901A\u7528\u6237";
    });
    const sellerId = computed(() => info.value.seller_id || 0);
    const pvlist = computed(() => {
      var _a2;
      return ((_a2 = data.value) == null ? void 0 : _a2.pvlist) || [];
    });
    const showPhone = ref(false);
    const phoneText = computed(() => {
      const p = String(info.value.phone || "");
      if (!p) return "\u2014";
      if (showPhone.value) return p;
      return p.length >= 7 ? `${p.slice(0, 3)}****${p.slice(-4)}` : p;
    });
    const orderBar = computed(() => {
      var _a2;
      return ((_a2 = data.value) == null ? void 0 : _a2.orderBar) || {};
    });
    const orderStats = computed(() => [
      { key: "unPaid", label: "\u5F85\u4ED8\u6B3E", count: Number(orderBar.value.unPaid || 0), to: "/user/order", icon: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>' },
      { key: "unExpress", label: "\u5F85\u53D1\u8D27", count: Number(orderBar.value.unExpress || 0), to: "/user/order", icon: '<svg viewBox="0 0 24 24"><path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' },
      { key: "unReceive", label: "\u5F85\u6536\u8D27", count: Number(orderBar.value.unReceive || 0), to: "/user/order", icon: '<svg viewBox="0 0 24 24"><path d="M2.5 7.5h11v9h-11z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M13.5 11h4l3 3v2.5h-7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6.5" cy="18.4" r="1.7" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="17" cy="18.4" r="1.7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>' },
      { key: "unAppraise", label: "\u5F85\u8BC4\u4EF7", count: Number(orderBar.value.unAppraise || 0), to: "/user/order", icon: '<svg viewBox="0 0 24 24"><path d="M12 4.2 14.3 9l5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.7 9.7 9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' },
      { key: "refund", label: "\u9000\u6B3E/\u552E\u540E", count: Number(orderBar.value.refund || 0), to: "/user/afterOrder", icon: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M20 4.5V9h-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' }
    ]);
    const orderNum = computed(() => {
      var _a2;
      return Number(((_a2 = data.value) == null ? void 0 : _a2.orderNum) || 0);
    });
    const collectNum = computed(() => {
      var _a2;
      return Number(((_a2 = data.value) == null ? void 0 : _a2.userCollection) || 0);
    });
    const couponNum = computed(() => Number(info.value.couponNum || 0));
    const quickCards = computed(() => [
      {
        to: "/user/personal",
        title: "\u5B89\u5168\u8BBE\u7F6E",
        desc: "\u4FEE\u6539\u5BC6\u7801 \xB7 \u7ED1\u5B9A\u624B\u673A",
        tone: "blue",
        icon: '<svg viewBox="0 0 24 24"><path d="M12 3.4 19.5 6v6.1c0 4.4-3.1 7.5-7.5 8.5-4.4-1-7.5-4.1-7.5-8.5V6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.3 12.2l2 2 3.5-3.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      },
      {
        to: "/user/order",
        title: "\u6211\u7684\u8BA2\u5355",
        desc: orderNum.value > 0 ? `\u5171 ${orderNum.value} \u7B14\u8BA2\u5355` : "\u67E5\u770B\u6240\u6709\u8BA2\u5355",
        tone: "orange",
        icon: '<svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 3.5h6v3H9z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 11h7M8.5 14.5h7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
      },
      {
        to: "/user/collect",
        title: "\u6211\u7684\u6536\u85CF",
        desc: collectNum.value > 0 ? `\u5DF2\u6536\u85CF ${collectNum.value} \u4EF6` : "\u6536\u85CF\u7684\u5546\u54C1",
        tone: "rose",
        icon: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7 3c0 5-7 9.4-7 9.4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
      },
      {
        to: "/user/coupon",
        title: "\u4F18\u60E0\u5238",
        desc: couponNum.value > 0 ? `${couponNum.value} \u5F20\u53EF\u7528` : "\u6682\u65E0\u53EF\u7528\u5238",
        tone: "green",
        alert: couponNum.value > 0,
        icon: '<svg viewBox="0 0 24 24"><path d="M3 8.5V6.5h18v2a2.5 2.5 0 0 0 0 5v2H3v-2a2.5 2.5 0 0 0 0-5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 8v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2.4" stroke-linecap="round"/></svg>'
      }
    ]);
    const failMap = ref({});
    function picOf(l, i) {
      if (failMap.value[i]) return "";
      return String((l == null ? void 0 : l.pic) || "");
    }
    function markFail(i) {
      failMap.value[i] = true;
    }
    function pvName(l) {
      const n = String((l == null ? void 0 : l.name) || "");
      const s = String((l == null ? void 0 : l.sku) || "");
      if (s && n.endsWith(s)) return n.slice(0, -s.length).trim();
      return n;
    }
    function relTime(v) {
      const s = String(v || "");
      if (!s) return "";
      const t = new Date(s.replace(/-/g, "/")).getTime();
      if (!Number.isFinite(t)) return s.slice(5, 16);
      const diff = Date.now() - t;
      const day = 864e5;
      if (diff < 6e4) return "\u521A\u521A";
      if (diff < 36e5) return `${Math.floor(diff / 6e4)} \u5206\u949F\u524D`;
      if (diff < day) return `${Math.floor(diff / 36e5)} \u5C0F\u65F6\u524D`;
      if (diff < day * 2) return "\u6628\u5929";
      if (diff < day * 30) return `${Math.floor(diff / day)} \u5929\u524D`;
      return s.slice(5, 10);
    }
    return (_ctx, _push, _parent, _attrs) => {
      var _a2;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "main-content" }, _attrs))} data-v-688c3947><div class="content" data-v-688c3947><section class="ud-hero" data-v-688c3947><div class="ud-hero__glow" aria-hidden="true" data-v-688c3947></div><div class="ud-hero__body" data-v-688c3947><div class="ud-hero__id" data-v-688c3947><span class="ud-hero__avatar" data-v-688c3947><img${ssrRenderAttr("src", unref(avatar))}${ssrRenderAttr("alt", unref(nickname))} data-v-688c3947></span><div class="ud-hero__meta" data-v-688c3947><h1 class="ud-hero__name" data-v-688c3947>${ssrInterpolate(unref(nickname))}</h1><div class="ud-hero__tags" data-v-688c3947><span class="ud-tag ud-tag--vip" data-v-688c3947>${ssrInterpolate(unref(levelText))}</span><span class="ud-tag" data-v-688c3947>${ssrInterpolate(unref(group))}</span></div></div></div><div class="ud-hero__acts" data-v-688c3947>`);
      if (unref(sellerId)) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ud-ghost",
          target: "_blank",
          to: `/store/${unref(sellerId)}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u5E97\u94FA\u9996\u9875`);
            } else {
              return [
                createTextVNode("\u5E97\u94FA\u9996\u9875")
              ];
            }
          }),
          _: 1
        }, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(`<a class="ud-ghost" target="_blank" href="/merchant/#/login" data-v-688c3947>\u5546\u6237\u540E\u53F0</a></div></div><dl class="ud-hero__info" data-v-688c3947><div class="ud-info" data-v-688c3947><dt data-v-688c3947>\u624B\u673A\u53F7\u7801</dt><dd data-v-688c3947><span class="num" data-v-688c3947>${ssrInterpolate(unref(phoneText))}</span><button class="ud-eye" type="button"${ssrRenderAttr("title", unref(showPhone) ? "\u9690\u85CF" : "\u663E\u793A")} data-v-688c3947>`);
      if (unref(showPhone)) {
        _push(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-688c3947><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="1.6" data-v-688c3947></path><circle cx="12" cy="12" r="2.9" fill="none" stroke="currentColor" stroke-width="1.6" data-v-688c3947></circle></svg>`);
      } else {
        _push(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-688c3947><path d="M4 4l16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-688c3947></path><path d="M9.6 6.3A9.6 9.6 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.5 4.2M6.4 8.1A17 17 0 0 0 2.5 12S6 18.2 12 18.2c1 0 1.9-.2 2.7-.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-688c3947></path></svg>`);
      }
      _push(`</button></dd></div><div class="ud-info" data-v-688c3947><dt data-v-688c3947>\u4F1A\u5458\u7F16\u53F7</dt><dd class="num" data-v-688c3947>${ssrInterpolate(unref(info).code || "\u2014")}</dd></div><div class="ud-info" data-v-688c3947><dt data-v-688c3947>\u8D26\u6237\u4F59\u989D</dt><dd class="num ud-info--price" data-v-688c3947>\xA5${ssrInterpolate(unref(money)(unref(info).balance))}</dd></div><div class="ud-info" data-v-688c3947><dt data-v-688c3947>\u53EF\u7528\u79EF\u5206</dt><dd class="num" data-v-688c3947>${ssrInterpolate((_a2 = unref(info).integral) != null ? _a2 : 0)}</dd></div></dl></section><section class="ud-orders" data-v-688c3947><!--[-->`);
      ssrRenderList(unref(orderStats), (o) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: o.key,
          class: "ud-order",
          to: o.to
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            var _a3;
            if (_push2) {
              _push2(`<span class="ud-order__ico" data-v-688c3947${_scopeId}>${(_a3 = o.icon) != null ? _a3 : ""}</span><span class="ud-order__cnt num" data-v-688c3947${_scopeId}>${ssrInterpolate(o.count)}</span><span class="ud-order__label" data-v-688c3947${_scopeId}>${ssrInterpolate(o.label)}</span>`);
              if (o.count > 0) {
                _push2(`<span class="ud-order__dot" data-v-688c3947${_scopeId}></span>`);
              } else {
                _push2(`<!---->`);
              }
            } else {
              return [
                createVNode("span", {
                  class: "ud-order__ico",
                  innerHTML: o.icon
                }, null, 8, ["innerHTML"]),
                createVNode("span", { class: "ud-order__cnt num" }, toDisplayString(o.count), 1),
                createVNode("span", { class: "ud-order__label" }, toDisplayString(o.label), 1),
                o.count > 0 ? (openBlock(), createBlock("span", {
                  key: 0,
                  class: "ud-order__dot"
                })) : createCommentVNode("", true)
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></section><section class="ud-quick" data-v-688c3947><!--[-->`);
      ssrRenderList(unref(quickCards), (q) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: q.to + q.title,
          class: "ud-card",
          to: q.to
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            var _a3;
            if (_push2) {
              _push2(`<span class="${ssrRenderClass([`is-${q.tone}`, "ud-card__ico"])}" data-v-688c3947${_scopeId}>${(_a3 = q.icon) != null ? _a3 : ""}</span><div class="ud-card__body" data-v-688c3947${_scopeId}><h3 class="ud-card__title" data-v-688c3947${_scopeId}>${ssrInterpolate(q.title)}</h3><p class="${ssrRenderClass([{ "is-alert": q.alert }, "ud-card__desc"])}" data-v-688c3947${_scopeId}>${ssrInterpolate(q.desc)}</p></div><svg class="ud-card__go" viewBox="0 0 24 24" aria-hidden="true" data-v-688c3947${_scopeId}><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-688c3947${_scopeId}></path></svg>`);
            } else {
              return [
                createVNode("span", {
                  class: ["ud-card__ico", `is-${q.tone}`],
                  innerHTML: q.icon
                }, null, 10, ["innerHTML"]),
                createVNode("div", { class: "ud-card__body" }, [
                  createVNode("h3", { class: "ud-card__title" }, toDisplayString(q.title), 1),
                  createVNode("p", {
                    class: ["ud-card__desc", { "is-alert": q.alert }]
                  }, toDisplayString(q.desc), 3)
                ]),
                (openBlock(), createBlock("svg", {
                  class: "ud-card__go",
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M9 6l6 6-6 6",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "2",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  })
                ]))
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></section><section class="ud-activity" data-v-688c3947><header class="ud-activity__head" data-v-688c3947><h2 data-v-688c3947>\u6D4F\u89C8\u8BB0\u5F55</h2><span class="ud-activity__cnt num" data-v-688c3947>${ssrInterpolate(unref(pvlist).length)}</span></header>`);
      if (unref(pvlist).length) {
        _push(`<ul class="ud-timeline" data-v-688c3947><!--[-->`);
        ssrRenderList(unref(pvlist), (l, i) => {
          _push(`<li class="ud-tl-item" data-v-688c3947><span class="ud-tl-item__line" aria-hidden="true" data-v-688c3947></span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ud-tl-item__link",
            to: `/goods/${l.goods_id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="ud-tl-item__pic" data-v-688c3947${_scopeId}>`);
                if (picOf(l, i)) {
                  _push2(`<img${ssrRenderAttr("src", picOf(l, i))}${ssrRenderAttr("alt", l.name)} data-v-688c3947${_scopeId}>`);
                } else {
                  _push2(`<span class="ud-tl-item__ph" data-v-688c3947${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-688c3947${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-688c3947${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-688c3947${_scopeId}></path></svg></span>`);
                }
                _push2(`</span><span class="ud-tl-item__main" data-v-688c3947${_scopeId}><span class="ud-tl-item__name"${ssrRenderAttr("title", pvName(l))} data-v-688c3947${_scopeId}>${ssrInterpolate(pvName(l))}</span><span class="ud-tl-item__sku sku" data-v-688c3947${_scopeId}>${ssrInterpolate(l.sku || "\u2014")}</span></span><time class="ud-tl-item__time" data-v-688c3947${_scopeId}>${ssrInterpolate(relTime(l.create_time))}</time><span class="ud-tl-item__go" data-v-688c3947${_scopeId}>\u67E5\u770B\u8BE6\u60C5</span>`);
              } else {
                return [
                  createVNode("span", { class: "ud-tl-item__pic" }, [
                    picOf(l, i) ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: picOf(l, i),
                      alt: l.name,
                      onError: ($event) => markFail(i)
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "ud-tl-item__ph"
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
                  ]),
                  createVNode("span", { class: "ud-tl-item__main" }, [
                    createVNode("span", {
                      class: "ud-tl-item__name",
                      title: pvName(l)
                    }, toDisplayString(pvName(l)), 9, ["title"]),
                    createVNode("span", { class: "ud-tl-item__sku sku" }, toDisplayString(l.sku || "\u2014"), 1)
                  ]),
                  createVNode("time", { class: "ud-tl-item__time" }, toDisplayString(relTime(l.create_time)), 1),
                  createVNode("span", { class: "ud-tl-item__go" }, "\u67E5\u770B\u8BE6\u60C5")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="ud-activity__empty" data-v-688c3947>\u6682\u65E0\u6D4F\u89C8\u8BB0\u5F55</p>`);
      }
      _push(`</section></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-688c3947"]]);

export { index as default };
//# sourceMappingURL=index-C9aIMsWI.mjs.map
