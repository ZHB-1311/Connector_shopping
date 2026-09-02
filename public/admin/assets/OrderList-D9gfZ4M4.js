import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, F as Fragment, l as renderList, t as toDisplayString, E as createStaticVNode, e as createCommentVNode, w as withModifiers, r as reactive, g as ref, i as openBlock, y as normalizeClass } from "./admin-BMc8BK93.js";
import { a as adminPost } from "./api-BAwx2C8h.js";
import { i as imgUrl } from "./image-D4CwK8yU.js";
import { I as IconFilter } from "./IconFilter-9AZelPMv.js";
import { I as IconSearch } from "./IconSearch-CnQjDx0k.js";
import { I as IconRefresh } from "./IconRefresh-BQ2O7tzS.js";
import { I as IconDownload } from "./IconDownload-DOkvAvGt.js";
import { I as IconEye } from "./IconEye-D8g8NIWa.js";
import { I as IconTruck } from "./IconTruck-CWTnpMbU.js";
import { I as IconCheck } from "./IconCheck-DmUutbSW.js";
import { I as IconTrash } from "./IconTrash-C2a29JTu.js";
import "./createVueComponent-C73jNvs2.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center gap-2 border-b border-line/70 px-4 py-3" };
const _hoisted_4 = { class: "grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4" };
const _hoisted_5 = { class: "block text-xs text-ink-faint" };
const _hoisted_6 = { class: "block text-xs text-ink-faint" };
const _hoisted_7 = { class: "block text-xs text-ink-faint" };
const _hoisted_8 = { class: "block text-xs text-ink-faint" };
const _hoisted_9 = { class: "block text-xs text-ink-faint" };
const _hoisted_10 = ["value"];
const _hoisted_11 = { class: "block text-xs text-ink-faint" };
const _hoisted_12 = ["value"];
const _hoisted_13 = { class: "block text-xs text-ink-faint" };
const _hoisted_14 = ["value"];
const _hoisted_15 = { class: "block text-xs text-ink-faint" };
const _hoisted_16 = { class: "mt-1.5 flex items-center gap-1.5" };
const _hoisted_17 = { class: "flex items-center gap-2 border-t border-line/70 px-4 py-3" };
const _hoisted_18 = { class: "grid grid-cols-2 gap-3 md:grid-cols-4" };
const _hoisted_19 = { class: "rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_20 = { class: "mt-1 text-2xl font-bold text-ink" };
const _hoisted_21 = { class: "rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_22 = { class: "mt-1 text-2xl font-bold text-brand-600" };
const _hoisted_23 = { class: "rounded-2xl bg-white p-3 shadow-card ring-1 ring-line" };
const _hoisted_24 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_25 = ["onClick"];
const _hoisted_26 = { class: "mt-2 flex flex-wrap gap-1.5 border-t border-line/60 pt-2" };
const _hoisted_27 = ["onClick"];
const _hoisted_28 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_29 = { class: "w-full text-sm" };
const _hoisted_30 = { class: "px-4 py-3" };
const _hoisted_31 = { class: "font-mono text-xs text-ink" };
const _hoisted_32 = {
  key: 0,
  class: "mt-0.5 text-xs font-medium text-danger"
};
const _hoisted_33 = { class: "px-4 py-3 text-xs text-ink-soft" };
const _hoisted_34 = { class: "max-w-56 px-4 py-3" };
const _hoisted_35 = { class: "flex items-center gap-2.5" };
const _hoisted_36 = ["src"];
const _hoisted_37 = { class: "min-w-0" };
const _hoisted_38 = { class: "line-clamp-1 text-ink" };
const _hoisted_39 = {
  key: 0,
  class: "mt-0.5 truncate font-mono text-xs text-ink-faint"
};
const _hoisted_40 = { class: "px-4 py-3" };
const _hoisted_41 = { class: "text-ink" };
const _hoisted_42 = { class: "text-xs text-ink-faint" };
const _hoisted_43 = { class: "px-4 py-3 font-semibold text-brand-600" };
const _hoisted_44 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_45 = { class: "px-4 py-3" };
const _hoisted_46 = { class: "text-ink-soft" };
const _hoisted_47 = { class: "px-4 py-3" };
const _hoisted_48 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_49 = { class: "px-4 py-3" };
const _hoisted_50 = { class: "flex items-center gap-1" };
const _hoisted_51 = ["onClick"];
const _hoisted_52 = ["onClick"];
const _hoisted_53 = ["onClick"];
const _hoisted_54 = ["onClick"];
const _hoisted_55 = { key: 0 };
const _hoisted_56 = {
  colspan: "10",
  class: "px-4 py-20 text-center text-sm text-ink-faint"
};
const _hoisted_57 = { class: "flex items-center justify-between px-1" };
const _hoisted_58 = { class: "text-sm text-ink-faint" };
const _hoisted_59 = { class: "flex items-center gap-3" };
const _hoisted_60 = ["disabled"];
const _hoisted_61 = ["disabled"];
const _hoisted_62 = { class: "relative w-full max-w-xl overflow-auto bg-white shadow-lift" };
const _hoisted_63 = { class: "sticky top-0 flex items-center justify-between border-b border-line bg-white px-6 py-4" };
const _hoisted_64 = { class: "space-y-6 p-6" };
const _hoisted_65 = { class: "grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm" };
const _hoisted_66 = { class: "flex gap-2" };
const _hoisted_67 = { class: "font-mono text-ink" };
const _hoisted_68 = { class: "flex gap-2" };
const _hoisted_69 = { class: "text-ink" };
const _hoisted_70 = { class: "flex gap-2" };
const _hoisted_71 = { class: "text-ink" };
const _hoisted_72 = { class: "flex gap-2" };
const _hoisted_73 = { class: "text-ink" };
const _hoisted_74 = { class: "flex gap-2" };
const _hoisted_75 = { class: "text-ink" };
const _hoisted_76 = { class: "flex gap-2" };
const _hoisted_77 = { class: "text-ink" };
const _hoisted_78 = { class: "flex gap-2" };
const _hoisted_79 = { class: "font-semibold text-brand-600" };
const _hoisted_80 = { class: "flex gap-2" };
const _hoisted_81 = { class: "text-ink" };
const _hoisted_82 = { key: 0 };
const _hoisted_83 = { class: "grid grid-cols-2 gap-x-6 gap-y-2.5 rounded-xl bg-surface-2/50 p-4 text-sm" };
const _hoisted_84 = {
  key: 0,
  class: "flex gap-2"
};
const _hoisted_85 = { class: "text-ink" };
const _hoisted_86 = {
  key: 1,
  class: "flex gap-2"
};
const _hoisted_87 = { class: "font-mono text-ink" };
const _hoisted_88 = { class: "space-y-3" };
const _hoisted_89 = ["src"];
const _hoisted_90 = { class: "min-w-0 flex-1" };
const _hoisted_91 = { class: "line-clamp-1 text-sm text-ink" };
const _hoisted_92 = {
  key: 0,
  class: "mt-0.5 font-mono text-xs text-ink-faint"
};
const _hoisted_93 = { class: "mt-1 text-xs text-ink-soft" };
const _hoisted_94 = { class: "text-right text-sm font-semibold text-ink" };
const _hoisted_95 = {
  key: 0,
  class: "text-sm text-ink-faint"
};
const limit = 10;
const _sfc_main = {
  __name: "OrderList",
  setup(__props) {
    const STATUS = { 1: "待确认", 2: "待支付", 3: "待发货", 4: "待收货", 5: "部分发货", 6: "交易完成", 7: "已取消", 8: "已关闭", 9: "库存不足" };
    const TYPE = { 1: "普通订单", 2: "拼团订单", 3: "秒杀订单", 4: "砍价订单", 5: "供应订单" };
    const PAY_STATUS = { 1: "待支付", 2: "已支付", 3: "已退款", 4: "部分退款", 5: "部分支付", 6: "支付异常" };
    const PAY_WAY = { 1: "微信", 2: "支付宝", 3: "余额" };
    const STATUS_CLS = { 2: "text-warning", 3: "text-brand-600", 4: "text-accent", 6: "text-success", 7: "text-ink-faint" };
    const rows = ref([]);
    const total = ref(0);
    const page = ref(1);
    const lastPage = ref(1);
    const unDelivery = ref(0);
    const loading = ref(false);
    const f = reactive({ order_no: "", pay_order_no: "", user_id: "", seller_id: "", status: 0, pay_status: 0, pay_way: 0, type: 0, date_start: "", date_end: "" });
    const typeTabs = [
      { v: 0, l: "全部" },
      { v: 1, l: "普通订单" },
      { v: 2, l: "拼团订单" },
      { v: 3, l: "秒杀订单" },
      { v: 4, l: "砍价订单" },
      { v: 6, l: "批发订单" },
      { v: 5, l: "回收站" }
    ];
    const statusTabs = [
      { v: 0, l: "全部" },
      { v: 2, l: "待支付" },
      { v: 3, l: "待发货" },
      { v: 4, l: "待收货" },
      { v: 5, l: "部分发货" },
      { v: 6, l: "交易完成" },
      { v: 7, l: "已取消" }
    ];
    async function load(p = 1) {
      var _a, _b, _c, _d;
      page.value = p;
      loading.value = true;
      try {
        const param = { limit, page: p };
        if (f.type) param.type = f.type;
        if (f.status) param.status = f.status;
        if (f.pay_status) param.pay_status = f.pay_status;
        if (f.pay_way) param.pay_way = f.pay_way;
        if (f.order_no) param.order_no = f.order_no;
        if (f.pay_order_no) param.pay_order_no = f.pay_order_no;
        if (f.user_id) param.user_id = f.user_id;
        if (f.seller_id) param.seller_id = f.seller_id;
        if (f.date_start && f.date_end) param.create_time = [f.date_start, f.date_end];
        const d = await adminPost("/order/index", param);
        rows.value = ((_a = d.data) == null ? void 0 : _a.data) || [];
        total.value = ((_b = d.data) == null ? void 0 : _b.total) || 0;
        lastPage.value = ((_c = d.data) == null ? void 0 : _c.last_page) || 1;
        unDelivery.value = ((_d = d.data) == null ? void 0 : _d.unDelivery) || 0;
      } catch (e) {
        alert(e.message);
      } finally {
        loading.value = false;
      }
    }
    function reset() {
      Object.keys(f).forEach((k) => f[k] = 0);
      f.order_no = f.pay_order_no = f.user_id = f.seller_id = "";
      load(1);
    }
    function goodsSummary(o) {
      var _a;
      if (!((_a = o.detail) == null ? void 0 : _a.length)) return "—";
      const g = o.detail[0];
      return `${g.goods_name || ""}${o.detail.length > 1 ? ` 等${o.detail.length}件` : ""}`;
    }
    const detail = ref(null);
    async function openDetail(o) {
      detail.value = null;
      try {
        const d = await adminPost("/order/detail", { id: o.id });
        detail.value = d.data || o;
      } catch {
        detail.value = o;
      }
    }
    async function ship(o) {
      const name = prompt("快递公司", "");
      if (name === null) return;
      const no = prompt("快递单号", "");
      if (no === null) return;
      try {
        await adminPost("/order/express", { type: 1, order_id: o.id, delivery_name: name, delivery_no: no });
        alert("发货成功");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function complete(o) {
      if (!confirm(`确认将订单 ${o.order_no} 标记为已完成？`)) return;
      try {
        await adminPost("/order/complete", { id: o.id });
        alert("操作成功");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(o) {
      if (!confirm(`确认删除订单 ${o.order_no}？`)) return;
      try {
        await adminPost("/order/del", { id: o.id });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function exportExcel() {
      try {
        const param = { limit: 1e5, page: 1 };
        if (f.type) param.type = f.type;
        if (f.status) param.status = f.status;
        const r = await fetch("/admin/order/export?" + new URLSearchParams(param), { headers: { "X-Requested-With": "XMLHttpRequest" } });
        const j = await r.json();
        if (j.url) {
          window.open(j.url, "_blank");
        } else if (j.msg) alert(j.msg || "导出成功");
      } catch (e) {
        alert("导出失败：" + e.message);
      }
    }
    onMounted(() => {
      load(1);
    });
    return (_ctx, _cache) => {
      var _a, _b, _c, _d;
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(IconFilter), {
              size: 15,
              class: "text-ink-faint"
            }),
            _cache[19] || (_cache[19] = createBaseVNode("span", { class: "text-sm font-semibold text-ink" }, "筛选", -1)),
            createBaseVNode("button", {
              onClick: reset,
              class: "ml-auto text-xs font-medium text-ink-faint transition-colors hover:text-danger"
            }, "清空")
          ]),
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("label", _hoisted_5, [
              _cache[20] || (_cache[20] = createTextVNode("订单号 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => f.order_no = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "请输入订单号"
              }, null, 544), [
                [vModelText, f.order_no]
              ])
            ]),
            createBaseVNode("label", _hoisted_6, [
              _cache[21] || (_cache[21] = createTextVNode("支付单号 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => f.pay_order_no = $event),
                onKeyup: _cache[3] || (_cache[3] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "支付单号"
              }, null, 544), [
                [vModelText, f.pay_order_no]
              ])
            ]),
            createBaseVNode("label", _hoisted_7, [
              _cache[22] || (_cache[22] = createTextVNode("用户ID ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => f.user_id = $event),
                onKeyup: _cache[5] || (_cache[5] = withKeys(($event) => load(1), ["enter"])),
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
            createBaseVNode("label", _hoisted_8, [
              _cache[23] || (_cache[23] = createTextVNode("商家ID ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => f.seller_id = $event),
                onKeyup: _cache[7] || (_cache[7] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "商家ID"
              }, null, 544), [
                [
                  vModelText,
                  f.seller_id,
                  void 0,
                  { number: true }
                ]
              ])
            ]),
            createBaseVNode("label", _hoisted_9, [
              _cache[25] || (_cache[25] = createTextVNode("订单状态 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => f.status = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [
                _cache[24] || (_cache[24] = createBaseVNode("option", { value: 0 }, "全部状态", -1)),
                (openBlock(), createElementBlock(Fragment, null, renderList(STATUS, (l, v) => {
                  return createBaseVNode("option", {
                    key: v,
                    value: v
                  }, toDisplayString(l), 9, _hoisted_10);
                }), 64))
              ], 512), [
                [vModelSelect, f.status]
              ])
            ]),
            createBaseVNode("label", _hoisted_11, [
              _cache[27] || (_cache[27] = createTextVNode("支付状态 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => f.pay_status = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [
                _cache[26] || (_cache[26] = createBaseVNode("option", { value: 0 }, "全部", -1)),
                (openBlock(), createElementBlock(Fragment, null, renderList(PAY_STATUS, (l, v) => {
                  return createBaseVNode("option", {
                    key: v,
                    value: v
                  }, toDisplayString(l), 9, _hoisted_12);
                }), 64))
              ], 512), [
                [vModelSelect, f.pay_status]
              ])
            ]),
            createBaseVNode("label", _hoisted_13, [
              _cache[29] || (_cache[29] = createTextVNode("支付方式 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => f.pay_way = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [
                _cache[28] || (_cache[28] = createBaseVNode("option", { value: 0 }, "全部", -1)),
                (openBlock(), createElementBlock(Fragment, null, renderList(PAY_WAY, (l, v) => {
                  return createBaseVNode("option", {
                    key: v,
                    value: v
                  }, toDisplayString(l), 9, _hoisted_14);
                }), 64))
              ], 512), [
                [vModelSelect, f.pay_way]
              ])
            ]),
            createBaseVNode("div", _hoisted_15, [
              _cache[31] || (_cache[31] = createTextVNode("下单时间 ", -1)),
              createBaseVNode("div", _hoisted_16, [
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => f.date_start = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_start]
                ]),
                _cache[30] || (_cache[30] = createBaseVNode("span", { class: "text-ink-faint" }, "至", -1)),
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => f.date_end = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_end]
                ])
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_17, [
            createBaseVNode("button", {
              onClick: _cache[13] || (_cache[13] = ($event) => load(1)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500"
            }, [
              createVNode(unref(IconSearch), { size: 15 }),
              _cache[32] || (_cache[32] = createTextVNode(" 查询", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[14] || (_cache[14] = ($event) => load(page.value)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"
            }, [
              createVNode(unref(IconRefresh), { size: 15 }),
              _cache[33] || (_cache[33] = createTextVNode(" 刷新", -1))
            ]),
            createBaseVNode("button", {
              onClick: exportExcel,
              class: "ml-auto inline-flex items-center gap-1.5 rounded-lg bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
            }, [
              createVNode(unref(IconDownload), { size: 15 }),
              _cache[34] || (_cache[34] = createTextVNode(" 导出", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_18, [
          createBaseVNode("div", _hoisted_19, [
            _cache[35] || (_cache[35] = createBaseVNode("p", { class: "text-xs text-ink-faint" }, "全部订单", -1)),
            createBaseVNode("p", _hoisted_20, toDisplayString(total.value), 1)
          ]),
          createBaseVNode("div", _hoisted_21, [
            _cache[36] || (_cache[36] = createBaseVNode("p", { class: "text-xs text-ink-faint" }, "待发货", -1)),
            createBaseVNode("p", _hoisted_22, toDisplayString(unDelivery.value), 1)
          ]),
          _cache[37] || (_cache[37] = createStaticVNode('<div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line"><p class="text-xs text-ink-faint">交易完成</p><p class="mt-1 text-2xl font-bold text-success">—</p></div><div class="rounded-2xl bg-white p-4 shadow-card ring-1 ring-line"><p class="text-xs text-ink-faint">回收站</p><p class="mt-1 text-2xl font-bold text-ink-faint">—</p></div>', 2))
        ]),
        createBaseVNode("div", _hoisted_23, [
          createBaseVNode("div", _hoisted_24, [
            (openBlock(), createElementBlock(Fragment, null, renderList(typeTabs, (t) => {
              return createBaseVNode("button", {
                key: "t" + t.v,
                onClick: ($event) => {
                  f.type = t.v;
                  load(1);
                },
                class: normalizeClass(["rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all", f.type === t.v ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"])
              }, toDisplayString(t.l), 11, _hoisted_25);
            }), 64))
          ]),
          createBaseVNode("div", _hoisted_26, [
            (openBlock(), createElementBlock(Fragment, null, renderList(statusTabs, (s) => {
              return createBaseVNode("button", {
                key: "s" + s.v,
                onClick: ($event) => {
                  f.status = s.v;
                  load(1);
                },
                class: normalizeClass(["rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all", f.status === s.v ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"])
              }, toDisplayString(s.l), 11, _hoisted_27);
            }), 64))
          ])
        ]),
        createBaseVNode("div", _hoisted_28, [
          createBaseVNode("table", _hoisted_29, [
            _cache[38] || (_cache[38] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "订单号"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "类型"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "商品"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "用户"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "实付金额"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "支付方式"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "支付状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "订单状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "下单时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (o) => {
                var _a2, _b2, _c2, _d2, _e, _f;
                return openBlock(), createElementBlock("tr", {
                  key: o.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_30, [
                    createBaseVNode("span", _hoisted_31, toDisplayString(o.order_no), 1),
                    o.refund_status ? (openBlock(), createElementBlock("div", _hoisted_32, "含售后")) : createCommentVNode("", true)
                  ]),
                  createBaseVNode("td", _hoisted_33, toDisplayString(o.ctype == 1 ? "批发订单" : TYPE[o.type] || "—"), 1),
                  createBaseVNode("td", _hoisted_34, [
                    createBaseVNode("div", _hoisted_35, [
                      ((_b2 = (_a2 = o.detail) == null ? void 0 : _a2[0]) == null ? void 0 : _b2.image) ? (openBlock(), createElementBlock("img", {
                        key: 0,
                        src: unref(imgUrl)(o.detail[0].image),
                        class: "h-10 w-10 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      }, null, 8, _hoisted_36)) : createCommentVNode("", true),
                      createBaseVNode("div", _hoisted_37, [
                        createBaseVNode("div", _hoisted_38, toDisplayString(goodsSummary(o)), 1),
                        ((_d2 = (_c2 = o.detail) == null ? void 0 : _c2[0]) == null ? void 0 : _d2.sku) ? (openBlock(), createElementBlock("div", _hoisted_39, toDisplayString(o.detail[0].sku), 1)) : createCommentVNode("", true)
                      ])
                    ])
                  ]),
                  createBaseVNode("td", _hoisted_40, [
                    createBaseVNode("div", _hoisted_41, toDisplayString(((_e = o.user) == null ? void 0 : _e.name) || "—"), 1),
                    createBaseVNode("div", _hoisted_42, toDisplayString((_f = o.user) == null ? void 0 : _f.phone), 1)
                  ]),
                  createBaseVNode("td", _hoisted_43, "¥" + toDisplayString(Number(o.pay_price || 0).toFixed(2)), 1),
                  createBaseVNode("td", _hoisted_44, toDisplayString(PAY_WAY[o.pay_way] || o.pay_way), 1),
                  createBaseVNode("td", _hoisted_45, [
                    createBaseVNode("span", _hoisted_46, toDisplayString(PAY_STATUS[o.pay_status] || o.pay_status), 1)
                  ]),
                  createBaseVNode("td", _hoisted_47, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium", STATUS_CLS[o.status] || "text-ink-soft"])
                    }, toDisplayString(o.status_txt || STATUS[o.status]), 3)
                  ]),
                  createBaseVNode("td", _hoisted_48, toDisplayString(o.create_time), 1),
                  createBaseVNode("td", _hoisted_49, [
                    createBaseVNode("div", _hoisted_50, [
                      createBaseVNode("button", {
                        onClick: ($event) => openDetail(o),
                        title: "详情",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEye), { size: 15 })
                      ], 8, _hoisted_51),
                      o.status == 3 ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        onClick: ($event) => ship(o),
                        title: "发货",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-success/10 hover:text-success"
                      }, [
                        createVNode(unref(IconTruck), { size: 15 })
                      ], 8, _hoisted_52)) : createCommentVNode("", true),
                      o.status == 4 ? (openBlock(), createElementBlock("button", {
                        key: 1,
                        onClick: ($event) => complete(o),
                        title: "完成",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-warning/10 hover:text-warning"
                      }, [
                        createVNode(unref(IconCheck), { size: 15 })
                      ], 8, _hoisted_53)) : createCommentVNode("", true),
                      createBaseVNode("button", {
                        onClick: ($event) => del(o),
                        title: "删除",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
                      }, [
                        createVNode(unref(IconTrash), { size: 15 })
                      ], 8, _hoisted_54)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_55, [
                createBaseVNode("td", _hoisted_56, toDisplayString(loading.value ? "加载中…" : "暂无订单"), 1)
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_57, [
          createBaseVNode("span", _hoisted_58, "共 " + toDisplayString(total.value) + " 条，第 " + toDisplayString(page.value) + " / " + toDisplayString(lastPage.value) + " 页", 1),
          createBaseVNode("div", _hoisted_59, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[15] || (_cache[15] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_60),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[16] || (_cache[16] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_61)
          ])
        ]),
        detail.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex justify-end",
          onClick: _cache[18] || (_cache[18] = withModifiers(($event) => detail.value = null, ["self"]))
        }, [
          _cache[53] || (_cache[53] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_62, [
            createBaseVNode("div", _hoisted_63, [
              _cache[39] || (_cache[39] = createBaseVNode("h2", { class: "text-lg font-bold text-ink" }, "订单详情", -1)),
              createBaseVNode("button", {
                onClick: _cache[17] || (_cache[17] = ($event) => detail.value = null),
                class: "text-ink-faint hover:text-ink"
              }, "关闭")
            ]),
            createBaseVNode("div", _hoisted_64, [
              createBaseVNode("section", null, [
                _cache[48] || (_cache[48] = createBaseVNode("p", { class: "mb-3 text-sm font-semibold text-ink" }, "基本信息", -1)),
                createBaseVNode("dl", _hoisted_65, [
                  createBaseVNode("div", _hoisted_66, [
                    _cache[40] || (_cache[40] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "订单号", -1)),
                    createBaseVNode("dd", _hoisted_67, toDisplayString(detail.value.order_no), 1)
                  ]),
                  createBaseVNode("div", _hoisted_68, [
                    _cache[41] || (_cache[41] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "状态", -1)),
                    createBaseVNode("dd", _hoisted_69, toDisplayString(detail.value.status_txt || STATUS[detail.value.status]), 1)
                  ]),
                  createBaseVNode("div", _hoisted_70, [
                    _cache[42] || (_cache[42] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "类型", -1)),
                    createBaseVNode("dd", _hoisted_71, toDisplayString(detail.value.ctype == 1 ? "批发订单" : TYPE[detail.value.type]), 1)
                  ]),
                  createBaseVNode("div", _hoisted_72, [
                    _cache[43] || (_cache[43] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "支付方式", -1)),
                    createBaseVNode("dd", _hoisted_73, toDisplayString(PAY_WAY[detail.value.pay_way] || detail.value.pay_way), 1)
                  ]),
                  createBaseVNode("div", _hoisted_74, [
                    _cache[44] || (_cache[44] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "用户", -1)),
                    createBaseVNode("dd", _hoisted_75, toDisplayString((_a = detail.value.user) == null ? void 0 : _a.name) + "（" + toDisplayString((_b = detail.value.user) == null ? void 0 : _b.phone) + "）", 1)
                  ]),
                  createBaseVNode("div", _hoisted_76, [
                    _cache[45] || (_cache[45] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "下单时间", -1)),
                    createBaseVNode("dd", _hoisted_77, toDisplayString(detail.value.create_time), 1)
                  ]),
                  createBaseVNode("div", _hoisted_78, [
                    _cache[46] || (_cache[46] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "实付金额", -1)),
                    createBaseVNode("dd", _hoisted_79, "¥" + toDisplayString(Number(detail.value.pay_price || 0).toFixed(2)), 1)
                  ]),
                  createBaseVNode("div", _hoisted_80, [
                    _cache[47] || (_cache[47] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "总金额", -1)),
                    createBaseVNode("dd", _hoisted_81, "¥" + toDisplayString(Number(detail.value.total_price || 0).toFixed(2)), 1)
                  ])
                ])
              ]),
              detail.value.delivery_name || ((_c = detail.value.user) == null ? void 0 : _c.address) ? (openBlock(), createElementBlock("section", _hoisted_82, [
                _cache[51] || (_cache[51] = createBaseVNode("p", { class: "mb-3 text-sm font-semibold text-ink" }, "收货信息", -1)),
                createBaseVNode("dl", _hoisted_83, [
                  detail.value.delivery_name ? (openBlock(), createElementBlock("div", _hoisted_84, [
                    _cache[49] || (_cache[49] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "快递", -1)),
                    createBaseVNode("dd", _hoisted_85, toDisplayString(detail.value.delivery_name), 1)
                  ])) : createCommentVNode("", true),
                  detail.value.delivery_no ? (openBlock(), createElementBlock("div", _hoisted_86, [
                    _cache[50] || (_cache[50] = createBaseVNode("dt", { class: "w-20 text-ink-faint" }, "单号", -1)),
                    createBaseVNode("dd", _hoisted_87, toDisplayString(detail.value.delivery_no), 1)
                  ])) : createCommentVNode("", true)
                ])
              ])) : createCommentVNode("", true),
              createBaseVNode("section", null, [
                _cache[52] || (_cache[52] = createBaseVNode("p", { class: "mb-3 text-sm font-semibold text-ink" }, "商品明细", -1)),
                createBaseVNode("div", _hoisted_88, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(detail.value.detail || [], (g, i) => {
                    return openBlock(), createElementBlock("div", {
                      key: i,
                      class: "flex gap-3 rounded-xl bg-surface-2/50 p-3"
                    }, [
                      createBaseVNode("img", {
                        src: unref(imgUrl)(g.image),
                        class: "h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-line"
                      }, null, 8, _hoisted_89),
                      createBaseVNode("div", _hoisted_90, [
                        createBaseVNode("div", _hoisted_91, toDisplayString(g.goods_name), 1),
                        g.sku ? (openBlock(), createElementBlock("div", _hoisted_92, toDisplayString(g.sku), 1)) : createCommentVNode("", true),
                        createBaseVNode("div", _hoisted_93, "¥" + toDisplayString(Number(g.price).toFixed(2)) + " × " + toDisplayString(g.num), 1)
                      ]),
                      createBaseVNode("div", _hoisted_94, "¥" + toDisplayString(Number((g.price || 0) * (g.num || 0)).toFixed(2)), 1)
                    ]);
                  }), 128)),
                  !((_d = detail.value.detail) == null ? void 0 : _d.length) ? (openBlock(), createElementBlock("p", _hoisted_95, "无商品明细")) : createCommentVNode("", true)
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
//# sourceMappingURL=OrderList-D9gfZ4M4.js.map
