import { c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, F as Fragment, l as renderList, e as createCommentVNode, t as toDisplayString, w as withModifiers, f as createTextVNode, g as ref, r as reactive, i as openBlock } from "./admin-BMc8BK93.js";
import { a as adminPost } from "./api-BAwx2C8h.js";
import { i as imgUrl } from "./image-D4CwK8yU.js";
import { I as IconSearch } from "./IconSearch-CnQjDx0k.js";
import "./createVueComponent-C73jNvs2.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_4 = ["value"];
const _hoisted_5 = ["value"];
const _hoisted_6 = ["value"];
const _hoisted_7 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_8 = { class: "w-full text-sm" };
const _hoisted_9 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_10 = { class: "px-4 py-3" };
const _hoisted_11 = { class: "flex items-center gap-2" };
const _hoisted_12 = ["src"];
const _hoisted_13 = { class: "text-ink" };
const _hoisted_14 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_15 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_16 = { class: "px-4 py-3 font-semibold text-brand-600" };
const _hoisted_17 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_18 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_19 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_20 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_21 = { class: "px-4 py-3" };
const _hoisted_22 = { class: "flex gap-2" };
const _hoisted_23 = ["onClick"];
const _hoisted_24 = ["onClick"];
const _hoisted_25 = { key: 0 };
const _hoisted_26 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_27 = ["disabled"];
const _hoisted_28 = { class: "text-sm text-ink-soft" };
const _hoisted_29 = ["disabled"];
const _hoisted_30 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_31 = { class: "text-lg font-bold text-ink" };
const _hoisted_32 = { class: "mt-4 space-y-3" };
const _hoisted_33 = { class: "block text-sm text-ink-soft" };
const _hoisted_34 = { class: "block text-sm text-ink-soft" };
const _hoisted_35 = {
  key: 0,
  class: "block text-sm text-ink-soft"
};
const _hoisted_36 = { class: "block text-sm text-ink-soft" };
const _hoisted_37 = { class: "mt-6 flex gap-3" };
const _hoisted_38 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_39 = { class: "text-lg font-bold text-ink" };
const _hoisted_40 = { class: "mt-4 space-y-3" };
const _hoisted_41 = { class: "block text-sm text-ink-soft" };
const _hoisted_42 = { class: "block text-sm text-ink-soft" };
const _hoisted_43 = { class: "block text-sm text-ink-soft" };
const _hoisted_44 = { class: "mt-6 flex gap-3" };
const _sfc_main = {
  __name: "UserList",
  setup(__props) {
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const groupId = ref("");
    const groups = ref([]);
    const vipLevel = ref("");
    const levels = ref([]);
    const labelId = ref("");
    const labels = ref([]);
    const spendMin = ref("");
    const spendMax = ref("");
    const regStart = ref("");
    const regEnd = ref("");
    const modal = ref(false);
    const moneyModal = ref(false);
    const curUser = ref({});
    const balType = ref("1");
    const balAmount = ref("");
    const form = reactive({ id: null, nickname: "", phone: "", password: "", real_name: "" });
    async function load(p = 1) {
      page.value = p;
      try {
        const param = { limit: 10, page: p };
        if (kw.value) param.phone = kw.value;
        if (groupId.value) param.group_id = groupId.value;
        if (vipLevel.value) param.vip_level = vipLevel.value;
        if (labelId.value) param.label_id = labelId.value;
        if (spendMin.value && spendMax.value) {
          param.start_total_spend = spendMin.value;
          param.end_total_spend = spendMax.value;
        }
        if (regStart.value && regEnd.value) param.register_time = [regStart.value, regEnd.value + " 23:59:59"];
        const d = await adminPost("/user/index", param);
        rows.value = d.list && d.list.data || [];
        lastPage.value = d.list && d.list.last_page || 1;
        if (d.base && d.base.group) groups.value = d.base.group;
        if (d.base && d.base.vip_level) levels.value = d.base.vip_level;
        if (d.label) labels.value = d.label;
      } catch (e) {
        alert(e.message);
      }
    }
    function reset() {
      kw.value = "";
      groupId.value = "";
      vipLevel.value = "";
      labelId.value = "";
      spendMin.value = "";
      spendMax.value = "";
      regStart.value = "";
      regEnd.value = "";
      load(1);
    }
    function openEdit(u) {
      if (u) {
        form.id = u.id;
        form.nickname = u.nickname;
        form.phone = u.phone;
        form.real_name = u.real_name;
        form.password = "";
      } else {
        form.id = null;
        form.nickname = "";
        form.phone = "";
        form.real_name = "";
        form.password = "";
      }
      modal.value = true;
    }
    async function save() {
      const param = { nickname: form.nickname, phone: form.phone, real_name: form.real_name };
      if (form.id) param.id = form.id;
      else param.password = form.password;
      try {
        await adminPost("/user/" + (form.id ? "edit" : "add"), param);
        alert("保存成功");
        modal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    function editBalance(u) {
      curUser.value = u;
      balType.value = "1";
      balAmount.value = "";
      moneyModal.value = true;
    }
    async function saveBalance() {
      try {
        await adminPost("/user/balance", { user_id: curUser.value.id, balance: balAmount.value, type: balType.value });
        alert("调整成功");
        moneyModal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    load();
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(IconSearch), {
              size: 15,
              class: "text-ink-faint"
            }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => kw.value = $event),
              onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
              type: "text",
              placeholder: "手机号 / 昵称",
              class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
            }, null, 544), [
              [vModelText, kw.value]
            ])
          ]),
          withDirectives(createBaseVNode("select", {
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => groupId.value = $event),
            onChange: _cache[3] || (_cache[3] = ($event) => load(1)),
            class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
          }, [
            _cache[26] || (_cache[26] = createBaseVNode("option", { value: "" }, "全部分组", -1)),
            (openBlock(true), createElementBlock(Fragment, null, renderList(groups.value, (g) => {
              return openBlock(), createElementBlock("option", {
                key: g.id,
                value: g.id
              }, toDisplayString(g.name), 9, _hoisted_4);
            }), 128))
          ], 544), [
            [vModelSelect, groupId.value]
          ]),
          withDirectives(createBaseVNode("select", {
            "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => vipLevel.value = $event),
            onChange: _cache[5] || (_cache[5] = ($event) => load(1)),
            class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
          }, [
            _cache[27] || (_cache[27] = createBaseVNode("option", { value: "" }, "全部等级", -1)),
            (openBlock(true), createElementBlock(Fragment, null, renderList(levels.value, (l) => {
              return openBlock(), createElementBlock("option", {
                key: l.id,
                value: l.id
              }, toDisplayString(l.name), 9, _hoisted_5);
            }), 128))
          ], 544), [
            [vModelSelect, vipLevel.value]
          ]),
          withDirectives(createBaseVNode("select", {
            "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => labelId.value = $event),
            onChange: _cache[7] || (_cache[7] = ($event) => load(1)),
            class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
          }, [
            _cache[28] || (_cache[28] = createBaseVNode("option", { value: "" }, "全部标签", -1)),
            (openBlock(true), createElementBlock(Fragment, null, renderList(labels.value, (l) => {
              return openBlock(), createElementBlock("option", {
                key: l.id,
                value: l.id
              }, toDisplayString(l.name), 9, _hoisted_6);
            }), 128))
          ], 544), [
            [vModelSelect, labelId.value]
          ]),
          withDirectives(createBaseVNode("input", {
            "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => spendMin.value = $event),
            type: "number",
            placeholder: "消费≥",
            class: "h-9 w-20 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none"
          }, null, 512), [
            [vModelText, spendMin.value]
          ]),
          withDirectives(createBaseVNode("input", {
            "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => spendMax.value = $event),
            type: "number",
            placeholder: "消费≤",
            class: "h-9 w-20 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none"
          }, null, 512), [
            [vModelText, spendMax.value]
          ]),
          withDirectives(createBaseVNode("input", {
            type: "date",
            "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => regStart.value = $event),
            class: "h-9 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none"
          }, null, 512), [
            [vModelText, regStart.value]
          ]),
          _cache[29] || (_cache[29] = createBaseVNode("span", { class: "text-xs text-ink-faint" }, "至", -1)),
          withDirectives(createBaseVNode("input", {
            type: "date",
            "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => regEnd.value = $event),
            class: "h-9 rounded-xl border border-line bg-white px-2 text-sm text-ink outline-none"
          }, null, 512), [
            [vModelText, regEnd.value]
          ]),
          createBaseVNode("button", {
            onClick: _cache[12] || (_cache[12] = ($event) => load(1)),
            class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
          }, "查询"),
          createBaseVNode("button", {
            onClick: reset,
            class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-all hover:text-brand-600"
          }, "重置"),
          createBaseVNode("button", {
            onClick: _cache[13] || (_cache[13] = ($event) => openEdit(null)),
            class: "ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
          }, "新增用户")
        ]),
        createBaseVNode("div", _hoisted_7, [
          createBaseVNode("table", _hoisted_8, [
            _cache[32] || (_cache[32] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "昵称"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "手机号"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "分组"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "余额"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "积分"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "消费金额"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "成交次数"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "注册时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (u) => {
                return openBlock(), createElementBlock("tr", {
                  key: u.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_9, toDisplayString(u.id), 1),
                  createBaseVNode("td", _hoisted_10, [
                    createBaseVNode("div", _hoisted_11, [
                      u.avatar ? (openBlock(), createElementBlock("img", {
                        key: 0,
                        src: unref(imgUrl)(u.avatar),
                        class: "h-8 w-8 rounded-full object-cover ring-1 ring-line"
                      }, null, 8, _hoisted_12)) : createCommentVNode("", true),
                      createBaseVNode("span", _hoisted_13, toDisplayString(u.nickname), 1)
                    ])
                  ]),
                  createBaseVNode("td", _hoisted_14, toDisplayString(u.phone), 1),
                  createBaseVNode("td", _hoisted_15, toDisplayString(u.groupV2 && u.groupV2.name), 1),
                  createBaseVNode("td", _hoisted_16, "¥" + toDisplayString(Number(u.balance || 0).toFixed(2)), 1),
                  createBaseVNode("td", _hoisted_17, toDisplayString(u.integral), 1),
                  createBaseVNode("td", _hoisted_18, "¥" + toDisplayString(Number(u.total_spend || 0).toFixed(2)), 1),
                  createBaseVNode("td", _hoisted_19, toDisplayString(u.total_times), 1),
                  _cache[30] || (_cache[30] = createBaseVNode("td", { class: "px-4 py-3" }, [
                    createBaseVNode("span", { class: "inline-flex items-center gap-1 rounded-lg bg-success/10 px-2.5 py-1 text-xs font-medium text-success" }, "正常")
                  ], -1)),
                  createBaseVNode("td", _hoisted_20, toDisplayString(u.register_time), 1),
                  createBaseVNode("td", _hoisted_21, [
                    createBaseVNode("div", _hoisted_22, [
                      createBaseVNode("button", {
                        onClick: ($event) => openEdit(u),
                        class: "rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                      }, "编辑", 8, _hoisted_23),
                      createBaseVNode("button", {
                        onClick: ($event) => editBalance(u),
                        class: "rounded-lg bg-warning/10 px-3 py-1.5 text-xs font-medium text-warning hover:bg-warning/20"
                      }, "调整余额", 8, _hoisted_24)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_25, [..._cache[31] || (_cache[31] = [
                createBaseVNode("td", {
                  colspan: "11",
                  class: "px-4 py-16 text-center text-sm text-ink-faint"
                }, "暂无用户", -1)
              ])])) : createCommentVNode("", true)
            ])
          ])
        ]),
        lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_26, [
          createBaseVNode("button", {
            disabled: page.value <= 1,
            onClick: _cache[14] || (_cache[14] = ($event) => load(page.value - 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "上一页", 8, _hoisted_27),
          createBaseVNode("span", _hoisted_28, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
          createBaseVNode("button", {
            disabled: page.value >= lastPage.value,
            onClick: _cache[15] || (_cache[15] = ($event) => load(page.value + 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "下一页", 8, _hoisted_29)
        ])) : createCommentVNode("", true),
        modal.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[21] || (_cache[21] = withModifiers(($event) => modal.value = false, ["self"]))
        }, [
          _cache[37] || (_cache[37] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_30, [
            createBaseVNode("h3", _hoisted_31, toDisplayString(form.id ? "编辑用户" : "新增用户"), 1),
            createBaseVNode("div", _hoisted_32, [
              createBaseVNode("label", _hoisted_33, [
                _cache[33] || (_cache[33] = createTextVNode("昵称", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => form.nickname = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.nickname]
                ])
              ]),
              createBaseVNode("label", _hoisted_34, [
                _cache[34] || (_cache[34] = createTextVNode("手机号", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => form.phone = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.phone]
                ])
              ]),
              !form.id ? (openBlock(), createElementBlock("label", _hoisted_35, [
                _cache[35] || (_cache[35] = createTextVNode("密码", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[18] || (_cache[18] = ($event) => form.password = $event),
                  type: "password",
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.password]
                ])
              ])) : createCommentVNode("", true),
              createBaseVNode("label", _hoisted_36, [
                _cache[36] || (_cache[36] = createTextVNode("真实姓名", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[19] || (_cache[19] = ($event) => form.real_name = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.real_name]
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_37, [
              createBaseVNode("button", {
                onClick: save,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[20] || (_cache[20] = ($event) => modal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true),
        moneyModal.value ? (openBlock(), createElementBlock("div", {
          key: 2,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[25] || (_cache[25] = withModifiers(($event) => moneyModal.value = false, ["self"]))
        }, [
          _cache[41] || (_cache[41] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_38, [
            createBaseVNode("h3", _hoisted_39, "调整余额 - " + toDisplayString(curUser.value.nickname), 1),
            createBaseVNode("div", _hoisted_40, [
              createBaseVNode("label", _hoisted_41, "当前余额 ¥" + toDisplayString(Number(curUser.value.balance || 0).toFixed(2)), 1),
              createBaseVNode("label", _hoisted_42, [
                _cache[39] || (_cache[39] = createTextVNode("类型 ", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[22] || (_cache[22] = ($event) => balType.value = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                }, [..._cache[38] || (_cache[38] = [
                  createBaseVNode("option", { value: "1" }, "增加", -1),
                  createBaseVNode("option", { value: "2" }, "减少", -1)
                ])], 512), [
                  [vModelSelect, balType.value]
                ])
              ]),
              createBaseVNode("label", _hoisted_43, [
                _cache[40] || (_cache[40] = createTextVNode("金额", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[23] || (_cache[23] = ($event) => balAmount.value = $event),
                  type: "number",
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, balAmount.value]
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_44, [
              createBaseVNode("button", {
                onClick: saveBalance,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "确定"),
              createBaseVNode("button", {
                onClick: _cache[24] || (_cache[24] = ($event) => moneyModal.value = false),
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
//# sourceMappingURL=UserList-g2edfj3Z.js.map
