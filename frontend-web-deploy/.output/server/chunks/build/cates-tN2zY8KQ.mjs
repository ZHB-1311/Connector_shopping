import { e as _export_sfc, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, withAsyncContext, computed, ref, watch, nextTick, mergeProps, withCtx, createTextVNode, unref, toDisplayString, createVNode, openBlock, createBlock, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useAsyncData } from './asyncData-CyA6CRcC.mjs';
import { c as cacheSet } from './cateCache-BFCuXWmH.mjs';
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

const CATES_CACHE_KEY = "C:cates";
const SIDE_VISIBLE = 16;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "cates",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("goods_cate", "index");
    useHead({ title: "\u5546\u54C1\u5206\u7C7B-\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData("cate-cates", async () => {
      try {
        const r = await apiGet("/api/webCate/cates", { id: 0 });
        cacheSet(CATES_CACHE_KEY, r);
        return r;
      } catch {
        return { list: [], amount: 0 };
      }
    })), __temp = await __temp, __restore(), __temp);
    const loading = computed(() => !data.value);
    const cates2 = computed(
      () => {
        var _a;
        return (((_a = data.value) == null ? void 0 : _a.list) || []).filter(
          (c) => String((c == null ? void 0 : c.name) || "").trim() && !/默认分类/.test(String(c.name))
        );
      }
    );
    const total = computed(() => {
      var _a;
      return Number(((_a = data.value) == null ? void 0 : _a.amount) || 0);
    });
    const search = ref("");
    const sideKw = ref("");
    const filteredCates = computed(() => {
      const kw = search.value.trim().toLowerCase();
      if (!kw) return cates2.value;
      return cates2.value.filter(
        (c) => String(c.name || "").toLowerCase().includes(kw) || (c.children || []).some((s) => String(s.name || "").toLowerCase().includes(kw))
      );
    });
    const expandNav = ref(false);
    const sideAll = computed(() => {
      const kw = sideKw.value.trim().toLowerCase();
      if (!kw) return cates2.value;
      return cates2.value.filter(
        (c) => String(c.name || "").toLowerCase().includes(kw) || (c.children || []).some((s) => String(s.name || "").toLowerCase().includes(kw))
      );
    });
    const sideCates = computed(
      () => expandNav.value || sideKw.value.trim() ? sideAll.value : sideAll.value.slice(0, SIDE_VISIBLE)
    );
    const ICONS = {
      chip: '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      usb: '<svg viewBox="0 0 24 24"><rect x="3" y="9" width="13" height="6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M16 10.5h3.4A1.6 1.6 0 0 1 21 12.1v.8a1.6 1.6 0 0 1-1.6 1.6H16" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
      card: '<svg viewBox="0 0 24 24"><path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 6h4.8v4H9.6z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
      display: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 10v3M10 10v3M14 10v3M17 10v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      net: '<svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 8V5.4M12 8V5.4M16 8V5.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      cable: '<svg viewBox="0 0 24 24"><path d="M6.5 7h6.8a3.5 3.5 0 0 1 0 7H9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="4.6" width="3.6" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
      audio: '<svg viewBox="0 0 24 24"><path d="M5 13.2v-1.2a7 7 0 0 1 14 0v1.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="3" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="17" y="12.6" width="4" height="6.6" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
      pin: '<svg viewBox="0 0 24 24"><rect x="4" y="9.6" width="16" height="4.8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 9.6V5.6M11 9.6V5.6M14.5 9.6V5.6M18 9.6V5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      dsub: '<svg viewBox="0 0 24 24"><path d="M4.2 8.6h15.6A1.6 1.6 0 0 1 21.4 10.2v3.6a1.6 1.6 0 0 1-1.6 1.6H4.2a1.6 1.6 0 0 1-1.6-1.6v-3.6A1.6 1.6 0 0 1 4.2 8.6Z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7.4" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="16.6" cy="12" r="1.1" fill="currentColor"/></svg>',
      power: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2v4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
      battery: '<svg viewBox="0 0 24 24"><rect x="2.6" y="7" width="17" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M21.4 10.6v2.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
      switch: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15.4" cy="12" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
      hdd: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.6" cy="15" r="1.6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
      rf: '<svg viewBox="0 0 24 24"><path d="M12 21v-8.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M6 9.6a7 7 0 0 1 12 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="14.4" r="1.4" fill="currentColor"/></svg>'
    };
    const ICON_RULES = [
      [/TYPE\s*-?\s*C|USB|MICRO|MINI|LIGHTNING|雷电/i, "usb"],
      [/卡座|SIM|TF|SD|记忆|卡槽/i, "card"],
      [/HDMI|高清|VGA|DVI|DISPLAY|视频/i, "display"],
      [/网络|网口|RJ45|水晶|LAN/i, "net"],
      [/FPC|FFC|排线|线束|线材|连接线|CABLE/i, "cable"],
      [/耳机|音频|AUDIO|JACK|3\.5/i, "audio"],
      [/wafer|排针|排母|针座|PIN|插针/i, "pin"],
      [/D-?SUB|DSUB|DB\d|航空/i, "dsub"],
      [/DC|电源|POWER/i, "power"],
      [/BAT|电池|纽扣/i, "battery"],
      [/开关|按键|轻触|拨动/i, "switch"],
      [/SATA|硬盘/i, "hdd"],
      [/SMA|BNC|射频|天线|RF|同轴/i, "rf"]
    ];
    function cateIcon(name) {
      const s = String(name || "");
      for (const [re, key] of ICON_RULES) if (re.test(s)) return ICONS[key];
      return ICONS.chip;
    }
    const activeId = ref(0);
    watch(filteredCates, async () => {
      await nextTick();
    });
    function fmt(n) {
      return Number(n || 0).toLocaleString();
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container ct-page" }, _attrs))} data-v-8486d1a8><div class="ct-bar" data-v-8486d1a8><div class="ct-bar__inner" data-v-8486d1a8><nav class="ct-crumb" data-v-8486d1a8>`);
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
      _push(`<span class="ct-crumb__sep" data-v-8486d1a8>/</span><span class="ct-crumb__cur" data-v-8486d1a8>\u5168\u90E8\u4EA7\u54C1</span></nav><div class="ct-bar__total" data-v-8486d1a8><b class="num" data-v-8486d1a8>${ssrInterpolate(fmt(unref(total)))}</b><span data-v-8486d1a8>\u4E2A\u8FDE\u63A5\u5668</span></div><form class="ct-search" data-v-8486d1a8><svg class="ct-search__ico" viewBox="0 0 24 24" aria-hidden="true" data-v-8486d1a8><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-8486d1a8></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-8486d1a8></path></svg><input${ssrRenderAttr("value", unref(search))} type="text" maxlength="50" placeholder="\u641C\u7D22\u5206\u7C7B / \u6599\u53F7" data-v-8486d1a8>`);
      if (unref(search)) {
        _push(`<button class="ct-search__clear" type="button" aria-label="\u6E05\u7A7A" data-v-8486d1a8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-8486d1a8><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-8486d1a8></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<span class="ct-search__filter" aria-hidden="true" data-v-8486d1a8><svg viewBox="0 0 24 24" data-v-8486d1a8><path d="M4 6h16M7 12h10M10 18h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-8486d1a8></path></svg></span></form></div></div><div class="ct-body" data-v-8486d1a8><aside class="ct-side" data-v-8486d1a8><div class="ct-side__search" data-v-8486d1a8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-8486d1a8><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-8486d1a8></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-8486d1a8></path></svg><input${ssrRenderAttr("value", unref(sideKw))} type="text" placeholder="\u641C\u7D22\u5206\u7C7B\u6216\u6599\u53F7" data-v-8486d1a8></div><ul class="ct-nav" data-v-8486d1a8><!--[-->`);
      ssrRenderList(unref(sideCates), (c) => {
        var _a;
        _push(`<li class="ct-nav__item" data-v-8486d1a8><a href="javascript:;" class="${ssrRenderClass([{ "is-active": unref(activeId) === c.id }, "ct-nav__link"])}" data-v-8486d1a8><span class="ct-nav__ico" data-v-8486d1a8>${(_a = cateIcon(c.name)) != null ? _a : ""}</span><span class="ct-nav__name"${ssrRenderAttr("title", c.name)} data-v-8486d1a8>${ssrInterpolate(c.name)}</span><span class="ct-nav__tag num" data-v-8486d1a8>${ssrInterpolate(fmt(c.amount))}</span></a></li>`);
      });
      _push(`<!--]--></ul>`);
      if (!unref(sideCates).length) {
        _push(`<div class="ct-side__empty" data-v-8486d1a8>\u6CA1\u6709\u5339\u914D\u7684\u5206\u7C7B</div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(sideAll).length > SIDE_VISIBLE && !unref(sideKw).trim()) {
        _push(`<button class="ct-side__more" type="button" data-v-8486d1a8>${ssrInterpolate(unref(expandNav) ? "\u6536\u8D77" : `\u5C55\u5F00\u5168\u90E8\uFF08${unref(sideAll).length}\uFF09`)} <svg class="${ssrRenderClass({ "is-open": unref(expandNav) })}" viewBox="0 0 24 24" aria-hidden="true" data-v-8486d1a8><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-8486d1a8></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</aside><main class="ct-main" data-v-8486d1a8>`);
      if (unref(loading)) {
        _push(`<div class="ct-grid" data-v-8486d1a8><!--[-->`);
        ssrRenderList(4, (i) => {
          _push(`<div class="ct-card ct-card--skel" data-v-8486d1a8><span class="skeleton ct-skel-head" data-v-8486d1a8></span><div class="ct-skel-pills" data-v-8486d1a8><!--[-->`);
          ssrRenderList(5, (j) => {
            _push(`<span class="skeleton" data-v-8486d1a8></span>`);
          });
          _push(`<!--]--></div></div>`);
        });
        _push(`<!--]--></div>`);
      } else if (unref(filteredCates).length) {
        _push(`<div class="ct-grid" data-v-8486d1a8><!--[-->`);
        ssrRenderList(unref(filteredCates), (c) => {
          var _a;
          _push(`<article${ssrRenderAttr("id", `k100${c.id}`)} class="${ssrRenderClass([{ "is-active": unref(activeId) === c.id }, "ct-card"])}"${ssrRenderAttr("data-id", c.id)} data-v-8486d1a8><header class="ct-card__head" data-v-8486d1a8><span class="ct-card__ico" data-v-8486d1a8>${(_a = cateIcon(c.name)) != null ? _a : ""}</span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ct-card__name",
            to: `/cate/${c.id}`,
            title: c.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(c.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(c.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<span class="ct-card__cnt num" data-v-8486d1a8>${ssrInterpolate(fmt(c.amount))}</span></header>`);
          if (c.children && c.children.length) {
            _push(`<div class="ct-pills" data-v-8486d1a8><!--[-->`);
            ssrRenderList(c.children, (s) => {
              _push(ssrRenderComponent(_component_NuxtLink, {
                key: s.id,
                class: "ct-pill",
                to: `/cate/${s.id}`,
                title: s.name
              }, {
                default: withCtx((_, _push2, _parent2, _scopeId) => {
                  if (_push2) {
                    _push2(`<span class="ct-pill__name" data-v-8486d1a8${_scopeId}>${ssrInterpolate(s.name)}</span><span class="ct-pill__cnt num" data-v-8486d1a8${_scopeId}>${ssrInterpolate(fmt(s.amount))}</span>`);
                  } else {
                    return [
                      createVNode("span", { class: "ct-pill__name" }, toDisplayString(s.name), 1),
                      createVNode("span", { class: "ct-pill__cnt num" }, toDisplayString(fmt(s.amount)), 1)
                    ];
                  }
                }),
                _: 2
              }, _parent));
            });
            _push(`<!--]--></div>`);
          } else {
            _push(`<div class="ct-card__empty" data-v-8486d1a8>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ct-card__enter",
              to: `/cate/${c.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(` \u6D4F\u89C8\u8BE5\u5206\u7C7B\u5168\u90E8\u5546\u54C1 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-8486d1a8${_scopeId}><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-8486d1a8${_scopeId}></path></svg>`);
                } else {
                  return [
                    createTextVNode(" \u6D4F\u89C8\u8BE5\u5206\u7C7B\u5168\u90E8\u5546\u54C1 "),
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M5 12h13M13 6l6 6-6 6",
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
            _push(`</div>`);
          }
          _push(`</article>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<div class="ct-empty" data-v-8486d1a8><span class="ct-empty__ico" data-v-8486d1a8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-8486d1a8><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.6" data-v-8486d1a8></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-8486d1a8></path></svg></span><p data-v-8486d1a8>\u6CA1\u6709\u5339\u914D\u7684\u5206\u7C7B\uFF0C\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5</p></div>`);
      }
      _push(`</main></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/cate/cates.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const cates = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-8486d1a8"]]);

export { cates as default };
//# sourceMappingURL=cates-tN2zY8KQ.mjs.map
