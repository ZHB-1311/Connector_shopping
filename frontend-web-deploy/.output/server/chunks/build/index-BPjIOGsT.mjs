import { u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderAttr, ssrRenderStyle } from 'vue/server-renderer';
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
    usePageCss("journal", "index");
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
    const loadedIds = reactive(/* @__PURE__ */ new Set());
    const pageList = computed(() => {
      const last = lastPage.value || 1;
      const cur = page.value;
      let start = Math.max(1, cur - 4);
      const end = Math.min(last, start + 8);
      start = Math.max(1, end - 8);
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
    useHead({ title: "\u671F\u520A\u5206\u7C7B" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "jn-page" }, _attrs))}><div class="container"><nav class="journal-filter-nav" aria-label="\u671F\u520A\u5206\u7C7B\u7B5B\u9009"><h2 class="journal-title__text">\u671F\u520A\u5206\u7C7B</h2><div class="clear"></div><div class="journal-filter-container"><ul class="journal-filter-list"><li class="${ssrRenderClass([{ "journal-filter-item--active": unref(cid) < 1 }, "journal-filter-item"])}">`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: "/journal",
        class: "journal-filter-link",
        title: "\u5168\u90E8\u671F\u520A"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u5168\u90E8 (${ssrInterpolate(unref(zs))}) `);
          } else {
            return [
              createTextVNode("\u5168\u90E8 (" + toDisplayString(unref(zs)) + ") ", 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</li><!--[-->`);
      ssrRenderList(unref(clist), (c) => {
        _push(`<li class="${ssrRenderClass([{ "journal-filter-item--active": Number(c.id) === unref(cid) }, "journal-filter-item"])}"${ssrRenderAttr("data-num", c.count)}>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/journal?cid=${c.id}`,
          class: "journal-filter-link",
          title: `${c.name} (${c.count})`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(c.name)} (${ssrInterpolate(c.count)}) `);
            } else {
              return [
                createTextVNode(toDisplayString(c.name) + " (" + toDisplayString(c.count) + ") ", 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul></div></nav><section class="journal-recommendations">`);
      if (unref(cid) > 0) {
        _push(`<!--[--><div class="header-jour-two"><div class="header-jour-cont-two"><span>${ssrInterpolate(unref(name))}<b>(${ssrInterpolate(unref(ocount))})</b></span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/journal/all",
          class: "journal-view-all"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u5168\u90E8\u6D77\u62A5`);
            } else {
              return [
                createTextVNode("\u5168\u90E8\u6D77\u62A5")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div><ul><!--[-->`);
        ssrRenderList(unref(conlist), (c) => {
          _push(`<li class="${ssrRenderClass({ cur: Number(c.id) === unref(cid) })}">`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            to: `/journal?cid=${c.id}`,
            title: c.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(c.name)} (${ssrInterpolate(c.count)}) `);
              } else {
                return [
                  createTextVNode(toDisplayString(c.name) + " (" + toDisplayString(c.count) + ") ", 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</li>`);
        });
        _push(`<!--]--></ul></div><div class="clear"></div><!--]-->`);
      } else {
        _push(`<div class="header-jour"><div class="header-jour-cont"><span> \u5168\u90E8\u671F\u520A </span>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: "/journal/all",
          class: "journal-view-all"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u5168\u90E8\u6D77\u62A5`);
            } else {
              return [
                createTextVNode("\u5168\u90E8\u6D77\u62A5")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div></div>`);
      }
      _push(`<ul class="journal-grid"><!--[-->`);
      ssrRenderList(unref(list), (l, key) => {
        _push(`<li class="${ssrRenderClass([{ "journal-card--last-in-row": (key + 1) % 7 === 0 }, "journal-card"])}">`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/journal/${l.id}`,
          class: "journal-card__link"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`<figure class="${ssrRenderClass([{ loaded: unref(loadedIds).has(l.pic) }, "journal-card__figure"])}"${_scopeId}><div class="journal-card__image-container"${_scopeId}><img${ssrRenderAttr("src", l.pic)}${ssrRenderAttr("alt", `${l.name}\u5C01\u9762`)} loading="lazy" class="journal-card__image" width="220" height="300"${_scopeId}><div class="journal-card__loader"${_scopeId}><div class="journal-spinner"${_scopeId}></div></div></div><figcaption class="journal-card__caption"${_scopeId}><h4 class="journal-card__title"${_scopeId}>${ssrInterpolate(l.name)}(${ssrInterpolate(l.count)})</h4>`);
              if (l.issn) {
                _push2(`<p class="journal-card__meta"${_scopeId}>ISSN: ${ssrInterpolate(l.issn)}</p>`);
              } else {
                _push2(`<!---->`);
              }
              _push2(`</figcaption></figure>`);
            } else {
              return [
                createVNode("figure", {
                  class: ["journal-card__figure", { loaded: unref(loadedIds).has(l.pic) }]
                }, [
                  createVNode("div", { class: "journal-card__image-container" }, [
                    createVNode("img", {
                      src: l.pic,
                      alt: `${l.name}\u5C01\u9762`,
                      loading: "lazy",
                      class: "journal-card__image",
                      width: "220",
                      height: "300",
                      onLoad: ($event) => unref(loadedIds).add(l.pic)
                    }, null, 40, ["src", "alt", "onLoad"]),
                    createVNode("div", { class: "journal-card__loader" }, [
                      createVNode("div", { class: "journal-spinner" })
                    ])
                  ]),
                  createVNode("figcaption", { class: "journal-card__caption" }, [
                    createVNode("h4", { class: "journal-card__title" }, toDisplayString(l.name) + "(" + toDisplayString(l.count) + ")", 1),
                    l.issn ? (openBlock(), createBlock("p", {
                      key: 0,
                      class: "journal-card__meta"
                    }, "ISSN: " + toDisplayString(l.issn), 1)) : createCommentVNode("", true)
                  ])
                ], 2)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`<span class="progress"></span></li>`);
      });
      _push(`<!--]--></ul></section><div class="pc-more-goods" style="${ssrRenderStyle({ "width": "100%" })}">`);
      if (unref(lastPage) > 1) {
        _push(`<ul class="pagination">`);
        if (unref(page) > 1) {
          _push(`<li><a href="javascript:;">\u9996\u9875</a></li>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(page) > 1) {
          _push(`<li><a href="javascript:;">\u4E0A\u4E00\u9875</a></li>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}">`);
          if (p !== unref(page)) {
            _push(`<a href="javascript:;">${ssrInterpolate(p)}</a>`);
          } else {
            _push(`<span>${ssrInterpolate(p)}</span>`);
          }
          _push(`</li>`);
        });
        _push(`<!--]-->`);
        if (unref(page) < unref(lastPage)) {
          _push(`<li><a href="javascript:;">\u4E0B\u4E00\u9875</a></li>`);
        } else {
          _push(`<!---->`);
        }
        if (unref(page) < unref(lastPage)) {
          _push(`<li><a href="javascript:;">\u5C3E\u9875</a></li>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</ul>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/journal/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};

export { _sfc_main as default };
//# sourceMappingURL=index-BPjIOGsT.mjs.map
