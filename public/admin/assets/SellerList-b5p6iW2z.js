import { c as createElementBlock, a as createBaseVNode, F as Fragment, l as renderList, b as createVNode, u as unref, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, e as createCommentVNode, t as toDisplayString, w as withModifiers, f as createTextVNode, g as ref, r as reactive, i as openBlock, y as normalizeClass } from "./admin-pKi0Eqkp.js";
import { a as adminPost } from "./api-DYmTN_U9.js";
import { I as IconSearch } from "./IconSearch-LLkyONMk.js";
import { I as IconTrash } from "./IconTrash-a3c6jKQn.js";
import "./createVueComponent-BiXrjRhz.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_6 = ["placeholder"];
const _hoisted_7 = ["value"];
const _hoisted_8 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_9 = { class: "w-full text-sm" };
const _hoisted_10 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_11 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_12 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_13 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_14 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_15 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_16 = { class: "px-4 py-3" };
const _hoisted_17 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_18 = { class: "px-4 py-3" };
const _hoisted_19 = { class: "flex gap-2" };
const _hoisted_20 = ["onClick"];
const _hoisted_21 = ["onClick"];
const _hoisted_22 = ["onClick"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = { key: 0 };
const _hoisted_25 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_26 = ["disabled"];
const _hoisted_27 = { class: "text-sm text-ink-soft" };
const _hoisted_28 = ["disabled"];
const _hoisted_29 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_30 = { class: "text-lg font-bold text-ink" };
const _hoisted_31 = { class: "mt-4 space-y-3" };
const _hoisted_32 = { class: "block text-sm text-ink-soft" };
const _hoisted_33 = { class: "block text-sm text-ink-soft" };
const _hoisted_34 = { class: "block text-sm text-ink-soft" };
const _hoisted_35 = { class: "mt-6 flex gap-3" };
const _hoisted_36 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_37 = { class: "text-lg font-bold text-ink" };
const _hoisted_38 = { class: "mt-4 space-y-3" };
const _hoisted_39 = { class: "block text-sm text-ink-soft" };
const _hoisted_40 = { class: "block text-sm text-ink-soft" };
const _hoisted_41 = { class: "block text-sm text-ink-soft" };
const _hoisted_42 = {
  key: 1,
  class: "block text-sm text-ink-soft"
};
const _hoisted_43 = {
  key: 2,
  class: "block text-sm text-ink-soft"
};
const _hoisted_44 = { class: "mt-6 flex gap-3" };
const _sfc_main = {
  __name: "SellerList",
  setup(__props) {
    const tabs = [
      { value: "list", label: "商户列表" },
      { value: "apply", label: "入驻申请" }
    ];
    const tab = ref("list");
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const status = ref("");
    const statusOpts = ref([
      { v: "1", l: "正常" },
      { v: "2", l: "禁用" },
      { v: "3", l: "虚拟" }
    ]);
    const editModal = ref(false);
    const auditModal = ref(false);
    const cur = reactive({ id: null, name: "", account_name: "", password: "", status: "1" });
    const auditStatus = ref("2");
    const auditRemark = ref("");
    const auditAccount = ref("");
    const auditPassword = ref("");
    async function load(p = 1) {
      page.value = p;
      try {
        const url = tab.value === "apply" ? "/seller/apply" : "/seller/index";
        const param = { limit: 10, page: p };
        if (kw.value) param.name = kw.value;
        if (status.value) param.status = status.value;
        const d = await adminPost(url, param);
        rows.value = d.list && d.list.data || [];
        lastPage.value = d.list && d.list.last_page || 1;
      } catch (e) {
        alert(e.message);
      }
    }
    function statusText(s) {
      return { 1: "正常", 2: "禁用", 3: "虚拟", 4: "待打款" }[s] || "未知";
    }
    function statusClass(s) {
      return s == 2 ? "text-warning" : s == 3 ? "text-ink-faint" : "text-success";
    }
    function openEdit(s) {
      cur.id = s.id;
      cur.name = s.name;
      cur.account_name = "";
      cur.password = "";
      cur.status = String(s.status);
      editModal.value = true;
    }
    async function toggleStatus(s) {
      try {
        await adminPost("/seller/edit", { id: s.id, status: s.status == 2 ? 1 : 2 });
        alert("操作成功");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function saveEdit() {
      const param = { id: cur.id, status: cur.status, account_name: cur.account_name };
      if (cur.password) param.password = cur.password;
      try {
        await adminPost("/seller/edit", param);
        alert("保存成功");
        editModal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    function openAudit(s) {
      cur.id = s.id;
      cur.seller_name = s.seller_name;
      auditStatus.value = "2";
      auditRemark.value = "";
      auditAccount.value = "";
      auditPassword.value = "";
      auditModal.value = true;
    }
    async function saveAudit() {
      const param = { id: cur.id, status: auditStatus.value };
      if (auditStatus.value === "2") {
        if (!auditAccount.value || !auditPassword.value) return alert("请填写商户账号和密码");
        param.makeSeller = 1;
        param.account = auditAccount.value;
        param.password = auditPassword.value;
      } else if (auditStatus.value === "3") {
        if (!auditRemark.value) return alert("拒绝时必须填写理由");
        param.remark = auditRemark.value;
      } else if (auditRemark.value) {
        param.remark = auditRemark.value;
      }
      try {
        await adminPost("/seller/pass", param);
        alert("审核成功");
        auditModal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function delApply(s) {
      if (!confirm(`确认删除「${s.seller_name}」的入驻申请？`)) return;
      try {
        await adminPost("/seller/delApply", { id: s.id });
        alert("已删除");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    load();
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          (openBlock(), createElementBlock(Fragment, null, renderList(tabs, (t) => {
            return createBaseVNode("button", {
              key: t.value,
              onClick: ($event) => {
                tab.value = t.value;
                load(1);
              },
              class: normalizeClass(["rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all", tab.value === t.value ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"])
            }, toDisplayString(t.label), 11, _hoisted_3);
          }), 64))
        ]),
        createBaseVNode("div", _hoisted_4, [
          createBaseVNode("div", _hoisted_5, [
            createVNode(unref(IconSearch), {
              size: 15,
              class: "text-ink-faint"
            }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => kw.value = $event),
              onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
              type: "text",
              placeholder: tab.value === "apply" ? "商家名" : "商家名 / 编号",
              class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
            }, null, 40, _hoisted_6), [
              [vModelText, kw.value]
            ])
          ]),
          withDirectives(createBaseVNode("select", {
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => status.value = $event),
            onChange: _cache[3] || (_cache[3] = ($event) => load(1)),
            class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
          }, [
            _cache[20] || (_cache[20] = createBaseVNode("option", { value: "" }, "全部状态", -1)),
            (openBlock(true), createElementBlock(Fragment, null, renderList(statusOpts.value, (o) => {
              return openBlock(), createElementBlock("option", {
                key: o.v,
                value: o.v
              }, toDisplayString(o.l), 9, _hoisted_7);
            }), 128))
          ], 544), [
            [vModelSelect, status.value]
          ]),
          createBaseVNode("button", {
            onClick: _cache[4] || (_cache[4] = ($event) => load(1)),
            class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
          }, "查询"),
          tab.value === "list" ? (openBlock(), createElementBlock("button", {
            key: 0,
            onClick: _cache[5] || (_cache[5] = ($event) => openEdit(null)),
            class: "ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
          }, "新增商家")) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_8, [
          createBaseVNode("table", _hoisted_9, [
            _cache[23] || (_cache[23] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "商家名称"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "分类"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "联系人"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "电话"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "评分"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "申请时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (s) => {
                return openBlock(), createElementBlock("tr", {
                  key: s.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_10, toDisplayString(s.id), 1),
                  createBaseVNode("td", _hoisted_11, toDisplayString(s.name || s.seller_name), 1),
                  createBaseVNode("td", _hoisted_12, toDisplayString(s.cate && s.cate.cate_name || s.cateInfo && s.cateInfo.name || "—"), 1),
                  createBaseVNode("td", _hoisted_13, toDisplayString(s.contacts), 1),
                  createBaseVNode("td", _hoisted_14, toDisplayString(s.phone), 1),
                  createBaseVNode("td", _hoisted_15, toDisplayString(s.score || "—"), 1),
                  createBaseVNode("td", _hoisted_16, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium", statusClass(s.status)])
                    }, toDisplayString(statusText(s.status)), 3)
                  ]),
                  createBaseVNode("td", _hoisted_17, toDisplayString(s.create_time), 1),
                  createBaseVNode("td", _hoisted_18, [
                    createBaseVNode("div", _hoisted_19, [
                      tab.value === "list" ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        onClick: ($event) => openEdit(s),
                        class: "rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                      }, "编辑", 8, _hoisted_20)) : createCommentVNode("", true),
                      tab.value === "list" ? (openBlock(), createElementBlock("button", {
                        key: 1,
                        onClick: ($event) => toggleStatus(s),
                        class: "rounded-lg bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20"
                      }, toDisplayString(s.status == 2 ? "启用" : "禁用"), 9, _hoisted_21)) : createCommentVNode("", true),
                      tab.value === "apply" ? (openBlock(), createElementBlock("button", {
                        key: 2,
                        onClick: ($event) => openAudit(s),
                        class: "rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                      }, "审核", 8, _hoisted_22)) : createCommentVNode("", true),
                      tab.value === "apply" ? (openBlock(), createElementBlock("button", {
                        key: 3,
                        onClick: ($event) => delApply(s),
                        class: "inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                      }, [
                        createVNode(unref(IconTrash), { size: 13 }),
                        _cache[21] || (_cache[21] = createTextVNode(" 删除", -1))
                      ], 8, _hoisted_23)) : createCommentVNode("", true)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_24, [..._cache[22] || (_cache[22] = [
                createBaseVNode("td", {
                  colspan: "9",
                  class: "px-4 py-16 text-center text-sm text-ink-faint"
                }, "暂无数据", -1)
              ])])) : createCommentVNode("", true)
            ])
          ])
        ]),
        lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_25, [
          createBaseVNode("button", {
            disabled: page.value <= 1,
            onClick: _cache[6] || (_cache[6] = ($event) => load(page.value - 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "上一页", 8, _hoisted_26),
          createBaseVNode("span", _hoisted_27, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
          createBaseVNode("button", {
            disabled: page.value >= lastPage.value,
            onClick: _cache[7] || (_cache[7] = ($event) => load(page.value + 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "下一页", 8, _hoisted_28)
        ])) : createCommentVNode("", true),
        editModal.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[12] || (_cache[12] = withModifiers(($event) => editModal.value = false, ["self"]))
        }, [
          _cache[28] || (_cache[28] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_29, [
            createBaseVNode("h3", _hoisted_30, "编辑商家 - " + toDisplayString(cur.name), 1),
            createBaseVNode("div", _hoisted_31, [
              createBaseVNode("label", _hoisted_32, [
                _cache[24] || (_cache[24] = createTextVNode("门店账号", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => cur.account_name = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, cur.account_name]
                ])
              ]),
              createBaseVNode("label", _hoisted_33, [
                _cache[25] || (_cache[25] = createTextVNode("重置密码", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => cur.password = $event),
                  type: "password",
                  placeholder: "留空不改",
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, cur.password]
                ])
              ]),
              createBaseVNode("label", _hoisted_34, [
                _cache[27] || (_cache[27] = createTextVNode("状态 ", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => cur.status = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                }, [..._cache[26] || (_cache[26] = [
                  createBaseVNode("option", { value: "1" }, "正常", -1),
                  createBaseVNode("option", { value: "2" }, "禁用", -1),
                  createBaseVNode("option", { value: "3" }, "虚拟", -1)
                ])], 512), [
                  [vModelSelect, cur.status]
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_35, [
              createBaseVNode("button", {
                onClick: saveEdit,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[11] || (_cache[11] = ($event) => editModal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true),
        auditModal.value ? (openBlock(), createElementBlock("div", {
          key: 2,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[19] || (_cache[19] = withModifiers(($event) => auditModal.value = false, ["self"]))
        }, [
          _cache[35] || (_cache[35] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_36, [
            createBaseVNode("h3", _hoisted_37, "入驻审核 - " + toDisplayString(cur.seller_name), 1),
            createBaseVNode("div", _hoisted_38, [
              createBaseVNode("label", _hoisted_39, [
                _cache[30] || (_cache[30] = createTextVNode("结果 ", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => auditStatus.value = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                }, [..._cache[29] || (_cache[29] = [
                  createBaseVNode("option", { value: "2" }, "通过", -1),
                  createBaseVNode("option", { value: "3" }, "拒绝", -1),
                  createBaseVNode("option", { value: "4" }, "待打款", -1)
                ])], 512), [
                  [vModelSelect, auditStatus.value]
                ])
              ]),
              auditStatus.value === "2" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createBaseVNode("label", _hoisted_40, [
                  _cache[31] || (_cache[31] = createTextVNode("商户账号", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => auditAccount.value = $event),
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, auditAccount.value]
                  ])
                ]),
                createBaseVNode("label", _hoisted_41, [
                  _cache[32] || (_cache[32] = createTextVNode("商户密码", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => auditPassword.value = $event),
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, auditPassword.value]
                  ])
                ])
              ], 64)) : createCommentVNode("", true),
              auditStatus.value === "3" ? (openBlock(), createElementBlock("label", _hoisted_42, [
                _cache[33] || (_cache[33] = createTextVNode("拒绝理由", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => auditRemark.value = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, auditRemark.value]
                ])
              ])) : createCommentVNode("", true),
              auditStatus.value === "4" ? (openBlock(), createElementBlock("label", _hoisted_43, [
                _cache[34] || (_cache[34] = createTextVNode("备注", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => auditRemark.value = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, auditRemark.value]
                ])
              ])) : createCommentVNode("", true)
            ]),
            createBaseVNode("div", _hoisted_44, [
              createBaseVNode("button", {
                onClick: saveAudit,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "提交"),
              createBaseVNode("button", {
                onClick: _cache[18] || (_cache[18] = ($event) => auditModal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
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
//# sourceMappingURL=SellerList-b5p6iW2z.js.map
