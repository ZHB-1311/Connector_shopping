import { defineComponent, ref, reactive, withAsyncContext, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderList, ssrRenderClass, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseEqual } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { e as _export_sfc, d as useHead, c as apiGet } from './server.mjs';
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
  __name: "address",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const list = ref([]);
    const form = reactive({
      show: false,
      id: 0,
      real_name: "",
      phone: "",
      province: "",
      city: "",
      county: "",
      detail: "",
      is_default: 0
    });
    async function load() {
      try {
        const d = await apiGet("/api/address/getUserAddress");
        list.value = Array.isArray(d) ? d : (d == null ? void 0 : d.list) || [];
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u6536\u8D27\u5730\u5740 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-fd3ed4bb><section class="uc-head" data-v-fd3ed4bb><div class="uc-head__txt" data-v-fd3ed4bb><h1 class="uc-head__ttl" data-v-fd3ed4bb>\u6536\u8D27\u5730\u5740</h1><p class="uc-head__sub" data-v-fd3ed4bb>\u9ED8\u8BA4\u5730\u5740\u4F1A\u5728\u4E0B\u5355\u65F6\u81EA\u52A8\u9009\u4E2D</p></div><div class="uc-head__acts" data-v-fd3ed4bb><span class="uc-cnt" data-v-fd3ed4bb>${ssrInterpolate(unref(list).length)} \u4E2A</span><button class="u-btn is-primary" type="button" data-v-fd3ed4bb>\u65B0\u589E\u5730\u5740</button></div></section><section class="uc-card" data-v-fd3ed4bb><div class="uc-card__bd" data-v-fd3ed4bb>`);
      if (!unref(list).length) {
        _push(`<div class="uc-empty" data-v-fd3ed4bb><span class="uc-empty__ico" data-v-fd3ed4bb><svg viewBox="0 0 24 24" aria-hidden="true" data-v-fd3ed4bb><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-fd3ed4bb></path><circle cx="12" cy="10.6" r="2.2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-fd3ed4bb></circle></svg></span><p data-v-fd3ed4bb>\u8FD8\u6CA1\u6709\u6536\u8D27\u5730\u5740</p><button class="u-btn" type="button" data-v-fd3ed4bb>\u6DFB\u52A0\u7B2C\u4E00\u4E2A\u5730\u5740</button></div>`);
      } else {
        _push(`<div class="ad-grid" data-v-fd3ed4bb><!--[-->`);
        ssrRenderList(unref(list), (a) => {
          _push(`<article class="${ssrRenderClass([{ "is-default": a.is_default == 1 }, "ad"])}" data-v-fd3ed4bb><header class="ad__hd" data-v-fd3ed4bb><span class="ad__name" data-v-fd3ed4bb>${ssrInterpolate(a.real_name)}</span><span class="ad__tel uc-num" data-v-fd3ed4bb>${ssrInterpolate(a.phone)}</span>`);
          if (a.is_default == 1) {
            _push(`<span class="uc-badge uc-badge--info" data-v-fd3ed4bb>\u9ED8\u8BA4</span>`);
          } else {
            _push(`<!---->`);
          }
          _push(`</header><p class="ad__con" data-v-fd3ed4bb><span data-v-fd3ed4bb>${ssrInterpolate(a.province)}</span><span data-v-fd3ed4bb>${ssrInterpolate(a.city)}</span><span data-v-fd3ed4bb>${ssrInterpolate(a.county)}</span><span class="ad__detail" data-v-fd3ed4bb>${ssrInterpolate(a.detail)}</span></p><footer class="ad__ft" data-v-fd3ed4bb>`);
          if (a.is_default != 1) {
            _push(`<button class="ad__link" type="button" data-v-fd3ed4bb>\u8BBE\u4E3A\u9ED8\u8BA4</button>`);
          } else {
            _push(`<span class="ad__link is-off" data-v-fd3ed4bb>\u5DF2\u662F\u9ED8\u8BA4</span>`);
          }
          _push(`<span class="ad__acts" data-v-fd3ed4bb><button class="ad__link" type="button" data-v-fd3ed4bb>\u7F16\u8F91</button><button class="ad__link is-del" type="button" data-v-fd3ed4bb>\u5220\u9664</button></span></footer></article>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(`</div></section>`);
      if (unref(form).show) {
        _push(`<section class="uc-card" data-v-fd3ed4bb><header class="uc-card__hd" data-v-fd3ed4bb><h2 data-v-fd3ed4bb>${ssrInterpolate(unref(form).id ? "\u7F16\u8F91\u5730\u5740" : "\u65B0\u589E\u5730\u5740")}</h2><button class="u-btn" type="button" data-v-fd3ed4bb>\u5173\u95ED</button></header><div class="uc-card__bd" data-v-fd3ed4bb><div class="uc-form" data-v-fd3ed4bb><div class="uc-field" data-v-fd3ed4bb><label class="uc-field__label" data-v-fd3ed4bb><span class="uc-req" data-v-fd3ed4bb>*</span>\u6536\u8D27\u4EBA</label><div class="uc-field__body" data-v-fd3ed4bb><input${ssrRenderAttr("value", unref(form).real_name)} class="uc-input ad-in" type="text" placeholder="\u8BF7\u8F93\u5165\u6536\u8D27\u4EBA\u59D3\u540D" data-v-fd3ed4bb></div></div><div class="uc-field" data-v-fd3ed4bb><label class="uc-field__label" data-v-fd3ed4bb><span class="uc-req" data-v-fd3ed4bb>*</span>\u624B\u673A\u53F7</label><div class="uc-field__body" data-v-fd3ed4bb><input${ssrRenderAttr("value", unref(form).phone)} class="uc-input ad-in" type="text" placeholder="\u8BF7\u8F93\u5165\u624B\u673A\u53F7" data-v-fd3ed4bb></div></div><div class="uc-field" data-v-fd3ed4bb><label class="uc-field__label" data-v-fd3ed4bb><span class="uc-req" data-v-fd3ed4bb>*</span>\u6240\u5728\u5730\u533A</label><div class="uc-field__body" data-v-fd3ed4bb><div class="ad-region" data-v-fd3ed4bb><input${ssrRenderAttr("value", unref(form).province)} class="uc-input" type="text" placeholder="\u7701 / \u76F4\u8F96\u5E02" data-v-fd3ed4bb><input${ssrRenderAttr("value", unref(form).city)} class="uc-input" type="text" placeholder="\u5E02" data-v-fd3ed4bb><input${ssrRenderAttr("value", unref(form).county)} class="uc-input" type="text" placeholder="\u533A / \u53BF" data-v-fd3ed4bb></div></div></div><div class="uc-field" data-v-fd3ed4bb><label class="uc-field__label" data-v-fd3ed4bb><span class="uc-req" data-v-fd3ed4bb>*</span>\u8BE6\u7EC6\u5730\u5740</label><div class="uc-field__body" data-v-fd3ed4bb><input${ssrRenderAttr("value", unref(form).detail)} class="uc-input" type="text" placeholder="\u8857\u9053\u3001\u95E8\u724C\u53F7\u7B49" data-v-fd3ed4bb></div></div><div class="uc-field" data-v-fd3ed4bb><label class="uc-field__label" data-v-fd3ed4bb>\u9ED8\u8BA4\u8BBE\u7F6E</label><div class="uc-field__body" data-v-fd3ed4bb><label class="uc-check" data-v-fd3ed4bb><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).is_default, 1)) ? " checked" : ""} type="checkbox" data-v-fd3ed4bb> \u8BBE\u4E3A\u9ED8\u8BA4\u6536\u8D27\u5730\u5740 </label></div></div><div class="uc-form__acts" data-v-fd3ed4bb><button class="u-btn is-primary" type="button" data-v-fd3ed4bb>\u4FDD\u5B58\u5730\u5740</button><button class="u-btn" type="button" data-v-fd3ed4bb>\u53D6\u6D88</button></div></div></div></section>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/address.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const address = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-fd3ed4bb"]]);

export { address as default };
//# sourceMappingURL=address-CE4Wwyqn.mjs.map
