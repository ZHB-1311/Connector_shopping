import { e as _export_sfc, u as useRoute, _ as __nuxt_component_0, m as money, c as apiGet, f as firstImage } from './server.mjs';
import { defineComponent, computed, withAsyncContext, ref, mergeProps, unref, withCtx, createTextVNode, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderList, ssrRenderAttr } from 'vue/server-renderer';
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

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`store-about-${id.value}`, async () => {
      try {
        return await apiGet("/api/webStore/about", { id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const info = computed(() => {
      var _a;
      return (_a = data.value) == null ? void 0 : _a.info;
    });
    const goods = computed(() => {
      var _a, _b;
      return ((_b = (_a = data.value) == null ? void 0 : _a.info) == null ? void 0 : _b.goods_list) || [];
    });
    const news = computed(() => {
      var _a, _b;
      return ((_b = (_a = data.value) == null ? void 0 : _a.info) == null ? void 0 : _b.alist) || [];
    });
    const honors = computed(() => {
      var _a;
      const h = (_a = info.value) == null ? void 0 : _a.honor;
      if (Array.isArray(h)) return h.filter(Boolean);
      if (typeof h === "string" && h) return [h];
      return [];
    });
    const imgFail = ref({});
    const honorFail = ref({});
    const lightbox = ref("");
    function picOf(g) {
      return firstImage(g == null ? void 0 : g.slider_image) || "";
    }
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b, _c;
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sh" }, _attrs))} data-v-b1b7b9bd><section class="sh-card" data-v-b1b7b9bd><header class="sh-card__hd" data-v-b1b7b9bd><h2 class="u-section-title" data-v-b1b7b9bd>\u516C\u53F8\u4ECB\u7ECD</h2></header>`);
      if ((_a = unref(info)) == null ? void 0 : _a.desc) {
        _push(`<div class="sh-desc" data-v-b1b7b9bd>${(_b = unref(info).desc) != null ? _b : ""}</div>`);
      } else {
        _push(`<p class="sh-empty" data-v-b1b7b9bd>\u8BE5\u5E97\u94FA\u8FD8\u6CA1\u6709\u586B\u5199\u516C\u53F8\u4ECB\u7ECD</p>`);
      }
      _push(`</section>`);
      if ((_c = unref(info)) == null ? void 0 : _c.ys) {
        _push(`<section class="sh-card" data-v-b1b7b9bd><header class="sh-card__hd" data-v-b1b7b9bd><h2 class="u-section-title" data-v-b1b7b9bd>\u4E3B\u8425\u8303\u56F4</h2></header><p class="sh-ys" data-v-b1b7b9bd>${ssrInterpolate(unref(info).ys)}</p></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<section class="sh-card" data-v-b1b7b9bd><header class="sh-card__hd" data-v-b1b7b9bd><h2 class="u-section-title" data-v-b1b7b9bd>\u70ED\u9500\u4EA7\u54C1</h2>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "sh-more",
        to: `/store/${unref(id)}/product`
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(` \u5168\u90E8\u4EA7\u54C1 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-b1b7b9bd${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-b1b7b9bd${_scopeId}></path></svg>`);
          } else {
            return [
              createTextVNode(" \u5168\u90E8\u4EA7\u54C1 "),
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
        _: 1
      }, _parent));
      _push(`</header>`);
      if (unref(goods).length) {
        _push(`<ul class="sh-goods" data-v-b1b7b9bd><!--[-->`);
        ssrRenderList(unref(goods), (g) => {
          _push(`<li class="sh-good" data-v-b1b7b9bd>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sh-good__pic",
            to: `/goods/${g.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (picOf(g) && !unref(imgFail)[g.id]) {
                  _push2(`<img${ssrRenderAttr("src", picOf(g))}${ssrRenderAttr("alt", g.name)} loading="lazy" data-v-b1b7b9bd${_scopeId}>`);
                } else {
                  _push2(`<span class="sh-good__ph" data-v-b1b7b9bd${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-b1b7b9bd${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-b1b7b9bd${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-b1b7b9bd${_scopeId}></path></svg></span>`);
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
                    class: "sh-good__ph"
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
          _push(`<div class="sh-good__body" data-v-b1b7b9bd>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sh-good__name",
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
          _push(`<span class="sh-good__sku sku" data-v-b1b7b9bd>${ssrInterpolate(g.sku || "\u2014")}</span><div class="sh-good__foot" data-v-b1b7b9bd><span class="sh-good__price" data-v-b1b7b9bd><i data-v-b1b7b9bd>\xA5</i>${ssrInterpolate(unref(money)(g.price))}</span>`);
          if (g.cate_name && g.cate_name !== "---") {
            _push(`<span class="sh-good__cate" data-v-b1b7b9bd>${ssrInterpolate(g.cate_name)}</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</div></div></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="sh-empty" data-v-b1b7b9bd>\u8BE5\u5E97\u94FA\u6682\u65E0\u5728\u552E\u4EA7\u54C1</p>`);
      }
      _push(`</section><section class="sh-card" data-v-b1b7b9bd><header class="sh-card__hd" data-v-b1b7b9bd><h2 class="u-section-title" data-v-b1b7b9bd>\u8363\u8A89\u8D44\u8D28</h2><span class="sh-hint" data-v-b1b7b9bd>${ssrInterpolate(unref(honors).length ? `\u5171 ${unref(honors).length} \u9879` : "")}</span></header>`);
      if (unref(honors).length) {
        _push(`<ul class="sh-honors" data-v-b1b7b9bd><!--[-->`);
        ssrRenderList(unref(honors), (h, i) => {
          _push(`<li class="sh-honor" data-v-b1b7b9bd><button class="sh-honor__btn" type="button" data-v-b1b7b9bd>`);
          if (!unref(honorFail)[i]) {
            _push(`<img${ssrRenderAttr("src", h)} alt="\u8363\u8A89\u8D44\u8D28" loading="lazy" data-v-b1b7b9bd>`);
          } else {
            _push(`<span class="sh-honor__ph" data-v-b1b7b9bd><svg viewBox="0 0 24 24" aria-hidden="true" data-v-b1b7b9bd><path d="M12 3l7 3v5.5c0 4.3-3 8-7 9.5-4-1.5-7-5.2-7-9.5V6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-b1b7b9bd></path><path d="m8.8 12 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" data-v-b1b7b9bd></path></svg></span>`);
          }
          _push(`</button></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="sh-empty" data-v-b1b7b9bd>\u8BE5\u5E97\u94FA\u6682\u672A\u4E0A\u4F20\u8363\u8A89\u8D44\u8D28</p>`);
      }
      _push(`</section>`);
      if (unref(news).length) {
        _push(`<section class="sh-card" data-v-b1b7b9bd><header class="sh-card__hd" data-v-b1b7b9bd><h2 class="u-section-title" data-v-b1b7b9bd>\u5E97\u94FA\u8D44\u8BAF</h2>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "sh-more",
          to: `/store/${unref(id)}/news`
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(` \u66F4\u591A\u8D44\u8BAF <svg viewBox="0 0 24 24" aria-hidden="true" data-v-b1b7b9bd${_scopeId}><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" data-v-b1b7b9bd${_scopeId}></path></svg>`);
            } else {
              return [
                createTextVNode(" \u66F4\u591A\u8D44\u8BAF "),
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
          _: 1
        }, _parent));
        _push(`</header><ul class="sh-news" data-v-b1b7b9bd><!--[-->`);
        ssrRenderList(unref(news), (n) => {
          _push(`<li class="sh-news__item" data-v-b1b7b9bd>`);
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
          _push(`<span class="sh-news__date num" data-v-b1b7b9bd>${ssrInterpolate(String(n.create_time || "").slice(0, 10))}</span></li>`);
        });
        _push(`<!--]--></ul></section>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(lightbox)) {
        _push(`<div class="sh-lb" data-v-b1b7b9bd><img${ssrRenderAttr("src", unref(lightbox))} alt="\u8363\u8A89\u8D44\u8D28\u9884\u89C8" data-v-b1b7b9bd></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/[id]/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-b1b7b9bd"]]);

export { index as default };
//# sourceMappingURL=index-nyeGxxmd.mjs.map
