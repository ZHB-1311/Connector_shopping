import { e as _export_sfc, u as useRoute, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, reactive, withAsyncContext, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseContain, ssrLooseEqual, ssrRenderList } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { u as useSite } from './useSite-hHssm-K2.mjs';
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
  __name: "edit",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const { topCates, childrenOf, load: loadSite } = useSite();
    const id = computed(() => Number(route.query.id || 0));
    const form = reactive({ title: "", price: "", num: "", cateid: 0, category_id: 0, tel: "", content: "" });
    async function load() {
      await loadSite();
      if (!id.value) return;
      try {
        const d = await apiGet("/api/webSupply/myEdit", { id: id.value });
        const info = d.info || d;
        Object.assign(form, {
          title: info.title,
          price: info.price,
          num: info.num,
          tel: info.tel,
          content: info.content,
          cateid: Array.isArray(info.cid) ? info.cid[0] : Number(info.cate_id || 0),
          category_id: Array.isArray(info.cid) ? info.cid[1] : 0
        });
      } catch {
      }
    }
    useHead({ title: "\u53D1\u5E03\u4F9B\u8D27 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-462db617><section class="uc-head" data-v-462db617><div class="uc-head__txt" data-v-462db617><h1 class="uc-head__ttl" data-v-462db617>${ssrInterpolate(unref(id) ? "\u7F16\u8F91\u4F9B\u5E94" : "\u53D1\u5E03\u4F9B\u5E94")}</h1><p class="uc-head__sub" data-v-462db617>\u586B\u5199\u53EF\u4F9B\u8D27\u7684\u4EA7\u54C1\u4E0E\u8054\u7CFB\u65B9\u5F0F\uFF0C\u5BA1\u6838\u901A\u8FC7\u540E\u5C55\u793A\u7ED9\u91C7\u8D2D\u65B9</p></div><div class="uc-head__acts" data-v-462db617>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn",
        to: "/user/supply"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u8FD4\u56DE\u5217\u8868`);
          } else {
            return [
              createTextVNode("\u8FD4\u56DE\u5217\u8868")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><form class="uc-stack" data-v-462db617><section class="uc-card" data-v-462db617><header class="uc-card__hd" data-v-462db617><h2 data-v-462db617>\u4F9B\u5E94\u6807\u9898</h2></header><div class="uc-card__bd" data-v-462db617><div class="uc-field" data-v-462db617><label class="uc-field__label" data-v-462db617><span class="uc-req" data-v-462db617>*</span>\u6807\u9898</label><div class="uc-field__body" data-v-462db617><input${ssrRenderAttr("value", unref(form).title)} class="uc-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u4F9B\u5E94\u7684\u4E3B\u8981\u5185\u5BB9" data-v-462db617></div></div></div></section><section class="uc-card" data-v-462db617><header class="uc-card__hd" data-v-462db617><h2 data-v-462db617>\u4F9B\u5E94\u4EA7\u54C1</h2></header><div class="uc-card__bd" data-v-462db617><div class="uc-form" data-v-462db617><div class="uc-field" data-v-462db617><label class="uc-field__label" data-v-462db617><span class="uc-req" data-v-462db617>*</span>\u4EA7\u54C1\u5206\u7C7B</label><div class="uc-field__body" data-v-462db617><div class="su-cates" data-v-462db617><select class="uc-select" data-v-462db617><option${ssrRenderAttr("value", 0)} data-v-462db617${ssrIncludeBooleanAttr(Array.isArray(unref(form).cateid) ? ssrLooseContain(unref(form).cateid, 0) : ssrLooseEqual(unref(form).cateid, 0)) ? " selected" : ""}>\u8BF7\u9009\u62E9\u4E00\u7EA7\u5206\u7C7B</option><!--[-->`);
      ssrRenderList(unref(topCates), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-462db617${ssrIncludeBooleanAttr(Array.isArray(unref(form).cateid) ? ssrLooseContain(unref(form).cateid, c.id) : ssrLooseEqual(unref(form).cateid, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select><select class="uc-select" data-v-462db617><option${ssrRenderAttr("value", 0)} data-v-462db617${ssrIncludeBooleanAttr(Array.isArray(unref(form).category_id) ? ssrLooseContain(unref(form).category_id, 0) : ssrLooseEqual(unref(form).category_id, 0)) ? " selected" : ""}>\u8BF7\u9009\u62E9\u4E8C\u7EA7\u5206\u7C7B</option><!--[-->`);
      ssrRenderList(unref(childrenOf)(unref(form).cateid), (c) => {
        _push(`<option${ssrRenderAttr("value", c.id)} data-v-462db617${ssrIncludeBooleanAttr(Array.isArray(unref(form).category_id) ? ssrLooseContain(unref(form).category_id, c.id) : ssrLooseEqual(unref(form).category_id, c.id)) ? " selected" : ""}>${ssrInterpolate(c.name)}</option>`);
      });
      _push(`<!--]--></select></div></div></div><div class="uc-field" data-v-462db617><label class="uc-field__label" data-v-462db617><span class="uc-req" data-v-462db617>*</span>\u5355\u4EF7(\u5143)</label><div class="uc-field__body uc-field--sm" data-v-462db617><input${ssrRenderAttr("value", unref(form).price)} class="uc-input" type="text" autocomplete="off" placeholder="\u586B 0 \u5219\u4E3A\u9762\u8BAE" data-v-462db617></div></div><div class="uc-field" data-v-462db617><label class="uc-field__label" data-v-462db617><span class="uc-req" data-v-462db617>*</span>\u4F9B\u5E94\u6570\u91CF</label><div class="uc-field__body uc-field--sm" data-v-462db617><input${ssrRenderAttr("value", unref(form).num)} class="uc-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u53EF\u4F9B\u8D27\u6570\u91CF" data-v-462db617></div></div></div></div></section><section class="uc-card" data-v-462db617><header class="uc-card__hd" data-v-462db617><h2 data-v-462db617>\u8054\u7CFB\u4EBA</h2></header><div class="uc-card__bd" data-v-462db617><div class="uc-field" data-v-462db617><label class="uc-field__label" data-v-462db617><span class="uc-req" data-v-462db617>*</span>\u8054\u7CFB\u7535\u8BDD</label><div class="uc-field__body uc-field--sm" data-v-462db617><input${ssrRenderAttr("value", unref(form).tel)} class="uc-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u624B\u673A\u53F7" data-v-462db617></div></div></div></section><section class="uc-card" data-v-462db617><header class="uc-card__hd" data-v-462db617><h2 data-v-462db617>\u4EA7\u54C1\u8BE6\u60C5</h2></header><div class="uc-card__bd" data-v-462db617><div class="uc-field" data-v-462db617><label class="uc-field__label" data-v-462db617>\u8BE6\u60C5\u63CF\u8FF0</label><div class="uc-field__body" data-v-462db617><textarea class="uc-textarea" rows="7" placeholder="\u5C01\u88C5\u3001\u54C1\u724C\u3001\u6279\u6B21\u3001\u4EA4\u671F\u7B49" data-v-462db617>${ssrInterpolate(unref(form).content)}</textarea></div></div></div><footer class="uc-card__ft" data-v-462db617>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn",
        to: "/user/supply"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u53D6\u6D88`);
          } else {
            return [
              createTextVNode("\u53D6\u6D88")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<button class="u-btn is-primary" type="submit" data-v-462db617>\u7ACB\u5373\u63D0\u4EA4</button></footer></section></form></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/supply/edit.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const edit = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-462db617"]]);

export { edit as default };
//# sourceMappingURL=edit-QxOE5GNM.mjs.map
