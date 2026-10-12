import { e as _export_sfc, d as useHead, _ as __nuxt_component_0 } from './server.mjs';
import { defineComponent, ref, mergeProps, unref, withCtx, createTextVNode, toDisplayString, useSSRContext } from 'vue';
import { ssrRenderAttrs, ssrRenderAttr, ssrRenderList, ssrRenderComponent, ssrInterpolate } from 'vue/server-renderer';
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
  setup(__props) {
    usePageCss("replace");
    const img = (n) => `/statics/home/default/image/${n}`;
    const word = ref("");
    const list = ref([]);
    useHead({ title: "\u66FF\u4EE3\u578B\u53F7 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "replace" }, _attrs))} data-v-3d1374d1><div class="rep-ban" data-v-3d1374d1><div class="container rep" data-v-3d1374d1><span class="txt1" data-v-3d1374d1>\u7535\u5B50\u5143\u5668\u4EF6\u77ED\u7F3A\uFF1F\u5982\u4F55\u5FEB\u901F\u5BFB\u627E\u66FF\u4EE3\u6599</span><span class="txt2" data-v-3d1374d1></span></div></div><div class="container rep" data-v-3d1374d1><div class="rep-box" data-v-3d1374d1><div class="rep-form" data-v-3d1374d1><img alt="Image"${ssrRenderAttr("src", img("logo.png"))} data-v-3d1374d1><span class="rep-name" data-v-3d1374d1>\u66FF\u4EE3\u578B\u53F7</span><form class="layui-form" data-v-3d1374d1><input${ssrRenderAttr("value", unref(word))} class="layui-input inp" name="word" placeholder="\u67E5\u627E\u578B\u53F7" type="text" data-v-3d1374d1><span class="ser" data-v-3d1374d1>\u67E5\u627E</span></form><div id="list" class="rlist" data-v-3d1374d1><ul data-v-3d1374d1><!--[-->`);
      ssrRenderList(unref(list), (g) => {
        _push(`<li data-v-3d1374d1>`);
        _push(ssrRenderComponent(_component_NuxtLink, {
          to: `/goods/${g.id}`,
          target: "_blank"
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId) => {
            if (_push2) {
              _push2(`${ssrInterpolate(g.sku)}`);
            } else {
              return [
                createTextVNode(toDisplayString(g.sku), 1)
              ];
            }
          }),
          _: 2
        }, _parent));
        _push(`</li>`);
      });
      _push(`<!--]--></ul></div></div></div></div></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/replace/index.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-3d1374d1"]]);

export { index as default };
//# sourceMappingURL=index-COjs7epn.mjs.map
