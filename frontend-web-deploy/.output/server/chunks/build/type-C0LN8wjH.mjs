import { e as _export_sfc, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, withAsyncContext, computed, ref, watch, mergeProps, unref, withCtx, createVNode, openBlock, createBlock, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderList, ssrRenderComponent, ssrInterpolate, ssrRenderClass, ssrRenderStyle } from 'vue/server-renderer';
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
  __name: "type",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("brand");
    useHead({ title: "\u70ED\u9500\u54C1\u724C - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const { data, pending } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData("store-type", async () => {
      try {
        return await apiGet("/api/webBrand/index");
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const loading = computed(() => pending.value);
    const letters = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.letter) || [];
    });
    const alist = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.alist) || {};
    });
    const hotBrands = computed(() => {
      var _a;
      return (((_a = data.value) == null ? void 0 : _a.tlist) || []).flat().slice(0, 12);
    });
    const keyword = ref("");
    const activeLetter = ref("A");
    const logoFail = ref({});
    function initials(name) {
      const s = String(name || "").trim();
      return s ? s.slice(0, 2).toUpperCase() : "?";
    }
    function markFail(id) {
      logoFail.value[id] = true;
    }
    const LETTER_COLORS = [
      "#0a6fd6",
      "#12b76a",
      "#f79009",
      "#7c5cd6",
      "#e5484d",
      "#0ea5b7",
      "#d946ef",
      "#f43f5e",
      "#2563eb",
      "#65a30d"
    ];
    function letterColor(l) {
      const i = letters.value.indexOf(l);
      return LETTER_COLORS[(i < 0 ? 0 : i) % LETTER_COLORS.length];
    }
    function match(b) {
      const k = keyword.value.trim().toLowerCase();
      if (!k) return true;
      return String(b.name || "").toLowerCase().includes(k) || String(b.enname || "").toLowerCase().includes(k);
    }
    function filtered(l) {
      return (alist.value[l] || []).filter(match);
    }
    const visibleLetters = computed(() => {
      if (keyword.value.trim()) return letters.value.filter((l) => filtered(l).length);
      return letters.value;
    });
    const hitCount = computed(
      () => Object.values(alist.value).reduce((n, arr) => n + arr.filter(match).length, 0)
    );
    watch(keyword, (v) => {
      if (!v.trim()) activeLetter.value = "A";
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container bt-page" }, _attrs))} data-v-9a211ec2><header class="bt-head" data-v-9a211ec2><div class="bt-head__main" data-v-9a211ec2><h1 class="bt-head__title" data-v-9a211ec2>\u70ED\u9500\u54C1\u724C</h1><p class="bt-head__sub" data-v-9a211ec2>\u6C47\u805A\u5168\u7403\u4F18\u8D28\u8FDE\u63A5\u5668\u539F\u5382\u54C1\u724C\uFF0C\u6309\u5B57\u6BCD\u5FEB\u901F\u68C0\u7D22</p></div><div class="bt-head__search" data-v-9a211ec2><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9a211ec2><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.9" data-v-9a211ec2></circle><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" data-v-9a211ec2></path></svg><input${ssrRenderAttr("value", unref(keyword))} type="text" placeholder="\u641C\u7D22\u54C1\u724C\u540D\u79F0 / \u82F1\u6587\u540D" data-v-9a211ec2>`);
      if (unref(keyword)) {
        _push(`<button type="button" aria-label="\u6E05\u7A7A" data-v-9a211ec2><svg viewBox="0 0 24 24" aria-hidden="true" data-v-9a211ec2><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-v-9a211ec2></path></svg></button>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></header>`);
      if (!unref(keyword) && unref(hotBrands).length) {
        _push(`<section class="bt-hot" data-v-9a211ec2><h2 class="bt-hot__ttl" data-v-9a211ec2>\u70ED\u95E8\u63A8\u8350</h2><div class="bt-hot__list" data-v-9a211ec2><!--[-->`);
        ssrRenderList(unref(hotBrands), (b) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: b.id,
            class: "bt-hot__card",
            to: `/brand/${b.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="bt-hot__logo" data-v-9a211ec2${_scopeId}>`);
                if (b.icon) {
                  _push2(`<img${ssrRenderAttr("src", b.icon)}${ssrRenderAttr("alt", b.name)} loading="lazy" data-v-9a211ec2${_scopeId}>`);
                } else {
                  _push2(`<em data-v-9a211ec2${_scopeId}>${ssrInterpolate(initials(b.name))}</em>`);
                }
                _push2(`</span><span class="bt-hot__name" data-v-9a211ec2${_scopeId}>${ssrInterpolate(b.name)}</span>`);
              } else {
                return [
                  createVNode("span", { class: "bt-hot__logo" }, [
                    b.icon ? (openBlock(), createBlock("img", {
                      key: 0,
                      src: b.icon,
                      alt: b.name,
                      loading: "lazy",
                      onError: ($event) => markFail(b.id)
                    }, null, 40, ["src", "alt", "onError"])) : (openBlock(), createBlock("em", { key: 1 }, toDisplayString(initials(b.name)), 1))
                  ]),
                  createVNode("span", { class: "bt-hot__name" }, toDisplayString(b.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--></div></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<nav class="bt-letters" aria-label="\u54C1\u724C\u9996\u5B57\u6BCD" data-v-9a211ec2><!--[-->`);
      ssrRenderList(unref(letters), (l) => {
        _push(`<a href="javascript:;" class="${ssrRenderClass([{ "is-on": unref(activeLetter) === l, "is-off": !(unref(alist)[l] && unref(alist)[l].length) }, "bt-letters__item"])}" data-v-9a211ec2>${ssrInterpolate(l)}</a>`);
      });
      _push(`<!--]--></nav><!--[-->`);
      ssrRenderList(unref(visibleLetters), (l) => {
        _push(`<section${ssrRenderAttr("id", `bt-${l}`)} class="bt-sec" style="${ssrRenderStyle({ "--lc": letterColor(l) })}" data-v-9a211ec2><h2 class="bt-sec__ttl" data-v-9a211ec2><span class="bt-sec__letter" data-v-9a211ec2>${ssrInterpolate(l)}</span><span class="bt-sec__count num" data-v-9a211ec2>${ssrInterpolate(filtered(l).length)}</span></h2><div class="bt-sec__grid" data-v-9a211ec2><!--[-->`);
        ssrRenderList(filtered(l), (b) => {
          _push(ssrRenderComponent(_component_NuxtLink, {
            key: b.id,
            class: "bt-brand",
            to: `/brand/${b.id}`,
            title: b.enname ? `${b.name} / ${b.enname}` : b.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<span class="bt-brand__dot" data-v-9a211ec2${_scopeId}></span><span class="bt-brand__name" data-v-9a211ec2${_scopeId}>${ssrInterpolate(b.name)}</span>`);
                if (b.enname) {
                  _push2(`<span class="bt-brand__en" data-v-9a211ec2${_scopeId}>${ssrInterpolate(b.enname)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
                if (Number(b.num) > 0) {
                  _push2(`<span class="bt-brand__num num" data-v-9a211ec2${_scopeId}>${ssrInterpolate(b.num)}</span>`);
                } else {
                  _push2(`<!---->`);
                }
              } else {
                return [
                  createVNode("span", { class: "bt-brand__dot" }),
                  createVNode("span", { class: "bt-brand__name" }, toDisplayString(b.name), 1),
                  b.enname ? (openBlock(), createBlock("span", {
                    key: 0,
                    class: "bt-brand__en"
                  }, toDisplayString(b.enname), 1)) : createCommentVNode("", true),
                  Number(b.num) > 0 ? (openBlock(), createBlock("span", {
                    key: 1,
                    class: "bt-brand__num num"
                  }, toDisplayString(b.num), 1)) : createCommentVNode("", true)
                ];
              }
            }),
            _: 2
          }, _parent));
        });
        _push(`<!--]--></div></section>`);
      });
      _push(`<!--]-->`);
      if (!unref(loading) && !unref(hitCount)) {
        _push(`<div class="bt-empty" data-v-9a211ec2><p data-v-9a211ec2>\u6CA1\u6709\u5339\u914D\u7684\u54C1\u724C\uFF0C\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5</p></div>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/type.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const type = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-9a211ec2"]]);

export { type as default };
//# sourceMappingURL=type-C0LN8wjH.mjs.map
