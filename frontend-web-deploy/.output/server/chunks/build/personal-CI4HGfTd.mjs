import { defineComponent, ref, reactive, computed, withAsyncContext, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderAttr } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { e as _export_sfc, a as useAuth, d as useHead } from './server.mjs';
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
  __name: "personal",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const { user, fetchUser } = useAuth();
    const showEdit = ref(false);
    const form = reactive({ nickname: "", avatar: "" });
    const pwd = reactive({ old_pwd: "", new_pwd: "", re_pwd: "" });
    const info = computed(() => user.value || {});
    const avatar = computed(() => {
      var _a;
      return ((_a = user.value) == null ? void 0 : _a.avatar) || "/statics/home/default/image/avatar.jpeg";
    });
    async function load() {
      var _a, _b;
      await fetchUser(true);
      form.nickname = ((_a = user.value) == null ? void 0 : _a.nickname) || "";
      form.avatar = ((_b = user.value) == null ? void 0 : _b.avatar) || "";
    }
    useHead({ title: "\u8D26\u53F7\u8BBE\u7F6E - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-e443317e><section class="uc-head" data-v-e443317e><div class="uc-head__txt" data-v-e443317e><h1 class="uc-head__ttl" data-v-e443317e>\u8D26\u53F7\u8BBE\u7F6E</h1><p class="uc-head__sub" data-v-e443317e>\u7EF4\u62A4\u4E2A\u4EBA\u8D44\u6599\u4E0E\u767B\u5F55\u5BC6\u7801</p></div><div class="uc-head__acts" data-v-e443317e><button class="u-btn is-primary" type="button" data-v-e443317e>${ssrInterpolate(unref(showEdit) ? "\u6536\u8D77\u7F16\u8F91" : "\u4FEE\u6539\u8D44\u6599")}</button></div></section><section class="uc-card" data-v-e443317e><header class="uc-card__hd" data-v-e443317e><h2 data-v-e443317e>\u4E2A\u4EBA\u8D44\u6599</h2></header><div class="uc-card__bd" data-v-e443317e><div class="pf" data-v-e443317e><div class="pf__avatar" data-v-e443317e><svg viewBox="0 0 24 24" aria-hidden="true" data-v-e443317e><circle cx="12" cy="8.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.4" data-v-e443317e></circle><path d="M5 20c.7-3.6 3.4-5.6 7-5.6s6.3 2 7 5.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-e443317e></path></svg><img${ssrRenderAttr("src", unref(avatar))}${ssrRenderAttr("alt", unref(info).nickname || "\u4F1A\u5458")} data-v-e443317e></div><dl class="pf__list" data-v-e443317e><div class="pf__row" data-v-e443317e><dt data-v-e443317e>\u6635\u79F0</dt><dd class="uc-strong" data-v-e443317e>${ssrInterpolate(unref(info).nickname || "\u2014")}</dd></div><div class="pf__row" data-v-e443317e><dt data-v-e443317e>\u6027\u522B</dt><dd data-v-e443317e>${ssrInterpolate(unref(info).sex || "\u672A\u586B\u5199")}</dd></div><div class="pf__row" data-v-e443317e><dt data-v-e443317e>\u751F\u65E5</dt><dd class="uc-num" data-v-e443317e>${ssrInterpolate(unref(info).birthday || "\u672A\u586B\u5199")}</dd></div><div class="pf__row" data-v-e443317e><dt data-v-e443317e>\u624B\u673A\u53F7\u7801</dt><dd class="uc-num" data-v-e443317e>${ssrInterpolate(unref(info).phone || "\u2014")}</dd></div><div class="pf__row" data-v-e443317e><dt data-v-e443317e>\u6CE8\u518C\u65F6\u95F4</dt><dd class="uc-num" data-v-e443317e>${ssrInterpolate(unref(info).register_time || unref(info).create_time || "\u2014")}</dd></div><div class="pf__row" data-v-e443317e><dt data-v-e443317e>\u6700\u8FD1\u66F4\u65B0</dt><dd class="uc-num" data-v-e443317e>${ssrInterpolate(unref(info).update_time || "\u2014")}</dd></div></dl></div></div></section>`);
      if (unref(showEdit)) {
        _push(`<section class="uc-card" data-v-e443317e><header class="uc-card__hd" data-v-e443317e><h2 data-v-e443317e>\u4FEE\u6539\u8D44\u6599</h2></header><div class="uc-card__bd" data-v-e443317e><div class="uc-form" data-v-e443317e><div class="uc-field" data-v-e443317e><label class="uc-field__label" data-v-e443317e>\u6635\u79F0</label><div class="uc-field__body" data-v-e443317e><input${ssrRenderAttr("value", unref(form).nickname)} class="uc-input pf-in" type="text" placeholder="\u8BF7\u8F93\u5165\u6635\u79F0" data-v-e443317e></div></div><div class="uc-field" data-v-e443317e><label class="uc-field__label" data-v-e443317e>\u5934\u50CF\u5730\u5740</label><div class="uc-field__body" data-v-e443317e><input${ssrRenderAttr("value", unref(form).avatar)} class="uc-input" type="text" placeholder="\u8BF7\u8F93\u5165\u5934\u50CF\u56FE\u7247\u5730\u5740" data-v-e443317e><p class="uc-field__hint" data-v-e443317e>\u586B\u5199\u53EF\u516C\u5F00\u8BBF\u95EE\u7684\u56FE\u7247 URL</p></div></div><div class="uc-form__acts" data-v-e443317e><button class="u-btn is-primary" type="button" data-v-e443317e>\u4FDD\u5B58\u8D44\u6599</button><button class="u-btn" type="button" data-v-e443317e>\u53D6\u6D88</button></div></div></div></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<section class="uc-card" data-v-e443317e><header class="uc-card__hd" data-v-e443317e><h2 data-v-e443317e>\u4FEE\u6539\u5BC6\u7801</h2></header><div class="uc-card__bd" data-v-e443317e><div class="uc-form" data-v-e443317e><div class="uc-field" data-v-e443317e><label class="uc-field__label" data-v-e443317e><span class="uc-req" data-v-e443317e>*</span>\u65E7\u5BC6\u7801</label><div class="uc-field__body" data-v-e443317e><input${ssrRenderAttr("value", unref(pwd).old_pwd)} class="uc-input pf-in" type="password" autocomplete="current-password" placeholder="\u8BF7\u8F93\u5165\u5F53\u524D\u5BC6\u7801" data-v-e443317e></div></div><div class="uc-field" data-v-e443317e><label class="uc-field__label" data-v-e443317e><span class="uc-req" data-v-e443317e>*</span>\u65B0\u5BC6\u7801</label><div class="uc-field__body" data-v-e443317e><input${ssrRenderAttr("value", unref(pwd).new_pwd)} class="uc-input pf-in" type="password" autocomplete="new-password" placeholder="\u8BF7\u8F93\u5165\u65B0\u5BC6\u7801" data-v-e443317e></div></div><div class="uc-field" data-v-e443317e><label class="uc-field__label" data-v-e443317e><span class="uc-req" data-v-e443317e>*</span>\u786E\u8BA4\u5BC6\u7801</label><div class="uc-field__body" data-v-e443317e><input${ssrRenderAttr("value", unref(pwd).re_pwd)} class="uc-input pf-in" type="password" autocomplete="new-password" placeholder="\u8BF7\u518D\u6B21\u8F93\u5165\u65B0\u5BC6\u7801" data-v-e443317e></div></div><div class="uc-form__acts" data-v-e443317e><button class="u-btn is-primary" type="button" data-v-e443317e>\u63D0\u4EA4\u4FEE\u6539</button></div></div></div></section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/personal.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const personal = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-e443317e"]]);

export { personal as default };
//# sourceMappingURL=personal-CI4HGfTd.mjs.map
