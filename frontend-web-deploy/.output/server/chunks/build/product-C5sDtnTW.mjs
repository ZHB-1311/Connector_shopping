import { e as _export_sfc, u as useRoute, h as useRouter, _ as __nuxt_component_0, m as money, c as apiGet, f as firstImage } from './server.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, toDisplayString, createVNode, openBlock, createBlock, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderList, ssrRenderAttr, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "product",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    useRouter();
    const id = computed(() => Number(route.params.id));
    const page = computed(() => Number(route.query.page || 1));
    const cid = computed(() => Number(route.query.cate_id || 0));
    const wd = computed(() => String(route.query.wd || ""));
    const keyword = ref(wd.value);
    const listView = ref(false);
    const list = ref([]);
    const clist = ref([]);
    const total = ref(0);
    const lastPage = ref(1);
    const imgFail = ref({});
    const wdParam = computed(() => wd.value ? `&wd=${encodeURIComponent(wd.value)}` : "");
    const wdQuery = computed(() => wd.value ? `?wd=${encodeURIComponent(wd.value)}` : "");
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
    function picOf(g) {
      return firstImage(g == null ? void 0 : g.slider_image) || "";
    }
    async function load() {
      var _a;
      keyword.value = wd.value;
      try {
        const d = await apiGet("/api/webStore/product", {
          id: id.value,
          page: page.value,
          limit: 30,
          cid: cid.value,
          wd: wd.value || void 0
        });
        clist.value = d.clist || [];
        const p = d.list;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
        total.value = (_a = p == null ? void 0 : p.total) != null ? _a : list.value.length;
      } catch {
        list.value = [];
        clist.value = [];
        total.value = 0;
      }
    }
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "spr" }, _attrs))} data-v-a1db87e6><section class="spr-card" data-v-a1db87e6><header class="spr-card__hd" data-v-a1db87e6><h2 class="u-section-title" data-v-a1db87e6>\u4EA7\u54C1\u4E2D\u5FC3</h2><span class="spr-card__hint" data-v-a1db87e6>\u5171 <b class="num" data-v-a1db87e6>${ssrInterpolate(unref(total))}</b> \u6B3E\u4EA7\u54C1</span></header><div class="spr-filter" data-v-a1db87e6>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: ["spr-chip", { "is-on": unref(cid) === 0 }],
        to: `/store/${unref(id)}/product${unref(wdQuery)}`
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
        _push(`<!--[-->`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: ["spr-chip", { "is-on": unref(cid) === Number(c.cate_id) }],
          to: `/store/${unref(id)}/product?cate_id=${c.cate_id}${unref(wdParam)}`,
          title: c.name
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(c.name)} <em class="num" data-v-a1db87e6${_scopeId}>${ssrInterpolate(c.num)}</em>`);
            } else {
              return [
                createTextVNode(toDisplayString(c.name) + " ", 1),
                createVNode("em", { class: "num" }, toDisplayString(c.num), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`<!--[-->`);
        ssrRenderList(c.children || [], (s) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: s.cate_id,
            class: ["spr-chip spr-chip--sub", { "is-on": unref(cid) === Number(s.cate_id) }],
            to: `/store/${unref(id)}/product?cate_id=${s.cate_id}${unref(wdParam)}`,
            title: s.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(s.name)} <em class="num" data-v-a1db87e6${_scopeId}>${ssrInterpolate(s.num)}</em>`);
              } else {
                return [
                  createTextVNode(toDisplayString(s.name) + " ", 1),
                  createVNode("em", { class: "num" }, toDisplayString(s.num), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--><!--]-->`);
      });
      _push(`<!--]--></div><div class="spr-toolbar" data-v-a1db87e6><form class="spr-srh" data-v-a1db87e6><span class="spr-srh__ico" data-v-a1db87e6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a1db87e6><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-a1db87e6></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-a1db87e6></path></svg></span><input${ssrRenderAttr("value", unref(keyword))} class="spr-srh__input" type="text" maxlength="100" placeholder="\u8F93\u5165\u4EA7\u54C1\u540D\u79F0 / \u578B\u53F7" data-v-a1db87e6><button class="spr-srh__btn" type="submit" data-v-a1db87e6>\u641C\u7D22</button></form><div class="spr-view" data-v-a1db87e6><button class="${ssrRenderClass([{ "is-on": !unref(listView) }, "spr-view__btn"])}" type="button" title="\u56FE\u6587\u89C6\u56FE" data-v-a1db87e6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a1db87e6><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a1db87e6></rect><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a1db87e6></rect><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a1db87e6></rect><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.7" data-v-a1db87e6></rect></svg></button><button class="${ssrRenderClass([{ "is-on": unref(listView) }, "spr-view__btn"])}" type="button" title="\u5217\u8868\u89C6\u56FE" data-v-a1db87e6><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a1db87e6><path d="M4 6.5h16M4 12h16M4 17.5h16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" data-v-a1db87e6></path></svg></button></div></div>`);
      if (unref(wd)) {
        _push(`<p class="spr-wd" data-v-a1db87e6> \u641C\u7D22\u300C<b data-v-a1db87e6>${ssrInterpolate(unref(wd))}</b>\u300D\u7684\u7ED3\u679C `);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/store/${unref(id)}/product`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u6E05\u9664`);
            } else {
              return [
                createTextVNode("\u6E05\u9664")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section><section class="spr-card" data-v-a1db87e6>`);
      if (unref(list).length) {
        _push(`<ul class="${ssrRenderClass([{ "is-list": unref(listView) }, "spr-list"])}" data-v-a1db87e6><!--[-->`);
        ssrRenderList(unref(list), (g) => {
          _push(`<li class="spr-item" data-v-a1db87e6>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "spr-item__pic",
            to: `/goods/${g.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (picOf(g) && !unref(imgFail)[g.id]) {
                  _push2(`<img${ssrRenderAttr("src", picOf(g))}${ssrRenderAttr("alt", g.name)} loading="lazy" data-v-a1db87e6${_scopeId}>`);
                } else {
                  _push2(`<span class="spr-item__ph" data-v-a1db87e6${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-a1db87e6${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-a1db87e6${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-a1db87e6${_scopeId}></path></svg></span>`);
                }
              } else {
                return [
                  picOf(g) && !unref(imgFail)[g.id] ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: picOf(g),
                    alt: g.name,
                    loading: "lazy",
                    onError: ($event) => unref(imgFail)[g.id] = true
                  }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                    key: 1,
                    class: "spr-item__ph"
                  }, [
                    (openBlock(), createBlock("svg", {
                      viewBox: "0 0 24 24",
                      "aria-hidden": "true"
                    }, [
                      createVNode("rect", {
                        x: "6.5",
                        y: "6.5",
                        width: "11",
                        height: "11",
                        rx: "2",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.5"
                      }),
                      createVNode("path", {
                        d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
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
          _push(`<div class="spr-item__body" data-v-a1db87e6>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "spr-item__name",
            to: `/goods/${g.id}`,
            target: "_blank",
            title: g.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(g.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(g.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="spr-item__meta" data-v-a1db87e6><span class="sku" data-v-a1db87e6>${ssrInterpolate(g.sku || "\u2014")}</span>`);
          if (g.cate_name) {
            _push(`<span class="spr-item__cate" data-v-a1db87e6>${ssrInterpolate(g.cate_name)}</span>`);
          } else {
            _push(`<!---->`);
          }
          if (g.brand_name && g.brand_name !== "---") {
            _push(`<span class="spr-item__brand" data-v-a1db87e6>${ssrInterpolate(g.brand_name)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div><div class="spr-item__foot" data-v-a1db87e6><span class="spr-item__price" data-v-a1db87e6><i data-v-a1db87e6>\xA5</i>${ssrInterpolate(unref(money)(g.price))}</span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "spr-item__go",
            to: `/goods/${g.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(` \u67E5\u770B\u8BE6\u60C5 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-a1db87e6${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-a1db87e6${_scopeId}></path></svg>`);
              } else {
                return [
                  createTextVNode(" \u67E5\u770B\u8BE6\u60C5 "),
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
          _push(`</div></div></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="spr-empty" data-v-a1db87e6>\u6CA1\u6709\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u4EA7\u54C1</p>`);
      }
      if (unref(lastPage) > 1) {
        _push(`<nav class="list_pagination" data-v-a1db87e6><ul class="pagination" data-v-a1db87e6><li class="${ssrRenderClass({ disabled: unref(page) <= 1 })}" data-v-a1db87e6><a href="javascript:;" data-v-a1db87e6>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pageList), (p) => {
          _push(`<li class="${ssrRenderClass({ active: p === unref(page) })}" data-v-a1db87e6><a href="javascript:;" data-v-a1db87e6>${ssrInterpolate(p)}</a></li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: unref(page) >= unref(lastPage) })}" data-v-a1db87e6><a href="javascript:;" data-v-a1db87e6>\u4E0B\u4E00\u9875</a></li></ul></nav>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/[id]/product.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const product = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a1db87e6"]]);

export { product as default };
//# sourceMappingURL=product-C5sDtnTW.mjs.map
