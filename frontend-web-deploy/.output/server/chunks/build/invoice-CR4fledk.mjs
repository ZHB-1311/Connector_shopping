import { defineComponent, ref, reactive, computed, withAsyncContext, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderClass, ssrRenderStyle, ssrRenderList, ssrIncludeBooleanAttr, ssrLooseEqual, ssrRenderAttr } from 'vue/server-renderer';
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
  __name: "invoice",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const tab = ref(1);
    const list = ref([]);
    const form = reactive({ show: false, id: 0, type: 1, title: "", tax_no: "", content: "" });
    const filtered = computed(() => list.value.filter((i) => Number(i.type) === tab.value));
    const countOf = (t) => list.value.filter((i) => Number(i.type) === t).length;
    async function load() {
      try {
        const d = await apiGet("/api/webUser/invoiceList");
        list.value = Array.isArray(d) ? d : (d == null ? void 0 : d.list) || [];
      } catch {
        list.value = [];
      }
    }
    useHead({ title: "\u53D1\u7968\u7BA1\u7406 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-d0427d04><section class="uc-head" data-v-d0427d04><div class="uc-head__txt" data-v-d0427d04><h1 class="uc-head__ttl" data-v-d0427d04>\u5F00\u7968\u8D44\u6599</h1><p class="uc-head__sub" data-v-d0427d04>\u7EF4\u62A4\u53D1\u7968\u62AC\u5934\u4FE1\u606F\uFF0C\u4E0B\u5355\u65F6\u53EF\u9009\u7528</p></div><div class="uc-head__acts" data-v-d0427d04><button class="u-btn is-primary" type="button" data-v-d0427d04>\u65B0\u589E${ssrInterpolate(unref(tab) === 1 ? "\u666E\u901A" : "\u4E13\u7528")}\u53D1\u7968</button></div></section><section class="uc-card" data-v-d0427d04><header class="uc-card__hd" data-v-d0427d04><div class="uc-tabs" data-v-d0427d04><button type="button" class="${ssrRenderClass([{ "is-on": unref(tab) === 1 }, "uc-tabs__btn"])}" data-v-d0427d04> \u589E\u503C\u7A0E\u666E\u901A\u53D1\u7968`);
      if (countOf(1)) {
        _push(`<i data-v-d0427d04>${ssrInterpolate(countOf(1))}</i>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</button><button type="button" class="${ssrRenderClass([{ "is-on": unref(tab) === 2 }, "uc-tabs__btn"])}" data-v-d0427d04> \u589E\u503C\u7A0E\u4E13\u7528\u53D1\u7968`);
      if (countOf(2)) {
        _push(`<i data-v-d0427d04>${ssrInterpolate(countOf(2))}</i>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</button></div></header><div class="uc-card__bd uc-card__bd--flush" data-v-d0427d04>`);
      if (unref(filtered).length) {
        _push(`<table class="uc-table" data-v-d0427d04><thead data-v-d0427d04><tr data-v-d0427d04><th data-v-d0427d04>\u53D1\u7968\u62AC\u5934</th><th data-v-d0427d04>\u7A0E\u53F7</th><th data-v-d0427d04>\u5185\u5BB9</th><th style="${ssrRenderStyle({ "width": "150px" })}" data-v-d0427d04>\u64CD\u4F5C</th></tr></thead><tbody data-v-d0427d04><!--[-->`);
        ssrRenderList(unref(filtered), (i) => {
          _push(`<tr data-v-d0427d04><td class="uc-strong" data-v-d0427d04>${ssrInterpolate(i.title)}</td><td class="sku" data-v-d0427d04>${ssrInterpolate(i.tax_no || "\u2014")}</td><td class="uc-muted" data-v-d0427d04>${ssrInterpolate(i.content || "\u2014")}</td><td class="uc-col-act" data-v-d0427d04><button class="u-btn" type="button" data-v-d0427d04>\u7F16\u8F91</button><button class="u-btn iv-del" type="button" data-v-d0427d04>\u5220\u9664</button></td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
      } else {
        _push(`<div class="uc-empty" data-v-d0427d04><span class="uc-empty__ico" data-v-d0427d04><svg viewBox="0 0 24 24" aria-hidden="true" data-v-d0427d04><path d="M6.5 3.5h7L19 9v11.5H6.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-d0427d04></path><path d="M13 3.5V9h6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-d0427d04></path><path d="M9.5 13h6M9.5 16.5h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-d0427d04></path></svg></span><p data-v-d0427d04>\u6682\u65E0${ssrInterpolate(unref(tab) === 1 ? "\u666E\u901A" : "\u4E13\u7528")}\u53D1\u7968\u4FE1\u606F</p><button class="u-btn" type="button" data-v-d0427d04>\u7ACB\u5373\u65B0\u589E</button></div>`);
      }
      _push(`</div></section>`);
      if (unref(form).show) {
        _push(`<section class="uc-card" data-v-d0427d04><header class="uc-card__hd" data-v-d0427d04><h2 data-v-d0427d04>${ssrInterpolate(unref(form).id ? "\u7F16\u8F91\u53D1\u7968" : "\u65B0\u589E\u53D1\u7968")}</h2><button class="u-btn" type="button" data-v-d0427d04>\u5173\u95ED</button></header><div class="uc-card__bd" data-v-d0427d04><div class="uc-form" data-v-d0427d04><div class="uc-field" data-v-d0427d04><label class="uc-field__label" data-v-d0427d04>\u53D1\u7968\u7C7B\u578B</label><div class="uc-field__body" data-v-d0427d04><div class="uc-radios" data-v-d0427d04><label data-v-d0427d04><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).type, 1)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 1)} data-v-d0427d04>\u589E\u503C\u7A0E\u666E\u901A\u53D1\u7968</label><label data-v-d0427d04><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).type, 2)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 2)} data-v-d0427d04>\u589E\u503C\u7A0E\u4E13\u7528\u53D1\u7968</label></div></div></div><div class="uc-field" data-v-d0427d04><label class="uc-field__label" data-v-d0427d04><span class="uc-req" data-v-d0427d04>*</span>\u53D1\u7968\u62AC\u5934</label><div class="uc-field__body" data-v-d0427d04><input${ssrRenderAttr("value", unref(form).title)} class="uc-input iv-in" type="text" placeholder="\u8BF7\u8F93\u5165\u53D1\u7968\u62AC\u5934" data-v-d0427d04></div></div><div class="uc-field" data-v-d0427d04><label class="uc-field__label" data-v-d0427d04>\u7A0E\u53F7</label><div class="uc-field__body" data-v-d0427d04><input${ssrRenderAttr("value", unref(form).tax_no)} class="uc-input iv-in" type="text" placeholder="\u7EB3\u7A0E\u4EBA\u8BC6\u522B\u53F7" data-v-d0427d04></div></div><div class="uc-field" data-v-d0427d04><label class="uc-field__label" data-v-d0427d04>\u5185\u5BB9</label><div class="uc-field__body" data-v-d0427d04><input${ssrRenderAttr("value", unref(form).content)} class="uc-input iv-in" type="text" placeholder="\u5982\uFF1A\u660E\u7EC6" data-v-d0427d04></div></div><div class="uc-form__acts" data-v-d0427d04><button class="u-btn is-primary" type="button" data-v-d0427d04>\u4FDD\u5B58</button><button class="u-btn" type="button" data-v-d0427d04>\u53D6\u6D88</button></div></div></div></section>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/invoice.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const invoice = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d0427d04"]]);

export { invoice as default };
//# sourceMappingURL=invoice-CR4fledk.mjs.map
