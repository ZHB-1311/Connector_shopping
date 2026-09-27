import { defineComponent, computed, withAsyncContext, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate } from 'vue/server-renderer';
import { e as _export_sfc, u as useRoute, d as useHead, c as apiGet } from './server.mjs';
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
  __name: "agreement",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    const type = computed(() => Number(route.query.type || 1));
    const title = computed(() => type.value === 2 ? "\u9690\u79C1\u653F\u7B56" : "\u7528\u6237\u534F\u8BAE");
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(
      () => `agreement-${type.value}`,
      async () => {
        try {
          return await apiGet("/api/home/agreement", { type: type.value });
        } catch {
          return null;
        }
      },
      { watch: [type] }
    )), __temp = await __temp, __restore(), __temp);
    const content = computed(() => {
      var _a;
      return ((_a = data.value) == null ? void 0 : _a.content) || "";
    });
    useHead(() => ({ title: `${title.value} - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6` }));
    return (_ctx, _push, _parent, _attrs) => {
      var _a;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "container agreement-page" }, _attrs))} data-v-e7c40a9a><div class="agreement-card" data-v-e7c40a9a><h1 class="agreement-title" data-v-e7c40a9a>${ssrInterpolate(unref(title))}</h1>`);
      if (unref(content)) {
        _push(`<div class="agreement-body" data-v-e7c40a9a>${(_a = unref(content)) != null ? _a : ""}</div>`);
      } else {
        _push(`<div class="agreement-empty" data-v-e7c40a9a>\u6682\u65E0\u5185\u5BB9</div>`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/agreement.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const agreement = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-e7c40a9a"]]);

export { agreement as default };
//# sourceMappingURL=agreement-C8rck2Be.mjs.map
