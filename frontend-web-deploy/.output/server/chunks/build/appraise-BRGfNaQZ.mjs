import { e as _export_sfc, u as useRoute, c as apiGet, f as firstImage, d as useHead, _ as __nuxt_component_0 } from './server.mjs';
import { defineComponent, reactive, ref, withAsyncContext, computed, mergeProps, withCtx, createTextVNode, unref, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrRenderAttr, ssrInterpolate, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "appraise",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const form = reactive({
      order_id: Number(route.query.order_id || 0),
      order_detail_id: Number(route.query.order_detail_id || 0),
      type: 1,
      desc_match: 5,
      seller_service: 5,
      express_service: 5,
      content: "",
      pictures: []
    });
    const types = [
      { label: "\u597D\u8BC4", value: 1 },
      { label: "\u4E2D\u8BC4", value: 2 },
      { label: "\u5DEE\u8BC4", value: 3 }
    ];
    const scores = [
      { key: "desc_match", label: "\u63CF\u8FF0\u76F8\u7B26" },
      { key: "seller_service", label: "\u5546\u5BB6\u670D\u52A1" },
      { key: "express_service", label: "\u7269\u6D41\u670D\u52A1" }
    ];
    const info = ref({});
    try {
      const d = ([__temp, __restore] = withAsyncContext(() => apiGet("/api/userOrder/detail", { id: form.order_id })), __temp = await __temp, __restore(), __temp);
      const goods = (d == null ? void 0 : d.goodsInfo) || [];
      info.value = goods.find((g) => Number(g.id) === form.order_detail_id) || goods[0] || {};
    } catch {
      info.value = {};
    }
    const goodsImg = computed(() => firstImage(info.value.logo || info.value.slider_image || info.value.image));
    useHead({ title: "\u5546\u54C1\u8BC4\u4EF7 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-dff79c91><section class="uc-head" data-v-dff79c91><div class="uc-head__txt" data-v-dff79c91><h1 class="uc-head__ttl" data-v-dff79c91>\u5546\u54C1\u8BC4\u4EF7</h1><p class="uc-head__sub" data-v-dff79c91>\u60A8\u7684\u8BC4\u4EF7\u4F1A\u5E2E\u52A9\u5176\u4ED6\u91C7\u8D2D\u8005\u505A\u51B3\u7B56</p></div><div class="uc-head__acts" data-v-dff79c91>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn",
        to: "/user/order"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u8FD4\u56DE\u8BA2\u5355\u5217\u8868`);
          } else {
            return [
              createTextVNode("\u8FD4\u56DE\u8BA2\u5355\u5217\u8868")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><section class="uc-card" data-v-dff79c91><header class="uc-card__hd" data-v-dff79c91><h2 data-v-dff79c91>\u8BC4\u4EF7\u5546\u54C1</h2></header><div class="uc-card__bd" data-v-dff79c91><div class="uc-goods" data-v-dff79c91>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "uc-thumb",
        to: `/goods/${unref(info).goods_id || 0}`,
        target: "_blank"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-dff79c91${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-dff79c91${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" data-v-dff79c91${_scopeId}></path></svg><img${ssrRenderAttr("src", unref(goodsImg))}${ssrRenderAttr("alt", unref(info).goods_name || unref(info).name)} data-v-dff79c91${_scopeId}>`);
          } else {
            return [
              (openBlock(), createBlock("svg", {
                viewBox: "0 0 24 24",
                "aria-hidden": "true"
              }, [
                createVNode("rect", {
                  x: "6.5",
                  y: "6.5",
                  width: "11",
                  height: "11",
                  rx: "2",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.5"
                }),
                createVNode("path", {
                  d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "1.5",
                  "stroke-linecap": "round"
                })
              ])),
              createVNode("img", {
                src: unref(goodsImg),
                alt: unref(info).goods_name || unref(info).name
              }, null, 8, ["src", "alt"])
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`<div class="uc-goods__main" data-v-dff79c91>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "uc-goods__name",
        to: `/goods/${unref(info).goods_id || 0}`,
        target: "_blank"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`${ssrInterpolate(unref(info).goods_name || unref(info).name || "\u2014")}${ssrInterpolate(unref(info).rule ? " " + unref(info).rule : "")}`);
          } else {
            return [
              createTextVNode(toDisplayString(unref(info).goods_name || unref(info).name || "\u2014") + toDisplayString(unref(info).rule ? " " + unref(info).rule : ""), 1)
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div>`);
      if (unref(info).price) {
        _push(`<div class="uc-goods__price" data-v-dff79c91><div class="uc-money" data-v-dff79c91><i data-v-dff79c91>\xA5</i>${ssrInterpolate(unref(info).price)}</div><div class="uc-muted uc-num" data-v-dff79c91>\xD7 ${ssrInterpolate(unref(info).cart_num || unref(info).num)}</div></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div></section><section class="uc-card" data-v-dff79c91><header class="uc-card__hd" data-v-dff79c91><h2 data-v-dff79c91>\u586B\u5199\u8BC4\u4EF7</h2></header><div class="uc-card__bd" data-v-dff79c91><form class="uc-form" data-v-dff79c91><div class="uc-field" data-v-dff79c91><label class="uc-field__label" data-v-dff79c91>\u8BC4\u4EF7</label><div class="uc-field__body" data-v-dff79c91><div class="uc-tabs ap-tabs" data-v-dff79c91><!--[-->`);
      ssrRenderList(types, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(form).type === t.value }, "uc-tabs__btn"])}" data-v-dff79c91>${ssrInterpolate(t.label)}</button>`);
      });
      _push(`<!--]--></div></div></div><!--[-->`);
      ssrRenderList(scores, (s) => {
        _push(`<div class="uc-field" data-v-dff79c91><label class="uc-field__label" data-v-dff79c91>${ssrInterpolate(s.label)}</label><div class="uc-field__body" data-v-dff79c91><div class="ap-stars" data-v-dff79c91><!--[-->`);
        ssrRenderList(5, (n) => {
          _push(`<button type="button" class="${ssrRenderClass([{ "is-on": Number(unref(form)[s.key]) >= n }, "ap-star"])}"${ssrRenderAttr("aria-label", `${n} \u5206`)} data-v-dff79c91><svg viewBox="0 0 24 24" aria-hidden="true" data-v-dff79c91><path d="M12 4.2 14.3 9l5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.7 9.7 9z" fill="currentColor" data-v-dff79c91></path></svg></button>`);
        });
        _push(`<!--]--><span class="ap-score uc-num" data-v-dff79c91>${ssrInterpolate(unref(form)[s.key])} \u5206</span></div></div></div>`);
      });
      _push(`<!--]--><div class="uc-field" data-v-dff79c91><label class="uc-field__label" data-v-dff79c91><span class="uc-req" data-v-dff79c91>*</span>\u8BC4\u4EF7\u5185\u5BB9</label><div class="uc-field__body" data-v-dff79c91><textarea class="uc-textarea" rows="6" placeholder="\u8BF4\u8BF4\u8FD9\u4E2A\u5546\u54C1\u7684\u5230\u8D27\u901F\u5EA6\u3001\u5305\u88C5\u3001\u54C1\u8D28\u7B49" data-v-dff79c91>${ssrInterpolate(unref(form).content)}</textarea></div></div><div class="uc-form__acts" data-v-dff79c91><button class="u-btn is-primary" type="submit" data-v-dff79c91>\u7ACB\u5373\u63D0\u4EA4</button>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn",
        to: "/user/order"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u7A0D\u540E\u518D\u8BF4`);
          } else {
            return [
              createTextVNode("\u7A0D\u540E\u518D\u8BF4")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></form></div></section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/appraise.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const appraise = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-dff79c91"]]);

export { appraise as default };
//# sourceMappingURL=appraise-BRGfNaQZ.mjs.map
