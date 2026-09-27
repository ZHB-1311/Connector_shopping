import { e as _export_sfc, u as useRoute, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, withAsyncContext, mergeProps, withCtx, createTextVNode, unref, toDisplayString, openBlock, createBlock, createVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useAsyncData } from './asyncData-CD3ub0C-.mjs';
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
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("news", "gong");
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`article-${id.value}`, async () => {
      try {
        return await apiGet("/api/article/detail", { id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const info = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.info;
    });
    const cateinfo = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.cateinfo;
    });
    const prev = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.prev;
    });
    const next = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.next;
    });
    const hotnews = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.hotnews) || [];
    });
    const newnews = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.newnews) || [];
    });
    const tags = computed(() => {
      var _a;
      const t = (_a = info.value) == null ? void 0 : _a.tag;
      return Array.isArray(t) ? t.filter(Boolean) : [];
    });
    function hasArticle(v) {
      return !!v && typeof v === "object" && !!v.id;
    }
    useHead(() => {
      var _a;
      return { title: `${((_a = info.value) == null ? void 0 : _a.title) || "\u6587\u7AE0"} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` };
    });
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "ad-page" }, _attrs))} data-v-a098d4f3><div class="ad-bar" data-v-a098d4f3><div class="container ad-bar__in" data-v-a098d4f3>`);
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
      _push(`<span class="ad-bar__sep" data-v-a098d4f3>&gt;</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, { to: "/article" }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u65B0\u95FB\u8D44\u8BAF`);
          } else {
            return [
              createTextVNode("\u65B0\u95FB\u8D44\u8BAF")
            ];
          }
        }),
        _: 1
      }, _parent));
      if ((_a = unref(cateinfo)) == null ? void 0 : _a.name) {
        _push(`<!--[--><span class="ad-bar__sep" data-v-a098d4f3>&gt;</span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/article?cid=${unref(cateinfo).id}`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(unref(cateinfo).name)}`);
            } else {
              return [
                createTextVNode(toDisplayString(unref(cateinfo).name), 1)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`<!--]-->`);
      } else {
        _push(`<!---->`);
      }
      if ((_b = unref(info)) == null ? void 0 : _b.title) {
        _push(`<!--[--><span class="ad-bar__sep" data-v-a098d4f3>&gt;</span><span class="ad-bar__cur" data-v-a098d4f3>${ssrInterpolate(unref(info).title)}</span><!--]-->`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div><div class="container ad-wrap" data-v-a098d4f3>`);
      if (!unref(info)) {
        _push(`<div class="ad-empty" data-v-a098d4f3><span class="ad-empty__ico" data-v-a098d4f3><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-a098d4f3></path><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-a098d4f3></path></svg></span><p class="ad-empty__t" data-v-a098d4f3>\u6587\u7AE0\u4E0D\u5B58\u5728\u6216\u5DF2\u5220\u9664</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ad-empty__btn",
          to: "/article"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u65B0\u95FB\u8D44\u8BAF`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u65B0\u95FB\u8D44\u8BAF")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="ad-grid" data-v-a098d4f3><main class="ad-main" data-v-a098d4f3><article class="ad-card" data-v-a098d4f3><header class="ad-art__hd" data-v-a098d4f3><h1 class="ad-art__ttl" data-v-a098d4f3>${ssrInterpolate(unref(info).title)}</h1><div class="ad-art__meta" data-v-a098d4f3><span class="ad-art__m" data-v-a098d4f3><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-a098d4f3></rect><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-a098d4f3></path></svg> ${ssrInterpolate(unref(info).create_time)}</span><span class="ad-art__m" data-v-a098d4f3><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3><path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-a098d4f3></path><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" data-v-a098d4f3></circle></svg><span class="num" data-v-a098d4f3>${ssrInterpolate(unref(info).views)}</span></span>`);
        if ((_c = unref(cateinfo)) == null ? void 0 : _c.name) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ad-art__cate",
            to: `/article?cid=${unref(cateinfo).id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(unref(cateinfo).name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(unref(cateinfo).name), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<!---->`);
        }
        _push(`</div>`);
        if (unref(tags).length) {
          _push(`<div class="ad-art__tags" data-v-a098d4f3><!--[-->`);
          ssrRenderList(unref(tags), (t, i) => {
            _push(ssrRenderComponent(_component_NuxtLink, {
              key: i,
              class: "ad-tag",
              to: `/article?word=${encodeURIComponent(t)}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`# ${ssrInterpolate(t)}`);
                } else {
                  return [
                    createTextVNode("# " + toDisplayString(t), 1)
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
        _push(`</header>`);
        if (unref(info).desc) {
          _push(`<p class="ad-art__desc" data-v-a098d4f3>${ssrInterpolate(unref(info).desc)}</p>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="ad-art__body" data-v-a098d4f3>${(_d = unref(info).content || "") != null ? _d : ""}</div><footer class="ad-art__ft" data-v-a098d4f3>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ad-art__back",
          to: "/article"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3${_scopeId}><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-a098d4f3${_scopeId}></path></svg> \u8FD4\u56DE\u5217\u8868 `);
            } else {
              return [
                (openBlock(), createBlock("svg", {
                  viewBox: "0 0 24 24",
                  "aria-hidden": "true"
                }, [
                  createVNode("path", {
                    d: "M15 6l-6 6 6 6",
                    fill: "none",
                    stroke: "currentColor",
                    "stroke-width": "1.9",
                    "stroke-linecap": "round",
                    "stroke-linejoin": "round"
                  })
                ])),
                createTextVNode(" \u8FD4\u56DE\u5217\u8868 ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</footer></article><nav class="ad-pn" data-v-a098d4f3>`);
        if (hasArticle(unref(prev))) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ad-pn__item",
            to: `/article/${unref(prev).id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="ad-pn__label" data-v-a098d4f3${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3${_scopeId}><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-a098d4f3${_scopeId}></path></svg> \u4E0A\u4E00\u7BC7 </span><span class="ad-pn__ttl" data-v-a098d4f3${_scopeId}>${ssrInterpolate(unref(prev).title)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "ad-pn__label" }, [
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M15 6l-6 6 6 6",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.9",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      })
                    ])),
                    createTextVNode(" \u4E0A\u4E00\u7BC7 ")
                  ]),
                  createVNode("span", { class: "ad-pn__ttl" }, toDisplayString(unref(prev).title), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<span class="ad-pn__item is-off" data-v-a098d4f3><span class="ad-pn__label" data-v-a098d4f3>\u4E0A\u4E00\u7BC7</span><span class="ad-pn__ttl" data-v-a098d4f3>\u6CA1\u6709\u4E86</span></span>`);
        }
        if (hasArticle(unref(next))) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "ad-pn__item is-next",
            to: `/article/${unref(next).id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="ad-pn__label" data-v-a098d4f3${_scopeId}> \u4E0B\u4E00\u7BC7 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3${_scopeId}><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-a098d4f3${_scopeId}></path></svg></span><span class="ad-pn__ttl" data-v-a098d4f3${_scopeId}>${ssrInterpolate(unref(next).title)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "ad-pn__label" }, [
                    createTextVNode(" \u4E0B\u4E00\u7BC7 "),
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("path", {
                        d: "M9 6l6 6-6 6",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.9",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round"
                      })
                    ]))
                  ]),
                  createVNode("span", { class: "ad-pn__ttl" }, toDisplayString(unref(next).title), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<span class="ad-pn__item is-next is-off" data-v-a098d4f3><span class="ad-pn__label" data-v-a098d4f3>\u4E0B\u4E00\u7BC7</span><span class="ad-pn__ttl" data-v-a098d4f3>\u6CA1\u6709\u4E86</span></span>`);
        }
        _push(`</nav></main><aside class="ad-side" data-v-a098d4f3><section class="ad-sidecard" data-v-a098d4f3><h2 class="ad-sidecard__ttl" data-v-a098d4f3><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3><path d="M12 22c3.9 0 6.5-2.6 6.5-6.2 0-2.5-1.4-4.4-2.6-5.9-1.1-1.4-2.1-2.6-2.1-4.3 0-.9.3-1.7.8-2.4-3.1.7-5.6 3-5.6 6 0 1.2.3 2.1.8 2.9-1 .2-2-.5-2.6-1.4-.7 1.1-1.1 2.4-1.1 3.8C5.9 19.1 8.3 22 12 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" data-v-a098d4f3></path></svg> \u70ED\u95E8\u6587\u7AE0 </h2>`);
        if (unref(hotnews).length) {
          _push(`<ol class="ad-rank" data-v-a098d4f3><!--[-->`);
          ssrRenderList(unref(hotnews), (s, i) => {
            _push(`<li class="ad-rank__item" data-v-a098d4f3><span class="${ssrRenderClass([{ "is-top": i < 3 }, "ad-rank__no"])}" data-v-a098d4f3>${ssrInterpolate(i + 1)}</span>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ad-rank__ttl",
              to: `/article/${s.id}`,
              title: s.title
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(s.title)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(s.title), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</li>`);
          });
          _push(`<!--]--></ol>`);
        } else {
          _push(`<p class="ad-sidecard__empty" data-v-a098d4f3>\u6682\u65E0\u6570\u636E</p>`);
        }
        _push(`</section><section class="ad-sidecard" data-v-a098d4f3><h2 class="ad-sidecard__ttl" data-v-a098d4f3><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3><circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6" data-v-a098d4f3></circle><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-a098d4f3></path></svg> \u6700\u65B0\u6587\u7AE0 </h2>`);
        if (unref(newnews).length) {
          _push(`<ul class="ad-latest" data-v-a098d4f3><!--[-->`);
          ssrRenderList(unref(newnews), (s) => {
            _push(`<li class="ad-latest__item" data-v-a098d4f3>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "ad-latest__ttl",
              to: `/article/${s.id}`,
              title: s.title
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(s.title)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(s.title), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</li>`);
          });
          _push(`<!--]--></ul>`);
        } else {
          _push(`<p class="ad-sidecard__empty" data-v-a098d4f3>\u6682\u65E0\u6570\u636E</p>`);
        }
        _push(`</section>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "ad-sidebtn",
          to: "/article"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-a098d4f3${_scopeId}><path d="M5.5 4.5h9l4 4v11h-13z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-a098d4f3${_scopeId}></path><path d="M14 4.5v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-a098d4f3${_scopeId}></path></svg> \u6D4F\u89C8\u5168\u90E8\u8D44\u8BAF `);
            } else {
              return [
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
                createTextVNode(" \u6D4F\u89C8\u5168\u90E8\u8D44\u8BAF ")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</aside></div>`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/article/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a098d4f3"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-BWYrVYzZ.mjs.map
