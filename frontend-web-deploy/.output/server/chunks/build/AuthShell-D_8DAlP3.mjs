import { defineComponent, computed, mergeProps, unref, withCtx, createTextVNode, useSSRContext } from 'vue';
import { e as _export_sfc, u as useRoute, _ as __nuxt_component_0$1 } from './server.mjs';
import { ssrRenderAttrs, ssrRenderAttr, ssrInterpolate, ssrRenderComponent, ssrRenderSlot } from 'vue/server-renderer';
import { u as useSite } from './useSite-hHssm-K2.mjs';

const intervalError = "[nuxt] `setInterval` should not be used on the server. Consider wrapping it with an `onNuxtReady`, `onBeforeMount` or `onMounted` lifecycle hook, or ensure you only call it in the browser by checking `false`.";
const setInterval = (() => {
  console.error(intervalError);
});
const logo = "/statics/home/default/image/logo.png";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "AuthShell",
  __ssrInlineRender: true,
  props: {
    active: {}
  },
  setup(__props) {
    const route = useRoute();
    const redirectQuery = computed(() => {
      const r = route.query.redirect;
      return r ? `?redirect=${encodeURIComponent(String(r))}` : "";
    });
    const { conf } = useSite();
    const brandTitle = computed(() => {
      var _a, _b;
      return ((_a = conf.value) == null ? void 0 : _a.title) || ((_b = conf.value) == null ? void 0 : _b.name) || "\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6";
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_NuxtLink = __nuxt_component_0$1;
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "auth" }, _attrs))} data-v-643f7a60><aside class="auth-brand" data-v-643f7a60><div class="auth-brand-bg" data-v-643f7a60></div><div class="auth-brand-inner" data-v-643f7a60><div class="auth-logo" data-v-643f7a60><img${ssrRenderAttr("src", logo)} alt="\u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" data-v-643f7a60></div><h2 class="auth-title" data-v-643f7a60>${ssrInterpolate(unref(brandTitle))}</h2><p class="auth-slogan" data-v-643f7a60>\u4E13\u6CE8\u8FDE\u63A5\u5668\u73B0\u8D27\u4F9B\u5E94 \xB7 \u4E00\u7AD9\u5F0F\u7535\u5B50\u5143\u5668\u4EF6\u91C7\u8D2D\u5E73\u53F0</p><ul class="auth-feats" data-v-643f7a60><li data-v-643f7a60><i class="layui-icon layui-icon-ok-circle" data-v-643f7a60></i><span data-v-643f7a60>\u54C1\u79CD\u9F50\u5168\uFF0C\u8D2D\u7269\u8F7B\u677E</span></li><li data-v-643f7a60><i class="layui-icon layui-icon-ok-circle" data-v-643f7a60></i><span data-v-643f7a60>\u591A\u4ED3\u76F4\u53D1\uFF0C\u6781\u901F\u914D\u9001</span></li><li data-v-643f7a60><i class="layui-icon layui-icon-ok-circle" data-v-643f7a60></i><span data-v-643f7a60>\u6B63\u54C1\u884C\u8D27\uFF0C\u7CBE\u81F4\u670D\u52A1</span></li><li data-v-643f7a60><i class="layui-icon layui-icon-ok-circle" data-v-643f7a60></i><span data-v-643f7a60>\u5929\u5929\u4F4E\u4EF7\uFF0C\u7545\u9009\u65E0\u5FE7</span></li></ul></div><div class="auth-brand-foot" data-v-643f7a60>\xA9 2026 ${ssrInterpolate(unref(brandTitle))} \xB7 \u7248\u6743\u6240\u6709</div></aside><main class="auth-main" data-v-643f7a60><div class="auth-card" data-v-643f7a60><div class="auth-tabs" data-v-643f7a60>`);
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: `/login${unref(redirectQuery)}`,
        class: ["auth-tab", { on: __props.active === "login" }]
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u767B\u5F55`);
          } else {
            return [
              createTextVNode("\u767B\u5F55")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(ssrRenderComponent(_component_NuxtLink, {
        to: `/register${unref(redirectQuery)}`,
        class: ["auth-tab", { on: __props.active === "register" }]
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`\u6CE8\u518C`);
          } else {
            return [
              createTextVNode("\u6CE8\u518C")
            ];
          }
        }),
        _: 1
      }, _parent));
      _push(`</div><div class="auth-body" data-v-643f7a60>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div></div><div class="auth-foot" data-v-643f7a60>Copyright \xA9 2026. \u672C\u5546\u57CE\u7531 ${ssrInterpolate(unref(brandTitle))} \u9A71\u52A8</div></main></div>`);
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("components/AuthShell.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const __nuxt_component_0 = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-643f7a60"]]);

export { __nuxt_component_0 as _, setInterval as s };
//# sourceMappingURL=AuthShell-D_8DAlP3.mjs.map
