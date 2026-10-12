import { e as _export_sfc, u as useRoute, h as useRouter, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createVNode, openBlock, createBlock, toDisplayString, createTextVNode, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderList, ssrRenderComponent, ssrRenderAttr, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "journal",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    useRouter();
    const id = computed(() => Number(route.params.id));
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const lastPage = ref(1);
    const total = ref(0);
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
      var _a;
      try {
        const d = await apiGet("/api/webStore/journal", { id: id.value, page: page.value });
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        total.value = (_a = p == null ? void 0 : p.total) != null ? _a : list.value.length;
      } catch {
        list.value = [];
        total.value = 0;
      }
    }
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sj" }, _attrs))} data-v-9e997c11><section class="sj-card" data-v-9e997c11><header class="sj-card__hd" data-v-9e997c11><h2 class="u-section-title" data-v-9e997c11>\u5E97\u94FA\u671F\u520A</h2><span class="sj-card__hint" data-v-9e997c11>\u5171 ${ssrInterpolate(unref(total))} \u671F</span></header>`);
      if (unref(list).length) {
        _push(`<ul class="sj-list" data-v-9e997c11><!--[-->`);
        ssrRenderList(unref(list), (j) => {
          _push(`<li class="sj-item" data-v-9e997c11>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sj-item__link",
            to: `/journal/${j.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="sj-item__pic" data-v-9e997c11${_scopeId}>`);
                if (j.pic && !unref(imgFail)[j.id]) {
                  _push2(`<img${ssrRenderAttr("src", j.pic)}${ssrRenderAttr("alt", j.name)} loading="lazy" data-v-9e997c11${_scopeId}>`);
                } else {
                  _push2(`<span class="sj-item__ph" data-v-9e997c11${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9e997c11${_scopeId}><path d="M6.5 3.5h8l4 4v13h-12z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-9e997c11${_scopeId}></path><path d="M14.5 3.5v4h4M9.5 12.5h5M9.5 16h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-9e997c11${_scopeId}></path></svg></span>`);
                }
                _push2(`</span><span class="sj-item__body" data-v-9e997c11${_scopeId}><span class="sj-item__name"${ssrRenderAttr("title", j.name)} data-v-9e997c11${_scopeId}>${ssrInterpolate(j.name)}</span><span class="sj-item__meta" data-v-9e997c11${_scopeId}>`);
                if (j.count) {
                  _push2(`<span class="sj-item__cnt" data-v-9e997c11${_scopeId}><b class="num" data-v-9e997c11${_scopeId}>${ssrInterpolate(j.count)}</b> \u5BB6\u4F01\u4E1A</span>`);
                } else {
                  _push2(`<!---->`);
                }
                _push2(`<span class="sj-item__go" data-v-9e997c11${_scopeId}> \u67E5\u770B <svg viewBox="0 0 24 24" aria-hidden="true" data-v-9e997c11${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-9e997c11${_scopeId}></path></svg></span></span></span>`);
              } else {
                return [
                  createVNode("span", { class: "sj-item__pic" }, [
                    j.pic && !unref(imgFail)[j.id] ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: j.pic,
                      alt: j.name,
                      loading: "lazy",
                      onError: ($event) => unref(imgFail)[j.id] = true
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "sj-item__ph"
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
                    ]))
                  ]),
                  createVNode("span", { class: "sj-item__body" }, [
                    createVNode("span", {
                      class: "sj-item__name",
                      title: j.name
                    }, toDisplayString(j.name), 9, ["title"]),
                    createVNode("span", { class: "sj-item__meta" }, [
                      j.count ? (openBlock(), createBlock("span", {
                        key: 0,
                        class: "sj-item__cnt"
                      }, [
                        createVNode("b", { class: "num" }, toDisplayString(j.count), 1),
                        createTextVNode(" \u5BB6\u4F01\u4E1A")
                      ])) : createCommentVNode("", true),
                      createVNode("span", { class: "sj-item__go" }, [
                        createTextVNode(" \u67E5\u770B "),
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
        _push(`<p class="sj-empty" data-v-9e997c11>\u8BE5\u5E97\u94FA\u6682\u65E0\u671F\u520A</p>`);
      }
      if (unref(lastPage) > 1) {
        _push(`<nav class="list_pagination" data-v-9e997c11><ul class="pagination" data-v-9e997c11><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-9e997c11><a href="javascript:;" data-v-9e997c11>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-9e997c11><a href="javascript:;" data-v-9e997c11>${ssrInterpolate(p)}</a></li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-9e997c11><a href="javascript:;" data-v-9e997c11>\u4E0B\u4E00\u9875</a></li></ul></nav>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/[id]/journal.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const journal = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-9e997c11"]]);

export { journal as default };
//# sourceMappingURL=journal-BFRiwckp.mjs.map
