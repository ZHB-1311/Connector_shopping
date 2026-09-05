import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, F as Fragment, l as renderList, t as toDisplayString, e as createCommentVNode, w as withModifiers, r as reactive, g as ref, i as openBlock, y as normalizeClass } from "./admin-DFq5Fams.js";
import { a as adminPost } from "./api-CDqXkMXI.js";
import { i as imgUrl } from "./image-D4CwK8yU.js";
import { I as IconSearch } from "./IconSearch-BfFHyCxQ.js";
import { I as IconRefresh } from "./IconRefresh-S7p_QhNJ.js";
import { I as IconEye } from "./IconEye-B-NtVwxS.js";
import { I as IconCheck } from "./IconCheck-DFhSc6dw.js";
import { I as IconX } from "./IconX-BZciFEGM.js";
import "./createVueComponent-S6BqwvDO.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center gap-2 border-b border-line/70 px-4 py-3" };
const _hoisted_4 = { class: "grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4" };
const _hoisted_5 = { class: "block text-xs text-ink-faint" };
const _hoisted_6 = { class: "block text-xs text-ink-faint" };
const _hoisted_7 = { class: "block text-xs text-ink-faint" };
const _hoisted_8 = ["value"];
const _hoisted_9 = { class: "block text-xs text-ink-faint" };
const _hoisted_10 = { class: "mt-1.5 flex items-center gap-1.5" };
const _hoisted_11 = { class: "flex items-center gap-2 border-t border-line/70 px-4 py-3" };
const _hoisted_12 = { class: "rounded-2xl bg-white p-3 shadow-card ring-1 ring-line" };
const _hoisted_13 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_14 = ["onClick"];
const _hoisted_15 = {
  key: 0,
  class: "ml-1 rounded-full bg-danger px-1.5 text-xs text-white"
};
const _hoisted_16 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_17 = { class: "w-full text-sm" };
const _hoisted_18 = { class: "px-4 py-3 font-mono text-xs text-ink" };
const _hoisted_19 = { class: "px-4 py-3" };
const _hoisted_20 = { class: "inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_21 = { class: "max-w-56 px-4 py-3" };
const _hoisted_22 = { class: "flex items-center gap-2.5" };
const _hoisted_23 = ["src"];
const _hoisted_24 = { class: "min-w-0" };
const _hoisted_25 = { class: "line-clamp-1 text-ink" };
const _hoisted_26 = { class: "px-4 py-3 font-semibold text-brand-600" };
const _hoisted_27 = { class: "px-4 py-3" };
const _hoisted_28 = { class: "px-4 py-3 text-xs text-ink-soft" };
const _hoisted_29 = { class: "px-4 py-3 text-ink" };
const _hoisted_30 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_31 = { class: "px-4 py-3" };
const _hoisted_32 = { class: "flex items-center gap-1" };
const _hoisted_33 = ["onClick"];
const _hoisted_34 = ["onClick"];
const _hoisted_35 = ["onClick"];
const _hoisted_36 = ["onClick"];
const _hoisted_37 = { key: 0 };
const _hoisted_38 = {
  colspan: "9",
  class: "px-4 py-20 text-center text-sm text-ink-faint"
};
const _hoisted_39 = { class: "flex items-center justify-between px-1" };
const _hoisted_40 = { class: "text-sm text-ink-faint" };
const _hoisted_41 = { class: "flex gap-3" };
const _hoisted_42 = ["disabled"];
const _hoisted_43 = ["disabled"];
const _hoisted_44 = { class: "relative w-full max-w-xl overflow-auto bg-white shadow-lift" };
const _hoisted_45 = { class: "sticky top-0 flex items-center justify-between border-b border-line bg-white px-6 py-4" };
const _hoisted_46 = { class: "space-y-6 p-6" };
const _hoisted_47 = { class: "grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm" };
const _hoisted_48 = { class: "flex gap-2" };
const _hoisted_49 = { class: "font-mono text-ink" };
const _hoisted_50 = { class: "flex gap-2" };
const _hoisted_51 = { class: "text-ink" };
const _hoisted_52 = { class: "flex gap-2" };
const _hoisted_53 = { class: "text-ink" };
const _hoisted_54 = { class: "flex gap-2" };
const _hoisted_55 = { class: "font-semibold text-brand-600" };
const _hoisted_56 = { class: "flex gap-2" };
const _hoisted_57 = { class: "font-mono text-ink" };
const _hoisted_58 = { class: "flex gap-2" };
const _hoisted_59 = { class: "text-ink" };
const _hoisted_60 = { class: "space-y-3" };
const _hoisted_61 = ["src"];
const _hoisted_62 = { class: "min-w-0 flex-1" };
const _hoisted_63 = { class: "line-clamp-1 text-sm text-ink" };
const _hoisted_64 = {
  key: 0,
  class: "mt-0.5 font-mono text-xs text-ink-faint"
};
const _hoisted_65 = { class: "mt-1 text-xs text-ink-soft" };
const _hoisted_66 = {
  key: 0,
  class: "text-sm text-ink-faint"
};
const limit = 10;
const _sfc_main = {
  __name: "RefundList",
  setup(__props) {
    const REFUND_TYPE = { 1: "仅退款", 2: "退款退货" };
    const REFUND_PASS = { 1: "待审核", 2: "通过", 3: "拒绝", 4: "已取消" };
    const REFUND_STEP = { 1: "申请仅退款", 2: "平台审核", 3: "退款完成" };
    const GOODS_STEP = { 1: "申请退货退款", 2: "平台确认", 3: "用户退货", 4: "平台审核", 5: "退款完成" };
    const PASS_CLS = { 1: "text-warning", 2: "text-success", 3: "text-danger", 4: "text-ink-faint" };
    const rows = ref([]);
    const total = ref(0);
    const page = ref(1);
    const lastPage = ref(1);
    const unCheck = ref(0);
    const loading = ref(false);
    const f = reactive({ order_no: "", user_id: "", status: 0, date_start: "", date_end: "" });
    const statusTabs = [{ v: 0, l: "全部" }, { v: 1, l: "待审核" }, { v: 2, l: "通过" }, { v: 3, l: "拒绝" }, { v: 4, l: "已取消" }];
    async function load(p = 1) {
      var _a, _b, _c, _d;
      page.value = p;
      loading.value = true;
      try {
        const param = { limit, page: p };
        if (f.status) param.status = f.status;
        if (f.user_id) param.user_id = f.user_id;
        if (f.order_no) param.order_no = f.order_no;
        if (f.date_start && f.date_end) param.create_time = [f.date_start, f.date_end];
        const d = await adminPost("/refund/index", param);
        rows.value = ((_a = d.data) == null ? void 0 : _a.data) || [];
        total.value = ((_b = d.data) == null ? void 0 : _b.total) || 0;
        lastPage.value = ((_c = d.data) == null ? void 0 : _c.last_page) || 1;
        unCheck.value = ((_d = d.data) == null ? void 0 : _d.unCheck) || 0;
      } catch (e) {
        alert(e.message);
      } finally {
        loading.value = false;
      }
    }
    function reset() {
      Object.keys(f).forEach((k) => f[k] = 0);
      f.order_no = f.user_id = "";
      load(1);
    }
    function stepText(r) {
      return r.refund_type == 1 ? REFUND_STEP[r.step] || "" : GOODS_STEP[r.step] || "";
    }
    function goodsList(r) {
      return (r.detail || []).map((g) => g.goods_name || g.name).join("、");
    }
    const detail = ref(null);
    async function openDetail(r) {
      detail.value = null;
      try {
        const d = await adminPost("/refund/detail", { id: r.order_id, refund: r.id });
        const dd = d && d.data;
        detail.value = dd ? {
          ...dd.refund || {},
          detail: dd.info && dd.info.detail || r.detail || [],
          imgJson: dd.imgJson || []
        } : r;
      } catch {
        detail.value = r;
      }
    }
    async function audit(r, type, ok) {
      const action = type == "goods" ? "checkRefundGoods" : "checkRefundMoney";
      const tip = (type == "goods" ? "退货" : "退款") + (ok ? "同意" : "拒绝");
      const param = { id: r.id, status: ok ? 1 : 2 };
      if (!ok && type == "money") {
        const reason = prompt("请输入拒绝理由", r.refund_reason || "");
        if (reason === null) return;
        if (!reason.trim()) return alert("拒绝理由不能为空");
        param.refund_reason = reason.trim();
      }
      if (!confirm(`确认${tip}申请 ${r.refund_order_no}？`)) return;
      try {
        await adminPost("/refund/" + action, param);
        alert("操作成功");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    onMounted(() => load(1));
    return (_ctx, _cache) => {
      var _a;
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(IconSearch), {
              size: 15,
              class: "text-ink-faint"
            }),
            _cache[13] || (_cache[13] = createBaseVNode("span", { class: "text-sm font-semibold text-ink" }, "筛选", -1)),
            createBaseVNode("button", {
              onClick: reset,
              class: "ml-auto text-xs font-medium text-ink-faint hover:text-danger"
            }, "清空")
          ]),
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("label", _hoisted_5, [
              _cache[14] || (_cache[14] = createTextVNode("退款单号 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => f.order_no = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "退款单号"
              }, null, 544), [
                [vModelText, f.order_no]
              ])
            ]),
            createBaseVNode("label", _hoisted_6, [
              _cache[15] || (_cache[15] = createTextVNode("用户ID ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => f.user_id = $event),
                onKeyup: _cache[3] || (_cache[3] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "用户ID"
              }, null, 544), [
                [
                  vModelText,
                  f.user_id,
                  void 0,
                  { number: true }
                ]
              ])
            ]),
            createBaseVNode("label", _hoisted_7, [
              _cache[17] || (_cache[17] = createTextVNode("审核状态 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => f.status = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [
                _cache[16] || (_cache[16] = createBaseVNode("option", { value: 0 }, "全部", -1)),
                (openBlock(), createElementBlock(Fragment, null, renderList(REFUND_PASS, (l, v) => {
                  return createBaseVNode("option", {
                    key: v,
                    value: v
                  }, toDisplayString(l), 9, _hoisted_8);
                }), 64))
              ], 512), [
                [vModelSelect, f.status]
              ])
            ]),
            createBaseVNode("div", _hoisted_9, [
              _cache[19] || (_cache[19] = createTextVNode("申请时间 ", -1)),
              createBaseVNode("div", _hoisted_10, [
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => f.date_start = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_start]
                ]),
                _cache[18] || (_cache[18] = createBaseVNode("span", { class: "text-ink-faint" }, "至", -1)),
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => f.date_end = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_end]
                ])
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_11, [
            createBaseVNode("button", {
              onClick: _cache[7] || (_cache[7] = ($event) => load(1)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            }, [
              createVNode(unref(IconSearch), { size: 15 }),
              _cache[20] || (_cache[20] = createTextVNode(" 查询", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[8] || (_cache[8] = ($event) => load(page.value)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"
            }, [
              createVNode(unref(IconRefresh), { size: 15 }),
              _cache[21] || (_cache[21] = createTextVNode(" 刷新", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_12, [
          createBaseVNode("div", _hoisted_13, [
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
                t.v === 1 && unCheck.value ? (openBlock(), createElementBlock("span", _hoisted_15, toDisplayString(unCheck.value), 1)) : createCommentVNode("", true)
              ], 10, _hoisted_14);
            }), 64))
          ])
        ]),
        createBaseVNode("div", _hoisted_16, [
          createBaseVNode("table", _hoisted_17, [
            _cache[22] || (_cache[22] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "退款单号"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "类型"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "商品"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "退款金额"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "阶段"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "用户"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "申请时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                var _a2, _b, _c;
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_18, toDisplayString(r.refund_order_no), 1),
                  createBaseVNode("td", _hoisted_19, [
                    createBaseVNode("span", _hoisted_20, toDisplayString(REFUND_TYPE[r.refund_type] || "—"), 1)
                  ]),
                  createBaseVNode("td", _hoisted_21, [
                    createBaseVNode("div", _hoisted_22, [
                      ((_b = (_a2 = r.detail) == null ? void 0 : _a2[0]) == null ? void 0 : _b.image) ? (openBlock(), createElementBlock("img", {
                        key: 0,
                        src: unref(imgUrl)(r.detail[0].image),
                        class: "h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      }, null, 8, _hoisted_23)) : createCommentVNode("", true),
                      createBaseVNode("div", _hoisted_24, [
                        createBaseVNode("div", _hoisted_25, toDisplayString(goodsList(r)), 1)
                      ])
                    ])
                  ]),
                  createBaseVNode("td", _hoisted_26, "¥" + toDisplayString(Number(r.refund_price || r.amount || 0).toFixed(2)), 1),
                  createBaseVNode("td", _hoisted_27, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium", PASS_CLS[r.status] || "text-ink-soft"])
                    }, toDisplayString(r.status_txt || REFUND_PASS[r.status]), 3)
                  ]),
                  createBaseVNode("td", _hoisted_28, toDisplayString(stepText(r)), 1),
                  createBaseVNode("td", _hoisted_29, toDisplayString(((_c = r.user) == null ? void 0 : _c.name) || "—"), 1),
                  createBaseVNode("td", _hoisted_30, toDisplayString(r.create_time), 1),
                  createBaseVNode("td", _hoisted_31, [
                    createBaseVNode("div", _hoisted_32, [
                      createBaseVNode("button", {
                        onClick: ($event) => openDetail(r),
                        title: "详情",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEye), { size: 15 })
                      ], 8, _hoisted_33),
                      r.status == 1 ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                        r.refund_type == 2 ? (openBlock(), createElementBlock("button", {
                          key: 0,
                          onClick: ($event) => audit(r, "goods", true),
                          title: "同意退货",
                          class: "rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"
                        }, [
                          createVNode(unref(IconCheck), { size: 15 })
                        ], 8, _hoisted_34)) : createCommentVNode("", true),
                        createBaseVNode("button", {
                          onClick: ($event) => audit(r, "money", true),
                          title: "同意退款",
                          class: "rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"
                        }, [
                          createVNode(unref(IconCheck), { size: 15 })
                        ], 8, _hoisted_35),
                        createBaseVNode("button", {
                          onClick: ($event) => audit(r, "money", false),
                          title: "拒绝退款",
                          class: "rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"
                        }, [
                          createVNode(unref(IconX), { size: 15 })
                        ], 8, _hoisted_36)
                      ], 64)) : createCommentVNode("", true)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_37, [
                createBaseVNode("td", _hoisted_38, toDisplayString(loading.value ? "加载中…" : "暂无数据"), 1)
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_39, [
          createBaseVNode("span", _hoisted_40, "共 " + toDisplayString(total.value) + " 条，第 " + toDisplayString(page.value) + " / " + toDisplayString(lastPage.value) + " 页", 1),
          createBaseVNode("div", _hoisted_41, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[9] || (_cache[9] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_42),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[10] || (_cache[10] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_43)
          ])
        ]),
        detail.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex justify-end",
          onClick: _cache[12] || (_cache[12] = withModifiers(($event) => detail.value = null, ["self"]))
        }, [
          _cache[32] || (_cache[32] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_44, [
            createBaseVNode("div", _hoisted_45, [
              _cache[23] || (_cache[23] = createBaseVNode("h2", { class: "text-lg font-bold text-ink" }, "退款详情", -1)),
              createBaseVNode("button", {
                onClick: _cache[11] || (_cache[11] = ($event) => detail.value = null),
                class: "text-ink-faint hover:text-ink"
              }, "关闭")
            ]),
            createBaseVNode("div", _hoisted_46, [
              createBaseVNode("section", null, [
                _cache[30] || (_cache[30] = createBaseVNode("p", { class: "mb-3 text-sm font-semibold text-ink" }, "退款信息", -1)),
                createBaseVNode("dl", _hoisted_47, [
                  createBaseVNode("div", _hoisted_48, [
                    _cache[24] || (_cache[24] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "退款单号", -1)),
                    createBaseVNode("dd", _hoisted_49, toDisplayString(detail.value.refund_order_no), 1)
                  ]),
                  createBaseVNode("div", _hoisted_50, [
                    _cache[25] || (_cache[25] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "类型", -1)),
                    createBaseVNode("dd", _hoisted_51, toDisplayString(REFUND_TYPE[detail.value.refund_type]), 1)
                  ]),
                  createBaseVNode("div", _hoisted_52, [
                    _cache[26] || (_cache[26] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "状态", -1)),
                    createBaseVNode("dd", _hoisted_53, toDisplayString(detail.value.status_txt || REFUND_PASS[detail.value.status]), 1)
                  ]),
                  createBaseVNode("div", _hoisted_54, [
                    _cache[27] || (_cache[27] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "退款金额", -1)),
                    createBaseVNode("dd", _hoisted_55, "¥" + toDisplayString(Number(detail.value.refund_price || 0).toFixed(2)), 1)
                  ]),
                  createBaseVNode("div", _hoisted_56, [
                    _cache[28] || (_cache[28] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "订单号", -1)),
                    createBaseVNode("dd", _hoisted_57, toDisplayString(detail.value.order_no), 1)
                  ]),
                  createBaseVNode("div", _hoisted_58, [
                    _cache[29] || (_cache[29] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "申请时间", -1)),
                    createBaseVNode("dd", _hoisted_59, toDisplayString(detail.value.create_time), 1)
                  ])
                ])
              ]),
              createBaseVNode("section", null, [
                _cache[31] || (_cache[31] = createBaseVNode("p", { class: "mb-3 text-sm font-semibold text-ink" }, "商品明细", -1)),
                createBaseVNode("div", _hoisted_60, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(detail.value.detail || [], (g, i) => {
                    return openBlock(), createElementBlock("div", {
                      key: i,
                      class: "flex gap-3 rounded-xl bg-surface-2/50 p-3"
                    }, [
                      createBaseVNode("img", {
                        src: unref(imgUrl)(g.image),
                        class: "h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      }, null, 8, _hoisted_61),
                      createBaseVNode("div", _hoisted_62, [
                        createBaseVNode("div", _hoisted_63, toDisplayString(g.goods_name || g.name), 1),
                        g.sku ? (openBlock(), createElementBlock("div", _hoisted_64, toDisplayString(g.sku), 1)) : createCommentVNode("", true),
                        createBaseVNode("div", _hoisted_65, "申请退款 " + toDisplayString(g.apply_refund_num) + " 件", 1)
                      ])
                    ]);
                  }), 128)),
                  !((_a = detail.value.detail) == null ? void 0 : _a.length) ? (openBlock(), createElementBlock("p", _hoisted_66, "无商品明细")) : createCommentVNode("", true)
                ])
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
//# sourceMappingURL=RefundList-r1Dn3w_W.js.map
