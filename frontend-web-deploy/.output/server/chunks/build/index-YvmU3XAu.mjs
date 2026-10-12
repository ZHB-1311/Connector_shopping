import { e as _export_sfc, d as useHead, u as useRoute, h as useRouter, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, ref, computed, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderList, ssrRenderAttr, ssrRenderStyle } from 'vue/server-renderer';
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

const limit = 40;
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("seckill");
    useHead({ title: "\u9650\u65F6\u79D2\u6740 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const route = useRoute();
    const router = useRouter();
    const times = ref([]);
    const list = ref([]);
    const total = ref(0);
    const activeId = ref(0);
    const page = computed(() => Number(route.query.page || 1));
    const lastPage = computed(() => Math.max(1, Math.ceil(total.value / limit)));
    const activeTime = computed(() => times.value.find((t) => t.id === activeId.value) || null);
    function pad(n) {
      return String(n).padStart(2, "0");
    }
    function timeRange(t) {
      const start = Number(t.start_hour || 0);
      const end = start + Number(t.continue_hour || 0);
      return `${pad(start)}:00 - ${pad(end)}:00`;
    }
    function timeStatus(t) {
      const now = (/* @__PURE__ */ new Date()).getHours();
      const start = Number(t.start_hour || 0);
      const end = start + Number(t.continue_hour || 0);
      if (now >= start && now < end) return 2;
      if (now >= end) return 3;
      return 1;
    }
    function statusText(t) {
      const s = timeStatus(t);
      return s === 2 ? "\u8FDB\u884C\u4E2D" : s === 3 ? "\u5DF2\u7ED3\u675F" : "\u672A\u5F00\u59CB";
    }
    function timeClass(t) {
      const s = timeStatus(t);
      return {
        "is-on": activeId.value === t.id,
        "is-going": s === 2,
        "is-ended": s === 3,
        "is-future": s === 1
      };
    }
    function percent(item) {
      const stock = Number(item.stock || 0);
      if (!stock) return 0;
      return Math.min(100, Math.round(Number(item.sales || 0) / stock * 100));
    }
    async function loadTimes() {
      var _a, _b;
      try {
        const d = await apiGet("/api/webSeckill/index");
        times.value = (d == null ? void 0 : d.seckill_time) || ((_a = d == null ? void 0 : d.data) == null ? void 0 : _a.seckill_time) || [];
        const ongoing = times.value.find((t) => timeStatus(t) === 2);
        activeId.value = (ongoing == null ? void 0 : ongoing.id) || ((_b = times.value[0]) == null ? void 0 : _b.id) || 0;
      } catch {
        times.value = [];
      }
    }
    async function loadList() {
      if (!activeId.value) return;
      try {
        const d = await apiGet("/api/webSeckill/list", {
          seckill_time_id: activeId.value,
          limit,
          page: page.value
        });
        list.value = (d == null ? void 0 : d.list) || [];
        total.value = Number((d == null ? void 0 : d.total) || 0);
      } catch {
        list.value = [];
      }
    }
    function goPage(p) {
      router.push({ query: { ...route.query, page: p } });
    }
    [__temp, __restore] = withAsyncContext(() => loadTimes()), await __temp, __restore();
    [__temp, __restore] = withAsyncContext(() => loadList()), await __temp, __restore();
    watch(page, loadList);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sk-page" }, _attrs))} data-v-65469776><div class="sk-bar" data-v-65469776><div class="container sk-bar__in" data-v-65469776>`);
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
      _push(`<span class="sk-bar__sep" data-v-65469776>&gt;</span><span class="sk-bar__cur" data-v-65469776>\u4FC3\u9500\u4EA7\u54C1</span></div></div><div class="container sk-wrap" data-v-65469776><header class="sk-hero" data-v-65469776><div class="sk-hero__art" aria-hidden="true" data-v-65469776></div><div class="sk-hero__txt" data-v-65469776><p class="sk-hero__eyebrow" data-v-65469776>FLASH SALE</p><h1 class="sk-hero__ttl" data-v-65469776>\u4FC3\u9500\u4EA7\u54C1</h1><p class="sk-hero__sub" data-v-65469776>\u6574\u70B9\u5F00\u62A2 \xB7 \u9650\u91CF\u7279\u4EF7 \xB7 \u552E\u5B8C\u5373\u6B62</p></div>`);
      if (unref(activeTime)) {
        _push(`<div class="sk-hero__now" data-v-65469776><span class="sk-hero__nowk" data-v-65469776>\u5F53\u524D\u573A\u6B21</span><span class="sk-hero__nowv num" data-v-65469776>${ssrInterpolate(timeRange(unref(activeTime)))}</span><span class="${ssrRenderClass([`is-s${timeStatus(unref(activeTime))}`, "sk-hero__nows"])}" data-v-65469776>${ssrInterpolate(statusText(unref(activeTime)))}</span></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</header><nav class="sk-tabs" data-v-65469776><!--[-->`);
      ssrRenderList(unref(times), (t) => {
        _push(`<button type="button" class="${ssrRenderClass([timeClass(t), "sk-tab"])}" data-v-65469776><span class="sk-tab__t num" data-v-65469776>${ssrInterpolate(timeRange(t))}</span><span class="sk-tab__s" data-v-65469776>${ssrInterpolate(statusText(t))}</span></button>`);
      });
      _push(`<!--]-->`);
      if (!unref(times).length) {
        _push(`<p class="sk-tabs__none" data-v-65469776>\u6682\u65E0\u79D2\u6740\u573A\u6B21</p>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</nav><section class="sk-sec" data-v-65469776><header class="sk-sec__hd" data-v-65469776><h2 class="u-section-title" data-v-65469776>\u79D2\u6740\u5546\u54C1</h2><span class="sk-sec__hint" data-v-65469776>\u5171 ${ssrInterpolate(unref(total))} \u4EF6</span></header>`);
      if (unref(list).length) {
        _push(`<div class="sk-grid" data-v-65469776><!--[-->`);
        ssrRenderList(unref(list), (item) => {
          _push(`<article class="sk-card" data-v-65469776><span class="sk-card__flag" data-v-65469776>\u9650\u65F6</span>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sk-card__pic",
            to: `/seckill/${item.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                if (item.pic) {
                  _push2(`<img${ssrRenderAttr("src", item.pic)}${ssrRenderAttr("alt", item.name)} loading="lazy" data-v-65469776${_scopeId}>`);
                } else {
                  _push2(`<span class="sk-card__ph" data-v-65469776${_scopeId}><svg viewBox="0 0 24 24" aria-hidden="true" data-v-65469776${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-65469776${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-65469776${_scopeId}></path></svg></span>`);
                }
              } else {
                return [
                  item.pic ? (openBlock(), createBlock("img", {
                    key: 0,
                    src: item.pic,
                    alt: item.name,
                    loading: "lazy"
                  }, null, 8, ["src", "alt"])) : (openBlock(), createBlock("span", {
                    key: 1,
                    class: "sk-card__ph"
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
                        "stroke-width": "1.4"
                      }),
                      createVNode("path", {
                        d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
                        fill: "none",
                        stroke: "currentColor",
                        "stroke-width": "1.4",
                        "stroke-linecap": "round"
                      })
                    ]))
                  ]))
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="sk-card__body" data-v-65469776>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sk-card__name",
            to: `/seckill/${item.id}`,
            title: item.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(item.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(item.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="sk-card__price" data-v-65469776><span class="sk-card__cur" data-v-65469776><i data-v-65469776>\xA5</i><b class="num" data-v-65469776>${ssrInterpolate(item.seckill_price)}</b></span><del class="sk-card__old num" data-v-65469776>\xA5${ssrInterpolate(item.original_price)}</del></div><div class="sk-card__meta" data-v-65469776><span data-v-65469776>\u9650\u91CF ${ssrInterpolate(item.stock)} \u4EF6</span><span class="sk-card__pct" data-v-65469776>\u5DF2\u62A2 ${ssrInterpolate(percent(item))}%</span></div><div class="sk-card__bar" data-v-65469776><span class="sk-card__barin" style="${ssrRenderStyle({ width: percent(item) + "%" })}" data-v-65469776></span></div>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "sk-card__btn",
            to: `/seckill/${item.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u7ACB\u5373\u62A2\u8D2D`);
              } else {
                return [
                  createTextVNode("\u7ACB\u5373\u62A2\u8D2D")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</div></article>`);
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<p class="sk-empty" data-v-65469776>\u672C\u573A\u6B21\u6682\u65E0\u79D2\u6740\u5546\u54C1\uFF0C\u8BF7\u5207\u6362\u5176\u5B83\u573A\u6B21</p>`);
      }
      _push(`<div class="sk-pager" data-v-65469776>`);
      if (unref(lastPage) > 1) {
        _push(ssrRenderComponent(_component_Pagination, {
          page: unref(page),
          "last-page": unref(lastPage),
          onChange: goPage
        }, null, _parent));
      } else {
        _push(`<!---->`);
      }
      _push(`</div></section></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/seckill/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-65469776"]]);

export { index as default };
//# sourceMappingURL=index-YvmU3XAu.mjs.map
