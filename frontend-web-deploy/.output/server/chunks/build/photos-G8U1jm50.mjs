import { defineComponent, computed, withAsyncContext, ref, mergeProps, unref, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrInterpolate, ssrRenderList, ssrRenderAttr } from 'vue/server-renderer';
import { e as _export_sfc, u as useRoute, c as apiGet } from './server.mjs';
import { u as useAsyncData } from './asyncData-CyA6CRcC.mjs';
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
  __name: "photos",
  __ssrInlineRender: true,
  async setup(__props) {
    let __temp, __restore;
    const route = useRoute();
    const id = computed(() => Number(route.params.id));
    const { data } = ([__temp, __restore] = withAsyncContext(async () => useAsyncData(`store-photos-${id.value}`, async () => {
      try {
        return await apiGet("/api/webStore/photos", { id: id.value });
      } catch {
        return {};
      }
    })), __temp = await __temp, __restore(), __temp);
    const photos2 = computed(() => {
      var _a;
      const info = (_a = data.value) == null ? void 0 : _a.info;
      const s = info == null ? void 0 : info.spics;
      if (Array.isArray(s) && s.length) return s.filter(Boolean);
      const p = info == null ? void 0 : info.shop_pic;
      if (Array.isArray(p) && p.length) return p.filter(Boolean);
      if (typeof p === "string" && p) return [p];
      return [];
    });
    const imgFail = ref({});
    const lightbox = ref("");
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "sph" }, _attrs))} data-v-d2809468><section class="sph-card" data-v-d2809468><header class="sph-card__hd" data-v-d2809468><h2 class="u-section-title" data-v-d2809468>\u516C\u53F8\u76F8\u518C</h2><span class="sph-card__hint" data-v-d2809468>${ssrInterpolate(unref(photos2).length ? `\u5171 ${unref(photos2).length} \u5F20` : "")}</span></header>`);
      if (unref(photos2).length) {
        _push(`<ul class="sph-list" data-v-d2809468><!--[-->`);
        ssrRenderList(unref(photos2), (p, i) => {
          _push(`<li class="sph-item" data-v-d2809468><button class="sph-item__btn" type="button" data-v-d2809468>`);
          if (!unref(imgFail)[i]) {
            _push(`<img${ssrRenderAttr("src", p)} alt="\u516C\u53F8\u76F8\u518C" loading="lazy" data-v-d2809468>`);
          } else {
            _push(`<span class="sph-item__ph" data-v-d2809468><svg viewBox="0 0 24 24" aria-hidden="true" data-v-d2809468><rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" data-v-d2809468></rect><circle cx="9" cy="10.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.5" data-v-d2809468></circle><path d="m4.5 17 4.6-4.2 3.4 3 3-2.6 4 3.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" data-v-d2809468></path></svg></span>`);
          }
          _push(`</button></li>`);
        });
        _push(`<!--]--></ul>`);
      } else {
        _push(`<p class="sph-empty" data-v-d2809468>\u8BE5\u5E97\u94FA\u6682\u672A\u4E0A\u4F20\u76F8\u518C</p>`);
      }
      _push(`</section>`);
      if (unref(lightbox)) {
        _push(`<div class="sph-lb" data-v-d2809468><img${ssrRenderAttr("src", unref(lightbox))} alt="\u76F8\u518C\u9884\u89C8" data-v-d2809468></div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/store/[id]/photos.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const photos = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-d2809468"]]);

export { photos as default };
//# sourceMappingURL=photos-G8U1jm50.mjs.map
