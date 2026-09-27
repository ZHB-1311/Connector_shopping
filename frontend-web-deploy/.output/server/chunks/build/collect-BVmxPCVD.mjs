import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, _ as __nuxt_component_0, f as firstImage, c as apiGet } from './server.mjs';
import { _ as __nuxt_component_1 } from './Pagination-CTdSSRS6.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, withCtx, createTextVNode, openBlock, createBlock, createVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderList, ssrRenderAttr } from 'vue/server-renderer';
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
  __name: "collect",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("user");
    const route = useRoute();
    const router = useRouter();
    const page = computed(() => Number(route.query.page || 1));
    const list = ref([]);
    const lastPage = ref(1);
    async function load() {
      try {
        const d = await apiGet("/api/userCollect/myCollect", { page: page.value, limit: 20 });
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
    useHead({ title: "\u6211\u7684\u6536\u85CF - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(page, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      const _component_Pagination = __nuxt_component_1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "content_detail uc-stack" }, _attrs))} data-v-2e1cdd03><section class="uc-head" data-v-2e1cdd03><div class="uc-head__txt" data-v-2e1cdd03><h1 class="uc-head__ttl" data-v-2e1cdd03>\u6211\u7684\u6536\u85CF</h1><p class="uc-head__sub" data-v-2e1cdd03>\u6536\u85CF\u7684\u5546\u54C1\u4F1A\u5728\u8FD9\u91CC\u6C47\u603B\uFF0C\u65B9\u4FBF\u5FEB\u901F\u4E0B\u5355</p></div><div class="uc-head__acts" data-v-2e1cdd03><span class="uc-cnt" data-v-2e1cdd03>${ssrInterpolate(unref(list).length)} \u4EF6</span></div></section><section class="uc-card" data-v-2e1cdd03><div class="uc-card__bd" data-v-2e1cdd03>`);
      if (!unref(list).length) {
        _push(`<div class="uc-empty" data-v-2e1cdd03><span class="uc-empty__ico" data-v-2e1cdd03><svg viewBox="0 0 24 24" aria-hidden="true" data-v-2e1cdd03><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7 3c0 5-7 9.4-7 9.4Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" data-v-2e1cdd03></path></svg></span><p data-v-2e1cdd03>\u8FD8\u6CA1\u6709\u6536\u85CF\u4EFB\u4F55\u5546\u54C1</p>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          class: "u-btn",
          to: "/cate/cates"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`\u53BB\u901B\u901B`);
            } else {
              return [
                createTextVNode("\u53BB\u901B\u901B")
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div>`);
      } else {
        _push(`<div class="cl-grid" data-v-2e1cdd03><!--[-->`);
        ssrRenderList(unref(list), (c) => {
          _push(`<article class="cl" data-v-2e1cdd03>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "cl__pic",
            to: `/goods/${c.goods_id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`<svg viewBox="0 0 24 24" aria-hidden="true" data-v-2e1cdd03${_scopeId}><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.4" data-v-2e1cdd03${_scopeId}></rect><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" data-v-2e1cdd03${_scopeId}></path></svg><img${ssrRenderAttr("src", ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(c.goods_pic || c.image))}${ssrRenderAttr("alt", c.goods_name || c.name)} data-v-2e1cdd03${_scopeId}>`);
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
                      "stroke-width": "1.4"
                    }),
                    createVNode("path", {
                      d: "M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3",
                      fill: "none",
                      stroke: "currentColor",
                      "stroke-width": "1.4",
                      "stroke-linecap": "round"
                    })
                  ])),
                  createVNode("img", {
                    src: ("firstImage" in _ctx ? _ctx.firstImage : unref(firstImage))(c.goods_pic || c.image),
                    alt: c.goods_name || c.name
                  }, null, 8, ["src", "alt"])
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="cl__body" data-v-2e1cdd03>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "cl__name",
            to: `/goods/${c.goods_id}`,
            target: "_blank",
            title: c.goods_name || c.name
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`${ssrInterpolate(c.goods_name || c.name)}`);
              } else {
                return [
                  createTextVNode(toDisplayString(c.goods_name || c.name), 1)
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<div class="cl__acts" data-v-2e1cdd03>`);
          _push(ssrRenderComponent(_component_NuxtLink, {
            class: "u-btn is-primary",
            to: `/goods/${c.goods_id}`,
            target: "_blank"
          }, {
            default: withCtx((_, _push2, _parent2, _scopeId) => {
              if (_push2) {
                _push2(`\u7ACB\u5373\u8D2D\u4E70`);
              } else {
                return [
                  createTextVNode("\u7ACB\u5373\u8D2D\u4E70")
                ];
              }
            }),
            _: 2
          }, _parent));
          _push(`<button class="u-btn cl__del" type="button" data-v-2e1cdd03>\u53D6\u6D88\u6536\u85CF</button></div></div></article>`);
        });
        _push(`<!--]--></div>`);
      }
      _push(`</div>`);
      if (unref(lastPage) > 1) {
        _push(`<footer class="uc-card__ft uc-pager" data-v-2e1cdd03>`);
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/user/collect.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const collect = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-2e1cdd03"]]);

export { collect as default };
//# sourceMappingURL=collect-BVmxPCVD.mjs.map
