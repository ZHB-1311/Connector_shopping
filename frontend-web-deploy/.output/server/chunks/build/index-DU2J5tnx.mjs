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
        const d = await apiGet("/api/webSupply/myList", { page: page.value, limit: 10 });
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
    useHead({ title: "\u4F9B\u8D27\u7BA1\u7406 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(page, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-b94f3752><section class="uc-head" data-v-b94f3752><div class="uc-head__txt" data-v-b94f3752><h1 class="uc-head__ttl" data-v-b94f3752>\u4F9B\u5E94\u7BA1\u7406</h1><p class="uc-head__sub" data-v-b94f3752>\u6211\u53D1\u5E03\u7684\u4F9B\u5E94\u4FE1\u606F</p></div><div class="uc-head__acts" data-v-b94f3752><span class="uc-cnt" data-v-b94f3752>${ssrInterpolate(unref(list).length)} \u6761</span>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        class: "u-btn is-primary",
        to: "/user/supply/edit"
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u53D1\u5E03\u4F9B\u5E94`);
          } else {
            return [
              createTextVNode("\u53D1\u5E03\u4F9B\u5E94")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div></section><section class="uc-card" data-v-b94f3752><div class="uc-card__bd uc-card__bd--flush" data-v-b94f3752>`);
      if (unref(list).length) {
        _push(`<table class="uc-table" data-v-b94f3752><thead data-v-b94f3752><tr data-v-b94f3752><th data-v-b94f3752>\u6807\u9898</th><th style="${ssrRenderStyle({ "width": "170px" })}" data-v-b94f3752>\u53D1\u5E03\u65F6\u95F4</th><th style="${ssrRenderStyle({ "width": "120px" })}" data-v-b94f3752>\u72B6\u6001</th><th style="${ssrRenderStyle({ "width": "150px" })}" data-v-b94f3752>\u64CD\u4F5C</th></tr></thead><tbody data-v-b94f3752><!--[-->`);
        ssrRenderList(unref(list), (s) => {
          _push(`<tr data-v-b94f3752><td data-v-b94f3752>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "uc-link",
            to: `/supply/${s.id}`,
            target: "_blank",
            title: s.title
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(s.title)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(s.title), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`</td><td class="uc-num uc-muted" data-v-b94f3752>${ssrInterpolate(s.creat_time || (s.ctime || "").slice(0, 10))}</td><td data-v-b94f3752><span class="${ssrRenderClass([badgeOf(s.status), "uc-badge"])}" data-v-b94f3752>${ssrInterpolate(statusText(s.status))}</span></td><td class="uc-col-act" data-v-b94f3752>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "u-btn",
            to: `/user/supply/edit?id=${s.id}`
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
          _push(`<button class="u-btn su-del" type="button" data-v-b94f3752>\u5220\u9664</button></td></tr>`);
        });
        _push(`<!--]--></tbody></table>`);
      } else {
        _push(`<div class="uc-empty" data-v-b94f3752><span class="uc-empty__ico" data-v-b94f3752><svg viewBox="0 0 24 24" aria-hidden="true" data-v-b94f3752><path d="M3.5 8.5 12 4.2l8.5 4.3-8.5 4.3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-b94f3752></path><path d="M3.5 8.5v7.3L12 20l8.5-4.2V8.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-b94f3752></path></svg></span><p data-v-b94f3752>\u6682\u65E0\u4F9B\u5E94\u4FE1\u606F</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/user/supply/edit"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u53D1\u5E03\u7B2C\u4E00\u6761\u4F9B\u5E94`);
            } else {
              return [
                createTextVNode("\u53D1\u5E03\u7B2C\u4E00\u6761\u4F9B\u5E94")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      }
      _push(`</div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-b94f3752>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/supply/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-b94f3752"]]);

export { index as default };
//# sourceMappingURL=index-DU2J5tnx.mjs.map
