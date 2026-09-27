import { e as _export_sfc, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderList, ssrRenderClass, ssrInterpolate, ssrRenderComponent, ssrRenderAttr } from 'vue/server-renderer';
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
  __name: "coupon",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const status = ref(1);
    const tabs = [
      { label: "\u672A\u4F7F\u7528", value: 1 },
      { label: "\u5DF2\u4F7F\u7528", value: 2 },
      { label: "\u5DF2\u8FC7\u671F", value: 3 }
    ];
    const list = ref([]);
    function stateClass(c) {
      if (c.status == 1) return "uc-badge--ok";
      if (c.status == 2) return "uc-badge--muted";
      return "uc-badge--hot";
    }
    async function load() {
      try {
        const d = await apiGet("/api/webCoupon/my", { status: status.value, limit: 50 });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || (Array.isArray(p) ? p : []);
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6211\u7684\u4F18\u60E0\u5238 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(status, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-34ff1933><section class="uc-head" data-v-34ff1933><div class="uc-head__txt" data-v-34ff1933><h1 class="uc-head__ttl" data-v-34ff1933>\u4F18\u60E0\u5238</h1><p class="uc-head__sub" data-v-34ff1933>\u4E0B\u5355\u65F6\u53EF\u5728\u7ED3\u7B97\u9875\u9009\u62E9\u53EF\u7528\u5238</p></div></section><section class="uc-card" data-v-34ff1933><header class="uc-card__hd" data-v-34ff1933><div class="uc-tabs" data-v-34ff1933><!--[-->`);
      ssrRenderList(tabs, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(status) === t.value }, "uc-tabs__btn"])}" data-v-34ff1933>${ssrInterpolate(t.label)}</button>`);
      });
      _push(`<!--]--></div><span class="uc-cnt" data-v-34ff1933>${ssrInterpolate(unref(list).length)} \u5F20</span></header><div class="uc-card__bd" data-v-34ff1933>`);
      if (!unref(list).length) {
        _push(`<div class="uc-empty" data-v-34ff1933><span class="uc-empty__ico" data-v-34ff1933><svg viewBox="0 0 24 24" aria-hidden="true" data-v-34ff1933><path d="M3 8.5V6.5h18v2a2.5 2.5 0 0 0 0 5v2H3v-2a2.5 2.5 0 0 0 0-5Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-34ff1933></path></svg></span><p data-v-34ff1933>\u6682\u65E0\u4F18\u60E0\u5238</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/coupon"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u53BB\u9886\u5238\u4E2D\u5FC3`);
            } else {
              return [
                createTextVNode("\u53BB\u9886\u5238\u4E2D\u5FC3")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="cp-grid" data-v-34ff1933><!--[-->`);
        ssrRenderList(unref(list), (c) => {
          _push(`<article class="${ssrRenderClass([{ "is-off": c.status != 1 }, "cp"])}" data-v-34ff1933><div class="cp__left" data-v-34ff1933><span class="cp__kind" data-v-34ff1933>${ssrInterpolate(c.type == 1 ? "\u6EE1\u51CF\u5238" : "\u6298\u6263\u5238")}</span><span class="cp__scope" data-v-34ff1933>${ssrInterpolate(c.validity_type == 1 ? "\u901A\u7528\u5238" : "\u5546\u54C1\u5238")}</span></div><div class="cp__body" data-v-34ff1933><h3 class="cp__name"${ssrRenderAttr("title", c.name)} data-v-34ff1933>${ssrInterpolate(c.name)}</h3><p class="cp__date" data-v-34ff1933>\u6709\u6548\u671F ${ssrInterpolate(c.start_time)} \u81F3 ${ssrInterpolate(c.end_time)}</p></div><span class="${ssrRenderClass([stateClass(c), "cp__state"])}" data-v-34ff1933>${ssrInterpolate(c.status == 1 ? "\u53EF\u4F7F\u7528" : c.status == 2 ? "\u5DF2\u4F7F\u7528" : "\u5DF2\u8FC7\u671F")}</span></article>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(`</div></section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/coupon.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const coupon = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-34ff1933"]]);

export { coupon as default };
//# sourceMappingURL=coupon-DxHo7RJz.mjs.map
