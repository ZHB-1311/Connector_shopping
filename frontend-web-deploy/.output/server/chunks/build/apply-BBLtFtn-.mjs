import { defineComponent, ref, reactive, computed, withAsyncContext, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrInterpolate, ssrRenderList, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual } from 'vue/server-renderer';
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
  __name: "apply",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user", "join");
    const cates = ref([]);
    const types = ref([]);
    const applyLog = ref(null);
    const agreed = ref(true);
    const submitting = ref(false);
    const form = reactive({
      seller_name: "",
      contacts: "",
      phone: "",
      cate_id: 0,
      supplier_type: 0,
      apply_type: 2,
      business_pic: ""
    });
    const benefits = [
      {
        title: "\u7CBE\u51C6\u91C7\u8D2D\u6D41\u91CF",
        desc: "\u4EA7\u54C1\u76F4\u63A5\u8FDB\u5165\u5206\u7C7B\u76EE\u5F55\u4E0E\u641C\u7D22\uFF0C\u91C7\u8D2D\u5546\u8BE2\u4EF7\u76F4\u8FBE\u5E97\u94FA\u3002",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="m16.2 16.2 4 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
      },
      {
        title: "\u514D\u5F00\u5E97\u8D39",
        desc: "\u5165\u9A7B\u4E0E\u5F00\u5E97\u4E0D\u6536\u53D6\u8D39\u7528\uFF0C\u6309\u6210\u4EA4\u7ED3\u7B97\uFF0C\u65E0\u524D\u7F6E\u6210\u672C\u3002",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 14.6 9l6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.8 9.4 9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
      },
      {
        title: "BOM \u81EA\u52A8\u914D\u5355",
        desc: "\u91C7\u8D2D\u5546\u4E0A\u4F20 BOM \u540E\uFF0C\u5339\u914D\u5230\u7684\u6599\u53F7\u4F1A\u81EA\u52A8\u6D3E\u5355\u5230\u4F60\u7684\u5E97\u94FA\u3002",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 4h9l4 4v11.5h-13z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 4v4.5h4.5M8.5 12.5h7M8.5 16h4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
      },
      {
        title: "\u72EC\u7ACB\u4F9B\u5E94\u5546\u540E\u53F0",
        desc: "\u5546\u54C1\u3001\u5E93\u5B58\u3001\u8BA2\u5355\u3001\u8D22\u52A1\u4E00\u7AD9\u5F0F\u7BA1\u7406\uFF0C\u652F\u6301\u591A\u89D2\u8272\u5B50\u8D26\u53F7\u3002",
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 9h17M8 13.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
      }
    ];
    const heroStatus = computed(() => {
      var _a;
      const s = Number((_a = applyLog.value) == null ? void 0 : _a.status);
      if (s === 2) return { text: "\u5DF2\u901A\u8FC7\u5BA1\u6838", cls: "is-ok" };
      if (s === 3) return { text: "\u5BA1\u6838\u672A\u901A\u8FC7", cls: "is-bad" };
      if (applyLog.value) return { text: "\u5BA1\u6838\u4E2D", cls: "is-wait" };
      return { text: "\u672A\u63D0\u4EA4\u7533\u8BF7", cls: "is-idle" };
    });
    function statusText(s) {
      return { 1: "\u5F85\u5BA1\u6838", 2: "\u5BA1\u6838\u901A\u8FC7", 3: "\u5BA1\u6838\u672A\u901A\u8FC7" }[s] || "\u5F85\u5BA1\u6838";
    }
    function statusBadge(s) {
      if (Number(s) === 2) return "uc-badge--ok";
      if (Number(s) === 3) return "uc-badge--hot";
      return "uc-badge--wait";
    }
    async function load() {
      try {
        const d = await apiGet("/api/user/sellerData");
        cates.value = d.cate || [];
        types.value = d.type || [];
      } catch {
      }
      try {
        applyLog.value = await apiGet("/api/user/applyLog");
      } catch {
        applyLog.value = null;
      }
    }
    useHead({ title: "\u5546\u5BB6\u5165\u9A7B - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack ap-page" }, _attrs))} data-v-23c9d9d8><section class="ap-hero" data-v-23c9d9d8><div class="ap-hero__bg" aria-hidden="true" data-v-23c9d9d8></div><div class="ap-hero__main" data-v-23c9d9d8><p class="ap-hero__eyebrow" data-v-23c9d9d8>\u4F9B\u5E94\u5546\u5408\u4F5C \xB7 Supplier Onboarding</p><h1 class="ap-hero__ttl" data-v-23c9d9d8>\u5546\u5BB6\u5165\u9A7B</h1><p class="ap-hero__sub" data-v-23c9d9d8> \u63D0\u4EA4\u4E00\u6B21\u8D44\u6599\uFF0C\u5373\u53EF\u5F00\u901A\u4F9B\u5E94\u5546\u8D26\u53F7\uFF0C\u628A\u4EA7\u54C1\u76F4\u63A5\u94FA\u5230\u91C7\u8D2D\u5546\u9762\u524D\uFF1A<br data-v-23c9d9d8> \u514D\u5F00\u5E97\u8D39\u3001\u6309\u9700\u4E0A\u4F20\u6599\u53F7\u3001\u8BE2\u4EF7\u4E0E BOM \u914D\u5355\u81EA\u52A8\u6D3E\u5355\u5230\u4F60\u7684\u5E97\u94FA\u3002 </p><ul class="ap-hero__steps" data-v-23c9d9d8><li class="ap-hero__step" data-v-23c9d9d8><b data-v-23c9d9d8>1</b><span data-v-23c9d9d8>\u63D0\u4EA4\u8D44\u6599</span></li><li class="ap-hero__step" data-v-23c9d9d8><b data-v-23c9d9d8>2</b><span data-v-23c9d9d8>\u5E73\u53F0\u5BA1\u6838</span></li><li class="ap-hero__step" data-v-23c9d9d8><b data-v-23c9d9d8>3</b><span data-v-23c9d9d8>\u5F00\u901A\u540E\u53F0</span></li></ul><div class="ap-hero__acts" data-v-23c9d9d8><a class="ap-hero__btn ap-hero__btn--ghost" href="/merchant/#/login" target="_blank" data-v-23c9d9d8> \u5DF2\u6709\u8D26\u53F7\uFF1F\u4F9B\u5E94\u5546\u767B\u5F55 <svg viewBox="0 0 24 24" aria-hidden="true" data-v-23c9d9d8><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" data-v-23c9d9d8></path></svg></a></div></div><aside class="ap-hero__side" data-v-23c9d9d8><span class="${ssrRenderClass([unref(heroStatus).cls, "ap-hero__status"])}" data-v-23c9d9d8><i class="ap-hero__dot" data-v-23c9d9d8></i> ${ssrInterpolate(unref(heroStatus).text)}</span><dl class="ap-hero__facts" data-v-23c9d9d8><div data-v-23c9d9d8><dt data-v-23c9d9d8>\u5165\u9A7B\u8D39\u7528</dt><dd data-v-23c9d9d8>\u514D\u8D39</dd></div><div data-v-23c9d9d8><dt data-v-23c9d9d8>\u5BA1\u6838\u65F6\u957F</dt><dd data-v-23c9d9d8>1 \u4E2A\u5DE5\u4F5C\u65E5</dd></div><div data-v-23c9d9d8><dt data-v-23c9d9d8>\u7ED3\u7B97\u65B9\u5F0F</dt><dd data-v-23c9d9d8>\u5BF9\u516C / \u7EBF\u4E0A</dd></div></dl></aside></section><section class="ap-benefits" data-v-23c9d9d8><!--[-->`);
      ssrRenderList(benefits, (b) => {
        var _a2;
        _push(`<article class="ap-benefit" data-v-23c9d9d8><span class="ap-benefit__ico" data-v-23c9d9d8>${(_a2 = b.icon) != null ? _a2 : ""}</span><h3 class="ap-benefit__ttl" data-v-23c9d9d8>${ssrInterpolate(b.title)}</h3><p class="ap-benefit__desc" data-v-23c9d9d8>${ssrInterpolate(b.desc)}</p></article>`);
      });
      _push(`<!--]--></section>`);
      if (unref(applyLog)) {
        _push(`<section class="uc-card" data-v-23c9d9d8><header class="uc-card__hd" data-v-23c9d9d8><h2 data-v-23c9d9d8>\u7533\u8BF7\u4FE1\u606F</h2><span class="${ssrRenderClass([statusBadge(unref(applyLog).status), "uc-badge"])}" data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).status_text || statusText(unref(applyLog).status))}</span></header><div class="uc-card__bd" data-v-23c9d9d8><dl class="ap-info" data-v-23c9d9d8><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u5546\u6237\u540D\u79F0</dt><dd class="uc-strong" data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).seller_name || "\u2014")}</dd></div><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u8054\u7CFB\u4EBA</dt><dd data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).contacts || "\u2014")}</dd></div><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u624B\u673A\u53F7</dt><dd class="uc-num" data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).phone || "\u2014")}</dd></div><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u7ECF\u8425\u7C7B\u578B</dt><dd data-v-23c9d9d8>${ssrInterpolate(((_a = unref(applyLog).type) == null ? void 0 : _a.name) || unref(applyLog).supplier_type_name || "\u2014")}</dd></div><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u7ECF\u8425\u7C7B\u76EE</dt><dd data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).cate_name || "\u2014")}</dd></div><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u5E97\u94FA\u7C7B\u578B</dt><dd data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).apply_name || "\u2014")}</dd></div>`);
        if (unref(applyLog).apply_type == 2) {
          _push(`<div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u8425\u4E1A\u6267\u7167</dt><dd data-v-23c9d9d8>`);
          if (unref(applyLog).business_pic) {
            _push(`<a class="ap-pic"${ssrRenderAttr("href", unref(applyLog).business_pic)} target="_blank" data-v-23c9d9d8><svg viewBox="0 0 24 24" aria-hidden="true" data-v-23c9d9d8><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-23c9d9d8></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-23c9d9d8></path></svg><img${ssrRenderAttr("src", unref(applyLog).business_pic)} alt="\u8425\u4E1A\u6267\u7167" data-v-23c9d9d8></a>`);
          } else {
            _push(`<span class="uc-muted" data-v-23c9d9d8>\u2014</span>`);
          }
          _push(`</dd></div>`);
        } else {
          _push(`<!---->`);
        }
        _push(`<div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u5BA1\u6838\u610F\u89C1</dt><dd class="${ssrRenderClass({ "ap-reject": unref(applyLog).status == 3 })}" data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).remark || "\u2014")}</dd></div><div class="ap-info__row" data-v-23c9d9d8><dt data-v-23c9d9d8>\u7533\u8BF7\u65F6\u95F4</dt><dd class="uc-num" data-v-23c9d9d8>${ssrInterpolate(unref(applyLog).create_time)}</dd></div></dl><div class="ap-result" data-v-23c9d9d8>`);
        if (Number(unref(applyLog).status) === 2) {
          _push(`<!--[--><p class="ap-result__txt" data-v-23c9d9d8>\u8D44\u6599\u5DF2\u901A\u8FC7\u5BA1\u6838\uFF0C\u53EF\u76F4\u63A5\u8FDB\u5165\u4F9B\u5E94\u5546\u4E2D\u5FC3\u7EF4\u62A4\u5546\u54C1\u4E0E\u8BA2\u5355\u3002</p><a class="u-btn is-primary" href="/merchant/#/login" target="_blank" data-v-23c9d9d8>\u524D\u5F80\u4F9B\u5E94\u5546\u4E2D\u5FC3</a><!--]-->`);
        } else if (Number(unref(applyLog).status) === 3) {
          _push(`<!--[--><p class="ap-result__txt" data-v-23c9d9d8>\u672C\u6B21\u7533\u8BF7\u672A\u901A\u8FC7\uFF0C\u8BF7\u6839\u636E\u5BA1\u6838\u610F\u89C1\u8865\u5145\u8D44\u6599\u540E\u91CD\u65B0\u63D0\u4EA4\u3002</p><button class="u-btn is-primary" type="button" data-v-23c9d9d8>\u91CD\u65B0\u63D0\u4EA4\u7533\u8BF7</button><!--]-->`);
        } else {
          _push(`<p class="ap-result__txt" data-v-23c9d9d8>\u7533\u8BF7\u5DF2\u63D0\u4EA4\uFF0C\u5E73\u53F0\u5C06\u5728 1 \u4E2A\u5DE5\u4F5C\u65E5\u5185\u5B8C\u6210\u5BA1\u6838\uFF0C\u8BF7\u4FDD\u6301\u7535\u8BDD\u7545\u901A\u3002</p>`);
        }
        _push(`</div></div></section>`);
      } else {
        _push(`<section class="uc-card" data-v-23c9d9d8><header class="uc-card__hd" data-v-23c9d9d8><h2 data-v-23c9d9d8>\u63D0\u4EA4\u5165\u9A7B\u7533\u8BF7</h2><span class="ap-card__hint" data-v-23c9d9d8>\u5E26 <i data-v-23c9d9d8>*</i> \u4E3A\u5FC5\u586B\u9879</span></header><div class="uc-card__bd" data-v-23c9d9d8><div class="ap-form" data-v-23c9d9d8><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8><span class="uc-req" data-v-23c9d9d8>*</span>\u5546\u6237\u540D\u79F0</label><div class="uc-field__body" data-v-23c9d9d8><input${ssrRenderAttr("value", unref(form).seller_name)} class="uc-input ap-in" type="text" placeholder="\u8BF7\u586B\u5199\u8425\u4E1A\u6267\u7167\u4E0A\u7684\u516C\u53F8 / \u5E97\u94FA\u540D\u79F0" data-v-23c9d9d8></div></div><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8><span class="uc-req" data-v-23c9d9d8>*</span>\u8054\u7CFB\u4EBA</label><div class="uc-field__body" data-v-23c9d9d8><input${ssrRenderAttr("value", unref(form).contacts)} class="uc-input ap-in" type="text" placeholder="\u8BF7\u8F93\u5165\u8054\u7CFB\u4EBA\u59D3\u540D" data-v-23c9d9d8></div></div><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8><span class="uc-req" data-v-23c9d9d8>*</span>\u8054\u7CFB\u7535\u8BDD</label><div class="uc-field__body" data-v-23c9d9d8><input${ssrRenderAttr("value", unref(form).phone)} class="uc-input ap-in" type="text" placeholder="\u7528\u4E8E\u63A5\u6536\u5BA1\u6838\u7ED3\u679C\uFF0C\u8BF7\u586B\u5E38\u7528\u624B\u673A\u53F7" data-v-23c9d9d8></div></div><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8><span class="uc-req" data-v-23c9d9d8>*</span>\u7ECF\u8425\u7C7B\u76EE</label><div class="uc-field__body uc-field--sm" data-v-23c9d9d8><select class="uc-select" data-v-23c9d9d8><option${ssrRenderAttr("value", 0)} data-v-23c9d9d8${ssrIncludeBooleanAttr(Array.isArray(unref(form).cate_id) ? ssrLooseContain(unref(form).cate_id, 0) : ssrLooseEqual(unref(form).cate_id, 0)) ? " selected" : ""}>\u8BF7\u9009\u62E9\u7ECF\u8425\u7C7B\u76EE</option><!--[-->`);
        ssrRenderList(unref(cates), (c) => {
          _push(`<option${ssrRenderAttr("value", c.value)} data-v-23c9d9d8${ssrIncludeBooleanAttr(Array.isArray(unref(form).cate_id) ? ssrLooseContain(unref(form).cate_id, c.value) : ssrLooseEqual(unref(form).cate_id, c.value)) ? " selected" : ""}>${ssrInterpolate(c.text)}</option>`);
        });
        _push(`<!--]--></select></div></div><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8><span class="uc-req" data-v-23c9d9d8>*</span>\u4F9B\u5E94\u5546\u7C7B\u578B</label><div class="uc-field__body uc-field--sm" data-v-23c9d9d8><select class="uc-select" data-v-23c9d9d8><option${ssrRenderAttr("value", 0)} data-v-23c9d9d8${ssrIncludeBooleanAttr(Array.isArray(unref(form).supplier_type) ? ssrLooseContain(unref(form).supplier_type, 0) : ssrLooseEqual(unref(form).supplier_type, 0)) ? " selected" : ""}>\u8BF7\u9009\u62E9\u4F9B\u5E94\u5546\u7C7B\u578B</option><!--[-->`);
        ssrRenderList(unref(types), (t) => {
          _push(`<option${ssrRenderAttr("value", t.value)} data-v-23c9d9d8${ssrIncludeBooleanAttr(Array.isArray(unref(form).supplier_type) ? ssrLooseContain(unref(form).supplier_type, t.value) : ssrLooseEqual(unref(form).supplier_type, t.value)) ? " selected" : ""}>${ssrInterpolate(t.text)}</option>`);
        });
        _push(`<!--]--></select></div></div><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8>\u5165\u9A7B\u7C7B\u578B</label><div class="uc-field__body" data-v-23c9d9d8><div class="ap-radios" data-v-23c9d9d8><label class="${ssrRenderClass([{ "is-on": Number(unref(form).apply_type) === 1 }, "ap-radio"])}" data-v-23c9d9d8><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).apply_type, 1)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 1)} data-v-23c9d9d8><b data-v-23c9d9d8>\u4E2A\u4EBA</b><em data-v-23c9d9d8>\u4E2A\u4F53\u5DE5\u5546\u6237 / \u4E2A\u4EBA\u4F9B\u8D27</em></label><label class="${ssrRenderClass([{ "is-on": Number(unref(form).apply_type) === 2 }, "ap-radio"])}" data-v-23c9d9d8><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(form).apply_type, 2)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 2)} data-v-23c9d9d8><b data-v-23c9d9d8>\u4F01\u4E1A</b><em data-v-23c9d9d8>\u516C\u53F8\u4E3B\u4F53\uFF0C\u9700\u8425\u4E1A\u6267\u7167</em></label></div></div></div><div class="uc-field" data-v-23c9d9d8><label class="uc-field__label" data-v-23c9d9d8>\u8425\u4E1A\u6267\u7167</label><div class="uc-field__body" data-v-23c9d9d8><input${ssrRenderAttr("value", unref(form).business_pic)} class="uc-input" type="text" placeholder="\u4F01\u4E1A\u8BF7\u586B\u5199\u8425\u4E1A\u6267\u7167\u56FE\u7247\u5730\u5740" data-v-23c9d9d8><p class="uc-field__hint" data-v-23c9d9d8>\u9009\u62E9\u300C\u4F01\u4E1A\u300D\u65F6\u5FC5\u586B\uFF1B\u4E2A\u4EBA\u5165\u9A7B\u53EF\u4E0D\u586B</p></div></div><div class="ap-consent" data-v-23c9d9d8><label data-v-23c9d9d8><input${ssrIncludeBooleanAttr(Array.isArray(unref(agreed)) ? ssrLooseContain(unref(agreed), null) : unref(agreed)) ? " checked" : ""} type="checkbox" data-v-23c9d9d8> \u6211\u5DF2\u9605\u8BFB\u5E76\u540C\u610F\u300A\u4F9B\u5E94\u5546\u5165\u9A7B\u534F\u8BAE\u300B\uFF0C\u627F\u8BFA\u6240\u63D0\u4EA4\u8D44\u6599\u771F\u5B9E\u6709\u6548\u3002 </label></div><div class="uc-form__acts ap-acts" data-v-23c9d9d8><button class="u-btn is-primary ap-submit" type="button"${ssrIncludeBooleanAttr(unref(submitting)) ? " disabled" : ""} data-v-23c9d9d8>${ssrInterpolate(unref(submitting) ? "\u63D0\u4EA4\u4E2D\u2026" : "\u63D0\u4EA4\u5165\u9A7B\u7533\u8BF7")}</button><a class="ap-loginlink" href="/merchant/#/login" target="_blank" data-v-23c9d9d8>\u5DF2\u6709\u4F9B\u5E94\u5546\u8D26\u53F7\uFF0C\u76F4\u63A5\u767B\u5F55</a></div></div></div></section>`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/apply.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const apply = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-23c9d9d8"]]);

export { apply as default };
//# sourceMappingURL=apply-BBLtFtn-.mjs.map
