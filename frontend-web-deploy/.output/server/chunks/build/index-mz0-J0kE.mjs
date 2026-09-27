import { e as _export_sfc, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, withAsyncContext, computed, ref, watch, mergeProps, withCtx, createTextVNode, unref, createVNode, openBlock, createBlock, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrRenderList, ssrInterpolate, ssrRenderClass, ssrRenderStyle } from 'vue/server-renderer';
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

const noPic = "/statics/home/default/image/no-pic.jpg";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("brand");
    useHead({ title: "\u54C1\u724C\u5927\u5168 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData("brand-index", async () => {
      try {
        return await apiGet("/api/webBrand/index");
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const letters = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.letter) || [];
    });
    const tlist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.tlist) || [];
    });
    const alist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.alist) || {};
    });
    const keyword = ref("");
    const activeLetter = ref("");
    const logoFail = ref({});
    function initials(name) {
      const s = String(name || "").trim();
      return s ? s.slice(0, 2).toUpperCase() : "?";
    }
    const flatRecommend = computed(() => tlist.value.flat());
    computed(() => Object.keys(alist.value).find((k) => !letters.value.includes(k)) || "");
    const hitCount = computed(
      () => Object.values(alist.value).reduce((n, arr) => n + filteredBrands(arr).length, 0)
    );
    const totalCount = computed(() => Object.values(alist.value).reduce((n, arr) => n + arr.length, 0));
    const hasHit = computed(() => keyword.value.trim() ? hitCount.value > 0 : true);
    watch(letters, (v) => {
      if (!v.length) return;
      if (!activeLetter.value || !v.includes(activeLetter.value)) activeLetter.value = v[0];
    }, { immediate: true });
    function match(b) {
      const k = keyword.value.trim().toLowerCase();
      if (!k) return true;
      return String(b.name || "").toLowerCase().includes(k) || String(b.enname || "").toLowerCase().includes(k);
    }
    function filteredBrands(arr) {
      return (arr || []).filter(match);
    }
    function sectionVisible(arr) {
      if (!keyword.value.trim()) return true;
      return filteredBrands(arr).length > 0;
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "br-page" }, _attrs))} data-v-d04a3340><div class="br-bar" data-v-d04a3340><div class="container br-bar__in" data-v-d04a3340>`);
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
      _push(`<span class="br-bar__sep" data-v-d04a3340>&gt;</span><span class="br-bar__cur" data-v-d04a3340>\u5BA3\u4F20\u680F</span></div></div><div class="container br-wrap" data-v-d04a3340><header class="br-hero" data-v-d04a3340><div class="br-hero__txt" data-v-d04a3340><p class="br-hero__eyebrow" data-v-d04a3340>BRANDS</p><h1 class="br-hero__ttl" data-v-d04a3340>\u5BA3\u4F20\u680F</h1><p class="br-hero__sub" data-v-d04a3340>2000+ \u56FD\u5185\u5916\u77E5\u540D\u54C1\u724C \xB7 \u539F\u5382\u6388\u6743 \xB7 \u73B0\u8D27\u76F4\u53D1</p></div><form class="br-hero__srh" data-v-d04a3340><span class="br-hero__srhico" data-v-d04a3340><svg viewBox="0 0 24 24" aria-hidden="true" data-v-d04a3340><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-d04a3340></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-d04a3340></path></svg></span><input id="bd_srhKeyword"${ssrRenderAttr("value", unref(keyword))} type="text" class="br-hero__input" placeholder="\u8F93\u5165\u54C1\u724C\u540D\u79F0 / \u82F1\u6587\u540D\u7B5B\u9009" maxlength="50" data-v-d04a3340>`);
      if (unref(keyword)) {
        _push(`<button class="br-hero__clear" type="button" aria-label="\u6E05\u7A7A" data-v-d04a3340><svg viewBox="0 0 24 24" aria-hidden="true" data-v-d04a3340><path d="m7 7 10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-d04a3340></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<button id="bd_srhSub" class="br-hero__btn" type="submit" data-v-d04a3340>\u641C\u7D22</button></form></header><section class="br-sec" data-v-d04a3340><header class="br-sec__hd" data-v-d04a3340><h2 class="u-section-title" data-v-d04a3340>\u63A8\u8350\u54C1\u724C</h2><span class="br-sec__hint" data-v-d04a3340>\u6309\u6536\u5F55\u70ED\u5EA6\u6392\u5E8F</span></header>`);
      if (unref(flatRecommend).length) {
        _push(`<div class="br-grid" data-v-d04a3340><!--[-->`);
        ssrRenderList(unref(flatRecommend), (b) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: b.id,
            class: "br-card",
            to: `/brand/${b.id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="br-card__pic" data-v-d04a3340${_scopeId}>`);
                if (!unref(logoFail)[b.id]) {
                  _push2(`<img${ssrRenderAttr("src", b.icon || noPic)}${ssrRenderAttr("alt", b.name)} loading="lazy" data-v-d04a3340${_scopeId}>`);
                } else {
                  _push2(`<span class="br-card__ph" data-v-d04a3340${_scopeId}>${ssrInterpolate(initials(b.name))}</span>`);
                }
                _push2(`</span><span class="br-card__name" data-v-d04a3340${_scopeId}>${ssrInterpolate(b.name)}</span>`);
                if (b.enname) {
                  _push2(`<span class="br-card__en" data-v-d04a3340${_scopeId}>${ssrInterpolate(b.enname)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
              } else {
                return [
                  createVNode("span", { class: "br-card__pic" }, [
                    !unref(logoFail)[b.id] ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: b.icon || noPic,
                      alt: b.name,
                      loading: "lazy",
                      onError: ($event) => unref(logoFail)[b.id] = true
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("span", {
                      key: 1,
                      class: "br-card__ph"
                    }, toDisplayString(initials(b.name)), 1))
                  ]),
                  createVNode("span", { class: "br-card__name" }, toDisplayString(b.name), 1),
                  b.enname ? (openBlock(), createBlock("span", {
                    key: 0,
                    class: "br-card__en"
                  }, toDisplayString(b.enname), 1)) : createCommentVNode("", true)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--></div>`);
      } else {
        _push(`<p class="br-empty" data-v-d04a3340>\u6682\u65E0\u63A8\u8350\u54C1\u724C</p>`);
      }
      _push(`</section><section class="br-sec" data-v-d04a3340><header class="br-sec__hd" data-v-d04a3340><h2 class="u-section-title" data-v-d04a3340>\u6240\u6709\u54C1\u724C A-Z</h2><span class="br-sec__hint" data-v-d04a3340>`);
      if (unref(keyword).trim()) {
        _push(`<!--[-->\u7B5B\u9009\u300C${ssrInterpolate(unref(keyword).trim())}\u300D\u547D\u4E2D ${ssrInterpolate(unref(hitCount))} \u4E2A<!--]-->`);
      } else {
        _push(`<!--[-->\u5171 ${ssrInterpolate(unref(totalCount))} \u4E2A\u54C1\u724C<!--]-->`);
      }
      _push(`</span></header><div class="br-index" data-v-d04a3340><span class="br-index__k" data-v-d04a3340>\u6309\u5B57\u6BCD\u7D22\u5F15</span><!--[-->`);
      ssrRenderList(unref(letters), (l) => {
        _push(`<a class="${ssrRenderClass([{ "is-on": unref(activeLetter) === l }, "br-index__l"])}" href="javascript:void(0);" data-v-d04a3340>${ssrInterpolate(l)}</a>`);
      });
      _push(`<!--]--><a class="${ssrRenderClass([{ "is-on": unref(activeLetter) === "Oth" }, "br-index__l"])}" href="javascript:void(0);" data-v-d04a3340>#</a></div><div id="bandList" class="br-list" data-v-d04a3340><!--[-->`);
      ssrRenderList(unref(alist), (arr, key) => {
        _push(`<div${ssrRenderAttr("id", `id_${key}`)} class="br-group" style="${ssrRenderStyle(sectionVisible(arr) ? null : { display: "none" })}" data-v-d04a3340><h3 class="br-group__hd" data-v-d04a3340><span class="br-group__l" data-v-d04a3340>${ssrInterpolate(key)}</span><span class="br-group__n" data-v-d04a3340>${ssrInterpolate(filteredBrands(arr).length)}</span></h3><div class="br-group__body" data-v-d04a3340><!--[-->`);
        ssrRenderList(filteredBrands(arr), (ps) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: ps.id,
            class: "br-item",
            to: `/brand/${ps.id}`,
            target: "_blank",
            title: `${ps.name} / ${ps.enname || ""}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="br-item__name" data-v-d04a3340${_scopeId}>${ssrInterpolate(ps.name)}</span>`);
                if (ps.enname) {
                  _push2(`<span class="br-item__en" data-v-d04a3340${_scopeId}>${ssrInterpolate(ps.enname)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
                _push2(`<span class="br-item__num num" data-v-d04a3340${_scopeId}>${ssrInterpolate(ps.num)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "br-item__name" }, toDisplayString(ps.name), 1),
                  ps.enname ? (openBlock(), createBlock("span", {
                    key: 0,
                    class: "br-item__en"
                  }, toDisplayString(ps.enname), 1)) : createCommentVNode("", true),
                  createVNode("span", { class: "br-item__num num" }, toDisplayString(ps.num), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--></div></div>`);
      });
      _push(`<!--]-->`);
      if (!unref(hasHit)) {
        _push(`<div class="br-empty" data-v-d04a3340><p data-v-d04a3340>\u6CA1\u6709\u5339\u914D\u300C${ssrInterpolate(unref(keyword).trim())}\u300D\u7684\u54C1\u724C</p><button class="br-empty__btn" type="button" data-v-d04a3340>\u6E05\u7A7A\u7B5B\u9009</button></div>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/brand/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d04a3340"]]);

export { index as default };
//# sourceMappingURL=index-mz0-J0kE.mjs.map
