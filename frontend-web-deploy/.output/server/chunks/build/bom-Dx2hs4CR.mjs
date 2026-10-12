import { e as _export_sfc, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, ref, withAsyncContext, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderStyle, ssrRenderList, ssrRenderAttr } from 'vue/server-renderer';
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
  __name: "bom",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const list = ref([]);
    async function load() {
      try {
        const d = await apiGet("/api/webBom/myList");
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || (Array.isArray(p) ? p : []);
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6211\u7684BOM - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-1f399b25><section class="uc-head" data-v-1f399b25><div class="uc-head__txt" data-v-1f399b25><h1 class="uc-head__ttl" data-v-1f399b25>\u5386\u53F2 BOM</h1><p class="uc-head__sub" data-v-1f399b25>\u5DF2\u4E0A\u4F20\u7684 BOM \u914D\u5355\u8BB0\u5F55\uFF0C\u53EF\u518D\u6B21\u6253\u5F00\u67E5\u770B</p></div><div class="uc-head__acts" data-v-1f399b25><span class="uc-cnt" data-v-1f399b25>${ssrInterpolate(unref(list).length)} \u6761</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn is-primary",
        to: "/bom"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u4E0A\u4F20\u65B0 BOM`);
          } else {
            return [
              createTextVNode("\u4E0A\u4F20\u65B0 BOM")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><section class="uc-card" data-v-1f399b25><div class="uc-card__bd uc-card__bd--flush" data-v-1f399b25>`);
      if (unref(list).length) {
        _push(`<table class="uc-table" data-v-1f399b25><thead data-v-1f399b25><tr data-v-1f399b25><th style="${ssrRenderStyle({ "width": "64px" })}" data-v-1f399b25>\u5E8F\u53F7</th><th data-v-1f399b25>BOM \u540D\u79F0</th><th data-v-1f399b25>BOM \u7F16\u53F7</th><th style="${ssrRenderStyle({ "width": "170px" })}" data-v-1f399b25>\u521B\u5EFA\u65F6\u95F4</th><th style="${ssrRenderStyle({ "width": "150px" })}" data-v-1f399b25>\u64CD\u4F5C</th></tr></thead><tbody data-v-1f399b25><!--[-->`);
        ssrRenderList(unref(list), (b, i) => {
          _push(`<tr data-v-1f399b25><td class="uc-num uc-muted" data-v-1f399b25>${ssrInterpolate(i + 1)}</td><td${ssrRenderAttr("title", b.name || b.oname)} data-v-1f399b25>${ssrInterpolate(b.name || b.oname || "\u2014")}</td><td class="sku" data-v-1f399b25>${ssrInterpolate(b.bh || "\u2014")}</td><td class="uc-num uc-muted" data-v-1f399b25>${ssrInterpolate(b.create_time)}</td><td class="uc-col-act" data-v-1f399b25>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "u-btn",
            to: `/bom?bom=${b.bh}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u67E5\u770B`);
              } else {
                return [
                  createTextVNode("\u67E5\u770B")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<button class="u-btn bm-del" type="button" data-v-1f399b25>\u5220\u9664</button></td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
      } else {
        _push(`<div class="uc-empty" data-v-1f399b25><span class="uc-empty__ico" data-v-1f399b25><svg viewBox="0 0 24 24" aria-hidden="true" data-v-1f399b25><path d="M8 6.5h11M8 12h11M8 17.5h11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-1f399b25></path><circle cx="4.6" cy="6.5" r="1.2" fill="currentColor" data-v-1f399b25></circle><circle cx="4.6" cy="12" r="1.2" fill="currentColor" data-v-1f399b25></circle><circle cx="4.6" cy="17.5" r="1.2" fill="currentColor" data-v-1f399b25></circle></svg></span><p data-v-1f399b25>\u6682\u65E0 BOM \u8BB0\u5F55</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/bom"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u4E0A\u4F20 BOM \u914D\u5355`);
            } else {
              return [
                createTextVNode("\u4E0A\u4F20 BOM \u914D\u5355")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      }
      _push(`</div></section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/bom.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const bom = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-1f399b25"]]);

export { bom as default };
//# sourceMappingURL=bom-Dx2hs4CR.mjs.map
