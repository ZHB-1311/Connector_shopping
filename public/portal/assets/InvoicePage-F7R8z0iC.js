import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, F as Fragment, d as renderList, u as unref, l as createTextVNode, t as toDisplayString, p as createCommentVNode, B as withModifiers, J as IconX, w as withDirectives, v as vModelText, m as ref, A as useRouter, o as openBlock, n as normalizeClass } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconPlus } from "./IconPlus-B9nmGQLG.js";
import { I as IconReceipt } from "./IconReceipt-Uobm0Wka.js";
import { I as IconPencil } from "./IconPencil-W3D-wW3o.js";
import { I as IconTrash } from "./IconTrash-Byu5VOGl.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mb-6 flex flex-wrap items-center justify-between gap-3" };
const _hoisted_3 = { class: "flex gap-2" };
const _hoisted_4 = ["onClick"];
const _hoisted_5 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_6 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_7 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_8 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_9 = {
  key: 3,
  class: "overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line"
};
const _hoisted_10 = { class: "overflow-x-auto" };
const _hoisted_11 = { class: "w-full text-sm" };
const _hoisted_12 = { class: "divide-y divide-line" };
const _hoisted_13 = { class: "px-5 py-4 font-semibold text-ink" };
const _hoisted_14 = { class: "px-5 py-4 text-ink-soft" };
const _hoisted_15 = { class: "px-5 py-4 text-ink-soft" };
const _hoisted_16 = { class: "px-5 py-4 text-ink-faint" };
const _hoisted_17 = { class: "px-5 py-4" };
const _hoisted_18 = { class: "flex justify-end gap-2" };
const _hoisted_19 = ["onClick"];
const _hoisted_20 = ["onClick"];
const _hoisted_21 = { class: "w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl" };
const _hoisted_22 = { class: "mb-5 flex items-center justify-between" };
const _hoisted_23 = { class: "text-lg font-bold text-ink" };
const _hoisted_24 = {
  key: 0,
  class: "mb-4 flex gap-3"
};
const _hoisted_25 = ["onClick"];
const _hoisted_26 = {
  key: 1,
  class: "mb-4"
};
const _hoisted_27 = ["readonly"];
const _hoisted_28 = {
  key: 2,
  class: "mb-4"
};
const _hoisted_29 = {
  key: 3,
  class: "grid grid-cols-2 gap-4"
};
const _hoisted_30 = { class: "mb-4" };
const _hoisted_31 = { class: "mb-4" };
const _hoisted_32 = {
  key: 4,
  class: "grid grid-cols-2 gap-4"
};
const _hoisted_33 = { class: "mb-4" };
const _hoisted_34 = { class: "mb-4" };
const _hoisted_35 = { class: "mb-4" };
const _hoisted_36 = {
  key: 5,
  class: "mb-4 rounded-lg bg-danger/5 px-3 py-2 text-xs text-danger"
};
const _hoisted_37 = { class: "flex justify-end gap-3" };
const _hoisted_38 = ["disabled"];
const _sfc_main = {
  __name: "InvoicePage",
  setup(__props) {
    const router = useRouter();
    const type = ref(1);
    const list = ref([]);
    const total = ref(0);
    const loading = ref(true);
    const error = ref("");
    const showModal = ref(false);
    const saving = ref(false);
    const formError = ref("");
    function blankForm() {
      return {
        id: 0,
        vtype: "enterprise",
        // 普通发票：enterprise 企业 / personal 个人
        title: "",
        code: "",
        email: "",
        address: "",
        phone: "",
        bank: "",
        bankAccount: ""
      };
    }
    const form = ref(blankForm());
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      router.push("/login?redirect=/user/invoice");
      return false;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const res = await api.get("/user.invoice/list", { type: type.value, size: 100 });
        list.value = res && res.data || [];
        total.value = res && res.total || list.value.length;
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/invoice");
          return;
        }
        error.value = e.message;
        list.value = [];
      }
      loading.value = false;
    }
    function openAdd() {
      form.value = blankForm();
      formError.value = "";
      showModal.value = true;
    }
    function openEdit(row) {
      form.value = {
        id: row.id,
        vtype: type.value === 1 && row.vtype === 1 ? "personal" : "enterprise",
        title: type.value === 1 && row.vtype === 1 ? "个人" : row.taitou,
        code: row.code || "",
        email: row.email || "",
        address: row.address || "",
        phone: row.tel || "",
        bank: row.bank || "",
        bankAccount: row.bankno || ""
      };
      formError.value = "";
      showModal.value = true;
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    async function save() {
      formError.value = "";
      if (type.value === 1) {
        if (form.value.vtype === "enterprise") {
          if (!form.value.title) {
            formError.value = "请输入发票抬头";
            return;
          }
          if (!form.value.code) {
            formError.value = "请输入统一社会信用代码";
            return;
          }
        }
        if (!form.value.email) {
          formError.value = "请输入邮箱";
          return;
        }
        if (!emailRe.test(form.value.email)) {
          formError.value = "请输入有效邮箱";
          return;
        }
      } else {
        if (!form.value.title) {
          formError.value = "请输入发票抬头";
          return;
        }
        if (!form.value.code) {
          formError.value = "请输入统一社会信用代码";
          return;
        }
        if (!form.value.bank) {
          formError.value = "请输入开户银行";
          return;
        }
        if (!form.value.bankAccount) {
          formError.value = "请输入开户银行账号";
          return;
        }
        if (!form.value.email) {
          formError.value = "请输入邮箱";
          return;
        }
        if (!emailRe.test(form.value.email)) {
          formError.value = "请输入有效邮箱";
          return;
        }
      }
      const payload = { id: form.value.id || "", stype: type.value, email: form.value.email };
      if (type.value === 1) {
        payload.type = form.value.vtype;
        if (form.value.vtype === "personal") {
          payload.title = "个人";
        } else {
          payload.title = form.value.title;
          payload.code = form.value.code;
        }
      } else {
        payload.title = form.value.title;
        payload.code = form.value.code;
        payload.address = form.value.address;
        payload.phone = form.value.phone;
        payload.bank = form.value.bank;
        payload.bankAccount = form.value.bankAccount;
      }
      saving.value = true;
      try {
        await api.post("/user.invoice/save", payload);
        showModal.value = false;
        await load();
      } catch (e) {
        formError.value = e.message;
      }
      saving.value = false;
    }
    async function remove(row) {
      if (!confirm(`确定删除「${row.taitou}」的开票资料吗？`)) return;
      try {
        await api.get("/user.invoice/del", { id: row.id });
        await load();
      } catch (e) {
        alert(e.message);
      }
    }
    useReveal();
    onMounted(() => {
      if (!ensureLogin()) return;
      load();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "开票资料",
          desc: "管理您的增值税发票抬头信息",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "开票资料" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", _hoisted_3, [
              (openBlock(), createElementBlock(Fragment, null, renderList([{ v: 1, l: "增值税普通发票" }, { v: 2, l: "增值税专用发票" }], (t) => {
                return createBaseVNode("button", {
                  key: t.v,
                  class: normalizeClass(["rounded-full px-5 py-2 text-sm font-medium transition", type.value === t.v ? "bg-brand-600 text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink"]),
                  onClick: ($event) => {
                    type.value = t.v;
                    load();
                  }
                }, toDisplayString(t.l), 11, _hoisted_4);
              }), 64))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500",
              onClick: openAdd
            }, [
              createVNode(unref(IconPlus), { size: 16 }),
              createTextVNode(" 新增" + toDisplayString(type.value === 1 ? "普通" : "专用") + "发票 ", 1)
            ])
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_5, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_6, "加载中…")) : !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_7, [
            createBaseVNode("span", _hoisted_8, [
              createVNode(unref(IconReceipt), { size: 30 })
            ]),
            _cache[10] || (_cache[10] = createBaseVNode("p", { class: "mt-5 text-sm text-ink-soft" }, "还没有开票资料", -1)),
            createBaseVNode("button", {
              class: "mt-6 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white hover:bg-brand-500",
              onClick: openAdd
            }, " 添加第一条 ")
          ])) : (openBlock(), createElementBlock("div", _hoisted_9, [
            createBaseVNode("div", _hoisted_10, [
              createBaseVNode("table", _hoisted_11, [
                _cache[13] || (_cache[13] = createBaseVNode("thead", { class: "bg-surface text-left text-xs text-ink-soft" }, [
                  createBaseVNode("tr", null, [
                    createBaseVNode("th", { class: "px-5 py-3" }, "发票抬头"),
                    createBaseVNode("th", { class: "px-5 py-3" }, "统一社会信用代码"),
                    createBaseVNode("th", { class: "px-5 py-3" }, "邮箱"),
                    createBaseVNode("th", { class: "px-5 py-3" }, "创建时间"),
                    createBaseVNode("th", { class: "px-5 py-3 text-right" }, "操作")
                  ])
                ], -1)),
                createBaseVNode("tbody", _hoisted_12, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (row) => {
                    return openBlock(), createElementBlock("tr", {
                      key: row.id
                    }, [
                      createBaseVNode("td", _hoisted_13, toDisplayString(row.taitou), 1),
                      createBaseVNode("td", _hoisted_14, toDisplayString(row.code || "-"), 1),
                      createBaseVNode("td", _hoisted_15, toDisplayString(row.email), 1),
                      createBaseVNode("td", _hoisted_16, toDisplayString(row.ctime), 1),
                      createBaseVNode("td", _hoisted_17, [
                        createBaseVNode("div", _hoisted_18, [
                          createBaseVNode("button", {
                            class: "inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-brand-600",
                            onClick: ($event) => openEdit(row)
                          }, [
                            createVNode(unref(IconPencil), { size: 14 }),
                            _cache[11] || (_cache[11] = createTextVNode(" 编辑 ", -1))
                          ], 8, _hoisted_19),
                          createBaseVNode("button", {
                            class: "inline-flex items-center gap-1 rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-danger",
                            onClick: ($event) => remove(row)
                          }, [
                            createVNode(unref(IconTrash), { size: 14 }),
                            _cache[12] || (_cache[12] = createTextVNode(" 删除 ", -1))
                          ], 8, _hoisted_20)
                        ])
                      ])
                    ]);
                  }), 128))
                ])
              ])
            ])
          ]))
        ]),
        showModal.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4",
          onClick: _cache[9] || (_cache[9] = withModifiers(($event) => showModal.value = false, ["self"]))
        }, [
          createBaseVNode("div", _hoisted_21, [
            createBaseVNode("div", _hoisted_22, [
              createBaseVNode("h3", _hoisted_23, toDisplayString(form.value.id ? "编辑" : "新增") + toDisplayString(type.value === 1 ? "普通" : "专用") + "发票", 1),
              createBaseVNode("button", {
                class: "text-ink-faint hover:text-ink",
                onClick: _cache[0] || (_cache[0] = ($event) => showModal.value = false)
              }, [
                createVNode(unref(IconX), { size: 20 })
              ])
            ]),
            type.value === 1 ? (openBlock(), createElementBlock("div", _hoisted_24, [
              (openBlock(), createElementBlock(Fragment, null, renderList([{ v: "enterprise", l: "企业" }, { v: "personal", l: "个人" }], (t) => {
                return createBaseVNode("button", {
                  key: t.v,
                  class: normalizeClass(["rounded-full px-4 py-2 text-sm font-medium", form.value.vtype === t.v ? "bg-brand-600 text-white" : "bg-surface text-ink-soft ring-1 ring-line"]),
                  onClick: ($event) => form.value.vtype = t.v
                }, toDisplayString(t.l), 11, _hoisted_25);
              }), 64))
            ])) : createCommentVNode("", true),
            !(type.value === 1 && form.value.vtype === "personal") ? (openBlock(), createElementBlock("div", _hoisted_26, [
              _cache[14] || (_cache[14] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "发票抬头", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.title = $event),
                readonly: type.value === 1 && form.value.vtype === "personal",
                class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "请输入发票抬头"
              }, null, 8, _hoisted_27), [
                [vModelText, form.value.title]
              ])
            ])) : createCommentVNode("", true),
            type.value === 2 || form.value.vtype === "enterprise" ? (openBlock(), createElementBlock("div", _hoisted_28, [
              _cache[15] || (_cache[15] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "统一社会信用代码", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.code = $event),
                class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "18位统一社会信用代码"
              }, null, 512), [
                [vModelText, form.value.code]
              ])
            ])) : createCommentVNode("", true),
            type.value === 2 ? (openBlock(), createElementBlock("div", _hoisted_29, [
              createBaseVNode("div", _hoisted_30, [
                _cache[16] || (_cache[16] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "公司注册地址", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.address = $event),
                  class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.value.address]
                ])
              ]),
              createBaseVNode("div", _hoisted_31, [
                _cache[17] || (_cache[17] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "公司电话", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.phone = $event),
                  class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.value.phone]
                ])
              ])
            ])) : createCommentVNode("", true),
            type.value === 2 ? (openBlock(), createElementBlock("div", _hoisted_32, [
              createBaseVNode("div", _hoisted_33, [
                _cache[18] || (_cache[18] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "开户银行", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => form.value.bank = $event),
                  class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.value.bank]
                ])
              ]),
              createBaseVNode("div", _hoisted_34, [
                _cache[19] || (_cache[19] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "开户银行账号", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.value.bankAccount = $event),
                  class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.value.bankAccount]
                ])
              ])
            ])) : createCommentVNode("", true),
            createBaseVNode("div", _hoisted_35, [
              _cache[20] || (_cache[20] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "邮箱（用于接收电子发票）", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.value.email = $event),
                class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "请输入邮箱"
              }, null, 512), [
                [vModelText, form.value.email]
              ])
            ]),
            formError.value ? (openBlock(), createElementBlock("p", _hoisted_36, toDisplayString(formError.value), 1)) : createCommentVNode("", true),
            createBaseVNode("div", _hoisted_37, [
              createBaseVNode("button", {
                class: "rounded-xl bg-surface px-5 py-2.5 text-sm text-ink",
                onClick: _cache[8] || (_cache[8] = ($event) => showModal.value = false)
              }, "取消"),
              createBaseVNode("button", {
                class: "rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-500",
                disabled: saving.value,
                onClick: save
              }, toDisplayString(saving.value ? "保存中…" : "保存"), 9, _hoisted_38)
            ])
          ])
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=InvoicePage-F7R8z0iC.js.map
