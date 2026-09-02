import { c as createVueComponent, m as ref, a as createElementBlock, b as createBaseVNode, i as createVNode, l as createTextVNode, F as Fragment, d as renderList, t as toDisplayString, B as withModifiers, w as withDirectives, O as vModelRadio, n as normalizeClass, p as createCommentVNode, u as unref, P as IconPhone, v as vModelText, e as createBlock, x as useRoute, z as computed, A as useRouter, o as openBlock, _ as _sfc_main$1 } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { I as IconLock } from "./IconLock-DCgdzd5O.js";
import { I as IconShieldCheck } from "./IconShieldCheck-B6vNaeKg.js";
import { I as IconArrowRight } from "./IconArrowRight-BhKjOvbj.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconUserPlus = createVueComponent("outline", "user-plus", "UserPlus", [["path", { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0", "key": "svg-0" }], ["path", { "d": "M16 19h6", "key": "svg-1" }], ["path", { "d": "M19 16v6", "key": "svg-2" }], ["path", { "d": "M6 21v-2a4 4 0 0 1 4 -4h4", "key": "svg-3" }]]);
const _hoisted_1 = { class: "relative flex min-h-[calc(100vh-6.5rem)] overflow-hidden" };
const _hoisted_2 = { class: "relative hidden w-[45%] bg-ink lg:block" };
const _hoisted_3 = { class: "relative flex h-full flex-col justify-between p-12 text-white" };
const _hoisted_4 = { class: "mt-8 space-y-3.5" };
const _hoisted_5 = { class: "flex flex-1 items-center justify-center bg-surface px-6 py-16" };
const _hoisted_6 = { class: "w-full max-w-md" };
const _hoisted_7 = { class: "mb-8 text-center lg:hidden" };
const _hoisted_8 = { class: "mb-7 flex rounded-2xl bg-white p-1 shadow-card ring-1 ring-line" };
const _hoisted_9 = ["onClick"];
const _hoisted_10 = { class: "text-2xl font-bold tracking-tight text-ink" };
const _hoisted_11 = { class: "mt-2 text-sm text-ink-soft" };
const _hoisted_12 = {
  key: 0,
  class: "flex gap-4 text-sm"
};
const _hoisted_13 = { class: "flex cursor-pointer items-center gap-2" };
const _hoisted_14 = { class: "flex cursor-pointer items-center gap-2" };
const _hoisted_15 = { class: "flex items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_16 = { key: 1 };
const _hoisted_17 = { class: "mb-2 block text-sm font-semibold text-ink" };
const _hoisted_18 = { class: "flex items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_19 = ["required"];
const _hoisted_20 = { key: 2 };
const _hoisted_21 = { class: "flex items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_22 = { key: 3 };
const _hoisted_23 = { class: "flex gap-3" };
const _hoisted_24 = { class: "flex flex-1 items-center rounded-xl border border-line bg-white px-4 transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-50" };
const _hoisted_25 = ["disabled"];
const _hoisted_26 = {
  key: 4,
  class: "rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
};
const _hoisted_27 = {
  key: 5,
  class: "rounded-xl border border-success/20 bg-success/5 px-4 py-3 text-sm text-success"
};
const _hoisted_28 = ["disabled"];
const _hoisted_29 = { class: "text-center text-sm text-ink-faint" };
const _sfc_main = {
  __name: "LoginPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const tab = ref(route.query.tab === "reg" ? "reg" : "login");
    const way = ref("account");
    const phone = ref("");
    const password = ref("");
    const password2 = ref("");
    const smsCode = ref("");
    const error = ref("");
    const notice = ref("");
    const loading = ref(false);
    const counting = ref(0);
    const perks = [
      "询价报价实时推送",
      "专属采购顾问服务",
      "历史价格一键对比",
      "批量 BOM 智能匹配"
    ];
    const phoneOk = computed(() => /^1[0-9]{10}$/.test(phone.value.trim()));
    const redirect = computed(() => route.query.redirect || "/user");
    let timer = null;
    function startCount() {
      counting.value = 60;
      clearInterval(timer);
      timer = setInterval(() => {
        counting.value -= 1;
        if (counting.value <= 0) clearInterval(timer);
      }, 1e3);
    }
    async function sendCode(type = "reg_sms_code") {
      if (!phoneOk.value) {
        error.value = "请输入正确的 11 位手机号";
        return;
      }
      if (counting.value > 0) return;
      error.value = "";
      notice.value = "";
      try {
        const d = await api.post("/common/sendMsg", { phone: phone.value.trim(), type });
        notice.value = (d == null ? void 0 : d.msg) || "验证码已发送，请注意查收";
        startCount();
      } catch (e) {
        error.value = e.message;
      }
    }
    async function afterAuth(token) {
      localStorage.setItem("token", token);
      router.push(redirect.value);
    }
    async function loginByAccount() {
      if (!phoneOk.value) {
        error.value = "请输入正确的 11 位手机号";
        return;
      }
      if (!password.value) {
        error.value = "请输入密码";
        return;
      }
      loading.value = true;
      error.value = "";
      notice.value = "";
      try {
        const d = await api.post("/login/loginByAccount", {
          phone: phone.value.trim(),
          password: password.value
        });
        await afterAuth(d.token);
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function loginBySms() {
      if (!phoneOk.value) {
        error.value = "请输入正确的 11 位手机号";
        return;
      }
      if (!smsCode.value) {
        error.value = "请输入验证码";
        return;
      }
      loading.value = true;
      error.value = "";
      notice.value = "";
      try {
        const d = await api.post("/login/loginBySms", {
          phone: phone.value.trim(),
          code: smsCode.value.trim(),
          type: "login_sms_code"
        });
        await afterAuth(d.token);
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function register() {
      if (!phoneOk.value) {
        error.value = "请输入正确的 11 位手机号";
        return;
      }
      if (password.value.length < 6) {
        error.value = "密码至少 6 位";
        return;
      }
      if (password.value !== password2.value) {
        error.value = "两次输入的密码不一致";
        return;
      }
      if (!smsCode.value) {
        error.value = "请输入短信验证码";
        return;
      }
      loading.value = true;
      error.value = "";
      notice.value = "";
      try {
        await api.post("/login/reg", {
          phone: phone.value.trim(),
          password: password.value,
          code: smsCode.value.trim(),
          type: "reg_sms_code"
        });
        const d = await api.post("/login/loginByAccount", {
          phone: phone.value.trim(),
          password: password.value
        });
        await afterAuth(d.token);
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    function submit() {
      if (tab.value === "reg") return register();
      return way.value === "account" ? loginByAccount() : loginBySms();
    }
    function switchTab(t) {
      tab.value = t;
      error.value = "";
      notice.value = "";
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          _cache[12] || (_cache[12] = createBaseVNode("div", { class: "absolute inset-0 bg-grid opacity-30" }, null, -1)),
          _cache[13] || (_cache[13] = createBaseVNode("div", {
            class: "absolute inset-0",
            style: { "background": "radial-gradient(60% 80% at 20% 20%, rgb(59 99 255 / 0.35) 0%, transparent 60%), radial-gradient(50% 70% at 85% 85%, rgb(14 165 233 / 0.25) 0%, transparent 55%)" }
          }, null, -1)),
          createBaseVNode("div", _hoisted_3, [
            createVNode(_sfc_main$1, { dark: "" }),
            createBaseVNode("div", null, [
              _cache[10] || (_cache[10] = createBaseVNode("h2", { class: "text-3xl font-bold leading-tight" }, [
                createTextVNode(" 元器件采购"),
                createBaseVNode("br"),
                createTextVNode("从这里开始 ")
              ], -1)),
              createBaseVNode("ul", _hoisted_4, [
                (openBlock(), createElementBlock(Fragment, null, renderList(perks, (p) => {
                  return createBaseVNode("li", {
                    key: p,
                    class: "flex items-center gap-3 text-sm text-white/70"
                  }, [
                    _cache[9] || (_cache[9] = createBaseVNode("span", { class: "flex h-5 w-5 items-center justify-center rounded-full bg-brand-500/20 text-brand-300" }, [
                      createBaseVNode("span", { class: "h-1.5 w-1.5 rounded-full bg-brand-300" })
                    ], -1)),
                    createTextVNode(" " + toDisplayString(p), 1)
                  ]);
                }), 64))
              ])
            ]),
            _cache[11] || (_cache[11] = createBaseVNode("p", { class: "text-xs text-white/35" }, "© 2026 元器件供应链平台", -1))
          ])
        ]),
        createBaseVNode("div", _hoisted_5, [
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("div", _hoisted_7, [
              createVNode(_sfc_main$1, {
                size: "lg",
                class: "justify-center"
              })
            ]),
            createBaseVNode("div", _hoisted_8, [
              (openBlock(), createElementBlock(Fragment, null, renderList([{ k: "login", l: "登录" }, { k: "reg", l: "注册" }], (t) => {
                return createBaseVNode("button", {
                  key: t.k,
                  class: normalizeClass(["flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all", tab.value === t.k ? "bg-brand-600 text-white shadow-glow" : "text-ink-soft hover:text-ink"]),
                  onClick: ($event) => switchTab(t.k)
                }, toDisplayString(t.l), 11, _hoisted_9);
              }), 64))
            ]),
            createBaseVNode("h1", _hoisted_10, toDisplayString(tab.value === "reg" ? "创建账号" : "欢迎回来"), 1),
            createBaseVNode("p", _hoisted_11, toDisplayString(tab.value === "reg" ? "注册后即可询价、下单与查看报价" : "登录后即可询价、下单与查看报价"), 1),
            createBaseVNode("form", {
              onSubmit: withModifiers(submit, ["prevent"]),
              class: "mt-8 space-y-5"
            }, [
              tab.value === "login" ? (openBlock(), createElementBlock("div", _hoisted_12, [
                createBaseVNode("label", _hoisted_13, [
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => way.value = $event),
                    type: "radio",
                    value: "account",
                    class: "accent-brand-600"
                  }, null, 512), [
                    [vModelRadio, way.value]
                  ]),
                  createBaseVNode("span", {
                    class: normalizeClass(way.value === "account" ? "font-semibold text-ink" : "text-ink-soft")
                  }, "密码登录", 2)
                ]),
                createBaseVNode("label", _hoisted_14, [
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => way.value = $event),
                    type: "radio",
                    value: "sms",
                    class: "accent-brand-600"
                  }, null, 512), [
                    [vModelRadio, way.value]
                  ]),
                  createBaseVNode("span", {
                    class: normalizeClass(way.value === "sms" ? "font-semibold text-ink" : "text-ink-soft")
                  }, "验证码登录", 2)
                ])
              ])) : createCommentVNode("", true),
              createBaseVNode("div", null, [
                _cache[14] || (_cache[14] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "手机号", -1)),
                createBaseVNode("div", _hoisted_15, [
                  createVNode(unref(IconPhone), {
                    size: 17,
                    class: "shrink-0 text-ink-faint"
                  }),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => phone.value = $event),
                    type: "tel",
                    required: "",
                    inputmode: "numeric",
                    maxlength: "11",
                    placeholder: "请输入手机号",
                    class: "h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                  }, null, 512), [
                    [vModelText, phone.value]
                  ])
                ])
              ]),
              tab.value === "reg" || way.value === "account" ? (openBlock(), createElementBlock("div", _hoisted_16, [
                createBaseVNode("label", _hoisted_17, toDisplayString(tab.value === "reg" ? "设置密码" : "密码"), 1),
                createBaseVNode("div", _hoisted_18, [
                  createVNode(unref(IconLock), {
                    size: 17,
                    class: "shrink-0 text-ink-faint"
                  }),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => password.value = $event),
                    type: "password",
                    required: tab.value === "reg" || way.value === "account",
                    minlength: "6",
                    placeholder: "请输入密码（至少 6 位）",
                    class: "h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                  }, null, 8, _hoisted_19), [
                    [vModelText, password.value]
                  ])
                ])
              ])) : createCommentVNode("", true),
              tab.value === "reg" ? (openBlock(), createElementBlock("div", _hoisted_20, [
                _cache[15] || (_cache[15] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "确认密码", -1)),
                createBaseVNode("div", _hoisted_21, [
                  createVNode(unref(IconLock), {
                    size: 17,
                    class: "shrink-0 text-ink-faint"
                  }),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => password2.value = $event),
                    type: "password",
                    required: "",
                    placeholder: "请再次输入密码",
                    class: "h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                  }, null, 512), [
                    [vModelText, password2.value]
                  ])
                ])
              ])) : createCommentVNode("", true),
              tab.value === "reg" || way.value === "sms" ? (openBlock(), createElementBlock("div", _hoisted_22, [
                _cache[16] || (_cache[16] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "短信验证码", -1)),
                createBaseVNode("div", _hoisted_23, [
                  createBaseVNode("div", _hoisted_24, [
                    createVNode(unref(IconShieldCheck), {
                      size: 17,
                      class: "shrink-0 text-ink-faint"
                    }),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => smsCode.value = $event),
                      inputmode: "numeric",
                      maxlength: "6",
                      placeholder: "请输入验证码",
                      class: "h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                    }, null, 512), [
                      [vModelText, smsCode.value]
                    ])
                  ]),
                  createBaseVNode("button", {
                    type: "button",
                    disabled: counting.value > 0,
                    onClick: _cache[6] || (_cache[6] = ($event) => sendCode(tab.value === "reg" ? "reg_sms_code" : "login_sms_code")),
                    class: "h-12 shrink-0 rounded-xl border border-brand-300 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-line disabled:text-ink-faint"
                  }, toDisplayString(counting.value > 0 ? `${counting.value}s` : "获取验证码"), 9, _hoisted_25)
                ])
              ])) : createCommentVNode("", true),
              error.value ? (openBlock(), createElementBlock("div", _hoisted_26, toDisplayString(error.value), 1)) : createCommentVNode("", true),
              notice.value && !error.value ? (openBlock(), createElementBlock("div", _hoisted_27, toDisplayString(notice.value), 1)) : createCommentVNode("", true),
              createBaseVNode("button", {
                type: "submit",
                disabled: loading.value,
                class: "group flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-bold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-[0.99] disabled:opacity-60"
              }, [
                tab.value === "reg" ? (openBlock(), createBlock(unref(IconUserPlus), {
                  key: 0,
                  size: 16
                })) : createCommentVNode("", true),
                createTextVNode(" " + toDisplayString(loading.value ? "处理中..." : tab.value === "reg" ? "注 册" : "登 录") + " ", 1),
                !loading.value ? (openBlock(), createBlock(unref(IconArrowRight), {
                  key: 1,
                  size: 16,
                  class: "transition-transform group-hover:translate-x-0.5"
                })) : createCommentVNode("", true)
              ], 8, _hoisted_28),
              createBaseVNode("p", _hoisted_29, [
                tab.value === "reg" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                  _cache[17] || (_cache[17] = createTextVNode(" 已有账号？ ", -1)),
                  createBaseVNode("span", {
                    class: "cursor-pointer font-semibold text-brand-600 hover:text-brand-700",
                    onClick: _cache[7] || (_cache[7] = ($event) => switchTab("login"))
                  }, "立即登录")
                ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                  _cache[18] || (_cache[18] = createTextVNode(" 还没有账号？ ", -1)),
                  createBaseVNode("span", {
                    class: "cursor-pointer font-semibold text-brand-600 hover:text-brand-700",
                    onClick: _cache[8] || (_cache[8] = ($event) => switchTab("reg"))
                  }, "免费注册")
                ], 64))
              ])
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
//# sourceMappingURL=LoginPage-RhqcOj1J.js.map
