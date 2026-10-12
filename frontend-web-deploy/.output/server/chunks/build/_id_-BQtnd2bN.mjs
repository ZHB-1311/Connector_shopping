import { e as _export_sfc, u as useRoute, a as useAuth, _ as __nuxt_component_0, g as __nuxt_component_2, c as apiGet, d as useHead } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, toDisplayString, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderAttr, ssrRenderClass, ssrRenderList } from 'vue/server-renderer';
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

const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "StoreAside",
  __ssrInlineRender: true,
  props: {
    id: {},
    info: {},
    clist: {}
  },
  setup(__props) {
    const props = __props;
    const logoFail = ref(false);
    const logo = computed(() => {
      var _a;
      return String(((_a = props.info) == null ? void 0 : _a.shop_logo) || "").trim();
    });
    const isCompany = computed(() => {
      var _a;
      return Number((_a = props.info) == null ? void 0 : _a.type_id) === 2;
    });
    const shopType = computed(() => isCompany.value ? "\u4F01\u4E1A\u7528\u6237" : "\u4E2A\u4EBA\u7528\u6237");
    const phone = computed(() => {
      var _a, _b;
      return String(((_a = props.info) == null ? void 0 : _a.phone) || ((_b = props.info) == null ? void 0 : _b.tel) || "").trim();
    });
    const webUrl = computed(() => {
      var _a;
      const w = String(((_a = props.info) == null ? void 0 : _a.web) || "").trim();
      if (!w) return "#";
      return /^https?:\/\//i.test(w) ? w : `https://${w}`;
    });
    function fmtScore(v) {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n.toFixed(1) : "\u2014";
    }
    const features = [
      {
        t: "\u54C1\u8D28\u4FDD\u8BC1",
        d: "\u6240\u6709\u4EA7\u54C1\u5747\u901A\u8FC7 ISO9001 \u8D28\u91CF\u4F53\u7CFB\u8BA4\u8BC1\uFF0C\u4E25\u683C\u628A\u63A7\u751F\u4EA7\u6D41\u7A0B",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      },
      {
        t: "\u4E13\u4E1A\u5236\u9020",
        d: "20 \u5E74\u884C\u4E1A\u7ECF\u9A8C\uFF0C\u62E5\u6709\u5148\u8FDB\u751F\u4EA7\u8BBE\u5907\u548C\u4E13\u4E1A\u6280\u672F\u56E2\u961F",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 3.5v2.2M12 18.3v2.2M4.6 12H2.4M21.6 12h-2.2M6.8 6.8 5.2 5.2M18.8 18.8l-1.6-1.6M17.2 6.8l1.6-1.6M5.2 18.8l1.6-1.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
      },
      {
        t: "\u5FEB\u901F\u4EA4\u4ED8",
        d: "\u5E38\u89C4\u4EA7\u54C1 72 \u5C0F\u65F6\u53D1\u8D27\uFF0C\u7D27\u6025\u8BA2\u5355 24 \u5C0F\u65F6\u52A0\u6025\u5904\u7406",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 7.5h10v8h-10z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12.5 10.5h4l3 3v2h-7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="6.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>'
      },
      {
        t: "\u4E13\u4E1A\u670D\u52A1",
        d: "7\xD724 \u5C0F\u65F6\u5BA2\u670D\u5728\u7EBF\uFF0C\u4E00\u5BF9\u4E00\u6280\u672F\u652F\u6301\u548C\u552E\u540E\u670D\u52A1",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 13v-1.2a7.5 7.5 0 0 1 15 0V13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><rect x="3" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="17.6" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M19.3 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
      }
    ];
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<aside${ssrRenderAttrs(mergeProps({ class: "sa" }, _attrs))} data-v-f5f6c9f7><section class="sa-card" data-v-f5f6c9f7><h2 class="sa-card__hd" data-v-f5f6c9f7>\u8BDA\u4FE1\u6863\u6848</h2><div class="sa-shop" data-v-f5f6c9f7><span class="sa-shop__logo" data-v-f5f6c9f7>`);
      if (unref(logo) && !unref(logoFail)) {
        _push(`<img${ssrRenderAttr("src", unref(logo))}${ssrRenderAttr("alt", (_a = __props.info) == null ? void 0 : _a.name)} data-v-f5f6c9f7>`);
      } else {
        _push(`<span class="sa-shop__ph" data-v-f5f6c9f7>${ssrInterpolate((((_b = __props.info) == null ? void 0 : _b.name) || "?").slice(0, 1))}</span>`);
      }
      _push(`</span><div class="sa-shop__txt" data-v-f5f6c9f7><h3 class="sa-shop__name"${ssrRenderAttr("title", (_c = __props.info) == null ? void 0 : _c.name)} data-v-f5f6c9f7>${ssrInterpolate(((_d = __props.info) == null ? void 0 : _d.name) || "\u2014")}</h3><span class="sa-shop__type" data-v-f5f6c9f7>${ssrInterpolate(unref(shopType))}</span></div></div><div class="sa-score" data-v-f5f6c9f7><div class="sa-score__item" data-v-f5f6c9f7><b class="num" data-v-f5f6c9f7>${ssrInterpolate(fmtScore((_e = __props.info) == null ? void 0 : _e.score))}</b><span data-v-f5f6c9f7>\u7EFC\u5408\u8BC4\u5206</span></div><div class="sa-score__item" data-v-f5f6c9f7><b class="num" data-v-f5f6c9f7>${ssrInterpolate(fmtScore((_f = __props.info) == null ? void 0 : _f.desc_match))}</b><span data-v-f5f6c9f7>\u63CF\u8FF0\u76F8\u7B26</span></div><div class="sa-score__item" data-v-f5f6c9f7><b class="num" data-v-f5f6c9f7>${ssrInterpolate(fmtScore((_g = __props.info) == null ? void 0 : _g.seller_service))}</b><span data-v-f5f6c9f7>\u670D\u52A1\u6001\u5EA6</span></div><div class="sa-score__item" data-v-f5f6c9f7><b class="num" data-v-f5f6c9f7>${ssrInterpolate(fmtScore((_h = __props.info) == null ? void 0 : _h.express_service))}</b><span data-v-f5f6c9f7>\u7269\u6D41\u670D\u52A1</span></div></div><dl class="sa-meta" data-v-f5f6c9f7><div class="sa-meta__row" data-v-f5f6c9f7><dt data-v-f5f6c9f7>\u8BA4\u8BC1\u6A21\u5F0F</dt><dd data-v-f5f6c9f7><span class="sa-verify" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-f5f6c9f7></path><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" data-v-f5f6c9f7></path></svg> ${ssrInterpolate(unref(isCompany) ? "\u5DF2\u6838\u9A8C\u4F01\u4E1A\u8425\u4E1A\u6267\u7167" : "\u5DF2\u5B9E\u540D\u8BA4\u8BC1")}</span></dd></div><div class="sa-meta__row" data-v-f5f6c9f7><dt data-v-f5f6c9f7>\u5173\u6CE8</dt><dd data-v-f5f6c9f7><span class="num" data-v-f5f6c9f7>${ssrInterpolate(((_i = __props.info) == null ? void 0 : _i.follow_num) || 0)}</span> \u4EBA\u5173\u6CE8 \xB7 \u6D4F\u89C8 <span class="num" data-v-f5f6c9f7>${ssrInterpolate(((_j = __props.info) == null ? void 0 : _j.view) || 0)}</span></dd></div>`);
      if ((_k = __props.info) == null ? void 0 : _k.create_time) {
        _push(`<div class="sa-meta__row" data-v-f5f6c9f7><dt data-v-f5f6c9f7>\u5165\u9A7B\u65F6\u95F4</dt><dd class="num" data-v-f5f6c9f7>${ssrInterpolate(String(__props.info.create_time).slice(0, 10))}</dd></div>`);
      } else {
        _push(`<!---->`);
      }
      if ((_l = __props.info) == null ? void 0 : _l.ys) {
        _push(`<div class="sa-meta__row" data-v-f5f6c9f7><dt data-v-f5f6c9f7>\u4E3B\u8425\u8303\u56F4</dt><dd data-v-f5f6c9f7>${ssrInterpolate(__props.info.ys)}</dd></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="sa-meta__row" data-v-f5f6c9f7><dt data-v-f5f6c9f7>\u6240\u5728\u5730</dt><dd data-v-f5f6c9f7>${ssrInterpolate(((_m = __props.info) == null ? void 0 : _m.address) || "\u2014")}</dd></div></dl></section>`);
      if (__props.clist.length) {
        _push(`<section class="sa-card" data-v-f5f6c9f7><h2 class="sa-card__hd" data-v-f5f6c9f7>\u4EA7\u54C1\u5206\u7C7B</h2><ul class="sa-cate" data-v-f5f6c9f7><!--[-->`);
        ssrRenderList(__props.clist, (c) => {
          _push(`<li class="sa-cate__item" data-v-f5f6c9f7>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sa-cate__link",
            to: `/store/${__props.id}/product?cate_id=${c.cate_id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="sa-cate__name"${ssrRenderAttr("title", c.name)} data-v-f5f6c9f7${_scopeId}>${ssrInterpolate(c.name)}</span><span class="sa-cate__num num" data-v-f5f6c9f7${_scopeId}>${ssrInterpolate(c.num)}</span>`);
              } else {
                return [
                  createVNode("span", {
                    class: "sa-cate__name",
                    title: c.name
                  }, toDisplayString(c.name), 9, ["title"]),
                  createVNode("span", { class: "sa-cate__num num" }, toDisplayString(c.num), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          if (c.children && c.children.length) {
            _push(`<ul class="sa-cate__sub" data-v-f5f6c9f7><!--[-->`);
            ssrRenderList(c.children, (s) => {
              _push(`<li data-v-f5f6c9f7>`);
              _push(ssrRenderComponent(_component_NuxtLink, {
                to: `/store/${__props.id}/product?cate_id=${s.cate_id}`
              }, {
                default: withCtx((_, _push2, _parent2, _scopeId) => {
                  if (_push2) {
                    _push2(`<span class="sa-cate__name"${ssrRenderAttr("title", s.name)} data-v-f5f6c9f7${_scopeId}>${ssrInterpolate(s.name)}</span><span class="sa-cate__num num" data-v-f5f6c9f7${_scopeId}>${ssrInterpolate(s.num)}</span>`);
                  } else {
                    return [
                      createVNode("span", {
                        class: "sa-cate__name",
                        title: s.name
                      }, toDisplayString(s.name), 9, ["title"]),
                      createVNode("span", { class: "sa-cate__num num" }, toDisplayString(s.num), 1)
                    ];
                  }
                }),
                _: 2
              }, _parent));
              _push(`</li>`);
            });
            _push(`<!--]--></ul>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "sa-cate__all",
          to: `/store/${__props.id}/product`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u67E5\u770B\u5168\u90E8\u4EA7\u54C1`);
            } else {
              return [
                createTextVNode("\u67E5\u770B\u5168\u90E8\u4EA7\u54C1")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<section class="sa-card" data-v-f5f6c9f7><h2 class="sa-card__hd" data-v-f5f6c9f7>\u6211\u4EEC\u7684\u4F18\u52BF</h2><ul class="sa-feat" data-v-f5f6c9f7><!--[-->`);
      ssrRenderList(features, (f) => {
        var _a2;
        _push(`<li class="sa-feat__item" data-v-f5f6c9f7><span class="sa-feat__ico" data-v-f5f6c9f7>${(_a2 = f.icon) != null ? _a2 : ""}</span><div class="sa-feat__txt" data-v-f5f6c9f7><h3 data-v-f5f6c9f7>${ssrInterpolate(f.t)}</h3><p data-v-f5f6c9f7>${ssrInterpolate(f.d)}</p></div></li>`);
      });
      _push(`<!--]--></ul></section><section class="sa-card" data-v-f5f6c9f7><h2 class="sa-card__hd" data-v-f5f6c9f7>\u8054\u7CFB\u6211\u4EEC</h2><ul class="sa-contact" data-v-f5f6c9f7>`);
      if ((_n = __props.info) == null ? void 0 : _n.contacts) {
        _push(`<li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><circle cx="12" cy="8.5" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7" data-v-f5f6c9f7></circle><path d="M5 20c.9-3.6 3.7-5.6 7-5.6s6.1 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-f5f6c9f7></path></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>\u8054\u7CFB\u4EBA</span><span class="sa-contact__v" data-v-f5f6c9f7>${ssrInterpolate(__props.info.contacts)}</span></li>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(phone)) {
        _push(`<li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><path d="M5.5 4h3l1.6 4-2 1.4a12 12 0 0 0 6.5 6.5l1.4-2 4 1.6v3a1.5 1.5 0 0 1-1.6 1.5C11.6 19.4 4.6 12.4 4 6.6A1.5 1.5 0 0 1 5.5 4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-f5f6c9f7></path></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>\u7535\u8BDD</span><a class="sa-contact__v"${ssrRenderAttr("href", `tel:${unref(phone)}`)} data-v-f5f6c9f7>${ssrInterpolate(unref(phone))}</a></li>`);
      } else {
        _push(`<!---->`);
      }
      if ((_o = __props.info) == null ? void 0 : _o.qq) {
        _push(`<li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><path d="M12 3.5c3.3 0 5.6 2.3 5.6 5.6 0 1.4.3 2 .9 3 .7 1.2 1.3 2.1 1.3 3.3 0 1.2-.7 1.8-1.6 1.8-.7 0-1.2-.3-1.6-.8-.4 1.1-1.4 2-2.6 2.4l.6 1.2h-5.2l.6-1.2c-1.2-.4-2.2-1.3-2.6-2.4-.4.5-.9.8-1.6.8-.9 0-1.6-.6-1.6-1.8 0-1.2.6-2.1 1.3-3.3.6-1 .9-1.6.9-3 0-3.3 2.3-5.6 5.6-5.6Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-f5f6c9f7></path></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>QQ</span><span class="sa-contact__v num" data-v-f5f6c9f7>${ssrInterpolate(__props.info.qq)}</span></li>`);
      } else {
        _push(`<!---->`);
      }
      if ((_p = __props.info) == null ? void 0 : _p.email) {
        _push(`<li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.7" data-v-f5f6c9f7></rect><path d="m3.6 6.6 8.4 6.2 8.4-6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-f5f6c9f7></path></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>\u90AE\u7BB1</span><a class="sa-contact__v"${ssrRenderAttr("href", `mailto:${__props.info.email}`)} data-v-f5f6c9f7>${ssrInterpolate(__props.info.email)}</a></li>`);
      } else {
        _push(`<!---->`);
      }
      if ((_q = __props.info) == null ? void 0 : _q.web) {
        _push(`<li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-f5f6c9f7></circle><path d="M3.6 12h16.8M12 3.6c2.2 2.4 3.3 5.2 3.3 8.4s-1.1 6-3.3 8.4c-2.2-2.4-3.3-5.2-3.3-8.4s1.1-6 3.3-8.4Z" fill="none" stroke="currentColor" stroke-width="1.5" data-v-f5f6c9f7></path></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>\u5B98\u7F51</span><a class="sa-contact__v"${ssrRenderAttr("href", unref(webUrl))} target="_blank" rel="noopener nofollow" data-v-f5f6c9f7>${ssrInterpolate(__props.info.web)}</a></li>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" data-v-f5f6c9f7></path><circle cx="12" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7" data-v-f5f6c9f7></circle></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>\u5730\u5740</span><span class="sa-contact__v" data-v-f5f6c9f7>${ssrInterpolate(((_r = __props.info) == null ? void 0 : _r.address) || "\u2014")}</span></li><li data-v-f5f6c9f7><span class="sa-contact__ico" data-v-f5f6c9f7><svg viewBox="0 0 24 24" aria-hidden="true" data-v-f5f6c9f7><circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-f5f6c9f7></circle><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-f5f6c9f7></path></svg></span><span class="sa-contact__k" data-v-f5f6c9f7>\u5DE5\u4F5C\u65F6\u95F4</span><span class="sa-contact__v" data-v-f5f6c9f7>\u5468\u4E00\u81F3\u5468\u516D 8:30-18:00</span></li></ul></section></aside>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/StoreAside.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-f5f6c9f7"]]);
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("store");
    const route = useRoute();
    useAuth();
    const id = computed(() => Number(route.params.id));
    const info = ref(null);
    const clist = ref([]);
    const isFollow = ref(false);
    const logoFail = ref(false);
    const contactOpen = ref(false);
    const kw = ref("");
    const logo = computed(() => {
      var _a;
      return String(((_a = info.value) == null ? void 0 : _a.shop_logo) || "").trim();
    });
    const isCompany = computed(() => {
      var _a;
      return Number((_a = info.value) == null ? void 0 : _a.type_id) === 2;
    });
    const shopType = computed(() => isCompany.value ? "\u4F01\u4E1A\u7528\u6237" : "\u4E2A\u4EBA\u7528\u6237");
    const hasContact = computed(
      () => Boolean(info.value && (info.value.contacts || info.value.phone || info.value.tel || info.value.qq || info.value.email || info.value.address))
    );
    const tabs = [
      { label: "\u5E97\u94FA\u9996\u9875", to: "", match: "home" },
      { label: "\u4EA7\u54C1\u4E2D\u5FC3", to: "/product", match: "product" },
      { label: "\u671F\u520A", to: "/journal", match: "journal" },
      { label: "\u65B0\u95FB\u8D44\u8BAF", to: "/news", match: "news" }
    ];
    function isActive(match) {
      const p = route.path;
      if (match === "home") return p === `/store/${id.value}`;
      return p.includes(`/${match}`);
    }
    function fmtScore(v) {
      const n = Number(v);
      return Number.isFinite(n) && n > 0 ? n.toFixed(1) : "\u2014";
    }
    async function load() {
      try {
        const d = await apiGet("/api/webStore/detail", { id: id.value });
        info.value = (d == null ? void 0 : d.info) || null;
        clist.value = (d == null ? void 0 : d.clist) || [];
        isFollow.value = !!(d == null ? void 0 : d.isFollow);
      } catch {
        info.value = null;
        clist.value = [];
      }
      if (info.value) {
        useHead({ title: `${info.value.name || "\u5E97\u94FA"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` });
      }
    }
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(id, async () => {
      contactOpen.value = false;
      kw.value = "";
      await load();
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_StoreAside = __nuxt_component_1;
      const _component_NuxtPage = __nuxt_component_2;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sp-page" }, _attrs))} data-v-9520fa2b><div class="sp-bar" data-v-9520fa2b><div class="container sp-bar__in" data-v-9520fa2b>`);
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
      _push(`<span class="sp-bar__sep" data-v-9520fa2b>&gt;</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/store" }, {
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
      _push(`<span class="sp-bar__sep" data-v-9520fa2b>&gt;</span><span class="sp-bar__cur" data-v-9520fa2b>${ssrInterpolate(((_a = unref(info)) == null ? void 0 : _a.name) || "\u5E97\u94FA")}</span></div></div><div class="container sp-wrap" data-v-9520fa2b>`);
      if (!unref(info)) {
        _push(`<div class="sp-empty" data-v-9520fa2b><span class="sp-empty__ico" data-v-9520fa2b><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9520fa2b><path d="M4 9.5V19a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19V9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-9520fa2b></path><path d="M3 9.5 5.2 4.6A1.5 1.5 0 0 1 6.6 3.7h10.8a1.5 1.5 0 0 1 1.4.9L21 9.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-9520fa2b></path><path d="M9.6 13.6h4.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-9520fa2b></path></svg></span><p class="sp-empty__t" data-v-9520fa2b>\u5E97\u94FA\u4E0D\u5B58\u5728\u6216\u5DF2\u5173\u95ED</p><p class="sp-empty__d" data-v-9520fa2b>\u8BE5\u5E97\u94FA\u53EF\u80FD\u5DF2\u4E0B\u7EBF\uFF0C\u53BB\u54C1\u724C\u4E13\u533A\u770B\u770B\u5176\u5B83\u5E97\u94FA\u5427</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "sp-empty__btn",
          to: "/store"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u54C1\u724C\u4E13\u533A`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u54C1\u724C\u4E13\u533A")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<!--[--><header class="sp-hero" data-v-9520fa2b><span class="sp-hero__logo" data-v-9520fa2b>`);
        if (unref(logo) && !unref(logoFail)) {
          _push(`<img${ssrRenderAttr("src", unref(logo))}${ssrRenderAttr("alt", unref(info).name)} data-v-9520fa2b>`);
        } else {
          _push(`<span class="sp-hero__ph" data-v-9520fa2b>${ssrInterpolate((unref(info).name || "?").slice(0, 1))}</span>`);
        }
        _push(`</span><div class="sp-hero__main" data-v-9520fa2b><h1 class="sp-hero__name"${ssrRenderAttr("title", unref(info).name)} data-v-9520fa2b>${ssrInterpolate(unref(info).name)}</h1><div class="sp-hero__tags" data-v-9520fa2b><span class="sp-tag sp-tag--type" data-v-9520fa2b>${ssrInterpolate(unref(shopType))}</span><span class="sp-tag sp-tag--verify" data-v-9520fa2b><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9520fa2b><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" data-v-9520fa2b></path><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-9520fa2b></path></svg> ${ssrInterpolate(unref(isCompany) ? "\u5DF2\u6838\u9A8C\u8425\u4E1A\u6267\u7167" : "\u5DF2\u5B9E\u540D\u8BA4\u8BC1")}</span>`);
        if (unref(info).ys) {
          _push(`<span class="sp-tag sp-tag--ys"${ssrRenderAttr("title", unref(info).ys)} data-v-9520fa2b>${ssrInterpolate(unref(info).ys)}</span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="sp-hero__stats" data-v-9520fa2b><span class="sp-stat" data-v-9520fa2b><b class="num" data-v-9520fa2b>${ssrInterpolate(fmtScore(unref(info).score))}</b><em data-v-9520fa2b>\u7EFC\u5408\u8BC4\u5206</em></span><span class="sp-stat" data-v-9520fa2b><b class="num" data-v-9520fa2b>${ssrInterpolate(unref(info).follow_num || 0)}</b><em data-v-9520fa2b>\u5173\u6CE8\u4EBA\u6570</em></span><span class="sp-stat" data-v-9520fa2b><b class="num" data-v-9520fa2b>${ssrInterpolate(unref(info).view || 0)}</b><em data-v-9520fa2b>\u5E97\u94FA\u6D4F\u89C8</em></span>`);
        if (unref(info).create_time) {
          _push(`<span class="sp-stat" data-v-9520fa2b><b class="num" data-v-9520fa2b>${ssrInterpolate(String(unref(info).create_time).slice(0, 10))}</b><em data-v-9520fa2b>\u5165\u9A7B\u65F6\u95F4</em></span>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div></div><div class="sp-hero__side" data-v-9520fa2b><form class="sp-srh" data-v-9520fa2b><span class="sp-srh__ico" data-v-9520fa2b><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9520fa2b><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-9520fa2b></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-9520fa2b></path></svg></span><input${ssrRenderAttr("value", unref(kw))} class="sp-srh__input" type="text" placeholder="\u5728\u5E97\u5185\u641C\u7D22\u4EA7\u54C1\u578B\u53F7 / \u540D\u79F0" data-v-9520fa2b><button class="sp-srh__btn" type="submit" data-v-9520fa2b>\u641C\u7D22</button></form><button class="${ssrRenderClass([{ "is-on": unref(isFollow) }, "sp-follow"])}" type="button" data-v-9520fa2b><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9520fa2b>`);
        if (!unref(isFollow)) {
          _push(`<path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-9520fa2b></path>`);
        } else {
          _push(`<path d="m5.5 12.5 4.4 4.4L18.5 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-9520fa2b></path>`);
        }
        _push(`</svg> ${ssrInterpolate(unref(isFollow) ? "\u5DF2\u5173\u6CE8" : "\u5173\u6CE8\u5E97\u94FA")}</button></div></header><nav class="sp-tabs" data-v-9520fa2b><!--[-->`);
        ssrRenderList(tabs, (t) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: t.to,
            class: ["sp-tab", { "is-on": isActive(t.match) }],
            to: `/store/${unref(id)}${t.to}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(t.label)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(t.label), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--><span class="sp-tabs__right" data-v-9520fa2b>`);
        if (unref(hasContact)) {
          _push(`<button class="sp-tabs__contact" type="button" data-v-9520fa2b><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9520fa2b><path d="M4.5 13v-1.2a7.5 7.5 0 0 1 15 0V13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-9520fa2b></path><rect x="3" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.8" data-v-9520fa2b></rect><rect x="17.6" y="12.6" width="3.4" height="5.4" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.8" data-v-9520fa2b></rect><path d="M19.3 18v.6a2.4 2.4 0 0 1-2.4 2.4H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" data-v-9520fa2b></path></svg> \u8054\u7CFB\u65B9\u5F0F </button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</span></nav>`);
        if (unref(contactOpen)) {
          _push(`<div class="sp-contactpop" data-v-9520fa2b>`);
          if (unref(info).contacts) {
            _push(`<div class="sp-contactpop__row" data-v-9520fa2b><span data-v-9520fa2b>\u8054\u7CFB\u4EBA</span><b data-v-9520fa2b>${ssrInterpolate(unref(info).contacts)}</b></div>`);
          } else {
            _push(`<!---->`);
          }
          if (unref(info).phone || unref(info).tel) {
            _push(`<div class="sp-contactpop__row" data-v-9520fa2b><span data-v-9520fa2b>\u7535\u8BDD</span><b class="num" data-v-9520fa2b>${ssrInterpolate(unref(info).phone || unref(info).tel)}</b></div>`);
          } else {
            _push(`<!---->`);
          }
          if (unref(info).qq) {
            _push(`<div class="sp-contactpop__row" data-v-9520fa2b><span data-v-9520fa2b>QQ</span><b class="num" data-v-9520fa2b>${ssrInterpolate(unref(info).qq)}</b></div>`);
          } else {
            _push(`<!---->`);
          }
          if (unref(info).email) {
            _push(`<div class="sp-contactpop__row" data-v-9520fa2b><span data-v-9520fa2b>\u90AE\u7BB1</span><b data-v-9520fa2b>${ssrInterpolate(unref(info).email)}</b></div>`);
          } else {
            _push(`<!---->`);
          }
          if (unref(info).address) {
            _push(`<div class="sp-contactpop__row" data-v-9520fa2b><span data-v-9520fa2b>\u5730\u5740</span><b data-v-9520fa2b>${ssrInterpolate(unref(info).address)}</b></div>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="sp-grid" data-v-9520fa2b>`);
        _push(ssrRenderComponent(_component_StoreAside, {
          id: unref(id),
          info: unref(info),
          clist: unref(clist)
        }, null, _parent));
        _push(`<main class="sp-main" data-v-9520fa2b>`);
        _push(ssrRenderComponent(_component_NuxtPage, null, null, _parent));
        _push(`</main></div><!--]-->`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-9520fa2b"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-BQtnd2bN.mjs.map
