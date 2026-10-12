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
  __name: "[id]",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    usePageCss("journal", "index");
    const route = useRoute();
    const router = useRouter();
    const id = computed(() => Number(route.params.id));
    const ord = computed(() => String(route.query.ord || "new"));
    const info = ref(null);
    const cate = ref(null);
    const clist = ref([]);
    const zs = ref(0);
    const crumbs = computed(() => {
      var _a, _b;
      const arr = [
        { label: "\u9996\u9875", to: "/" },
        { label: "\u671F\u520A", to: "/journal" }
      ];
      if (((_a = cate.value) == null ? void 0 : _a.id) > 0) arr.push({ label: cate.value.name, to: `/journal?cid=${cate.value.id}` });
      arr.push({ label: ((_b = info.value) == null ? void 0 : _b.name) || "\u671F\u520A" });
      return arr;
    });
    async function load() {
      try {
        const d = await apiGet("/api/webJournal/info", { id: id.value, ord: ord.value });
        info.value = d.info;
        cate.value = d.cate;
        clist.value = d.clist || [];
        zs.value = d.zs || 0;
      } catch {
        info.value = null;
      }
    }
    function toggleSort() {
      router.push({ query: { ...route.query, ord: ord.value === "old" ? "new" : "old" } });
    }
    useHead(() => {
      var _a;
      return { title: ((_a = info.value) == null ? void 0 : _a.name) || "\u671F\u520A" };
    });
    [__temp, __restore] = withAsyncContext(() => load()), await __temp, __restore();
    watch([id, ord], load);
    return (_ctx, _push, _parent, _attrs) => {
      const _component_JournalInfo = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "jv-page" }, _attrs))} data-v-6ceee056>`);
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
        _push(`<div class="jv-loading" data-v-6ceee056>\u52A0\u8F7D\u4E2D\u2026</div>`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/journal/[id].vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const _id_ = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-6ceee056"]]);

export { _id_ as default };
//# sourceMappingURL=_id_-DM2FG2cg.mjs.map
