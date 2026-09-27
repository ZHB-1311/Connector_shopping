import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, c as apiGet } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderStyle, ssrRenderList, ssrRenderClass } from 'vue/server-renderer';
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
  __name: "index",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const router = useRouter();
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const lastPage = ref(1);
    function statusText(s) {
      return { 1: "\u5BA1\u6838\u901A\u8FC7", 2: "\u5DF2\u6210\u4EA4", 3: "\u5BA1\u6838\u672A\u901A\u8FC7" }[Number(s)] || "\u5F85\u5BA1\u6838";
    }
    function badgeOf(s) {
      const v = Number(s);
      if (v === 1) return "uc-badge--ok";
      if (v === 2) return "uc-badge--info";
      if (v === 3) return "uc-badge--hot";
      return "uc-badge--wait";
    }
    async function load() {
      try {
        const d = await apiGet("/api/webPurchase/myList", { page: page.value, limit: 10 });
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
    useHead({ title: "\u6C42\u8D2D\u7BA1\u7406 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(page, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-62c2971d><section class="uc-head" data-v-62c2971d><div class="uc-head__txt" data-v-62c2971d><h1 class="uc-head__ttl" data-v-62c2971d>\u6C42\u8D2D\u7BA1\u7406</h1><p class="uc-head__sub" data-v-62c2971d>\u6211\u53D1\u5E03\u7684\u6C42\u8D2D\u4FE1\u606F</p></div><div class="uc-head__acts" data-v-62c2971d><span class="uc-cnt" data-v-62c2971d>${ssrInterpolate(unref(list).length)} \u6761</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn is-primary",
        to: "/user/purchase/edit"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u53D1\u5E03\u6C42\u8D2D`);
          } else {
            return [
              createTextVNode("\u53D1\u5E03\u6C42\u8D2D")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><section class="uc-card" data-v-62c2971d><div class="uc-card__bd uc-card__bd--flush" data-v-62c2971d>`);
      if (unref(list).length) {
        _push(`<table class="uc-table" data-v-62c2971d><thead data-v-62c2971d><tr data-v-62c2971d><th data-v-62c2971d>\u6807\u9898</th><th style="${ssrRenderStyle({ "width": "170px" })}" data-v-62c2971d>\u53D1\u5E03\u65F6\u95F4</th><th style="${ssrRenderStyle({ "width": "120px" })}" data-v-62c2971d>\u72B6\u6001</th><th style="${ssrRenderStyle({ "width": "150px" })}" data-v-62c2971d>\u64CD\u4F5C</th></tr></thead><tbody data-v-62c2971d><!--[-->`);
        ssrRenderList(unref(list), (p) => {
          _push(`<tr data-v-62c2971d><td data-v-62c2971d>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-link",
            to: `/purchase/${p.id}`,
            target: "_blank",
            title: p.title
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(p.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(p.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</td><td class="uc-num uc-muted" data-v-62c2971d>${ssrInterpolate(p.creat_time || (p.ctime || "").slice(0, 10))}</td><td data-v-62c2971d><span class="${ssrRenderClass([badgeOf(p.status), "uc-badge"])}" data-v-62c2971d>${ssrInterpolate(statusText(p.status))}</span></td><td class="uc-col-act" data-v-62c2971d>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "u-btn",
            to: `/user/purchase/edit?id=${p.id}`
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u7F16\u8F91`);
              } else {
                return [
                  createTextVNode("\u7F16\u8F91")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<button class="u-btn pu-del" type="button" data-v-62c2971d>\u5220\u9664</button></td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
      } else {
        _push(`<div class="uc-empty" data-v-62c2971d><span class="uc-empty__ico" data-v-62c2971d><svg viewBox="0 0 24 24" aria-hidden="true" data-v-62c2971d><circle cx="11" cy="11" r="6.4" fill="none" stroke="currentColor" stroke-width="1.5" data-v-62c2971d></circle><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" data-v-62c2971d></path></svg></span><p data-v-62c2971d>\u6682\u65E0\u6C42\u8D2D\u4FE1\u606F</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/user/purchase/edit"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u53D1\u5E03\u7B2C\u4E00\u6761\u6C42\u8D2D`);
            } else {
              return [
                createTextVNode("\u53D1\u5E03\u7B2C\u4E00\u6761\u6C42\u8D2D")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      }
      _push(`</div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-62c2971d>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/purchase/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-62c2971d"]]);

export { index as default };
//# sourceMappingURL=index-C2x3ZAvt.mjs.map
