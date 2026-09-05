import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, w as withModifiers, d as withDirectives, v as vModelText, e as createCommentVNode, t as toDisplayString, f as createTextVNode, r as reactive, g as ref, h as useRouter, i as openBlock } from "./admin-DFq5Fams.js";
import { I as IconCircuitBattery } from "./IconCircuitBattery-HrYLF5gz.js";
import { c as createVueComponent } from "./createVueComponent-S6BqwvDO.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowRight = createVueComponent("outline", "arrow-right", "ArrowRight", [["path", { "d": "M5 12l14 0", "key": "svg-0" }], ["path", { "d": "M13 18l6 -6", "key": "svg-1" }], ["path", { "d": "M13 6l6 6", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconLock = createVueComponent("outline", "lock", "Lock", [["path", { "d": "M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6", "key": "svg-0" }], ["path", { "d": "M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0", "key": "svg-1" }], ["path", { "d": "M8 11v-4a4 4 0 1 1 8 0v4", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconShieldLock = createVueComponent("outline", "shield-lock", "ShieldLock", [["path", { "d": "M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3", "key": "svg-0" }], ["path", { "d": "M11 11a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "key": "svg-1" }], ["path", { "d": "M12 12l0 2.5", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconUser = createVueComponent("outline", "user", "User", [["path", { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0", "key": "svg-0" }], ["path", { "d": "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2", "key": "svg-1" }]]);
const _hoisted_1 = { class: "relative flex min-h-screen items-center justify-center overflow-hidden bg-ink p-6" };
const _hoisted_2 = { class: "relative w-full max-w-md" };
const _hoisted_3 = { class: "mb-8 flex items-center justify-center gap-3" };
const _hoisted_4 = { class: "flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 shadow-glow" };
const _hoisted_5 = { class: "rounded-3xl bg-white p-8 shadow-lift" };
const _hoisted_6 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-4 transition-all focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_7 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-4 transition-all focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_8 = { class: "flex gap-3" };
const _hoisted_9 = { class: "flex flex-1 items-center rounded-xl border border-line bg-surface/50 px-4 transition-all focus-within:border-brand-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_10 = ["src"];
const _hoisted_11 = {
  key: 0,
  class: "rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
};
const _hoisted_12 = ["disabled"];
const _sfc_main = {
  __name: "LoginPage",
  setup(__props) {
    const router = useRouter();
    const form = reactive({ username: "", password: "", captcha: "" });
    const captchaKey = ref("");
    const captchaImg = ref("");
    const error = ref("");
    const loading = ref(false);
    async function parseJson(res, url) {
      const text = await res.text();
      try {
        return JSON.parse(text.replace(/^\uFEFF/, ""));
      } catch (e) {
        throw new Error(`[${url}] HTTP ${res.status}，响应不是JSON，内容开头: ${text.slice(0, 200)}`);
      }
    }
    async function loadCaptcha() {
      try {
        const r = await fetch("/portal/admin/login/captcha", { cache: "no-store" });
        const j = await parseJson(r, "/admin/login/captcha");
        if (j.code === 0) {
          captchaKey.value = j.data.key;
          captchaImg.value = "data:image/png;base64," + j.data.img;
        }
      } catch {
      }
    }
    async function login() {
      var _a;
      error.value = "";
      loading.value = true;
      try {
        const r = await fetch("/portal/admin/login/doLogin", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            username: form.username,
            password: form.password,
            captcha: form.captcha,
            key: captchaKey.value
          })
        });
        const j = await parseJson(r, "/admin/login/doLogin");
        if (j.code === 0 && j.data) {
          localStorage.setItem("admin_token", j.data.token);
          localStorage.setItem("admin_name", ((_a = j.data.userInfo) == null ? void 0 : _a.userName) || "管理员");
          router.push("/dashboard");
        } else {
          error.value = j.msg || "登录失败";
          loadCaptcha();
          form.captcha = "";
        }
      } catch (err) {
        error.value = "网络异常: " + (err && err.message ? err.message : String(err));
      }
      loading.value = false;
    }
    onMounted(loadCaptcha);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        _cache[9] || (_cache[9] = createBaseVNode("div", { class: "absolute inset-0 bg-grid opacity-30" }, null, -1)),
        _cache[10] || (_cache[10] = createBaseVNode("div", {
          class: "absolute inset-0",
          style: { "background": "radial-gradient(50% 70% at 20% 15%, rgb(59 99 255 / 0.35) 0%, transparent 60%), radial-gradient(45% 65% at 85% 85%, rgb(14 165 233 / 0.22) 0%, transparent 55%)" }
        }, null, -1)),
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createBaseVNode("span", _hoisted_4, [
              createVNode(unref(IconCircuitBattery), {
                size: 24,
                stroke: "1.8",
                class: "text-white"
              })
            ]),
            _cache[3] || (_cache[3] = createBaseVNode("div", { class: "leading-none" }, [
              createBaseVNode("p", { class: "text-lg font-bold tracking-tight text-white" }, "元器件供应链"),
              createBaseVNode("p", { class: "mt-1 text-[10px] font-medium tracking-[0.2em] text-white/40" }, "MANAGEMENT CONSOLE")
            ], -1))
          ]),
          createBaseVNode("div", _hoisted_5, [
            _cache[7] || (_cache[7] = createBaseVNode("h1", { class: "text-lg font-bold text-ink" }, "管理后台登录", -1)),
            _cache[8] || (_cache[8] = createBaseVNode("p", { class: "mt-1 text-sm text-ink-soft" }, "请使用管理员账号登录", -1)),
            createBaseVNode("form", {
              onSubmit: withModifiers(login, ["prevent"]),
              class: "mt-7 space-y-5"
            }, [
              createBaseVNode("div", null, [
                _cache[4] || (_cache[4] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "用户名", -1)),
                createBaseVNode("div", _hoisted_6, [
                  createVNode(unref(IconUser), {
                    size: 17,
                    class: "shrink-0 text-ink-faint"
                  }),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.username = $event),
                    type: "text",
                    required: "",
                    placeholder: "请输入用户名",
                    class: "h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                  }, null, 512), [
                    [vModelText, form.username]
                  ])
                ])
              ]),
              createBaseVNode("div", null, [
                _cache[5] || (_cache[5] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "密码", -1)),
                createBaseVNode("div", _hoisted_7, [
                  createVNode(unref(IconLock), {
                    size: 17,
                    class: "shrink-0 text-ink-faint"
                  }),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.password = $event),
                    type: "password",
                    required: "",
                    placeholder: "请输入密码",
                    class: "h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                  }, null, 512), [
                    [vModelText, form.password]
                  ])
                ])
              ]),
              createBaseVNode("div", null, [
                _cache[6] || (_cache[6] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "验证码", -1)),
                createBaseVNode("div", _hoisted_8, [
                  createBaseVNode("div", _hoisted_9, [
                    createVNode(unref(IconShieldLock), {
                      size: 17,
                      class: "shrink-0 text-ink-faint"
                    }),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.captcha = $event),
                      type: "text",
                      required: "",
                      placeholder: "请输入验证码",
                      class: "h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                    }, null, 512), [
                      [vModelText, form.captcha]
                    ])
                  ]),
                  captchaImg.value ? (openBlock(), createElementBlock("img", {
                    key: 0,
                    src: captchaImg.value,
                    onClick: loadCaptcha,
                    title: "点击刷新",
                    class: "h-11 w-28 shrink-0 cursor-pointer rounded-xl border border-line object-contain bg-surface-2"
                  }, null, 8, _hoisted_10)) : createCommentVNode("", true)
                ])
              ]),
              error.value ? (openBlock(), createElementBlock("div", _hoisted_11, toDisplayString(error.value), 1)) : createCommentVNode("", true),
              createBaseVNode("button", {
                type: "submit",
                disabled: loading.value,
                class: "group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-bold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-[0.99] disabled:opacity-60"
              }, [
                createTextVNode(toDisplayString(loading.value ? "登录中..." : "登 录") + " ", 1),
                createVNode(unref(IconArrowRight), {
                  size: 16,
                  class: "transition-transform group-hover:translate-x-0.5"
                })
              ], 8, _hoisted_12)
            ], 32)
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=LoginPage-DcfVSN4j.js.map
