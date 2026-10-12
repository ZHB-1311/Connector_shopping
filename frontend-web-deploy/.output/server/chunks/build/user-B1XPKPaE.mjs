import { e as _export_sfc, u as useRoute, a as useAuth, _ as __nuxt_component_0, g as __nuxt_component_2 } from './server.mjs';
import { defineComponent, reactive, withAsyncContext, mergeProps, withCtx, createVNode, openBlock, createBlock, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderList, ssrRenderClass, ssrInterpolate } from 'vue/server-renderer';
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
  __name: "user",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const { fetchUser } = useAuth();
    const G_ICON = {
      order: '<svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 3.5h6v3H9z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 20c.7-3.6 3.4-5.6 7-5.6s6.3 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      shop: '<svg viewBox="0 0 24 24"><path d="M4 9.5 5.6 4.5h12.8L20 9.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9.5h16v9.2a1.3 1.3 0 0 1-1.3 1.3H5.3A1.3 1.3 0 0 1 4 18.7z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 20v-5.6h5V20" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
      quote: '<svg viewBox="0 0 24 24"><path d="M4.5 5.5h15v10h-9l-4 3.4v-3.4h-2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 10.5h7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      buy: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      supply: '<svg viewBox="0 0 24 24"><path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
    };
    const L_ICON = {
      order: '<svg viewBox="0 0 24 24"><rect x="4.5" y="3.5" width="15" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      integral: '<svg viewBox="0 0 24 24"><path d="M12 4.2 14.3 9l5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.7 9.7 9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      after: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M20 4.5V9h-4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      wallet: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16.5" cy="14.2" r="1.1" fill="currentColor"/></svg>',
      coupon: '<svg viewBox="0 0 24 24"><path d="M3 8.5V6.5h18v2a2.5 2.5 0 0 0 0 5v2H3v-2a2.5 2.5 0 0 0 0-5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      bell: '<svg viewBox="0 0 24 24"><path d="M6.5 10a5.5 5.5 0 0 1 11 0v4.4l1.5 2.6H5l1.5-2.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 19.4a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      list: '<svg viewBox="0 0 24 24"><path d="M8 6.5h11M8 12h11M8 17.5h11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="4.6" cy="6.5" r="1.2" fill="currentColor"/><circle cx="4.6" cy="12" r="1.2" fill="currentColor"/><circle cx="4.6" cy="17.5" r="1.2" fill="currentColor"/></svg>',
      heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7 3c0 5-7 9.4-7 9.4Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 20c.7-3.6 3.4-5.6 7-5.6s6.3 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      pin: '<svg viewBox="0 0 24 24"><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="10.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
      lock: '<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      doc: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5h7L19 9v11.5H6.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13 3.5V9h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.5 13h6M9.5 16.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
      badge: '<svg viewBox="0 0 24 24"><path d="M12 3.5 14.6 6l3.5-.3.6 3.4 2.6 2.4-2 2.8.6 3.4-3.4.6L12 21l-2.4-2.7-3.4-.6.6-3.4-2-2.8L7.3 9l.6-3.4L11.4 6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
      chat: '<svg viewBox="0 0 24 24"><path d="M4.5 5.5h15v10h-9l-4 3.4v-3.4h-2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
      search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
      box: '<svg viewBox="0 0 24 24"><path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
    };
    const L_RULES = [
      [/售后|退换|退款/, "after"],
      [/积分订单/, "integral"],
      [/积分/, "integral"],
      [/余额|资金/, "wallet"],
      [/优惠券/, "coupon"],
      [/消息|通知/, "bell"],
      [/BOM/i, "list"],
      [/收藏/, "heart"],
      [/地址/, "pin"],
      [/密码|账户密码/, "lock"],
      [/开票|发票/, "doc"],
      [/入驻|认证/, "badge"],
      [/报价/, "chat"],
      [/求购/, "search"],
      [/供应/, "box"],
      [/订单/, "order"],
      [/资料|个人/, "user"]
    ];
    function linkIcon(label) {
      for (const [re, key] of L_RULES) if (re.test(String(label))) return L_ICON[key];
      return L_ICON.list;
    }
    const menu = [
      {
        title: "\u6211\u7684\u8BA2\u5355",
        icon: G_ICON.order,
        links: [
          { to: "/user/order", label: "\u6211\u7684\u8BA2\u5355" },
          { to: "/user/integral", label: "\u79EF\u5206\u8BA2\u5355" },
          { to: "/user/afterOrder", label: "\u8BA2\u5355\u552E\u540E" },
          { to: "/user/balance", label: "\u6211\u7684\u4F59\u989D" }
        ]
      },
      {
        title: "\u4E2A\u4EBA\u4E2D\u5FC3",
        icon: G_ICON.user,
        links: [
          { to: "/user/coupon", label: "\u4F18\u60E0\u5238" },
          { to: "/user/integral", label: "\u6211\u7684\u79EF\u5206" },
          { to: "/user/note", label: "\u6D88\u606F\u4E2D\u5FC3" },
          { to: "/user/bom", label: "\u5386\u53F2BOM" },
          { to: "/user/collect", label: "\u6211\u7684\u6536\u85CF" },
          { to: "/user/personal", label: "\u4E2A\u4EBA\u8D44\u6599" },
          { to: "/user/address", label: "\u6211\u7684\u5730\u5740" },
          { to: "/user/personal", label: "\u5BC6\u7801\u4FEE\u6539" },
          { to: "/user/invoice", label: "\u5F00\u7968\u8D44\u6599" }
        ]
      },
      {
        title: "\u5546\u6237\u4E2D\u5FC3",
        icon: G_ICON.shop,
        links: [
          { to: "/user/personal", label: "\u8D26\u6237\u5BC6\u7801" },
          { to: "/user/apply", label: "\u5165\u9A7B\u7533\u8BF7" },
          { to: "/user/apply", label: "\u8BA4\u8BC1\u4FE1\u606F" }
        ]
      },
      {
        title: "\u62A5\u4EF7\u4E2D\u5FC3",
        icon: G_ICON.quote,
        links: [
          { to: "/user/purchase", label: "\u53D1\u51FA\u7684\u62A5\u4EF7\u5355" },
          { to: "/user/purchase", label: "\u6536\u5230\u7684\u62A5\u4EF7\u5355" }
        ]
      },
      {
        title: "\u6C42\u8D2D\u4E2D\u5FC3",
        icon: G_ICON.buy,
        links: [
          { to: "/user/purchase", label: "\u6C42\u8D2D\u4FE1\u606F\u5217\u8868" },
          { to: "/user/purchase/edit", label: "\u53D1\u5E03\u6C42\u8D2D\u4FE1\u606F" }
        ]
      },
      {
        title: "\u4F9B\u5E94\u4E2D\u5FC3",
        icon: G_ICON.supply,
        links: [
          { to: "/user/supply", label: "\u4F9B\u5E94\u4FE1\u606F\u5217\u8868" },
          { to: "/user/supply/edit", label: "\u53D1\u5E03\u4F9B\u5E94\u4FE1\u606F" }
        ]
      }
    ];
    const DEFAULT_OPEN = ["\u6211\u7684\u8BA2\u5355", "\u4E2A\u4EBA\u4E2D\u5FC3"];
    const openMap = reactive(
      Object.fromEntries(menu.map((m) => [m.title, DEFAULT_OPEN.includes(m.title)]))
    );
    function isOpen(title) {
      return !!openMap[title];
    }
    function isActive(to) {
      return route.path === to || route.path.startsWith(to + "/");
    }
    [__temp, __restore] = withAsyncContext(() => fetchUser()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_NuxtPage = __nuxt_component_2;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "user_container" }, _attrs))} data-v-a52f7007><div class="user_content" data-v-a52f7007><aside class="us-side" data-v-a52f7007>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "us-side__brand",
        to: "/user"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<span class="us-side__brand-ico" data-v-a52f7007${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a52f7007${_scopeId}><path d="M4 10.6 12 4l8 6.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-a52f7007${_scopeId}></path><path d="M6 10v9.2h12V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-a52f7007${_scopeId}></path></svg></span><span class="us-side__brand-txt" data-v-a52f7007${_scopeId}><b data-v-a52f7007${_scopeId}>\u4F1A\u5458\u4E2D\u5FC3</b><em data-v-a52f7007${_scopeId}>Member Center</em></span>`);
          } else {
            return [
              createVNode("span", { class: "us-side__brand-ico" }, [
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M4 10.6 12 4l8 6.6",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  }),
                  createVNode("path", {
                    d: "M6 10v9.2h12V10",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.8",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  })
                ]))
              ]),
              createVNode("span", { class: "us-side__brand-txt" }, [
                createVNode("b", null, "\u4F1A\u5458\u4E2D\u5FC3"),
                createVNode("em", null, "Member Center")
              ])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<nav class="us-nav" data-v-a52f7007><!--[-->`);
      ssrRenderList(menu, (sec, si) => {
        var _a;
        _push(`<section class="${ssrRenderClass([{ "is-open": isOpen(sec.title) }, "us-group"])}" data-v-a52f7007><button class="us-group__head" type="button" data-v-a52f7007><span class="us-group__ico" data-v-a52f7007>${(_a = sec.icon) != null ? _a : ""}</span><span class="us-group__name" data-v-a52f7007>${ssrInterpolate(sec.title)}</span><span class="us-group__cnt num" data-v-a52f7007>${ssrInterpolate(sec.links.length)}</span><svg class="us-group__caret" viewBox="0 0 24 24" aria-hidden="true" data-v-a52f7007><path d="m6 9.5 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" data-v-a52f7007></path></svg></button><ul class="us-group__links" data-v-a52f7007><!--[-->`);
        ssrRenderList(sec.links, (item) => {
          _push(`<li data-v-a52f7007>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: ["us-item", { "is-active": isActive(item.to) }],
            to: item.to
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              var _a2;
              if (_push2) {
                _push2(`<span class="us-item__ico" data-v-a52f7007${_scopeId}>${(_a2 = linkIcon(item.label)) != null ? _a2 : ""}</span><span class="us-item__txt" data-v-a52f7007${_scopeId}>${ssrInterpolate(item.label)}</span>`);
              } else {
                return [
                  createVNode("span", {
                    class: "us-item__ico",
                    innerHTML: linkIcon(item.label)
                  }, null, 8, ["innerHTML"]),
                  createVNode("span", { class: "us-item__txt" }, toDisplayString(item.label), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul></section>`);
      });
      _push(`<!--]--></nav></aside>`);
      _push(ssrRenderComponent(_component_NuxtPage, null, null, _parent));
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const user = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a52f7007"]]);

export { user as default };
//# sourceMappingURL=user-B1XPKPaE.mjs.map
