import { _ as __nuxt_component_0 } from './JournalInfo-DO1ZdxMX.mjs';
import { defineComponent, computed, ref, withAsyncContext, watch, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderComponent } from 'vue/server-renderer';
import { u as usePageCss } from './usePageCss-CTghPCqY.mjs';
import { e as _export_sfc, u as useRoute, h as useRouter, d as useHead, c as apiGet } from './server.mjs';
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
  __name: "all",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("journal", "index");
    const route = useRoute();
    const router = useRouter();
    const ord = computed(() => String(route.query.ord || "new"));
    const info = ref(null);
    const clist = ref([]);
    const zs = ref(0);
    const crumbs = computed(() => [
      { label: "\u9996\u9875", to: "/" },
      { label: "\u671F\u520A", to: "/journal" },
      { label: "\u5168\u90E8\u6D77\u62A5" }
    ]);
    async function load() {
      try {
        const d = await apiGet("/api/webJournal/all", { ord: ord.value });
        info.value = d.info;
        clist.value = d.clist || [];
        zs.value = d.zs || 0;
      } catch {
        info.value = null;
      }
    }
    function toggleSort() {
      router.push({ query: { ...route.query, ord: ord.value === "old" ? "new" : "old" } });
    }
    useHead(() => ({ title: "\u5168\u90E8\u6D77\u62A5" }));
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch(ord, load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_JournalInfo = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "jv-page" }, _attrs))} data-v-bf65c620>`);
      if (unref(info)) {
        _push(ssrRenderComponent(_component_JournalInfo, {
          info: unref(info),
          crumbs: unref(crumbs),
          ord: unref(ord),
          clist: unref(clist),
          zs: unref(zs),
          onSort: toggleSort
        }, null, _parent));
      } else {
        _push(`<div class="jv-loading" data-v-bf65c620>\u52A0\u8F7D\u4E2D\u2026</div>`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/journal/all.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const all = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-bf65c620"]]);

export { all as default };
//# sourceMappingURL=all-pWL0O9oB.mjs.map
