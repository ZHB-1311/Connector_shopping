import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, reactive, withAsyncContext, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderList, ssrRenderClass, ssrRenderAttr, ssrIncludeBooleanAttr, ssrLooseEqual, ssrRenderComponent } from 'vue/server-renderer';
import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, m as money, c as apiGet } from './server.mjs';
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
  __name: "balance",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const router = useRouter();
    const page = computed(() => Number(route.query.page || 1));
    const type = computed(() => Number(route.query.type || 0));
    const list = ref([]);
    const lastPage = ref(1);
    const total = reactive({ balance: 0, rechargeAmount: 0, spendAmount: 0 });
    const showRecharge = ref(false);
    const amount = ref(100);
    const payWay = ref(1);
    const quickAmounts = [100, 500, 1e3, 5e3];
    const typeTabs = [
      { label: "\u5168\u90E8", value: 0 },
      { label: "\u6D88\u8D39", value: 1 },
      { label: "\u5145\u503C", value: 2 }
    ];
    async function load() {
      try {
        const t = await apiGet("/api/balanceLog/getTotalInfo");
        Object.assign(total, t || {});
        const d = await apiGet("/api/balanceLog/index", {
          page: page.value,
          limit: 20,
          type: type.value || void 0
        });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
      } catch {
        list.value = [];
      }
    }
    function go(p) {
      router.push({ query: { ...route.query, page: p } });
    }
    useHead({ title: "\u6211\u7684\u4F59\u989D - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(() => route.query, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-3fb20261><section class="uc-head" data-v-3fb20261><div class="uc-head__txt" data-v-3fb20261><h1 class="uc-head__ttl" data-v-3fb20261>\u6211\u7684\u4F59\u989D</h1><p class="uc-head__sub" data-v-3fb20261>\u8D26\u6237\u8D44\u91D1\u660E\u7EC6\u4E0E\u5728\u7EBF\u5145\u503C</p></div><div class="uc-head__acts" data-v-3fb20261><button class="u-btn is-primary" type="button" data-v-3fb20261>${ssrInterpolate(unref(showRecharge) ? "\u6536\u8D77\u5145\u503C" : "\u8D26\u6237\u5145\u503C")}</button></div></section><section class="bl-stats" data-v-3fb20261><div class="uc-card bl-stat" data-v-3fb20261><span class="bl-stat__label" data-v-3fb20261>\u8D26\u6237\u4F59\u989D</span><span class="uc-money bl-stat__num" data-v-3fb20261><i data-v-3fb20261>\xA5</i>${ssrInterpolate(unref(money)(unref(total).balance))}</span></div><div class="uc-card bl-stat" data-v-3fb20261><span class="bl-stat__label" data-v-3fb20261>\u7D2F\u8BA1\u5145\u503C</span><span class="bl-stat__num uc-num" data-v-3fb20261>\xA5${ssrInterpolate(unref(money)(unref(total).rechargeAmount))}</span></div><div class="uc-card bl-stat" data-v-3fb20261><span class="bl-stat__label" data-v-3fb20261>\u7D2F\u8BA1\u6D88\u8D39</span><span class="bl-stat__num uc-num" data-v-3fb20261>\xA5${ssrInterpolate(unref(money)(unref(total).spendAmount))}</span></div></section>`);
      if (unref(showRecharge)) {
        _push(`<section class="uc-card" data-v-3fb20261><header class="uc-card__hd" data-v-3fb20261><h2 data-v-3fb20261>\u8D26\u6237\u5145\u503C</h2></header><div class="uc-card__bd" data-v-3fb20261><div class="uc-form" data-v-3fb20261><div class="uc-field" data-v-3fb20261><label class="uc-field__label" data-v-3fb20261><span class="uc-req" data-v-3fb20261>*</span>\u5145\u503C\u91D1\u989D</label><div class="uc-field__body" data-v-3fb20261><div class="bl-quick" data-v-3fb20261><!--[-->`);
        ssrRenderList(quickAmounts, (q) => {
          _push(`<button type="button" class="${ssrRenderClass([{ "is-primary": Number(unref(amount)) === q }, "u-btn"])}" data-v-3fb20261> \xA5${ssrInterpolate(q)}</button>`);
        });
        _push(`<!--]--></div><input${ssrRenderAttr("value", unref(amount))} class="uc-input bl-amount" type="number" min="1" placeholder="\u8BF7\u8F93\u5165\u5145\u503C\u91D1\u989D" data-v-3fb20261><p class="uc-field__hint" data-v-3fb20261>\u5145\u503C\u8BA2\u5355\u521B\u5EFA\u540E\u8BF7\u5728\u652F\u4ED8\u9875\u5B8C\u6210\u652F\u4ED8</p></div></div><div class="uc-field" data-v-3fb20261><label class="uc-field__label" data-v-3fb20261>\u652F\u4ED8\u65B9\u5F0F</label><div class="uc-field__body" data-v-3fb20261><div class="uc-radios" data-v-3fb20261><label data-v-3fb20261><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(payWay), 1)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 1)} data-v-3fb20261>\u5FAE\u4FE1\u652F\u4ED8</label><label data-v-3fb20261><input${ssrIncludeBooleanAttr(ssrLooseEqual(unref(payWay), 2)) ? " checked" : ""} type="radio"${ssrRenderAttr("value", 2)} data-v-3fb20261>\u652F\u4ED8\u5B9D</label></div></div></div><div class="uc-form__acts" data-v-3fb20261><button class="u-btn is-primary" type="button" data-v-3fb20261>\u7ACB\u5373\u5145\u503C</button><button class="u-btn" type="button" data-v-3fb20261>\u53D6\u6D88</button></div></div></div></section>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<section class="uc-card" data-v-3fb20261><header class="uc-card__hd" data-v-3fb20261><div class="uc-tabs" data-v-3fb20261><!--[-->`);
      ssrRenderList(typeTabs, (t) => {
        _push(`<button type="button" class="${ssrRenderClass([{ "is-on": unref(type) === t.value }, "uc-tabs__btn"])}" data-v-3fb20261>${ssrInterpolate(t.label)}</button>`);
      });
      _push(`<!--]--></div><span class="uc-cnt" data-v-3fb20261>${ssrInterpolate(unref(list).length)} \u6761</span></header><div class="uc-card__bd uc-card__bd--flush" data-v-3fb20261>`);
      if (unref(list).length) {
        _push(`<table class="uc-table" data-v-3fb20261><thead data-v-3fb20261><tr data-v-3fb20261><th data-v-3fb20261>\u65F6\u95F4</th><th data-v-3fb20261>\u7C7B\u578B</th><th data-v-3fb20261>\u91D1\u989D</th><th data-v-3fb20261>\u8BF4\u660E</th></tr></thead><tbody data-v-3fb20261><!--[-->`);
        ssrRenderList(unref(list), (r) => {
          _push(`<tr data-v-3fb20261><td class="uc-num" data-v-3fb20261>${ssrInterpolate(r.create_time)}</td><td data-v-3fb20261><span class="${ssrRenderClass([Number(r.amount) >= 0 ? "uc-badge--ok" : "uc-badge--muted", "uc-badge"])}" data-v-3fb20261>${ssrInterpolate(r.type_txt || r.type)}</span></td><td data-v-3fb20261><span class="${ssrRenderClass([Number(r.amount) >= 0 ? "is-in" : "is-out", "bl-amt"])}" data-v-3fb20261>${ssrInterpolate(Number(r.amount) >= 0 ? "+" : "")}${ssrInterpolate(unref(money)(r.amount))}</span></td><td class="uc-muted" data-v-3fb20261>${ssrInterpolate(r.remark || "-")}</td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
      } else {
        _push(`<div class="uc-empty" data-v-3fb20261><span class="uc-empty__ico" data-v-3fb20261><svg viewBox="0 0 24 24" aria-hidden="true" data-v-3fb20261><rect x="3.5" y="6" width="17" height="12.5" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-3fb20261></rect><path d="M3.5 10h17" fill="none" stroke="currentColor" stroke-width="1.5" data-v-3fb20261></path><circle cx="16.5" cy="14.2" r="1.1" fill="currentColor" data-v-3fb20261></circle></svg></span><p data-v-3fb20261>\u6682\u65E0\u4F59\u989D\u8BB0\u5F55</p></div>`);
      }
      _push(`</div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-3fb20261>`);
        _push(ssrRenderComponent(_component_Pagination, {
          page: unref(page),
          "last-page": unref(lastPage),
          onChange: go
        }, null, _parent));
        _push(`</footer>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</section></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/balance.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const balance = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-3fb20261"]]);

export { balance as default };
//# sourceMappingURL=balance-C6XGkk_m.mjs.map
