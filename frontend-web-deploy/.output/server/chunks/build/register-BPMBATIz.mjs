import { _ as __nuxt_component_0, s as setInterval } from './AuthShell-D_8DAlP3.mjs';
import { defineComponent, reactive, ref, mergeProps, withCtx, unref, createVNode, withModifiers, withDirectives, vModelText, toDisplayString, isRef, vModelCheckbox, createTextVNode, openBlock, createBlock, createCommentVNode, useSSRContext } from 'vue';
import { ssrRenderComponent, ssrRenderAttr, ssrIncludeBooleanAttr, ssrInterpolate, ssrLooseContain } from 'vue/server-renderer';
import { e as _export_sfc, d as useHead, a as useAuth, u as useRoute, n as navigateTo, l as safeRedirect } from './server.mjs';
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
  __name: "register",
  __ssrInlineRender: true,
  setup(__props) {
    useHead({ title: "\u7528\u6237\u6CE8\u518C - \u7535\u5B50\u5143\u5668\u4EF6\u4E4B\u5BB6" });
    const { register: register2, sendSms, loginByAccount } = useAuth();
    const route = useRoute();
    const form = reactive({ phone: "", code: "", password: "", repassword: "" });
    const loading = ref(false);
    const error = ref("");
    const agree = ref(false);
    const counting = ref(false);
    const seconds = ref(60);
    async function sendCode() {
      if (!form.phone) {
        error.value = "\u8BF7\u5148\u586B\u5199\u624B\u673A\u53F7";
        return;
      }
      error.value = "";
      try {
        await sendSms(form.phone, "reg_sms_code");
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
      if (!form.phone || !form.code || !form.password) {
        error.value = "\u8BF7\u586B\u5199\u5B8C\u6574\u4FE1\u606F";
        return;
      }
      if (form.password !== form.repassword) {
        error.value = "\u4E24\u6B21\u8F93\u5165\u7684\u5BC6\u7801\u4E0D\u4E00\u81F4";
        return;
      }
      if (!agree.value) {
        error.value = "\u8BF7\u5148\u9605\u8BFB\u5E76\u540C\u610F\u7528\u6237\u534F\u8BAE\u548C\u9690\u79C1\u653F\u7B56";
        return;
      }
      loading.value = true;
      try {
        await register2(form.phone, form.password, form.code, "reg_sms_code");
        await loginByAccount(form.phone, form.password);
        await navigateTo(safeRedirect(route.query.redirect));
      } catch (e) {
        error.value = (e == null ? void 0 : e.message) || "\u6CE8\u518C\u5931\u8D25";
      } finally {
        loading.value = false;
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_AuthShell = __nuxt_component_0;
      _push(ssrRenderComponent(_component_AuthShell, mergeProps({ active: "register" }, _attrs), {
        default: withCtx((_, _push2, _parent2, _scopeId) => {
          if (_push2) {
            _push2(`<form class="af-form" data-v-b37fc018${_scopeId}><div class="af-field" data-v-b37fc018${_scopeId}><i class="layui-icon layui-icon-cellphone af-icon" data-v-b37fc018${_scopeId}></i><input${ssrRenderAttr("value", unref(form).phone)} type="text" class="af-input reg_phone" placeholder="\u8BF7\u8F93\u5165\u624B\u673A\u53F7" autocomplete="tel" data-v-b37fc018${_scopeId}></div><div class="af-field" data-v-b37fc018${_scopeId}><i class="layui-icon layui-icon-password af-icon" data-v-b37fc018${_scopeId}></i><input${ssrRenderAttr("value", unref(form).password)} type="password" class="af-input reg_pwd" placeholder="\u8BBE\u7F6E\u767B\u5F55\u5BC6\u7801\uFF086-20\u4F4D\uFF09" autocomplete="new-password" data-v-b37fc018${_scopeId}></div><div class="af-field" data-v-b37fc018${_scopeId}><i class="layui-icon layui-icon-password af-icon" data-v-b37fc018${_scopeId}></i><input${ssrRenderAttr("value", unref(form).repassword)} type="password" class="af-input reg_rpwd1" placeholder="\u8BF7\u518D\u6B21\u8F93\u5165\u5BC6\u7801" autocomplete="new-password" data-v-b37fc018${_scopeId}></div><div class="af-field" data-v-b37fc018${_scopeId}><i class="layui-icon layui-icon-vercode af-icon" data-v-b37fc018${_scopeId}></i><input${ssrRenderAttr("value", unref(form).code)} type="text" class="af-input reg_code" placeholder="\u77ED\u4FE1\u9A8C\u8BC1\u7801" autocomplete="one-time-code" data-v-b37fc018${_scopeId}><button type="button" class="af-code"${ssrIncludeBooleanAttr(unref(counting)) ? " disabled" : ""} data-v-b37fc018${_scopeId}>${ssrInterpolate(unref(counting) ? `${unref(seconds)}s` : "\u83B7\u53D6\u9A8C\u8BC1\u7801")}</button></div><label class="af-agree" data-v-b37fc018${_scopeId}><input${ssrIncludeBooleanAttr(Array.isArray(unref(agree)) ? ssrLooseContain(unref(agree), null) : unref(agree)) ? " checked" : ""} type="checkbox" class="agree" data-v-b37fc018${_scopeId}><span data-v-b37fc018${_scopeId}> \u5DF2\u9605\u8BFB\u5E76\u540C\u610F <a target="_blank" rel="noopener noreferrer" href="/agreement?type=1" data-v-b37fc018${_scopeId}>\u7528\u6237\u534F\u8BAE</a> \u548C <a target="_blank" rel="noopener noreferrer" href="/agreement?type=2" data-v-b37fc018${_scopeId}>\u9690\u79C1\u653F\u7B56</a></span></label>`);
            if (unref(error)) {
              _push2(`<p class="af-error" data-v-b37fc018${_scopeId}>${ssrInterpolate(unref(error))}</p>`);
            } else {
              _push2(`<!---->`);
            }
            _push2(`<button type="submit" class="af-submit reg_btn"${ssrIncludeBooleanAttr(unref(loading)) ? " disabled" : ""} data-v-b37fc018${_scopeId}>${ssrInterpolate(unref(loading) ? "\u6CE8\u518C\u4E2D..." : "\u6CE8 \u518C")}</button></form>`);
          } else {
            return [
              createVNode("form", {
                class: "af-form",
                onSubmit: withModifiers(submit, ["prevent"])
              }, [
                createVNode("div", { class: "af-field" }, [
                  createVNode("i", { class: "layui-icon layui-icon-cellphone af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).phone = $event,
                    type: "text",
                    class: "af-input reg_phone",
                    placeholder: "\u8BF7\u8F93\u5165\u624B\u673A\u53F7",
                    autocomplete: "tel"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [
                      vModelText,
                      unref(form).phone,
                      void 0,
                      { trim: true }
                    ]
                  ])
                ]),
                createVNode("div", { class: "af-field" }, [
                  createVNode("i", { class: "layui-icon layui-icon-password af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).password = $event,
                    type: "password",
                    class: "af-input reg_pwd",
                    placeholder: "\u8BBE\u7F6E\u767B\u5F55\u5BC6\u7801\uFF086-20\u4F4D\uFF09",
                    autocomplete: "new-password"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [vModelText, unref(form).password]
                  ])
                ]),
                createVNode("div", { class: "af-field" }, [
                  createVNode("i", { class: "layui-icon layui-icon-password af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).repassword = $event,
                    type: "password",
                    class: "af-input reg_rpwd1",
                    placeholder: "\u8BF7\u518D\u6B21\u8F93\u5165\u5BC6\u7801",
                    autocomplete: "new-password"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [vModelText, unref(form).repassword]
                  ])
                ]),
                createVNode("div", { class: "af-field" }, [
                  createVNode("i", { class: "layui-icon layui-icon-vercode af-icon" }),
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => unref(form).code = $event,
                    type: "text",
                    class: "af-input reg_code",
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
                ]),
                createVNode("label", { class: "af-agree" }, [
                  withDirectives(createVNode("input", {
                    "onUpdate:modelValue": ($event) => isRef(agree) ? agree.value = $event : null,
                    type: "checkbox",
                    class: "agree"
                  }, null, 8, ["onUpdate:modelValue"]), [
                    [vModelCheckbox, unref(agree)]
                  ]),
                  createVNode("span", null, [
                    createTextVNode(" \u5DF2\u9605\u8BFB\u5E76\u540C\u610F "),
                    createVNode("a", {
                      target: "_blank",
                      rel: "noopener noreferrer",
                      href: "/agreement?type=1"
                    }, "\u7528\u6237\u534F\u8BAE"),
                    createTextVNode(" \u548C "),
                    createVNode("a", {
                      target: "_blank",
                      rel: "noopener noreferrer",
                      href: "/agreement?type=2"
                    }, "\u9690\u79C1\u653F\u7B56")
                  ])
                ]),
                unref(error) ? (openBlock(), createBlock("p", {
                  key: 0,
                  class: "af-error"
                }, toDisplayString(unref(error)), 1)) : createCommentVNode("", true),
                createVNode("button", {
                  type: "submit",
                  class: "af-submit reg_btn",
                  disabled: unref(loading)
                }, toDisplayString(unref(loading) ? "\u6CE8\u518C\u4E2D..." : "\u6CE8 \u518C"), 9, ["disabled"])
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
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("pages/register.vue");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const register = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-b37fc018"]]);

export { register as default };
//# sourceMappingURL=register-BPMBATIz.mjs.map
