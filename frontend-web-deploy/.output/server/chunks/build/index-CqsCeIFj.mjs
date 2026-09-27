import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrRenderList, ssrInterpolate, ssrRenderClass } from 'vue/server-renderer';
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
    let __temp, __restore;
    usePageCss("news", "gong");
    const route = useRoute();
    useRouter();
    const cid = computed(() => Number(route.query.cid || 0));
    const page = computed(() => Number(route.query.page || 1));
    const word = ref(String(route.query.word || ""));
    const clist = ref([]);
    const list = ref([]);
    const hlist = ref([]);
    const nlist = ref([]);
    const adv = ref([]);
    const lastPage = ref(1);
    const adFail = ref(false);
    const imgFail = ref({});
    const adImage = computed(() => {
      var _a;
      return ((_a = adv.value[0]) == null ? void 0 : _a.pic) || "/statics/home/default/image/new.jpg";
    });
    const pageList = computed(() => {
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
      try {
        const d = await apiGet("/api/article/index", { cid: cid.value, page: page.value, word: word.value });
        clist.value = d.clist || [];
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        hlist.value = d.hlist || [];
        nlist.value = d.nlist || [];
        adv.value = d.adv || [];
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6587\u7AE0\u8D44\u8BAF - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(
      () => route.query,
      () => {
        word.value = String(route.query.word || "");
        load();
      }
    );
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "at-page" }, _attrs))} data-v-67b6e29d><div class="at-bar" data-v-67b6e29d><div class="container at-bar__in" data-v-67b6e29d>`);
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
      _push(`<span class="at-bar__sep" data-v-67b6e29d>&gt;</span><span class="at-bar__cur" data-v-67b6e29d>\u65B0\u95FB\u8D44\u8BAF</span></div></div><div class="container at-wrap" data-v-67b6e29d><header class="at-hero" data-v-67b6e29d><div class="at-hero__txt" data-v-67b6e29d><p class="at-hero__eyebrow" data-v-67b6e29d>NEWS</p><h1 class="at-hero__ttl" data-v-67b6e29d>\u65B0\u95FB\u8D44\u8BAF</h1><p class="at-hero__sub" data-v-67b6e29d>\u884C\u4E1A\u52A8\u6001 \xB7 \u539F\u5382\u53D1\u5E03 \xB7 \u884C\u60C5\u89E3\u8BFB</p></div>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "at-hero__banner",
        to: "/article",
        "aria-label": "\u8D44\u8BAFbanner"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            if (!unref(adFail)) {
              _push2(`<img${ssrRenderAttr("src", unref(adImage))} alt="\u5E7F\u544A" data-v-67b6e29d${_scopeId}>`);
            } else {
              _push2(`<span class="at-hero__bannerph" data-v-67b6e29d${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d${_scopeId}><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-67b6e29d${_scopeId}></path><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-67b6e29d${_scopeId}></path></svg> \u884C\u4E1A\u8D44\u8BAF\u901F\u9012 </span>`);
            }
          } else {
            return [
              !unref(adFail) ? (openBlock(), createBlock("img", {
                key: 0,
                src: unref(adImage),
                alt: "\u5E7F\u544A",
                onError: ($event) => adFail.value = true
              }, null, 40, ["src", "onError"])) : (openBlock(), createBlock("span", {
                key: 1,
                class: "at-hero__bannerph"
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
                ])),
                createTextVNode(" \u884C\u4E1A\u8D44\u8BAF\u901F\u9012 ")
              ]))
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</header><div class="at-grid" data-v-67b6e29d><main class="at-main" data-v-67b6e29d><nav class="at-tabs" data-v-67b6e29d>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["at-tab", { "is-on": unref(cid) === 0 }],
        to: "/article"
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
      _push(`<!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: c.id,
          class: ["at-tab", { "is-on": unref(cid) === c.id }],
          to: `/article?cid=${c.id}`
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
      });
      _push(`<!--]--></nav><section class="at-sec" data-v-67b6e29d><header class="at-sec__hd" data-v-67b6e29d><h2 class="u-section-title" data-v-67b6e29d>\u6700\u65B0\u65B0\u95FB</h2><span class="at-sec__hint" data-v-67b6e29d>`);
      if (unref(word)) {
        _push(`<!--[-->\u641C\u7D22\u300C${ssrInterpolate(unref(word))}\u300D<!--]-->`);
      } else {
        _push(`<!--[-->\u5171 ${ssrInterpolate(unref(lastPage))} \u9875<!--]-->`);
      }
      _push(`</span></header>`);
      if (unref(list).length) {
        _push(`<ul class="at-list" data-v-67b6e29d><!--[-->`);
        ssrRenderList(unref(list), (a) => {
          _push(`<li class="at-item" data-v-67b6e29d>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "at-item__pic",
            to: `/article/${a.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (a.img && !unref(imgFail)[a.id]) {
                  _push2(`<img${ssrRenderAttr("src", a.img)}${ssrRenderAttr("alt", a.title)} loading="lazy" data-v-67b6e29d${_scopeId}>`);
                } else {
                  _push2(`<span class="at-item__ph" data-v-67b6e29d${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d${_scopeId}><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-67b6e29d${_scopeId}></path><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-67b6e29d${_scopeId}></path></svg></span>`);
                }
              } else {
                return [
                  a.img && !unref(imgFail)[a.id] ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: a.img,
                    alt: a.title,
                    loading: "lazy",
                    onError: ($event) => unref(imgFail)[a.id] = true
                  }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                    key: 1,
                    class: "at-item__ph"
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
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="at-item__body" data-v-67b6e29d><h3 class="at-item__ttl" data-v-67b6e29d>`);
          if (a.pos == 1) {
            _push(`<i class="at-item__top" data-v-67b6e29d>\u7F6E\u9876</i>`);
          } else {
            _push(`<!---->`);
          }
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/article/${a.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(a.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(a.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</h3><div class="at-item__meta" data-v-67b6e29d><span class="at-item__m" data-v-67b6e29d><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-67b6e29d></rect><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-67b6e29d></path></svg> ${ssrInterpolate(a.create_time)}</span><span class="at-item__m" data-v-67b6e29d><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d><path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-67b6e29d></path><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" data-v-67b6e29d></circle></svg><span class="num" data-v-67b6e29d>${ssrInterpolate(a.views)}</span></span></div>`);
          if (a.desc) {
            _push(`<p class="at-item__desc" data-v-67b6e29d>${ssrInterpolate(a.desc)}</p>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "at-item__go",
            to: `/article/${a.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span data-v-67b6e29d${_scopeId}>\u9605\u8BFB</span><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-67b6e29d${_scopeId}></path></svg>`);
              } else {
                return [
                  createVNode("span", null, "\u9605\u8BFB"),
                  (openBlock(), createBlock("svg", {
                    viewBox: "0 0 24 24",
                    "aria-hidden": "true"
                  }, [
                    createVNode("path", {
                      d: "M5 12h14M13 6l6 6-6 6",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.9",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round"
                    })
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<div class="at-empty" data-v-67b6e29d><p data-v-67b6e29d>\u6682\u65E0\u76F8\u5173\u65B0\u95FB</p></div>`);
      }
      if (unref(lastPage) > 1) {
        _push(`<nav class="list_pagination" data-v-67b6e29d><ul class="pagination" data-v-67b6e29d><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-67b6e29d><a href="javascript:;" data-v-67b6e29d>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-67b6e29d><a href="javascript:;" data-v-67b6e29d>${ssrInterpolate(p)}</a></li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-67b6e29d><a href="javascript:;" data-v-67b6e29d>\u4E0B\u4E00\u9875</a></li></ul></nav>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section></main><aside class="at-side" data-v-67b6e29d><div class="at-search" data-v-67b6e29d><div class="at-search__box" data-v-67b6e29d><span class="at-search__ico" data-v-67b6e29d><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-67b6e29d></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-67b6e29d></path></svg></span><input${ssrRenderAttr("value", unref(word))} type="text" class="at-search__input" placeholder="\u641C\u7D22\u8D44\u8BAF\u5185\u5BB9" data-v-67b6e29d><button class="at-search__btn" type="button" data-v-67b6e29d>\u641C\u7D22</button></div></div><section class="at-sidecard" data-v-67b6e29d><h2 class="at-sidecard__ttl" data-v-67b6e29d><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-67b6e29d></path></svg> \u70ED\u95E8\u65B0\u95FB </h2>`);
      if (unref(hlist).length) {
        _push(`<ol class="at-rank" data-v-67b6e29d><!--[-->`);
        ssrRenderList(unref(hlist), (a, i) => {
          _push(`<li class="at-rank__item" data-v-67b6e29d><span class="${ssrRenderClass([{ "is-top": i < 3 }, "at-rank__no"])}" data-v-67b6e29d>${ssrInterpolate(i + 1)}</span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "at-rank__ttl",
            to: `/article/${a.id}`,
            title: a.title
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(a.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(a.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ol>`);
      } else {
        _push(`<p class="at-sidecard__empty" data-v-67b6e29d>\u6682\u65E0\u6570\u636E</p>`);
      }
      _push(`</section><section class="at-sidecard" data-v-67b6e29d><h2 class="at-sidecard__ttl" data-v-67b6e29d><svg viewBox="0 0 24 24" aria-hidden="true" data-v-67b6e29d><path d="M12 6v6l4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" data-v-67b6e29d></path><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-67b6e29d></circle></svg> \u6700\u65B0\u53D1\u5E03 </h2>`);
      if (unref(nlist).length) {
        _push(`<ul class="at-latest" data-v-67b6e29d><!--[-->`);
        ssrRenderList(unref(nlist), (a) => {
          _push(`<li class="at-latest__item" data-v-67b6e29d>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "at-latest__ttl",
            to: `/article/${a.id}`,
            title: a.title
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(a.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(a.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="at-sidecard__empty" data-v-67b6e29d>\u6682\u65E0\u6570\u636E</p>`);
      }
      _push(`</section></aside></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/article/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-67b6e29d"]]);

export { index as default };
//# sourceMappingURL=index-CqsCeIFj.mjs.map
