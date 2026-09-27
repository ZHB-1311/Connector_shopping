import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, createVNode, toDisplayString, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderAttr, ssrRenderClass } from 'vue/server-renderer';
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
    usePageCss("journal");
    const route = useRoute();
    useRouter();
    const cid = computed(() => Number(route.query.cid || 0));
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const clist = ref([]);
    const conlist = ref([]);
    const name = ref("");
    const ocount = ref(0);
    const zs = ref(0);
    const lastPage = ref(1);
    const imgFail = ref({});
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
        const d = await apiGet("/api/webJournal/index", { cid: cid.value, page: page.value });
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        clist.value = d.clist || [];
        conlist.value = d.conlist || [];
        name.value = d.name || "";
        ocount.value = d.ocount || 0;
        zs.value = d.zs || 0;
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u884C\u4E1A\u671F\u520A - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "jn-page" }, _attrs))} data-v-66fb9eee><div class="jn-bar" data-v-66fb9eee><div class="container jn-bar__in" data-v-66fb9eee>`);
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
      _push(`<span class="jn-bar__sep" data-v-66fb9eee>&gt;</span><span class="jn-bar__cur" data-v-66fb9eee>\u884C\u4E1A\u671F\u520A</span></div></div><div class="container jn-wrap" data-v-66fb9eee><header class="jn-hero" data-v-66fb9eee><div class="jn-hero__txt" data-v-66fb9eee><p class="jn-hero__eyebrow" data-v-66fb9eee>JOURNAL</p><h1 class="jn-hero__ttl" data-v-66fb9eee>\u884C\u4E1A\u671F\u520A</h1><p class="jn-hero__sub" data-v-66fb9eee>\u7535\u5B50\u5143\u5668\u4EF6\u4F01\u4E1A\u540D\u5F55 \xB7 \u6309\u54C1\u7C7B\u5206\u518C \xB7 \u671F\u671F\u66F4\u65B0</p></div><ul class="jn-hero__stats" data-v-66fb9eee><li data-v-66fb9eee><b class="num" data-v-66fb9eee>${ssrInterpolate(unref(zs))}</b><span data-v-66fb9eee>\u6536\u5F55\u4F01\u4E1A</span></li><li data-v-66fb9eee><b class="num" data-v-66fb9eee>${ssrInterpolate(unref(clist).length)}</b><span data-v-66fb9eee>\u671F\u520A\u5206\u518C</span></li></ul></header><nav class="jn-cates" data-v-66fb9eee>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["jn-chip", { "is-on": unref(cid) < 1 }],
        to: "/journal"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u5168\u90E8 <em class="num" data-v-66fb9eee${_scopeId}>${ssrInterpolate(unref(zs))}</em>`);
          } else {
            return [
              createTextVNode("\u5168\u90E8 "),
              createVNode("em", { class: "num" }, toDisplayString(unref(zs)), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(ssrRenderComponent(_component_NuxtLink, {
          key: c.id,
          class: ["jn-chip", { "is-on": Number(c.id) === unref(cid) }],
          to: `/journal?cid=${c.id}`,
          title: c.name
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(c.name)} <em class="num" data-v-66fb9eee${_scopeId}>${ssrInterpolate(c.count)}</em>`);
            } else {
              return [
                createTextVNode(toDisplayString(c.name) + " ", 1),
                createVNode("em", { class: "num" }, toDisplayString(c.count), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
      });
      _push(`<!--]--></nav><div class="jn-sub" data-v-66fb9eee><h2 class="u-section-title" data-v-66fb9eee>${ssrInterpolate(unref(cid) > 0 ? unref(name) : "\u5168\u90E8\u671F\u520A")}</h2><span class="jn-sub__hint" data-v-66fb9eee>`);
      if (unref(cid) > 0) {
        _push(`<!--[-->\u672C\u518C\u5171 ${ssrInterpolate(unref(ocount))} \u5BB6<!--]-->`);
      } else {
        _push(`<!--[-->\u5171 ${ssrInterpolate(unref(zs))} \u5BB6<!--]-->`);
      }
      _push(`</span>`);
      if (unref(cid) > 0) {
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "jn-sub__back",
          to: "/journal"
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
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
      if (unref(cid) > 0 && unref(conlist).length) {
        _push(`<ul class="jn-issues" data-v-66fb9eee><!--[-->`);
        ssrRenderList(unref(conlist), (c) => {
          _push(`<li data-v-66fb9eee>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: ["jn-issue", { "is-on": Number(c.id) === unref(cid) }],
            to: `/journal?cid=${c.id}`,
            title: c.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(c.name)} <em class="num" data-v-66fb9eee${_scopeId}>${ssrInterpolate(c.count)}</em>`);
              } else {
                return [
                  createTextVNode(toDisplayString(c.name) + " ", 1),
                  createVNode("em", { class: "num" }, toDisplayString(c.count), 1)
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
      if (unref(list).length) {
        _push(`<ul class="jn-grid" data-v-66fb9eee><!--[-->`);
        ssrRenderList(unref(list), (j) => {
          _push(`<li class="jn-card" data-v-66fb9eee>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "jn-card__link",
            to: `/journal/${j.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="jn-card__pic" data-v-66fb9eee${_scopeId}>`);
                if (j.pic && !unref(imgFail)[j.id]) {
                  _push2(`<img${ssrRenderAttr("src", j.pic)}${ssrRenderAttr("alt", `${j.name}\u5C01\u9762`)} loading="lazy" data-v-66fb9eee${_scopeId}>`);
                } else {
                  _push2(`<span class="jn-card__ph" data-v-66fb9eee${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-66fb9eee${_scopeId}><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-66fb9eee${_scopeId}></path><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-66fb9eee${_scopeId}></path></svg></span>`);
                }
                _push2(`<span class="jn-card__mask" data-v-66fb9eee${_scopeId}><span class="jn-card__go" data-v-66fb9eee${_scopeId}> \u67E5\u770B\u540D\u5F55 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-66fb9eee${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-66fb9eee${_scopeId}></path></svg></span></span></span><span class="jn-card__body" data-v-66fb9eee${_scopeId}><span class="jn-card__name"${ssrRenderAttr("title", j.name)} data-v-66fb9eee${_scopeId}>${ssrInterpolate(j.name)}</span><span class="jn-card__meta" data-v-66fb9eee${_scopeId}><span class="jn-card__cnt" data-v-66fb9eee${_scopeId}><b class="num" data-v-66fb9eee${_scopeId}>${ssrInterpolate(j.count)}</b> \u5BB6\u4F01\u4E1A</span>`);
                if (j.issn) {
                  _push2(`<span class="jn-card__issn sku" data-v-66fb9eee${_scopeId}>ISSN ${ssrInterpolate(j.issn)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
                _push2(`</span></span>`);
              } else {
                return [
                  createVNode("span", { class: "jn-card__pic" }, [
                    j.pic && !unref(imgFail)[j.id] ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: j.pic,
                      alt: `${j.name}\u5C01\u9762`,
                      loading: "lazy",
                      onError: ($event) => unref(imgFail)[j.id] = true
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "jn-card__ph"
                    }, [
                      (openBlock(), createBlock("svg", {
                        viewBox: "0 0 24 24",
                        "aria-hidden": "true"
                      }, [
                        createVNode("path", {
                          d: "M6.5 3.5h8l4 4v13h-12z",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "1.5",
                          "stroke-linejoin": "round"
                        }),
                        createVNode("path", {
                          d: "M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3",
                          fill: "none",
                          stroke: "currentColor",
                          "stroke-width": "1.5",
                          "stroke-linecap": "round"
                        })
                      ]))
                    ])),
                    createVNode("span", { class: "jn-card__mask" }, [
                      createVNode("span", { class: "jn-card__go" }, [
                        createTextVNode(" \u67E5\u770B\u540D\u5F55 "),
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
                      ])
                    ])
                  ]),
                  createVNode("span", { class: "jn-card__body" }, [
                    createVNode("span", {
                      class: "jn-card__name",
                      title: j.name
                    }, toDisplayString(j.name), 9, ["title"]),
                    createVNode("span", { class: "jn-card__meta" }, [
                      createVNode("span", { class: "jn-card__cnt" }, [
                        createVNode("b", { class: "num" }, toDisplayString(j.count), 1),
                        createTextVNode(" \u5BB6\u4F01\u4E1A")
                      ]),
                      j.issn ? (openBlock(), createBlock("span", {
                        key: 0,
                        class: "jn-card__issn sku"
                      }, "ISSN " + toDisplayString(j.issn), 1)) : createCommentVNode("", true)
                    ])
                  ])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<div class="jn-empty" data-v-66fb9eee><span class="jn-empty__ico" data-v-66fb9eee><svg viewBox="0 0 24 24" aria-hidden="true" data-v-66fb9eee><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-66fb9eee></path><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-66fb9eee></path></svg></span><p data-v-66fb9eee>\u6682\u65E0\u671F\u520A</p></div>`);
      }
      if (unref(lastPage) > 1) {
        _push(`<nav class="list_pagination" data-v-66fb9eee><ul class="pagination" data-v-66fb9eee><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-66fb9eee><a href="javascript:;" data-v-66fb9eee>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-66fb9eee><a href="javascript:;" data-v-66fb9eee>${ssrInterpolate(p)}</a></li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-66fb9eee><a href="javascript:;" data-v-66fb9eee>\u4E0B\u4E00\u9875</a></li></ul></nav>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/journal/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-66fb9eee"]]);

export { index as default };
//# sourceMappingURL=index-BgGMDvdx.mjs.map
