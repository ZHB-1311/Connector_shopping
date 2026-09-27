import { e as _export_sfc, u as useRoute, h as useRouter, a as useAuth, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, withCtx, createTextVNode, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent, ssrInterpolate, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "integral",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const router = useRouter();
    const { user, fetchUser } = useAuth();
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const lastPage = ref(1);
    async function load() {
      try {
        await fetchUser();
        const d = await apiGet("/api/webIntegral/myList", { page: page.value, limit: 20 });
        const p = d.list || d;
        list.value = (p == null ? void 0 : p.data) || [];
        lastPage.value = (p == null ? void 0 : p.last_page) || 1;
      } catch {
        list.value = [];
      }
    }
    function go(p) {
      router.push({ query: { page: p } });
    }
    useHead({ title: "\u6211\u7684\u79EF\u5206 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(page, load);
    return (_ctx, _push, _parent, _attrs) => {
      var _a, _b;
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-ae898eef><section class="uc-head" data-v-ae898eef><div class="uc-head__txt" data-v-ae898eef><h1 class="uc-head__ttl" data-v-ae898eef>\u6211\u7684\u79EF\u5206</h1><p class="uc-head__sub" data-v-ae898eef>\u79EF\u5206\u83B7\u53D6\u4E0E\u6D88\u8017\u660E\u7EC6</p></div><div class="uc-head__acts" data-v-ae898eef>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn is-primary",
        to: "/integral"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u53BB\u79EF\u5206\u5546\u57CE\u5151\u6362`);
          } else {
            return [
              createTextVNode("\u53BB\u79EF\u5206\u5546\u57CE\u5151\u6362")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><section class="uc-card in-panel" data-v-ae898eef><div class="in-panel__glow" aria-hidden="true" data-v-ae898eef></div><div class="in-panel__body" data-v-ae898eef><div class="in-panel__main" data-v-ae898eef><span class="in-panel__label" data-v-ae898eef>\u5F53\u524D\u53EF\u7528\u79EF\u5206</span><span class="in-panel__num uc-num" data-v-ae898eef>${ssrInterpolate((_b = (_a = unref(user)) == null ? void 0 : _a.integral) != null ? _b : 0)}</span></div><span class="in-panel__hint" data-v-ae898eef>\u79EF\u5206\u53EF\u5728\u79EF\u5206\u5546\u57CE\u5151\u6362\u5546\u54C1</span></div></section><section class="uc-card" data-v-ae898eef><header class="uc-card__hd" data-v-ae898eef><h2 data-v-ae898eef>\u79EF\u5206\u660E\u7EC6</h2><span class="uc-cnt" data-v-ae898eef>${ssrInterpolate(unref(list).length)} \u6761</span></header><div class="uc-card__bd uc-card__bd--flush" data-v-ae898eef>`);
      if (unref(list).length) {
        _push(`<table class="uc-table" data-v-ae898eef><thead data-v-ae898eef><tr data-v-ae898eef><th data-v-ae898eef>\u65F6\u95F4</th><th data-v-ae898eef>\u7C7B\u578B</th><th data-v-ae898eef>\u79EF\u5206</th><th data-v-ae898eef>\u8BF4\u660E</th></tr></thead><tbody data-v-ae898eef><!--[-->`);
        ssrRenderList(unref(list), (r) => {
          var _a2, _b2, _c, _d;
          _push(`<tr data-v-ae898eef><td class="uc-num" data-v-ae898eef>${ssrInterpolate(r.create_time)}</td><td data-v-ae898eef><span class="${ssrRenderClass([Number((_a2 = r.integral) != null ? _a2 : r.num) >= 0 ? "uc-badge--info" : "uc-badge--muted", "uc-badge"])}" data-v-ae898eef>${ssrInterpolate(r.type_txt || r.type)}</span></td><td data-v-ae898eef><span class="${ssrRenderClass([Number((_b2 = r.integral) != null ? _b2 : r.num) >= 0 ? "is-in" : "is-out", "in-amt"])}" data-v-ae898eef>${ssrInterpolate(Number((_c = r.integral) != null ? _c : r.num) >= 0 ? "+" : "")}${ssrInterpolate((_d = r.integral) != null ? _d : r.num)}</span></td><td class="uc-muted" data-v-ae898eef>${ssrInterpolate(r.remark || r.desc || "-")}</td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
      } else {
        _push(`<div class="uc-empty" data-v-ae898eef><span class="uc-empty__ico" data-v-ae898eef><svg viewBox="0 0 24 24" aria-hidden="true" data-v-ae898eef><path d="M12 4.2 14.3 9l5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.7 9.7 9z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" data-v-ae898eef></path></svg></span><p data-v-ae898eef>\u6682\u65E0\u79EF\u5206\u8BB0\u5F55</p></div>`);
      }
      _push(`</div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-ae898eef>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/integral.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const integral = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-ae898eef"]]);

export { integral as default };
//# sourceMappingURL=integral-ClCp-2VC.mjs.map
