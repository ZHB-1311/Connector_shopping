import { e as _export_sfc, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, ref, withAsyncContext, computed, watch, mergeProps, withCtx, createTextVNode, unref, createVNode, openBlock, createBlock, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrRenderList, ssrIncludeBooleanAttr, ssrLooseContain, ssrRenderClass } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useAsyncData } from './asyncData-CyA6CRcC.mjs';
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

const banner = "/statics/home/default/image/brand-banner-4.jpg";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("store");
    const keyword = ref("");
    const applied = ref("");
    const types = ref([]);
    const cids = ref([]);
    const sorted = ref(false);
    const activeLetter = ref("");
    const bannerFail = ref(false);
    const imgFail = ref({});
    const { data } = ([__temp, __restore] = withAsyncContext(() => useAsyncData(
      "store-index",
      () => apiGet("/api/webStore/index", {
        cids: cids.value.join(","),
        types: types.value.join(",")
      }).catch(() => ({})),
      { watch: [cids, types] }
    )), __temp = await __temp, __restore(), __temp);
    const tseller = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.tseller) || [];
    });
    const nseller = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.nseller) || [];
    });
    const alist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.alist) || [];
    });
    const cateList = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.cate_list) || [];
    });
    const rawGroups = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.slist) || {};
    });
    const groups = computed(() => {
      const kw = applied.value.trim();
      const out = {};
      for (const l of Object.keys(rawGroups.value)) {
        const g = rawGroups.value[l];
        const list = (g.list || []).filter((s) => !kw || String(s.name).includes(kw));
        if (list.length) out[l] = { num: list.length, list };
      }
      return out;
    });
    const letters = computed(() => Object.keys(groups.value));
    const totalNum = computed(() => letters.value.reduce((n, l) => n + groups.value[l].num, 0));
    const selectedCates = computed(() => cateList.value.filter((c) => cids.value.includes(c.id)));
    const allStores = computed(() => {
      const arr = [];
      for (const l of Object.keys(rawGroups.value)) arr.push(...rawGroups.value[l].list || []);
      return arr.sort((a, b) => Number(b.id) - Number(a.id));
    });
    watch(letters, (v) => {
      if (!v.length) {
        activeLetter.value = "";
        return;
      }
      if (!v.includes(activeLetter.value)) activeLetter.value = v[0];
    }, { immediate: true });
    function fmtMD(t) {
      if (!t) return "";
      return String(t).slice(5, 10);
    }
    useHead({ title: "\u5546\u5BB6\u4E13\u533A - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "st-page" }, _attrs))} data-v-0358584a><div class="st-bar" data-v-0358584a><div class="container st-bar__in" data-v-0358584a>`);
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
      _push(`<span class="st-bar__sep" data-v-0358584a>&gt;</span><span class="st-bar__cur" data-v-0358584a>\u54C1\u724C\u4E13\u533A</span></div></div><div class="container st-wrap" data-v-0358584a><header class="st-hero" data-v-0358584a>`);
      if (!unref(bannerFail)) {
        _push(`<img class="st-hero__bg"${ssrRenderAttr("src", banner)} alt="" data-v-0358584a>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="st-hero__mask" data-v-0358584a></div><div class="st-hero__txt" data-v-0358584a><p class="st-hero__eyebrow" data-v-0358584a>STORES</p><h1 class="st-hero__ttl" data-v-0358584a>\u54C1\u724C\u4E13\u533A</h1><p class="st-hero__sub" data-v-0358584a>2000+ \u56FD\u5185\u5916\u77E5\u540D\u54C1\u724C\u5165\u9A7B \xB7 \u539F\u5382\u6388\u6743 \xB7 \u4E00\u7AD9\u76F4\u91C7</p></div><ul class="st-hero__stats" data-v-0358584a><li data-v-0358584a><b class="num" data-v-0358584a>${ssrInterpolate(unref(tseller).length)}</b><span data-v-0358584a>\u70ED\u95E8\u5E97\u94FA</span></li><li data-v-0358584a><b class="num" data-v-0358584a>${ssrInterpolate(unref(nseller).length)}</b><span data-v-0358584a>\u6700\u65B0\u5165\u9A7B</span></li><li data-v-0358584a><b class="num" data-v-0358584a>${ssrInterpolate(unref(totalNum))}</b><span data-v-0358584a>\u6536\u5F55\u5E97\u94FA</span></li></ul></header><section class="st-sec" data-v-0358584a><header class="st-sec__hd" data-v-0358584a><h2 class="u-section-title" data-v-0358584a>\u70ED\u95E8\u5E97\u94FA</h2><span class="st-sec__hint" data-v-0358584a>\u6309\u70ED\u5EA6\u63A8\u8350</span></header>`);
      if (unref(tseller).length) {
        _push(`<div class="st-shops" data-v-0358584a><!--[-->`);
        ssrRenderList(unref(tseller), (vo) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: vo.id,
            class: "st-shop",
            to: `/store/${vo.id}`,
            title: vo.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="st-shop__logo" data-v-0358584a${_scopeId}>`);
                if (vo.shop_logo && !unref(imgFail)[`s${vo.id}`]) {
                  _push2(`<img${ssrRenderAttr("src", vo.shop_logo)}${ssrRenderAttr("alt", vo.name)} loading="lazy" data-v-0358584a${_scopeId}>`);
                } else {
                  _push2(`<span class="st-shop__ph" data-v-0358584a${_scopeId}>${ssrInterpolate((vo.name || "?").slice(0, 1))}</span>`);
                }
                _push2(`</span><span class="st-shop__name" data-v-0358584a${_scopeId}>${ssrInterpolate(vo.name)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "st-shop__logo" }, [
                    vo.shop_logo && !unref(imgFail)[`s${vo.id}`] ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: vo.shop_logo,
                      alt: vo.name,
                      loading: "lazy",
                      onError: ($event) => unref(imgFail)[`s${vo.id}`] = true
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "st-shop__ph"
                    }, toDisplayString((vo.name || "?").slice(0, 1)), 1))
                  ]),
                  createVNode("span", { class: "st-shop__name" }, toDisplayString(vo.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<p class="st-empty" data-v-0358584a>\u6682\u65E0\u70ED\u95E8\u5E97\u94FA</p>`);
      }
      _push(`</section><div class="st-two" data-v-0358584a><section class="st-sec" data-v-0358584a><header class="st-sec__hd" data-v-0358584a><h2 class="u-section-title" data-v-0358584a>\u6700\u65B0\u5165\u9A7B</h2></header><!--[-->`);
      ssrRenderList(unref(nseller), (s, ks) => {
        _push(`<!--[-->`);
        if (ks === 0) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "st-feature",
            to: `/store/${s.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="st-feature__pic" data-v-0358584a${_scopeId}>`);
                if (s.shop_logo && !unref(imgFail)[`n${s.id}`]) {
                  _push2(`<img${ssrRenderAttr("src", s.shop_logo)}${ssrRenderAttr("alt", s.name)} data-v-0358584a${_scopeId}>`);
                } else {
                  _push2(`<span class="st-feature__ph" data-v-0358584a${_scopeId}>${ssrInterpolate((s.name || "?").slice(0, 1))}</span>`);
                }
                _push2(`</span><span class="st-feature__info" data-v-0358584a${_scopeId}><span class="st-feature__name" data-v-0358584a${_scopeId}>${ssrInterpolate(s.name)}</span><span class="st-feature__desc" data-v-0358584a${_scopeId}>${ssrInterpolate(s.desc)}</span></span>`);
              } else {
                return [
                  createVNode("span", { class: "st-feature__pic" }, [
                    s.shop_logo && !unref(imgFail)[`n${s.id}`] ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: s.shop_logo,
                      alt: s.name,
                      onError: ($event) => unref(imgFail)[`n${s.id}`] = true
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "st-feature__ph"
                    }, toDisplayString((s.name || "?").slice(0, 1)), 1))
                  ]),
                  createVNode("span", { class: "st-feature__info" }, [
                    createVNode("span", { class: "st-feature__name" }, toDisplayString(s.name), 1),
                    createVNode("span", { class: "st-feature__desc" }, toDisplayString(s.desc), 1)
                  ])
                ];
              }
            }),
            _: 2
          }, _parent));
        } else {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "st-line",
            to: `/store/${s.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="st-line__name" data-v-0358584a${_scopeId}>${ssrInterpolate(s.name)}</span><span class="st-line__desc" data-v-0358584a${_scopeId}>${ssrInterpolate(s.desc)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "st-line__name" }, toDisplayString(s.name), 1),
                  createVNode("span", { class: "st-line__desc" }, toDisplayString(s.desc), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        }
        _push(`<!--]-->`);
      });
      _push(`<!--]-->`);
      if (!unref(nseller).length) {
        _push(`<p class="st-empty" data-v-0358584a>\u6682\u65E0\u5165\u9A7B\u5E97\u94FA</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section><section class="st-sec" data-v-0358584a><header class="st-sec__hd" data-v-0358584a><h2 class="u-section-title" data-v-0358584a>\u54C1\u724C\u8D44\u8BAF</h2></header><!--[-->`);
      ssrRenderList(unref(alist), (s, ks) => {
        _push(`<!--[-->`);
        if (ks === 0) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "st-news",
            target: "_blank",
            to: `/store/${s.seller_id}/news?news-id=${s.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="st-news__pic" data-v-0358584a${_scopeId}>`);
                if (s.img && !unref(imgFail)[`a${s.id}`]) {
                  _push2(`<img${ssrRenderAttr("src", s.img)}${ssrRenderAttr("alt", s.title)} data-v-0358584a${_scopeId}>`);
                } else {
                  _push2(`<span class="st-news__ph" data-v-0358584a${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0358584a${_scopeId}><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-0358584a${_scopeId}></path><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-0358584a${_scopeId}></path></svg></span>`);
                }
                _push2(`</span><span class="st-news__info" data-v-0358584a${_scopeId}><span class="st-news__ttl" data-v-0358584a${_scopeId}>${ssrInterpolate(s.title)}</span><span class="st-news__desc" data-v-0358584a${_scopeId}>${ssrInterpolate(s.desc)}</span></span>`);
              } else {
                return [
                  createVNode("span", { class: "st-news__pic" }, [
                    s.img && !unref(imgFail)[`a${s.id}`] ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: s.img,
                      alt: s.title,
                      onError: ($event) => unref(imgFail)[`a${s.id}`] = true
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "st-news__ph"
                    }, [
                      (openBlock(), createBlock("svg", {
                        viewBox: "0 0 24 24",
                        "aria-hidden": "true"
                      }, [
                        createVNode("path", {
                          d: "M5.5 4.5h9l4 4v11h-13z",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "1.5",
                          "stroke-linejoin": "round"
                        }),
                        createVNode("path", {
                          d: "M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "1.5",
                          "stroke-linecap": "round"
                        })
                      ]))
                    ]))
                  ]),
                  createVNode("span", { class: "st-news__info" }, [
                    createVNode("span", { class: "st-news__ttl" }, toDisplayString(s.title), 1),
                    createVNode("span", { class: "st-news__desc" }, toDisplayString(s.desc), 1)
                  ])
                ];
              }
            }),
            _: 2
          }, _parent));
        } else {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "st-line",
            target: "_blank",
            to: `/store/${s.seller_id}/news?news-id=${s.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="st-line__name" data-v-0358584a${_scopeId}>${ssrInterpolate(s.title)}</span><span class="st-line__date num" data-v-0358584a${_scopeId}>${ssrInterpolate(fmtMD(s.create_time))}</span>`);
              } else {
                return [
                  createVNode("span", { class: "st-line__name" }, toDisplayString(s.title), 1),
                  createVNode("span", { class: "st-line__date num" }, toDisplayString(fmtMD(s.create_time)), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        }
        _push(`<!--]-->`);
      });
      _push(`<!--]-->`);
      if (!unref(alist).length) {
        _push(`<p class="st-empty" data-v-0358584a>\u6682\u65E0\u54C1\u724C\u8D44\u8BAF</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section></div><section class="st-sec" data-v-0358584a><header class="st-sec__hd" data-v-0358584a><h2 class="u-section-title" data-v-0358584a>\u5546\u5BB6\u5E97\u94FA\u7B5B\u9009</h2><span class="st-sec__hint" data-v-0358584a>\u5171 ${ssrInterpolate(unref(totalNum))} \u5BB6\u5E97\u94FA</span></header><div class="st-filter" data-v-0358584a><aside class="st-side" data-v-0358584a><h3 class="st-side__ttl" data-v-0358584a>\u7B5B\u9009\u5668</h3><div class="st-srh" data-v-0358584a><span class="st-srh__ico" data-v-0358584a><svg viewBox="0 0 24 24" aria-hidden="true" data-v-0358584a><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-0358584a></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-0358584a></path></svg></span><input${ssrRenderAttr("value", unref(keyword))} class="st-srh__input" type="text" placeholder="\u8BF7\u8F93\u5165\u5E97\u94FA\u540D\u79F0" maxlength="50" data-v-0358584a><button class="st-srh__btn" type="button" data-v-0358584a>\u641C\u7D22</button></div><div class="st-side__grp" data-v-0358584a><h4 class="st-side__k" data-v-0358584a>\u5E97\u94FA\u7C7B\u578B</h4><label class="st-check" data-v-0358584a><input${ssrIncludeBooleanAttr(Array.isArray(unref(types)) ? ssrLooseContain(unref(types), "2") : unref(types)) ? " checked" : ""} type="checkbox" value="2" data-v-0358584a><span data-v-0358584a>\u56FD\u9645\u54C1\u724C</span></label><label class="st-check" data-v-0358584a><input${ssrIncludeBooleanAttr(Array.isArray(unref(types)) ? ssrLooseContain(unref(types), "1") : unref(types)) ? " checked" : ""} type="checkbox" value="1" data-v-0358584a><span data-v-0358584a>\u56FD\u4EA7\u54C1\u724C</span></label></div><div class="st-side__grp" data-v-0358584a><h4 class="st-side__k" data-v-0358584a> \u76EE\u5F55\u5206\u7C7B <em class="num" data-v-0358584a>${ssrInterpolate(unref(cateList).length)}</em></h4><div class="st-side__scroll" data-v-0358584a><!--[-->`);
      ssrRenderList(unref(cateList), (l) => {
        _push(`<label class="st-check" data-v-0358584a><input${ssrIncludeBooleanAttr(Array.isArray(unref(cids)) ? ssrLooseContain(unref(cids), l.id) : unref(cids)) ? " checked" : ""} type="checkbox"${ssrRenderAttr("value", l.id)} data-v-0358584a><span data-v-0358584a>${ssrInterpolate(l.name)}</span><em class="st-check__n num" data-v-0358584a>${ssrInterpolate(l.shop_count)}</em></label>`);
      });
      _push(`<!--]--></div></div></aside><div class="st-list" data-v-0358584a>`);
      if (unref(selectedCates).length) {
        _push(`<div class="st-chips" data-v-0358584a><span class="st-chips__k" data-v-0358584a>\u5DF2\u9009\u6761\u4EF6</span><!--[-->`);
        ssrRenderList(unref(selectedCates), (c) => {
          _push(`<button class="st-chip" type="button" data-v-0358584a>${ssrInterpolate(c.name)} <svg viewBox="0 0 24 24" aria-hidden="true" data-v-0358584a><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-0358584a></path></svg></button>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<div class="st-index" data-v-0358584a><!--[-->`);
      ssrRenderList(unref(letters), (l) => {
        _push(`<a class="${ssrRenderClass([{ "is-on": unref(activeLetter) === l }, "st-index__l"])}" href="javascript:;" data-v-0358584a>${ssrInterpolate(l)}</a>`);
      });
      _push(`<!--]-->`);
      if (!unref(sorted)) {
        _push(`<button class="st-index__sort" type="button" data-v-0358584a>\u6309\u65F6\u95F4\u6392\u5E8F</button>`);
      } else {
        _push(`<button class="st-index__sort is-on" type="button" data-v-0358584a>\u6309\u5B57\u6BCD\u5206\u7EC4</button>`);
      }
      _push(`</div>`);
      if (!unref(sorted)) {
        _push(`<div class="st-groups" data-v-0358584a><!--[-->`);
        ssrRenderList(unref(letters), (l) => {
          _push(`<div${ssrRenderAttr("id", `100${l}`)} class="st-group" data-v-0358584a><h3 class="st-group__hd" data-v-0358584a><span class="st-group__l" data-v-0358584a>${ssrInterpolate(l)}</span><span class="st-group__n num" data-v-0358584a>${ssrInterpolate(unref(groups)[l].num)}</span></h3><div class="st-group__body" data-v-0358584a><!--[-->`);
          ssrRenderList(unref(groups)[l].list, (zs) => {
            _push(ssrRenderComponent(_component_NuxtLink, {
              key: zs.id,
              class: "st-link",
              target: "_blank",
              to: `/store/${zs.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(zs.name)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(zs.name), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
          });
          _push(`<!--]--></div></div>`);
        });
        _push(`<!--]-->`);
        if (!unref(letters).length) {
          _push(`<p class="st-empty" data-v-0358584a>\u6CA1\u6709\u5339\u914D\u7684\u5E97\u94FA</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      } else {
        _push(`<div class="st-combined" data-v-0358584a><!--[-->`);
        ssrRenderList(unref(allStores), (zs) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: zs.id,
            class: "st-link",
            target: "_blank",
            to: `/store/${zs.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(zs.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(zs.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]-->`);
        if (!unref(allStores).length) {
          _push(`<p class="st-empty" data-v-0358584a>\u6682\u65E0\u5E97\u94FA</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
      }
      _push(`</div></div></section></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-0358584a"]]);

export { index as default };
//# sourceMappingURL=index-D5h1LfJw.mjs.map
