import { e as _export_sfc, u as useRoute, h as useRouter, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, withAsyncContext, mergeProps, unref, withCtx, createTextVNode, createVNode, openBlock, createBlock, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "news",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    useRouter();
    const id = computed(() => Number(route.params.id));
    const nid = computed(() => Number(route.query["news-id"] || 0));
    const page = computed(() => Number(route.query.page || 1));
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(
      () => `store-news-${id.value}-${nid.value}-${page.value}`,
      async () => {
        try {
          return await apiGet("/api/webStore/news", { id: id.value, "news-id": nid.value, page: page.value });
        } catch {
          return {};
        }
      },
      "$gIhpePLTUM"
      /* nuxt-injected */
    )), __temp = await __temp, __restore(), __temp);
    const list = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.list) || [];
    });
    const ainfo = computed(() => {
      var _a;
      return nid.value ? (_a = data.value) == null ? void 0 : _a.ainfo : null;
    });
    const prev = computed(() => {
      var _a;
      return isArticle((_a = data.value) == null ? void 0 : _a.prev) ? data.value.prev : null;
    });
    const next = computed(() => {
      var _a;
      return isArticle((_a = data.value) == null ? void 0 : _a.next) ? data.value.next : null;
    });
    const hasPrev = computed(() => !!prev.value);
    const hasNext = computed(() => !!next.value);
    const total = computed(() => {
      var _a, _b;
      return Number((_b = (_a = data.value) == null ? void 0 : _a.count) != null ? _b : list.value.length);
    });
    const lastPage = computed(() => {
      var _a;
      return Number(((_a = data.value) == null ? void 0 : _a.last_page) || 1);
    });
    const pageList = computed(() => {
      const last = lastPage.value;
      const cur = page.value;
      let start = Math.max(1, cur - 3);
      const end = Math.min(last, start + 6);
      start = Math.max(1, end - 6);
      const arr = [];
      for (let i = start; i <= end; i++) arr.push(i);
      return arr;
    });
    function isArticle(v) {
      return !!v && typeof v === "object" && !!v.id;
    }
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c, _d, _e, _f;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sn" }, _attrs))} data-v-c2fad881>`);
      if (unref(nid) > 0) {
        _push(`<article class="sn-card" data-v-c2fad881><header class="sn-art__hd" data-v-c2fad881><h1 class="sn-art__ttl" data-v-c2fad881>${ssrInterpolate(((_a = unref(ainfo)) == null ? void 0 : _a.title) || "\u8D44\u8BAF\u8BE6\u60C5")}</h1><div class="sn-art__meta" data-v-c2fad881><span data-v-c2fad881><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-c2fad881></rect><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-c2fad881></path></svg> ${ssrInterpolate((_b = unref(ainfo)) == null ? void 0 : _b.create_time)}</span><span data-v-c2fad881><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881><path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-c2fad881></path><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" data-v-c2fad881></circle></svg><span class="num" data-v-c2fad881>${ssrInterpolate((_c = unref(ainfo)) == null ? void 0 : _c.views)}</span></span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "sn-art__back",
          to: `/store/${unref(id)}/news`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u8FD4\u56DE\u5217\u8868`);
            } else {
              return [
                createTextVNode("\u8FD4\u56DE\u5217\u8868")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></header><div class="sn-art__body" data-v-c2fad881>${(_f = ((_d = unref(ainfo)) == null ? void 0 : _d.content) || ((_e = unref(ainfo)) == null ? void 0 : _e.desc) || "") != null ? _f : ""}</div><nav class="sn-pn" data-v-c2fad881>`);
        if (unref(hasPrev)) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sn-pn__item",
            to: `/store/${unref(id)}/news?news-id=${unref(prev).id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="sn-pn__label" data-v-c2fad881${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881${_scopeId}><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-c2fad881${_scopeId}></path></svg> \u4E0A\u4E00\u7BC7 </span><span class="sn-pn__ttl" data-v-c2fad881${_scopeId}>${ssrInterpolate(unref(prev).title)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "sn-pn__label" }, [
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
                  createVNode("span", { class: "sn-pn__ttl" }, toDisplayString(unref(prev).title), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<span class="sn-pn__item is-off" data-v-c2fad881><span class="sn-pn__label" data-v-c2fad881>\u4E0A\u4E00\u7BC7</span><span class="sn-pn__ttl" data-v-c2fad881>\u6CA1\u6709\u4E86</span></span>`);
        }
        if (unref(hasNext)) {
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sn-pn__item is-next",
            to: `/store/${unref(id)}/news?news-id=${unref(next).id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="sn-pn__label" data-v-c2fad881${_scopeId}> \u4E0B\u4E00\u7BC7 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881${_scopeId}><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-c2fad881${_scopeId}></path></svg></span><span class="sn-pn__ttl" data-v-c2fad881${_scopeId}>${ssrInterpolate(unref(next).title)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "sn-pn__label" }, [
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
                  createVNode("span", { class: "sn-pn__ttl" }, toDisplayString(unref(next).title), 1)
                ];
              }
            }),
            _: 1
          }, _parent));
        } else {
          _push(`<span class="sn-pn__item is-next is-off" data-v-c2fad881><span class="sn-pn__label" data-v-c2fad881>\u4E0B\u4E00\u7BC7</span><span class="sn-pn__ttl" data-v-c2fad881>\u6CA1\u6709\u4E86</span></span>`);
        }
        _push(`</nav></article>`);
      } else {
        _push(`<section class="sn-card" data-v-c2fad881><header class="sn-card__hd" data-v-c2fad881><h2 class="u-section-title" data-v-c2fad881>\u5E97\u94FA\u8D44\u8BAF</h2><span class="sn-card__hint" data-v-c2fad881>\u5171 ${ssrInterpolate(unref(total))} \u6761</span></header>`);
        if (unref(list).length) {
          _push(`<ul class="sn-list" data-v-c2fad881><!--[-->`);
          ssrRenderList(unref(list), (n) => {
            _push(`<li class="sn-item" data-v-c2fad881><div class="sn-item__body" data-v-c2fad881><h3 class="sn-item__ttl" data-v-c2fad881>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              to: `/store/${unref(id)}/news?news-id=${n.id}`,
              title: n.title
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(`${ssrInterpolate(n.title)}`);
                } else {
                  return [
                    createTextVNode(toDisplayString(n.title), 1)
                  ];
                }
              }),
              _: 2
            }, _parent));
            _push(`</h3>`);
            if (n.desc) {
              _push(`<p class="sn-item__desc" data-v-c2fad881>${ssrInterpolate(n.desc)}</p>`);
            } else {
              _push(`<!---->`);
            }
            _push(`<div class="sn-item__meta" data-v-c2fad881><span data-v-c2fad881><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-c2fad881></rect><path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-c2fad881></path></svg> ${ssrInterpolate(String(n.create_time || "").slice(0, 10))}</span><span data-v-c2fad881><svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881><path d="M2.8 12S6.4 5.8 12 5.8 21.2 12 21.2 12 17.6 18.2 12 18.2 2.8 12 2.8 12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-c2fad881></path><circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.5" data-v-c2fad881></circle></svg><span class="num" data-v-c2fad881>${ssrInterpolate(n.views)}</span></span></div></div>`);
            _push(ssrRenderComponent(_component_NuxtLink, {
              class: "sn-item__go",
              to: `/store/${unref(id)}/news?news-id=${n.id}`
            }, {
              default: withCtx((_, _push2, _parent2, _scopeId) => {
                if (_push2) {
                  _push2(` \u9605\u8BFB <svg viewBox="0 0 24 24" aria-hidden="true" data-v-c2fad881${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-c2fad881${_scopeId}></path></svg>`);
                } else {
                  return [
                    createTextVNode(" \u9605\u8BFB "),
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
          _push(`<p class="sn-empty" data-v-c2fad881>\u8BE5\u5E97\u94FA\u6682\u65E0\u8D44\u8BAF</p>`);
        }
        if (unref(lastPage) > 1) {
          _push(`<nav class="list_pagination" data-v-c2fad881><ul class="pagination" data-v-c2fad881><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-c2fad881><a href="javascript:;" data-v-c2fad881>\u4E0A\u4E00\u9875</a></li><!--[-->`);
          ssrRenderList(unref(pageList), (p) => {
            _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-c2fad881><a href="javascript:;" data-v-c2fad881>${ssrInterpolate(p)}</a></li>`);
          });
          _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-c2fad881><a href="javascript:;" data-v-c2fad881>\u4E0B\u4E00\u9875</a></li></ul></nav>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</section>`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/[id]/news.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const news = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-c2fad881"]]);

export { news as default };
//# sourceMappingURL=news-BEk-ZSqL.mjs.map
