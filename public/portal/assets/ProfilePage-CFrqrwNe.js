import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, l as createTextVNode, u as unref, e as createBlock, H as IconUser, w as withDirectives, v as vModelText, m as ref, A as useRouter, o as openBlock } from "./index-E7JgOb0l.js";
import { i as userApi, j as uploadFile } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconCamera } from "./IconCamera-PWm_krAh.js";
import { I as IconLock } from "./IconLock-DCgdzd5O.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_3 = {
  key: 1,
  class: "grid gap-6 lg:grid-cols-2"
};
const _hoisted_4 = {
  key: 0,
  class: "lg:col-span-2 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_5 = { class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8" };
const _hoisted_6 = { class: "mt-6 flex items-center gap-5" };
const _hoisted_7 = { class: "relative" };
const _hoisted_8 = { class: "flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-surface-2 text-ink-faint ring-1 ring-line" };
const _hoisted_9 = ["src"];
const _hoisted_10 = ["disabled"];
const _hoisted_11 = { class: "text-sm text-ink-soft" };
const _hoisted_12 = {
  key: 0,
  class: "mt-1 text-brand-600"
};
const _hoisted_13 = { class: "mt-6 space-y-5" };
const _hoisted_14 = { class: "block" };
const _hoisted_15 = { class: "block" };
const _hoisted_16 = ["value"];
const _hoisted_17 = ["disabled"];
const _hoisted_18 = {
  class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8",
  style: { "transition-delay": "80ms" }
};
const _hoisted_19 = { class: "mt-6 space-y-5" };
const _hoisted_20 = { class: "block" };
const _hoisted_21 = { class: "relative" };
const _hoisted_22 = { class: "block" };
const _hoisted_23 = { class: "relative" };
const _hoisted_24 = { class: "block" };
const _hoisted_25 = { class: "relative" };
const _hoisted_26 = ["disabled"];
const _sfc_main = {
  __name: "ProfilePage",
  setup(__props) {
    const router = useRouter();
    const info = ref({});
    const loading = ref(true);
    const error = ref("");
    const form = ref({ nickname: "", avatar: "" });
    const savingInfo = ref(false);
    const uploading = ref(false);
    const fileInput = ref(null);
    const pwd = ref({ old_pwd: "", new_pwd: "", re_pwd: "" });
    const savingPwd = ref(false);
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      const path = router.currentRoute.value.fullPath;
      router.push(`/login?redirect=${encodeURIComponent(path)}`);
      return false;
    }
    async function load() {
      loading.value = true;
      try {
        const d = await userApi.info();
        info.value = d.userInfo || {};
        form.value.nickname = info.value.nickname || "";
        form.value.avatar = info.value.avatar || "";
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/profile");
          return;
        }
        error.value = e.message;
      }
      loading.value = false;
    }
    function pickFile() {
      var _a;
      (_a = fileInput.value) == null ? void 0 : _a.click();
    }
    async function onFileChange(e) {
      var _a;
      const file = (_a = e.target.files) == null ? void 0 : _a[0];
      if (!file) return;
      uploading.value = true;
      error.value = "";
      try {
        form.value.avatar = await uploadFile(file);
      } catch (err) {
        error.value = err.message;
      }
      uploading.value = false;
      e.target.value = "";
    }
    async function saveInfo() {
      if (!form.value.nickname.trim()) return error.value = "昵称不能为空";
      if (form.value.nickname.length < 2 || form.value.nickname.length > 16) {
        return error.value = "昵称需为 2~16 个字符";
      }
      if (!form.value.avatar) return error.value = "头像不能为空";
      error.value = "";
      savingInfo.value = true;
      try {
        await userApi.update({ nickname: form.value.nickname, avatar: form.value.avatar });
        alert("资料已更新");
        await load();
      } catch (e) {
        error.value = e.message;
      }
      savingInfo.value = false;
    }
    async function savePwd() {
      if (!pwd.value.old_pwd) return error.value = "请输入旧密码";
      if (!pwd.value.new_pwd) return error.value = "请输入新密码";
      if (pwd.value.new_pwd !== pwd.value.re_pwd) return error.value = "两次输入的新密码不一致";
      error.value = "";
      savingPwd.value = true;
      try {
        await userApi.changePassword({
          old_pwd: pwd.value.old_pwd,
          new_pwd: pwd.value.new_pwd,
          re_pwd: pwd.value.re_pwd
        });
        alert("密码修改成功，请牢记新密码");
        pwd.value = { old_pwd: "", new_pwd: "", re_pwd: "" };
      } catch (e) {
        error.value = e.message;
      }
      savingPwd.value = false;
    }
    useReveal();
    onMounted(() => {
      if (ensureLogin()) load();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "个人资料",
          desc: "维护账户基础信息与登录密码",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "个人资料" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_2, "加载中…")) : (openBlock(), createElementBlock("div", _hoisted_3, [
            error.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(error.value), 1)) : createCommentVNode("", true),
            createBaseVNode("section", _hoisted_5, [
              _cache[7] || (_cache[7] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                createTextVNode(" 基础资料 ")
              ], -1)),
              createBaseVNode("div", _hoisted_6, [
                createBaseVNode("div", _hoisted_7, [
                  createBaseVNode("div", _hoisted_8, [
                    form.value.avatar ? (openBlock(), createElementBlock("img", {
                      key: 0,
                      src: unref(imgUrl)(form.value.avatar),
                      class: "h-full w-full object-cover",
                      alt: "头像"
                    }, null, 8, _hoisted_9)) : (openBlock(), createBlock(unref(IconUser), {
                      key: 1,
                      size: 32
                    }))
                  ]),
                  createBaseVNode("button", {
                    class: "absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-white shadow-glow transition-colors hover:bg-brand-500",
                    disabled: uploading.value,
                    "aria-label": "上传头像",
                    onClick: pickFile
                  }, [
                    createVNode(unref(IconCamera), { size: 14 })
                  ], 8, _hoisted_10),
                  createBaseVNode("input", {
                    ref_key: "fileInput",
                    ref: fileInput,
                    type: "file",
                    accept: "image/*",
                    class: "hidden",
                    onChange: onFileChange
                  }, null, 544)
                ]),
                createBaseVNode("div", _hoisted_11, [
                  _cache[4] || (_cache[4] = createBaseVNode("p", null, "支持 JPG / PNG，点击左下角按钮上传", -1)),
                  uploading.value ? (openBlock(), createElementBlock("p", _hoisted_12, "上传中…")) : createCommentVNode("", true)
                ])
              ]),
              createBaseVNode("div", _hoisted_13, [
                createBaseVNode("label", _hoisted_14, [
                  _cache[5] || (_cache[5] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "昵称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.nickname = $event),
                    maxlength: "16",
                    placeholder: "2~16 个字符",
                    class: "w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.nickname]
                  ])
                ]),
                createBaseVNode("label", _hoisted_15, [
                  _cache[6] || (_cache[6] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "手机号", -1)),
                  createBaseVNode("input", {
                    value: info.value.phone || "",
                    disabled: "",
                    class: "w-full cursor-not-allowed rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-sm text-ink-faint"
                  }, null, 8, _hoisted_16)
                ]),
                createBaseVNode("button", {
                  class: "w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50",
                  disabled: savingInfo.value,
                  onClick: saveInfo
                }, toDisplayString(savingInfo.value ? "保存中…" : "保存资料"), 9, _hoisted_17)
              ])
            ]),
            createBaseVNode("section", _hoisted_18, [
              _cache[11] || (_cache[11] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                createTextVNode(" 修改密码 ")
              ], -1)),
              createBaseVNode("div", _hoisted_19, [
                createBaseVNode("label", _hoisted_20, [
                  _cache[8] || (_cache[8] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "旧密码", -1)),
                  createBaseVNode("div", _hoisted_21, [
                    createVNode(unref(IconLock), {
                      size: 16,
                      class: "absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                    }),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => pwd.value.old_pwd = $event),
                      type: "password",
                      placeholder: "请输入当前密码",
                      class: "w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                    }, null, 512), [
                      [vModelText, pwd.value.old_pwd]
                    ])
                  ])
                ]),
                createBaseVNode("label", _hoisted_22, [
                  _cache[9] || (_cache[9] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "新密码", -1)),
                  createBaseVNode("div", _hoisted_23, [
                    createVNode(unref(IconLock), {
                      size: 16,
                      class: "absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                    }),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => pwd.value.new_pwd = $event),
                      type: "password",
                      placeholder: "请输入新密码",
                      class: "w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                    }, null, 512), [
                      [vModelText, pwd.value.new_pwd]
                    ])
                  ])
                ]),
                createBaseVNode("label", _hoisted_24, [
                  _cache[10] || (_cache[10] = createBaseVNode("span", { class: "mb-1.5 block text-sm text-ink-soft" }, "确认新密码", -1)),
                  createBaseVNode("div", _hoisted_25, [
                    createVNode(unref(IconLock), {
                      size: 16,
                      class: "absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                    }),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => pwd.value.re_pwd = $event),
                      type: "password",
                      placeholder: "请再次输入新密码",
                      class: "w-full rounded-xl border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors focus:border-brand-400"
                    }, null, 512), [
                      [vModelText, pwd.value.re_pwd]
                    ])
                  ])
                ]),
                createBaseVNode("button", {
                  class: "w-full rounded-xl border border-brand-300 bg-white py-3 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 disabled:opacity-50",
                  disabled: savingPwd.value,
                  onClick: savePwd
                }, toDisplayString(savingPwd.value ? "提交中…" : "修改密码"), 9, _hoisted_26)
              ])
            ])
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=ProfilePage-CFrqrwNe.js.map
