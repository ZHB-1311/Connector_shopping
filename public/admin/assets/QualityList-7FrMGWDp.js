import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, F as Fragment, l as renderList, t as toDisplayString, e as createCommentVNode, w as withModifiers, r as reactive, g as ref, i as openBlock, y as normalizeClass, x as vShow } from "./admin-DFq5Fams.js";
import { a as adminPost } from "./api-CDqXkMXI.js";
import { I as IconFilter } from "./IconFilter-C3oJ4dx-.js";
import { I as IconSearch } from "./IconSearch-BfFHyCxQ.js";
import { I as IconRefresh } from "./IconRefresh-S7p_QhNJ.js";
import { I as IconEye } from "./IconEye-B-NtVwxS.js";
import { I as IconCheck } from "./IconCheck-DFhSc6dw.js";
import { I as IconTrash } from "./IconTrash-POJWVuxT.js";
import "./createVueComponent-S6BqwvDO.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center gap-2 border-b border-line/70 px-4 py-3" };
const _hoisted_4 = { class: "grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4" };
const _hoisted_5 = { class: "block text-xs text-ink-faint" };
const _hoisted_6 = { class: "block text-xs text-ink-faint" };
const _hoisted_7 = { class: "block text-xs text-ink-faint" };
const _hoisted_8 = { class: "mt-1.5 flex items-center gap-1.5" };
const _hoisted_9 = { class: "flex items-center gap-2 border-t border-line/70 px-4 py-3" };
const _hoisted_10 = { class: "rounded-2xl bg-white p-3 shadow-card ring-1 ring-line" };
const _hoisted_11 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_12 = ["onClick"];
const _hoisted_13 = {
  key: 0,
  class: "ml-1 rounded-full bg-danger px-1.5 text-xs text-white"
};
const _hoisted_14 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_15 = { class: "w-full text-sm" };
const _hoisted_16 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_17 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_18 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_19 = { class: "px-4 py-3" };
const _hoisted_20 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_21 = { class: "px-4 py-3" };
const _hoisted_22 = { class: "flex items-center gap-1" };
const _hoisted_23 = ["onClick"];
const _hoisted_24 = ["onClick"];
const _hoisted_25 = ["onClick"];
const _hoisted_26 = { key: 0 };
const _hoisted_27 = {
  colspan: "6",
  class: "px-4 py-20 text-center text-sm text-ink-faint"
};
const _hoisted_28 = { class: "flex items-center justify-between px-1" };
const _hoisted_29 = { class: "text-sm text-ink-faint" };
const _hoisted_30 = { class: "flex gap-3" };
const _hoisted_31 = ["disabled"];
const _hoisted_32 = ["disabled"];
const _hoisted_33 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_34 = { class: "flex items-center justify-between" };
const _hoisted_35 = { class: "mt-4 space-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm" };
const _hoisted_36 = { class: "w-28 shrink-0 text-ink-faint" };
const _hoisted_37 = { class: "min-w-0 flex-1 break-all text-ink-soft" };
const limit = 10;
const _sfc_main = {
  __name: "QualityList",
  setup(__props) {
    const STATUS = { 1: "待审核", 2: "已通过", 3: "已拒绝" };
    const STATUS_CLS = { 1: "text-warning", 2: "text-success", 3: "text-danger" };
    const rows = ref([]);
    const total = ref(0);
    const page = ref(1);
    const lastPage = ref(1);
    const prePass = ref(0);
    const loading = ref(false);
    const f = reactive({ kw: "", status: 0, date_start: "", date_end: "" });
    const statusTabs = [{ v: 0, l: "全部" }, { v: 1, l: "待审核" }, { v: 2, l: "已通过" }, { v: 3, l: "已拒绝" }];
    async function load(p = 1) {
      var _a, _b;
      page.value = p;
      loading.value = true;
      try {
        const param = { limit, page: p };
        if (f.kw) param.name = f.kw;
        if (f.status) param.status = f.status;
        if (f.date_start && f.date_end) param.time = [f.date_start, f.date_end + " 23:59:59"];
        const d = await adminPost("/quality/index", param);
        const list = d.list || ((_a = d.data) == null ? void 0 : _a.list) || {};
        rows.value = list.data || (Array.isArray(list) ? list : []) || [];
        total.value = list.total || d.total || 0;
        lastPage.value = list.last_page || d.last_page || 1;
        prePass.value = d.prePass || ((_b = d.data) == null ? void 0 : _b.prePass) || 0;
      } catch (e) {
        alert(e.message);
      } finally {
        loading.value = false;
      }
    }
    function reset() {
      Object.keys(f).forEach((k) => f[k] = 0);
      f.kw = "";
      f.date_start = "";
      f.date_end = "";
      load(1);
    }
    async function pass(r) {
      if (!confirm(`确认通过申请人「${r.nickname || r.user_name}」的入驻申请？`)) return;
      try {
        await adminPost("/quality/pass", { id: r.id });
        alert("已通过");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(r) {
      if (!confirm("确认删除该申请？")) return;
      try {
        await adminPost("/quality/delApply", { id: r.id });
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
            _cache[11] || (_cache[11] = createBaseVNode("span", { class: "text-sm font-semibold text-ink" }, "筛选", -1)),
            createBaseVNode("button", {
              onClick: reset,
              class: "ml-auto text-xs font-medium text-ink-faint hover:text-danger"
            }, "清空")
          ]),
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("label", _hoisted_5, [
              _cache[12] || (_cache[12] = createTextVNode("用户名 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => f.kw = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "昵称"
              }, null, 544), [
                [vModelText, f.kw]
              ])
            ]),
            createBaseVNode("label", _hoisted_6, [
              _cache[14] || (_cache[14] = createTextVNode("审核状态 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => f.status = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [..._cache[13] || (_cache[13] = [
                createBaseVNode("option", { value: 0 }, "全部", -1),
                createBaseVNode("option", { value: 1 }, "待审核", -1),
                createBaseVNode("option", { value: 2 }, "已通过", -1),
                createBaseVNode("option", { value: 3 }, "已拒绝", -1)
              ])], 512), [
                [vModelSelect, f.status]
              ])
            ]),
            createBaseVNode("div", _hoisted_7, [
              _cache[16] || (_cache[16] = createTextVNode("申请时间 ", -1)),
              createBaseVNode("div", _hoisted_8, [
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => f.date_start = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_start]
                ]),
                _cache[15] || (_cache[15] = createBaseVNode("span", { class: "text-ink-faint" }, "至", -1)),
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => f.date_end = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_end]
                ])
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_9, [
            createBaseVNode("button", {
              onClick: _cache[5] || (_cache[5] = ($event) => load(1)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            }, [
              createVNode(unref(IconSearch), { size: 15 }),
              _cache[17] || (_cache[17] = createTextVNode(" 查询", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[6] || (_cache[6] = ($event) => load(page.value)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"
            }, [
              createVNode(unref(IconRefresh), { size: 15 }),
              _cache[18] || (_cache[18] = createTextVNode(" 刷新", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_10, [
          createBaseVNode("div", _hoisted_11, [
            (openBlock(), createElementBlock(Fragment, null, renderList(statusTabs, (t) => {
              return createBaseVNode("button", {
                key: t.v,
                onClick: ($event) => {
                  f.status = t.v;
                  load(1);
                },
                class: normalizeClass(["rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all", f.status === t.v ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"])
              }, [
                createTextVNode(toDisplayString(t.l), 1),
                t.v === 1 && prePass.value ? (openBlock(), createElementBlock("span", _hoisted_13, toDisplayString(prePass.value), 1)) : createCommentVNode("", true)
              ], 10, _hoisted_12);
            }), 64))
          ])
        ]),
        createBaseVNode("div", _hoisted_14, [
          createBaseVNode("table", _hoisted_15, [
            _cache[19] || (_cache[19] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "用户名"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "用户ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "申请时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_16, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_17, toDisplayString(r.nickname || r.user_name || r.name || "—"), 1),
                  createBaseVNode("td", _hoisted_18, toDisplayString(r.user_id || r.aid || "—"), 1),
                  createBaseVNode("td", _hoisted_19, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium", STATUS_CLS[r.status] || "text-ink-soft"])
                    }, toDisplayString(STATUS[r.status] || "—"), 3)
                  ]),
                  createBaseVNode("td", _hoisted_20, toDisplayString(r.create_time), 1),
                  createBaseVNode("td", _hoisted_21, [
                    createBaseVNode("div", _hoisted_22, [
                      createBaseVNode("button", {
                        onClick: ($event) => detail.value = r,
                        title: "详情",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEye), { size: 15 })
                      ], 8, _hoisted_23),
                      r.status == 1 ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        onClick: ($event) => pass(r),
                        title: "通过",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"
                      }, [
                        createVNode(unref(IconCheck), { size: 15 })
                      ], 8, _hoisted_24)) : createCommentVNode("", true),
                      createBaseVNode("button", {
                        onClick: ($event) => del(r),
                        title: "删除",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"
                      }, [
                        createVNode(unref(IconTrash), { size: 15 })
                      ], 8, _hoisted_25)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_26, [
                createBaseVNode("td", _hoisted_27, toDisplayString(loading.value ? "加载中…" : "暂无数据"), 1)
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_28, [
          createBaseVNode("span", _hoisted_29, "共 " + toDisplayString(total.value) + " 条，第 " + toDisplayString(page.value) + " / " + toDisplayString(lastPage.value) + " 页", 1),
          createBaseVNode("div", _hoisted_30, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[7] || (_cache[7] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_31),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[8] || (_cache[8] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_32)
          ])
        ]),
        detail.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[10] || (_cache[10] = withModifiers(($event) => detail.value = null, ["self"]))
        }, [
          _cache[21] || (_cache[21] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_33, [
            createBaseVNode("div", _hoisted_34, [
              _cache[20] || (_cache[20] = createBaseVNode("h3", { class: "text-lg font-bold text-ink" }, "入驻申请详情", -1)),
              createBaseVNode("button", {
                onClick: _cache[9] || (_cache[9] = ($event) => detail.value = null),
                class: "text-ink-faint hover:text-ink"
              }, "关闭")
            ]),
            createBaseVNode("dl", _hoisted_35, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(detail.value, (v, k) => {
                return withDirectives((openBlock(), createElementBlock("div", {
                  key: k,
                  class: "flex gap-3"
                }, [
                  createBaseVNode("dt", _hoisted_36, toDisplayString(k), 1),
                  createBaseVNode("dd", _hoisted_37, toDisplayString(v), 1)
                ])), [
                  [vShow, v !== null && v !== ""]
                ]);
              }), 128))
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
//# sourceMappingURL=QualityList-7FrMGWDp.js.map
