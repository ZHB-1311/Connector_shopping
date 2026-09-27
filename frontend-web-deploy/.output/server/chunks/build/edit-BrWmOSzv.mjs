import { e as _export_sfc, u as useRoute, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { defineComponent, computed, reactive, withAsyncContext, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderAttr, ssrRenderList } from 'vue/server-renderer';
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
  __name: "edit",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const id = computed(() => Number(route.query.id || 0));
    const form = reactive({
      title: "",
      tel: "",
      name: "",
      content: "",
      product: [{ productname: "", brand: "", buynum: 1, cid: 0, remark: "" }]
    });
    async function load() {
      if (!id.value) return;
      try {
        const d = await apiGet("/api/webPurchase/myEdit", { id: id.value });
        const info = d.info || d;
        Object.assign(form, {
          title: info.title,
          tel: info.tel,
          name: info.name,
          content: info.content,
          product: (() => {
            try {
              return typeof info.product === "string" ? JSON.parse(info.product) : info.product;
            } catch {
              return [{ productname: "", brand: "", buynum: 1, cid: 0, remark: "" }];
            }
          })()
        });
      } catch {
      }
    }
    useHead({ title: "\u53D1\u5E03\u6C42\u8D2D - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-20e47f23><section class="uc-head" data-v-20e47f23><div class="uc-head__txt" data-v-20e47f23><h1 class="uc-head__ttl" data-v-20e47f23>${ssrInterpolate(unref(id) ? "\u7F16\u8F91\u6C42\u8D2D" : "\u53D1\u5E03\u6C42\u8D2D")}</h1><p class="uc-head__sub" data-v-20e47f23>\u586B\u5199\u91C7\u8D2D\u4EA7\u54C1\u4E0E\u8054\u7CFB\u65B9\u5F0F\uFF0C\u5BA1\u6838\u901A\u8FC7\u540E\u5C55\u793A\u7ED9\u4F9B\u5E94\u5546</p></div><div class="uc-head__acts" data-v-20e47f23>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn",
        to: "/user/purchase"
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
      _push(`</div></section><form class="uc-stack pe-form" data-v-20e47f23><section class="uc-card" data-v-20e47f23><header class="uc-card__hd" data-v-20e47f23><h2 data-v-20e47f23>\u6C42\u8D2D\u6807\u9898</h2></header><div class="uc-card__bd" data-v-20e47f23><div class="uc-field" data-v-20e47f23><label class="uc-field__label" data-v-20e47f23><span class="uc-req" data-v-20e47f23>*</span>\u6807\u9898</label><div class="uc-field__body" data-v-20e47f23><input${ssrRenderAttr("value", unref(form).title)} class="uc-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u91C7\u8D2D\u7684\u4E3B\u8981\u5185\u5BB9" data-v-20e47f23></div></div></div></section><section class="uc-card" data-v-20e47f23><header class="uc-card__hd" data-v-20e47f23><h2 data-v-20e47f23>\u91C7\u8D2D\u4EA7\u54C1</h2><button class="u-btn" type="button" data-v-20e47f23>\u6DFB\u52A0\u4EA7\u54C1</button></header><div class="uc-card__bd" data-v-20e47f23><!--[-->`);
      ssrRenderList(unref(form).product, (p, i) => {
        _push(`<div class="pe-prod" data-v-20e47f23><div class="pe-prod__hd" data-v-20e47f23><span class="pe-prod__no uc-num" data-v-20e47f23>\u4EA7\u54C1 ${ssrInterpolate(i + 1)}</span>`);
        if (unref(form).product.length > 1) {
          _push(`<button class="pe-prod__del" type="button" data-v-20e47f23>\u79FB\u9664</button>`);
        } else {
          _push(`<!---->`);
        }
        _push(`</div><div class="pe-prod__grid" data-v-20e47f23><label class="pe-f" data-v-20e47f23><span class="pe-f__label" data-v-20e47f23><i class="uc-req" data-v-20e47f23>*</i>\u4EA7\u54C1\u540D\u79F0</span><input${ssrRenderAttr("value", p.productname)} class="uc-input" type="text" placeholder="\u8BF7\u8F93\u5165\u4EA7\u54C1\u540D\u79F0" data-v-20e47f23></label><label class="pe-f" data-v-20e47f23><span class="pe-f__label" data-v-20e47f23>\u54C1\u724C / \u6240\u5C5E\u884C\u4E1A</span><input${ssrRenderAttr("value", p.brand)} class="uc-input" type="text" placeholder="\u8BF7\u8F93\u5165\u54C1\u724C" data-v-20e47f23></label><label class="pe-f" data-v-20e47f23><span class="pe-f__label" data-v-20e47f23><i class="uc-req" data-v-20e47f23>*</i>\u91C7\u8D2D\u91CF</span><input${ssrRenderAttr("value", p.buynum)} class="uc-input" type="text" placeholder="\u8BF7\u8F93\u5165\u91C7\u8D2D\u6570\u91CF" data-v-20e47f23></label><label class="pe-f" data-v-20e47f23><span class="pe-f__label" data-v-20e47f23>\u5355\u4F4D</span><input class="uc-input" type="text" placeholder="\u5982\uFF1A\u4E2A / \u76D8 / \u5377" data-v-20e47f23></label><label class="pe-f" data-v-20e47f23><span class="pe-f__label" data-v-20e47f23>\u76EE\u6807\u5355\u4EF7(\u5143)</span><input class="uc-input" type="text" placeholder="0 \u4E3A\u9762\u8BAE" data-v-20e47f23></label><label class="pe-f pe-f--full" data-v-20e47f23><span class="pe-f__label" data-v-20e47f23>\u5176\u4ED6\u5907\u6CE8</span><textarea class="uc-textarea" rows="2" placeholder="\u5C01\u88C5\u3001\u66FF\u4EE3\u578B\u53F7\u3001\u4EA4\u671F\u7B49\u8981\u6C42" data-v-20e47f23>${ssrInterpolate(p.remark)}</textarea></label></div></div>`);
      });
      _push(`<!--]--></div></section><section class="uc-card" data-v-20e47f23><header class="uc-card__hd" data-v-20e47f23><h2 data-v-20e47f23>\u91C7\u8D2D\u9700\u6C42</h2></header><div class="uc-card__bd" data-v-20e47f23><div class="uc-field" data-v-20e47f23><label class="uc-field__label" data-v-20e47f23>\u8865\u5145\u8BF4\u660E</label><div class="uc-field__body" data-v-20e47f23><textarea class="uc-textarea" rows="5" placeholder="\u4EA4\u671F\u3001\u4ED8\u6B3E\u65B9\u5F0F\u3001\u8D44\u8D28\u8981\u6C42\u7B49" data-v-20e47f23>${ssrInterpolate(unref(form).content)}</textarea></div></div></div></section><section class="uc-card" data-v-20e47f23><header class="uc-card__hd" data-v-20e47f23><h2 data-v-20e47f23>\u8054\u7CFB\u4EBA</h2></header><div class="uc-card__bd" data-v-20e47f23><div class="uc-form" data-v-20e47f23><div class="uc-field" data-v-20e47f23><label class="uc-field__label" data-v-20e47f23><span class="uc-req" data-v-20e47f23>*</span>\u60A8\u7684\u59D3\u540D</label><div class="uc-field__body uc-field--sm" data-v-20e47f23><input${ssrRenderAttr("value", unref(form).name)} class="uc-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u59D3\u540D" data-v-20e47f23></div></div><div class="uc-field" data-v-20e47f23><label class="uc-field__label" data-v-20e47f23><span class="uc-req" data-v-20e47f23>*</span>\u8054\u7CFB\u7535\u8BDD</label><div class="uc-field__body uc-field--sm" data-v-20e47f23><input${ssrRenderAttr("value", unref(form).tel)} class="uc-input" type="text" autocomplete="off" placeholder="\u8BF7\u8F93\u5165\u624B\u673A\u53F7" data-v-20e47f23></div></div></div></div><footer class="uc-card__ft" data-v-20e47f23>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn",
        to: "/user/purchase"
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
      _push(`<button class="u-btn is-primary" type="submit" data-v-20e47f23>\u7ACB\u5373\u63D0\u4EA4</button></footer></section></form></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/purchase/edit.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const edit = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-20e47f23"]]);

export { edit as default };
//# sourceMappingURL=edit-BrWmOSzv.mjs.map
