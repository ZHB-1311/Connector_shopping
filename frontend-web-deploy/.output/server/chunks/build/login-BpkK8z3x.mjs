import { _ as __nuxt_component_0, s as setInterval } from './AuthShell-D_8DAlP3.mjs';
import { e as _export_sfc, d as useHead, u as useRoute, a as useAuth, _ as __nuxt_component_0$1, n as navigateTo, l as safeRedirect } from './server.mjs';
import { defineComponent, ref, reactive, mergeProps, withCtx, unref, createTextVNode, createVNode, withModifiers, withDirectives, vModelText, openBlock, createBlock, toDisplayString, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrInterpolate } from 'vue/server-renderer';
import './useSite-hHssm-K2.mjs';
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
  __name: "login",
  __ssrInlineRender: true,
  setup(__props) {
    useHead({ title: "\u7528\u6237\u767B\u5F55 - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const route = useRoute();
    const { loginByAccount, loginBySms, sendSms, fetchUser } = useAuth();
    const mode = ref("account");
    const form = reactive({ phone: "", password: "", code: "" });
    const loading = ref(false);
    const error = ref("");
    const counting = ref(false);
    const seconds = ref(60);
    function toggleMode() {
      mode.value = mode.value === "account" ? "sms" : "account";
      error.value = "";
    }
    async function sendCode() {
      if (!form.phone) {
        error.value = "\u8BF7\u5148\u586B\u5199\u624B\u673A\u53F7";
        return;
      }
      error.value = "";
      try {
        await sendSms(form.phone, "login_sms_code");
        counting.value = true;
        seconds.value = 60;
        const t = setInterval(() => {
          seconds.value--;
          if (seconds.value <= 0) {
            clearInterval(t);
            counting.value = false;
          }
        }, 1e3);
      } catch (e) {
        error.value = (e == null ? void 0 : e.message) || "\u9A8C\u8BC1\u7801\u53D1\u9001\u5931\u8D25";
      }
    }
    async function submit() {
      error.value = "";
      loading.value = true;
      try {
        if (mode.value === "account") {
          if (!form.phone || !form.password) throw new Error("\u8BF7\u586B\u5199\u5B8C\u6574\u4FE1\u606F");
          await loginByAccount(form.phone, form.password);
        } else {
          if (!form.phone || !form.code) throw new Error("\u8BF7\u586B\u5199\u5B8C\u6574\u4FE1\u606F");
          await loginBySms(form.phone, form.code, "login_sms_code");
        }
        await fetchUser(true);
        await navigateTo(safeRedirect(route.query.redirect));
      } catch (e) {
        error.value = (e == null ? void 0 : e.message) || "\u767B\u5F55\u5931\u8D25";
      } finally {
        loading.value = false;
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_AuthShell = __nuxt_component_0;
      const _component_NuxtLink = __nuxt_component_0$1;
      _push(ssrRenderComponent(_component_AuthShell, mergeProps({ active: "login" }, _attrs), {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<form class="af-form" data-v-a3d01ac3${_scopeId}><div class="af-field" data-v-a3d01ac3${_scopeId}><i class="layui-icon layui-icon-username af-icon" data-v-a3d01ac3${_scopeId}></i><input${ssrRenderAttr("value", unref(form).phone)} type="text" class="af-input login_phone" placeholder="\u624B\u673A\u53F7 / \u7528\u6237\u540D / \u90AE\u7BB1" autocomplete="username" data-v-a3d01ac3${_scopeId}></div>`);
            if (unref(mode) === "account") {
              _push2(`<div class="af-field" data-v-a3d01ac3${_scopeId}><i class="layui-icon layui-icon-password af-icon" data-v-a3d01ac3${_scopeId}></i><input${ssrRenderAttr("value", unref(form).password)} type="password" class="af-input login_pwd" placeholder="\u8BF7\u8F93\u5165\u5BC6\u7801" autocomplete="current-password" data-v-a3d01ac3${_scopeId}></div>`);
            } else {
              _push2(`<div class="af-field" data-v-a3d01ac3${_scopeId}><i class="layui-icon layui-icon-vercode af-icon" data-v-a3d01ac3${_scopeId}></i><input${ssrRenderAttr("value", unref(form).code)} type="text" class="af-input login_code" placeholder="\u77ED\u4FE1\u9A8C\u8BC1\u7801" autocomplete="one-time-code" data-v-a3d01ac3${_scopeId}><button type="button" class="af-code"${ssrIncludeBooleanAttr(unref(counting)) ? " disabled" : ""} data-v-a3d01ac3${_scopeId}>${ssrInterpolate(unref(counting) ? `${unref(seconds)}s` : "\u83B7\u53D6\u9A8C\u8BC1\u7801")}</button></div>`);
            }
            if (unref(error)) {
              _push2(`<p class="af-error" data-v-a3d01ac3${_scopeId}>${ssrInterpolate(unref(error))}</p>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`<button type="submit" class="af-submit login_btn"${ssrIncludeBooleanAttr(unref(loading)) ? " disabled" : ""} data-v-a3d01ac3${_scopeId}>${ssrInterpolate(unref(loading) ? "\u767B\u5F55\u4E2D..." : "\u767B \u5F55")}</button><div class="af-links" data-v-a3d01ac3${_scopeId}>`);
            _push2(ssrRenderComponent(_component_NuxtLink, { to: "/login" }, {
              default: withCtx((_2, _push3, _parent3, _scopeId2) => {
                if (_push3) {
                  _push3(`\u5FD8\u8BB0\u5BC6\u7801\uFF1F`);
                } else {
                  return [
                    createTextVNode("\u5FD8\u8BB0\u5BC6\u7801\uFF1F")
                  ];
                }
              }),
              _: 1
            }, _parent2, _scopeId));
            _push2(`<a href="javascript:;" data-v-a3d01ac3${_scopeId}>${ssrInterpolate(unref(mode) === "account" ? "\u514D\u5BC6\u7801\u767B\u5F55" : "\u5BC6\u7801\u767B\u5F55")}</a></div></form>`);
          } else {
            return [
              createVNode("form", {
                class: "af-form",
                onSubmit: withModifiers(submit, ["prevent"])
              }, [
                createVNode("div", { class: "af-field" }, [
                  createVNode("i", { class: "layui-icon layui-icon-username af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).phone = $event,
                    type: "text",
                    class: "af-input login_phone",
                    placeholder: "\u624B\u673A\u53F7 / \u7528\u6237\u540D / \u90AE\u7BB1",
                    autocomplete: "username"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [
                      vModelText,
                      unref(form).phone,
                      void 0,
                      { trim: true }
                    ]
                  ])
                ]),
                unref(mode) === "account" ? (openBlock(), createBlock("div", {
                  key: 0,
                  class: "af-field"
                }, [
                  createVNode("i", { class: "layui-icon layui-icon-password af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).password = $event,
                    type: "password",
                    class: "af-input login_pwd",
                    placeholder: "\u8BF7\u8F93\u5165\u5BC6\u7801",
                    autocomplete: "current-password"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [vModelText, unref(form).password]
                  ])
                ])) : (openBlock(), createBlock("div", {
                  key: 1,
                  class: "af-field"
                }, [
                  createVNode("i", { class: "layui-icon layui-icon-vercode af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).code = $event,
                    type: "text",
                    class: "af-input login_code",
                    placeholder: "\u77ED\u4FE1\u9A8C\u8BC1\u7801",
                    autocomplete: "one-time-code"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [
                      vModelText,
                      unref(form).code,
                      void 0,
                      { trim: true }
                    ]
                  ]),
                  createVNode("button", {
                    type: "button",
                    class: "af-code",
                    disabled: unref(counting),
                    onClick: sendCode
                  }, toDisplayString(unref(counting) ? `${unref(seconds)}s` : "\u83B7\u53D6\u9A8C\u8BC1\u7801"), 9, ["disabled"])
                ])),
                unref(error) ? (openBlock(), createBlock("p", {
                  key: 2,
                  class: "af-error"
                }, toDisplayString(unref(error)), 1)) : createCommentVNode("", true),
                createVNode("button", {
                  type: "submit",
                  class: "af-submit login_btn",
                  disabled: unref(loading)
                }, toDisplayString(unref(loading) ? "\u767B\u5F55\u4E2D..." : "\u767B \u5F55"), 9, ["disabled"]),
                createVNode("div", { class: "af-links" }, [
                  createVNode(_component_NuxtLink, { to: "/login" }, {
                    default: withCtx(() => [
                      createTextVNode("\u5FD8\u8BB0\u5BC6\u7801\uFF1F")
                    ]),
                    _: 1
                  }),
                  createVNode("a", {
                    href: "javascript:;",
                    onClick: toggleMode
                  }, toDisplayString(unref(mode) === "account" ? "\u514D\u5BC6\u7801\u767B\u5F55" : "\u5BC6\u7801\u767B\u5F55"), 1)
                ])
              ], 32)
            ];
          }
        }),
        _: 1
      }, _parent));
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/login.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const login = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-a3d01ac3"]]);

export { login as default };
//# sourceMappingURL=login-BpkK8z3x.mjs.map
