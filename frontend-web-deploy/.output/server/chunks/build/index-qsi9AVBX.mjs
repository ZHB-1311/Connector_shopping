import { defineComponent, computed, withAsyncContext, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderStyle, ssrRenderClass, ssrRenderList, ssrInterpolate } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { e as _export_sfc, d as useHead, u as useRoute, h as useRouter, a as useAuth, c as apiGet } from './server.mjs';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("coupon", "coupon_center");
    useHead({ title: "\u9886\u5238\u4E2D\u5FC3 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const route = useRoute();
    useRouter();
    useAuth();
    const img = (n) => `/statics/home/default/image/${n}`;
    const couponType = computed(() => Number(route.query.coupon_type || 0));
    const { data, refresh } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData("coupon-index", async () => {
      try {
        return await apiGet("/api/webCoupon/index", { coupon_type: couponType.value });
      } catch {
        return [];
      }
    })), __temp = await __temp, __restore(), __temp);
    const list = computed(() => {
      var _a;
      return Array.isArray(data.value) ? data.value : ((_a = data.value) == null ? void 0 : _a.list) || [];
    });
    const emptyCount = computed(() => (5 - list.value.length % 5) % 5);
    function discountText(d) {
      return String(Number(d || 0) * 10).replace(/\.0$/, "");
    }
    watch(couponType, () => {
      refresh();
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        class: "coupon-page",
        style: { "background": "#f9f9f9" }
      }, _attrs))} data-v-7069dde3><div class="coupon-slider" data-v-7069dde3><div class="title" data-v-7069dde3><img${ssrRenderAttr("src", img("coupon-title.png"))} alt="\u9886\u5238\u4E2D\u5FC3" data-v-7069dde3></div><div class="title-menu" style="${ssrRenderStyle({ "display": "none" })}" data-v-7069dde3><div class="${ssrRenderClass([{ active: unref(couponType) === 0 }, "menu-item"])}" data-v-7069dde3><span data-v-7069dde3>\u5168\u90E8</span></div><div class="${ssrRenderClass([{ active: unref(couponType) === 1 }, "menu-item"])}" data-v-7069dde3><span data-v-7069dde3>\u5E73\u53F0\u5238</span></div><div class="${ssrRenderClass([{ active: unref(couponType) === 2 }, "menu-item"])}" style="${ssrRenderStyle({ "display": "none" })}" data-v-7069dde3><span data-v-7069dde3>\u5546\u6237\u5238</span></div></div></div><div class="coupon-list" data-v-7069dde3><!--[-->`);
      ssrRenderList(unref(list), (vo) => {
        _push(`<div class="stamp stamp02" data-v-7069dde3><div class="par" data-v-7069dde3>`);
        if (vo.type == 1) {
          _push(`<!--[--><sub class="sign" data-v-7069dde3>\uFFE5</sub><span data-v-7069dde3>${ssrInterpolate(vo.amount)}</span><!--]-->`);
        } else {
          _push(`<span data-v-7069dde3>${ssrInterpolate(discountText(vo.discount))}\u6298</span>`);
        }
        _push(`<p style="${ssrRenderStyle({ "margin-top": "10px" })}" data-v-7069dde3>${ssrInterpolate(vo.is_threshold == 1 ? `\u6EE1${vo.threshold_amount}\u5143\u53EF\u7528` : "\u65E0\u95E8\u69DB")}</p>`);
        if (vo.validity_type == 2) {
          _push(`<div class="date" style="${ssrRenderStyle({ "width": "140px", "font-size": "12px", "margin-top": "-14px", "color": "#fff" })}" data-v-7069dde3><br data-v-7069dde3>\u6709\u6548\u671F:\u9886\u53D6\u540E${ssrInterpolate(vo.receive_useful_day)}\u65E5\u5185\u6709\u6548<br data-v-7069dde3></div>`);
        } else {
          _push(`<div class="date" style="${ssrRenderStyle({ "width": "200px", "font-size": "12px", "margin-top": "5px", "color": "#fff" })}" data-v-7069dde3> \u6709\u6548\u671F:${ssrInterpolate(vo.start_time)}\u81F3${ssrInterpolate(vo.end_time)}</div>`);
        }
        _push(`</div><div class="copy" data-v-7069dde3><div style="${ssrRenderStyle({ "font-size": "24px" })}" class="line1" data-v-7069dde3>${ssrInterpolate(vo.name)}</div>`);
        if (vo.received == 0) {
          _push(`<div class="btn" data-v-7069dde3>\u7ACB\u5373\u9886\u53D6</div>`);
        } else {
          _push(`<div class="btn" style="${ssrRenderStyle({ "background": "#E4E7ED", "color": "#606266" })}" data-v-7069dde3>\u5DF2\u9886\u53D6</div>`);
        }
        _push(`</div><i data-v-7069dde3></i><div class="ribbon-wrapper-1" data-v-7069dde3><div class="ribbon-1" data-v-7069dde3>${ssrInterpolate(vo.coupon_type == 1 ? "\u5E73\u53F0" : "\u5546\u5BB6")}</div></div></div>`);
      });
      _push(`<!--]--><!--[-->`);
      ssrRenderList(unref(emptyCount), (n) => {
        _push(`<div class="empty" data-v-7069dde3></div>`);
      });
      _push(`<!--]-->`);
      if (!unref(list).length) {
        _push(`<div class="coupon-empty" data-v-7069dde3><i class="layui-icon" data-v-7069dde3>\uE65C</i><p data-v-7069dde3>\u6682\u65E0\u53EF\u9886\u53D6\u7684\u4F18\u60E0\u5238</p></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/coupon/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-7069dde3"]]);

export { index as default };
//# sourceMappingURL=index-qsi9AVBX.mjs.map
