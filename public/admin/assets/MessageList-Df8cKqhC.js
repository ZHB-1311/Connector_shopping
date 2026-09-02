import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, F as Fragment, l as renderList, t as toDisplayString, e as createCommentVNode, w as withModifiers, r as reactive, g as ref, i as openBlock } from "./admin-DMcTYM_r.js";
import { a as adminPost } from "./api-BAwx2C8h.js";
import { I as IconFilter } from "./IconFilter-W6zf4fgO.js";
import { I as IconSearch } from "./IconSearch-OXsnsyJa.js";
import { I as IconRefresh } from "./IconRefresh-QCUHUDmh.js";
import { I as IconSend } from "./IconSend-DaZG0_Sw.js";
import { I as IconEye } from "./IconEye-PsXXTr3Q.js";
import { I as IconEdit } from "./IconEdit-DE9q3sMy.js";
import { I as IconTrash } from "./IconTrash-J5eH6qQ1.js";
import "./createVueComponent-CZaUjQIu.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center gap-2 border-b border-line/70 px-4 py-3" };
const _hoisted_4 = { class: "grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4" };
const _hoisted_5 = { class: "block text-xs text-ink-faint" };
const _hoisted_6 = { class: "block text-xs text-ink-faint" };
const _hoisted_7 = ["value"];
const _hoisted_8 = { class: "flex items-center gap-2 border-t border-line/70 px-4 py-3" };
const _hoisted_9 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_10 = { class: "w-full text-sm" };
const _hoisted_11 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_12 = { class: "max-w-52 px-4 py-3" };
const _hoisted_13 = { class: "line-clamp-1 font-medium text-ink" };
const _hoisted_14 = { class: "px-4 py-3" };
const _hoisted_15 = { class: "inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_16 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_17 = { class: "max-w-56 px-4 py-3" };
const _hoisted_18 = { class: "line-clamp-1 text-xs text-ink-faint" };
const _hoisted_19 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_20 = { class: "px-4 py-3" };
const _hoisted_21 = { class: "flex items-center gap-1" };
const _hoisted_22 = ["onClick"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = ["onClick"];
const _hoisted_25 = { key: 0 };
const _hoisted_26 = {
  colspan: "7",
  class: "px-4 py-20 text-center text-sm text-ink-faint"
};
const _hoisted_27 = { class: "flex items-center justify-between px-1" };
const _hoisted_28 = { class: "text-sm text-ink-faint" };
const _hoisted_29 = { class: "flex gap-3" };
const _hoisted_30 = ["disabled"];
const _hoisted_31 = ["disabled"];
const _hoisted_32 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_33 = { class: "text-lg font-bold text-ink" };
const _hoisted_34 = { class: "mt-4 block text-sm text-ink-soft" };
const _hoisted_35 = { class: "mt-3 block text-sm text-ink-soft" };
const _hoisted_36 = { class: "mt-3 block text-sm text-ink-soft" };
const _hoisted_37 = ["value"];
const _hoisted_38 = { class: "mt-3 block text-sm text-ink-soft" };
const _hoisted_39 = { class: "mt-6 flex gap-3" };
const _hoisted_40 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_41 = { class: "flex items-center justify-between" };
const _hoisted_42 = { class: "mt-4 space-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm" };
const _hoisted_43 = { class: "flex gap-3" };
const _hoisted_44 = { class: "flex-1 text-ink" };
const _hoisted_45 = { class: "flex gap-3" };
const _hoisted_46 = { class: "flex-1 text-ink" };
const _hoisted_47 = { class: "flex gap-3" };
const _hoisted_48 = { class: "flex-1 text-ink" };
const _hoisted_49 = { class: "flex gap-3" };
const _hoisted_50 = { class: "flex-1 text-ink" };
const _hoisted_51 = { class: "flex gap-3" };
const _hoisted_52 = { class: "min-w-0 flex-1 break-words whitespace-pre-wrap text-ink-soft" };
const limit = 10;
const _sfc_main = {
  __name: "MessageList",
  setup(__props) {
    const TYPE = { 1: "系统通知", 2: "站内信", 3: "活动消息" };
    const rows = ref([]);
    const total = ref(0);
    const page = ref(1);
    const lastPage = ref(1);
    const loading = ref(false);
    const f = reactive({ title: "", type: "" });
    async function load(p = 1) {
      page.value = p;
      loading.value = true;
      try {
        const param = { limit, page: p };
        if (f.title) param.title = f.title;
        if (f.type) param.message_type = f.type;
        const d = await adminPost("/message/list", param);
        const data = d.data || {};
        rows.value = data.list || (Array.isArray(d) ? d : []) || [];
        total.value = data.total || 0;
        lastPage.value = Math.max(1, Math.ceil(total.value / limit));
      } catch (e) {
        alert(e.message);
      } finally {
        loading.value = false;
      }
    }
    function reset() {
      f.title = "";
      f.type = "";
      load(1);
    }
    const modal = ref(false);
    const editing = ref(false);
    const form = reactive({ id: 0, user_id: "", title: "", content: "", type: 1 });
    function openSend() {
      editing.value = false;
      form.id = 0;
      form.user_id = "";
      form.title = "";
      form.content = "";
      form.type = 1;
      modal.value = true;
    }
    function openEdit(r) {
      editing.value = true;
      form.id = r.id;
      form.user_id = r.user_id;
      form.title = r.title;
      form.content = r.content;
      form.type = r.type || r.message_type || 1;
      modal.value = true;
    }
    async function save() {
      const param = { user_id: form.user_id, title: form.title, content: form.content, message_type: form.type };
      try {
        await adminPost(editing.value ? "/message/edit" : "/message/send", editing.value ? { ...param, id: form.id } : param);
        alert("操作成功");
        modal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(r) {
      if (!confirm("确认删除该消息？")) return;
      try {
        await adminPost("/message/del", { id: r.id });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    const detail = ref(null);
    onMounted(() => load(1));
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(IconFilter), {
              size: 15,
              class: "text-ink-faint"
            }),
            _cache[15] || (_cache[15] = createBaseVNode("span", { class: "text-sm font-semibold text-ink" }, "筛选", -1)),
            createBaseVNode("button", {
              onClick: reset,
              class: "ml-auto text-xs font-medium text-ink-faint hover:text-danger"
            }, "清空")
          ]),
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("label", _hoisted_5, [
              _cache[16] || (_cache[16] = createTextVNode("消息标题 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => f.title = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "标题关键词"
              }, null, 544), [
                [vModelText, f.title]
              ])
            ]),
            createBaseVNode("label", _hoisted_6, [
              _cache[18] || (_cache[18] = createTextVNode("消息类型 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => f.type = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [
                _cache[17] || (_cache[17] = createBaseVNode("option", { value: "" }, "全部", -1)),
                (openBlock(), createElementBlock(Fragment, null, renderList(TYPE, (l, v) => {
                  return createBaseVNode("option", {
                    key: v,
                    value: v
                  }, toDisplayString(l), 9, _hoisted_7);
                }), 64))
              ], 512), [
                [vModelSelect, f.type]
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_8, [
            createBaseVNode("button", {
              onClick: _cache[3] || (_cache[3] = ($event) => load(1)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            }, [
              createVNode(unref(IconSearch), { size: 15 }),
              _cache[19] || (_cache[19] = createTextVNode(" 查询", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[4] || (_cache[4] = ($event) => load(page.value)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"
            }, [
              createVNode(unref(IconRefresh), { size: 15 }),
              _cache[20] || (_cache[20] = createTextVNode(" 刷新", -1))
            ]),
            createBaseVNode("button", {
              onClick: openSend,
              class: "ml-auto inline-flex items-center gap-1 rounded-lg bg-success/10 px-4 py-2 text-sm font-medium text-success hover:bg-success/20"
            }, [
              createVNode(unref(IconSend), { size: 15 }),
              _cache[21] || (_cache[21] = createTextVNode(" 发送消息", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_9, [
          createBaseVNode("table", _hoisted_10, [
            _cache[22] || (_cache[22] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "标题"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "类型"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "接收用户"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "内容"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_11, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_12, [
                    createBaseVNode("div", _hoisted_13, toDisplayString(r.title), 1)
                  ]),
                  createBaseVNode("td", _hoisted_14, [
                    createBaseVNode("span", _hoisted_15, toDisplayString(TYPE[r.message_type || r.type] || r.message_type), 1)
                  ]),
                  createBaseVNode("td", _hoisted_16, toDisplayString(r.user_name || r.nickname || (r.user_id ? "用户#" + r.user_id : "全部用户")), 1),
                  createBaseVNode("td", _hoisted_17, [
                    createBaseVNode("span", _hoisted_18, toDisplayString(r.content), 1)
                  ]),
                  createBaseVNode("td", _hoisted_19, toDisplayString(r.create_time), 1),
                  createBaseVNode("td", _hoisted_20, [
                    createBaseVNode("div", _hoisted_21, [
                      createBaseVNode("button", {
                        onClick: ($event) => detail.value = r,
                        title: "详情",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEye), { size: 15 })
                      ], 8, _hoisted_22),
                      createBaseVNode("button", {
                        onClick: ($event) => openEdit(r),
                        title: "编辑",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEdit), { size: 15 })
                      ], 8, _hoisted_23),
                      createBaseVNode("button", {
                        onClick: ($event) => del(r),
                        title: "删除",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"
                      }, [
                        createVNode(unref(IconTrash), { size: 15 })
                      ], 8, _hoisted_24)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_25, [
                createBaseVNode("td", _hoisted_26, toDisplayString(loading.value ? "加载中…" : "暂无消息"), 1)
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_27, [
          createBaseVNode("span", _hoisted_28, "共 " + toDisplayString(total.value) + " 条，第 " + toDisplayString(page.value) + " / " + toDisplayString(lastPage.value) + " 页", 1),
          createBaseVNode("div", _hoisted_29, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[5] || (_cache[5] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_30),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[6] || (_cache[6] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_31)
          ])
        ]),
        modal.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[12] || (_cache[12] = withModifiers(($event) => modal.value = false, ["self"]))
        }, [
          _cache[27] || (_cache[27] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_32, [
            createBaseVNode("h3", _hoisted_33, toDisplayString(editing.value ? "编辑消息" : "发送消息"), 1),
            createBaseVNode("label", _hoisted_34, [
              _cache[23] || (_cache[23] = createTextVNode("接收用户ID", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.user_id = $event),
                type: "number",
                placeholder: "留空则发送全部用户",
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, form.user_id]
              ])
            ]),
            createBaseVNode("label", _hoisted_35, [
              _cache[24] || (_cache[24] = createTextVNode("标题", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => form.title = $event),
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, form.title]
              ])
            ]),
            createBaseVNode("label", _hoisted_36, [
              _cache[25] || (_cache[25] = createTextVNode("类型 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => form.type = $event),
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, [
                (openBlock(), createElementBlock(Fragment, null, renderList(TYPE, (l, v) => {
                  return createBaseVNode("option", {
                    key: v,
                    value: v
                  }, toDisplayString(l), 9, _hoisted_37);
                }), 64))
              ], 512), [
                [vModelSelect, form.type]
              ])
            ]),
            createBaseVNode("label", _hoisted_38, [
              _cache[26] || (_cache[26] = createTextVNode("内容", -1)),
              withDirectives(createBaseVNode("textarea", {
                "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => form.content = $event),
                rows: "4",
                class: "mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, form.content]
              ])
            ]),
            createBaseVNode("div", _hoisted_39, [
              createBaseVNode("button", {
                onClick: save,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, toDisplayString(editing.value ? "保存" : "发送"), 1),
              createBaseVNode("button", {
                onClick: _cache[11] || (_cache[11] = ($event) => modal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true),
        detail.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[14] || (_cache[14] = withModifiers(($event) => detail.value = null, ["self"]))
        }, [
          _cache[34] || (_cache[34] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_40, [
            createBaseVNode("div", _hoisted_41, [
              _cache[28] || (_cache[28] = createBaseVNode("h3", { class: "text-lg font-bold text-ink" }, "消息详情", -1)),
              createBaseVNode("button", {
                onClick: _cache[13] || (_cache[13] = ($event) => detail.value = null),
                class: "text-ink-faint hover:text-ink"
              }, "关闭")
            ]),
            createBaseVNode("dl", _hoisted_42, [
              createBaseVNode("div", _hoisted_43, [
                _cache[29] || (_cache[29] = createBaseVNode("dt", { class: "w-20 shrink-0 text-ink-faint" }, "标题", -1)),
                createBaseVNode("dd", _hoisted_44, toDisplayString(detail.value.title), 1)
              ]),
              createBaseVNode("div", _hoisted_45, [
                _cache[30] || (_cache[30] = createBaseVNode("dt", { class: "w-20 shrink-0 text-ink-faint" }, "类型", -1)),
                createBaseVNode("dd", _hoisted_46, toDisplayString(TYPE[detail.value.message_type || detail.value.type] || detail.value.message_type), 1)
              ]),
              createBaseVNode("div", _hoisted_47, [
                _cache[31] || (_cache[31] = createBaseVNode("dt", { class: "w-20 shrink-0 text-ink-faint" }, "接收用户", -1)),
                createBaseVNode("dd", _hoisted_48, toDisplayString(detail.value.user_name || detail.value.nickname || detail.value.user_id || "全部用户"), 1)
              ]),
              createBaseVNode("div", _hoisted_49, [
                _cache[32] || (_cache[32] = createBaseVNode("dt", { class: "w-20 shrink-0 text-ink-faint" }, "时间", -1)),
                createBaseVNode("dd", _hoisted_50, toDisplayString(detail.value.create_time), 1)
              ]),
              createBaseVNode("div", _hoisted_51, [
                _cache[33] || (_cache[33] = createBaseVNode("dt", { class: "w-20 shrink-0 text-ink-faint" }, "内容", -1)),
                createBaseVNode("dd", _hoisted_52, toDisplayString(detail.value.content), 1)
              ])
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
//# sourceMappingURL=MessageList-Df8cKqhC.js.map
