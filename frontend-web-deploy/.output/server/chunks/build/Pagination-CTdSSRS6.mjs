import { defineComponent, computed, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderClass, ssrRenderList, ssrInterpolate, ssrRenderAttr } from 'vue/server-renderer';
import { e as _export_sfc } from './server.mjs';

const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "Pagination",
  __ssrInlineRender: true,
  props: {
    page: { default: 1 },
    lastPage: { default: 1 }
  },
  emits: ["change"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const pages = computed(() => {
      const last = Math.max(1, props.lastPage || 1);
      const cur = Math.min(Math.max(1, props.page || 1), last);
      const out = [];
      const push = (n) => {
        if (out[out.length - 1] !== n) out.push(n);
      };
      for (let p = 1; p <= last; p++) {
        if (p === 1 || p === last || Math.abs(p - cur) <= 2) push(p);
        else push("...");
      }
      return out;
    });
    const jump = ref("");
    return (_ctx, _push, _parent, _attrs) => {
      if (__props.lastPage > 1) {
        _push(`<nav${ssrRenderAttrs(mergeProps({
          class: "list_pagination",
          "aria-label": "\u5206\u9875"
        }, _attrs))} data-v-27a30b97><div class="pg" data-v-27a30b97><ul class="pagination" data-v-27a30b97><li class="${ssrRenderClass({ disabled: __props.page <= 1 })}" data-v-27a30b97><a href="javascript:;" data-v-27a30b97>\u4E0A\u4E00\u9875</a></li><!--[-->`);
        ssrRenderList(unref(pages), (p, i) => {
          _push(`<li class="${ssrRenderClass({ active: p === __props.page, disabled: p === "..." })}" data-v-27a30b97>`);
          if (p === "...") {
            _push(`<span class="delimiter" data-v-27a30b97>\u2026</span>`);
          } else {
            _push(`<a href="javascript:;" data-v-27a30b97>${ssrInterpolate(p)}</a>`);
          }
          _push(`</li>`);
        });
        _push(`<!--]--><li class="${ssrRenderClass({ disabled: __props.page >= __props.lastPage })}" data-v-27a30b97><a href="javascript:;" data-v-27a30b97>\u4E0B\u4E00\u9875</a></li></ul><div class="page-jump" data-v-27a30b97><span data-v-27a30b97>\u5171 ${ssrInterpolate(__props.lastPage)} \u9875</span><input${ssrRenderAttr("value", unref(jump))} type="text" inputmode="numeric" aria-label="\u9875\u7801" data-v-27a30b97><button type="button" data-v-27a30b97>\u8DF3\u8F6C</button></div></div></nav>`);
      } else {
        _push(`<!---->`);
      }
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/Pagination.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_1 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-27a30b97"]]);

export { __nuxt_component_1 as _ };
//# sourceMappingURL=Pagination-CTdSSRS6.mjs.map
