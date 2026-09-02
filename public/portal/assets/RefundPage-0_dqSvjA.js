import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, F as Fragment, d as renderList, t as toDisplayString, p as createCommentVNode, u as unref, B as withModifiers, J as IconX, m as ref, A as useRouter, o as openBlock, n as normalizeClass, l as createTextVNode } from "./index-E7JgOb0l.js";
import { k as refundApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconClipboardList } from "./IconClipboardList-DCkc40yr.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "flex items-center gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = {
  key: 0,
  class: "mt-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_5 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_6 = {
  key: 2,
  class: "mt-5 rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_7 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_8 = {
  key: 3,
  class: "mt-5 space-y-4"
};
const _hoisted_9 = { class: "flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4" };
const _hoisted_10 = { class: "flex items-center gap-2.5" };
const _hoisted_11 = { class: "rounded-lg bg-brand-600/10 px-2.5 py-1 text-xs font-semibold text-brand-600" };
const _hoisted_12 = { class: "text-sm font-medium text-ink" };
const _hoisted_13 = { class: "text-xs text-ink-faint" };
const _hoisted_14 = ["src", "alt"];
const _hoisted_15 = { class: "min-w-0 flex-1" };
const _hoisted_16 = { class: "line-clamp-1 text-sm font-medium text-ink" };
const _hoisted_17 = {
  key: 0,
  class: "mt-0.5 text-xs text-ink-faint"
};
const _hoisted_18 = { class: "text-xs text-ink-faint" };
const _hoisted_19 = { class: "mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4" };
const _hoisted_20 = { class: "text-sm text-ink-soft" };
const _hoisted_21 = { class: "ml-1 font-display text-base font-bold text-brand-600" };
const _hoisted_22 = { class: "ml-3 text-xs text-ink-faint" };
const _hoisted_23 = { class: "flex gap-2.5" };
const _hoisted_24 = ["onClick"];
const _hoisted_25 = ["disabled", "onClick"];
const _hoisted_26 = {
  key: 4,
  class: "mt-6 flex items-center justify-center gap-2"
};
const _hoisted_27 = ["onClick"];
const _hoisted_28 = { class: "max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 sm:p-8" };
const _hoisted_29 = { class: "flex items-center justify-between border-b border-line pb-5" };
const _hoisted_30 = { class: "mt-5 space-y-3 text-sm" };
const _hoisted_31 = { class: "flex justify-between" };
const _hoisted_32 = { class: "text-ink" };
const _hoisted_33 = { class: "flex justify-between" };
const _hoisted_34 = { class: "text-ink" };
const _hoisted_35 = { class: "flex justify-between" };
const _hoisted_36 = { class: "font-semibold text-brand-600" };
const _hoisted_37 = { class: "flex justify-between" };
const _hoisted_38 = { class: "max-w-[60%] text-right text-ink" };
const _hoisted_39 = {
  key: 0,
  class: "flex justify-between gap-4"
};
const _hoisted_40 = { class: "text-right text-ink" };
const _hoisted_41 = {
  key: 1,
  class: "rounded-xl bg-surface p-4"
};
const _hoisted_42 = { class: "text-ink" };
const _hoisted_43 = { class: "mt-1 text-ink-soft" };
const _hoisted_44 = {
  key: 2,
  class: "border-t border-line pt-4"
};
const _hoisted_45 = ["src", "alt"];
const _hoisted_46 = { class: "min-w-0 flex-1" };
const _hoisted_47 = { class: "line-clamp-1 text-sm text-ink" };
const _hoisted_48 = { class: "text-xs text-ink-faint" };
const limit = 10;
const _sfc_main = {
  __name: "RefundPage",
  setup(__props) {
    const router = useRouter();
    const list = ref([]);
    const total = ref(0);
    const page = ref(1);
    const loading = ref(true);
    const error = ref("");
    const detail = ref(null);
    const busyId = ref(0);
    const tabs = [
      { label: "全部", value: "" },
      { label: "待审批", value: 1 },
      { label: "已退款", value: 2 },
      { label: "已拒绝", value: 3 },
      { label: "已取消", value: 4 }
    ];
    const status = ref("");
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      router.push("/login?redirect=/user/refund");
      return false;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await refundApi.list(status.value, page.value, limit);
        list.value = d.data || [];
        total.value = d.total || 0;
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/refund");
          return;
        }
        error.value = e.message;
      }
      loading.value = false;
    }
    function switchTab(v) {
      status.value = v;
      page.value = 1;
      load();
    }
    function goPage(p) {
      page.value = p;
      load();
    }
    async function cancel(item) {
      if (!confirm(`确定取消该售后申请吗？`)) return;
      busyId.value = item.id;
      try {
        await refundApi.cancel(item.id);
        await load();
      } catch (e) {
        alert(e.message);
      }
      busyId.value = 0;
    }
    async function viewDetail(item) {
      try {
        detail.value = await refundApi.detail(item.id);
      } catch (e) {
        alert(e.message);
      }
    }
    const refundTypeTxt = (t) => Number(t) === 2 ? "退货退款" : "仅退款";
    useReveal();
    onMounted(() => {
      if (ensureLogin()) load();
    });
    return (_ctx, _cache) => {
      var _a;
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "售后退款",
          desc: "查看售后申请进度与退款记录",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "售后退款" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            (openBlock(), createElementBlock(Fragment, null, renderList(tabs, (t) => {
              return createBaseVNode("button", {
                key: t.label,
                class: normalizeClass(["rounded-xl px-4 py-2 text-sm font-medium transition-colors", status.value === t.value ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                onClick: ($event) => switchTab(t.value)
              }, toDisplayString(t.label), 11, _hoisted_3);
            }), 64))
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, "加载中…")) : !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_6, [
            createBaseVNode("span", _hoisted_7, [
              createVNode(unref(IconClipboardList), { size: 30 })
            ]),
            _cache[2] || (_cache[2] = createBaseVNode("p", { class: "mt-5 text-sm text-ink-soft" }, "暂无售后记录", -1))
          ])) : (openBlock(), createElementBlock("div", _hoisted_8, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (r) => {
              return openBlock(), createElementBlock("div", {
                key: r.id,
                class: "reveal rounded-2xl bg-white p-6 shadow-card ring-1 ring-line"
              }, [
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("div", _hoisted_10, [
                    createBaseVNode("span", _hoisted_11, toDisplayString(refundTypeTxt(r.refund_type)), 1),
                    createBaseVNode("span", _hoisted_12, toDisplayString(r.status_txt), 1)
                  ]),
                  createBaseVNode("span", _hoisted_13, toDisplayString(r.create_time), 1)
                ]),
                (openBlock(true), createElementBlock(Fragment, null, renderList(r.goodsList || [], (g, gi) => {
                  return openBlock(), createElementBlock("div", {
                    key: gi,
                    class: "mt-4 flex items-center gap-4"
                  }, [
                    createBaseVNode("img", {
                      src: unref(imgUrl)(g.logo),
                      alt: g.goods_name,
                      class: "h-16 w-16 rounded-xl bg-surface object-cover"
                    }, null, 8, _hoisted_14),
                    createBaseVNode("div", _hoisted_15, [
                      createBaseVNode("p", _hoisted_16, toDisplayString(g.goods_name), 1),
                      g.rule ? (openBlock(), createElementBlock("p", _hoisted_17, toDisplayString(g.rule), 1)) : createCommentVNode("", true)
                    ]),
                    createBaseVNode("span", _hoisted_18, "× " + toDisplayString(g.cart_num), 1)
                  ]);
                }), 128)),
                createBaseVNode("div", _hoisted_19, [
                  createBaseVNode("div", _hoisted_20, [
                    _cache[3] || (_cache[3] = createTextVNode(" 退款金额 ", -1)),
                    createBaseVNode("b", _hoisted_21, " ¥" + toDisplayString(Number(r.refund_price || 0).toFixed(2)), 1),
                    createBaseVNode("span", _hoisted_22, "退 " + toDisplayString(r.refund_num) + " 件", 1)
                  ]),
                  createBaseVNode("div", _hoisted_23, [
                    createBaseVNode("button", {
                      class: "rounded-xl bg-white px-5 py-2 text-sm text-ink-soft ring-1 ring-line transition-colors hover:text-brand-600 hover:ring-brand-300",
                      onClick: ($event) => viewDetail(r)
                    }, " 查看详情 ", 8, _hoisted_24),
                    Number(r.status) === 1 ? (openBlock(), createElementBlock("button", {
                      key: 0,
                      class: "rounded-xl bg-white px-5 py-2 text-sm text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger disabled:opacity-50",
                      disabled: busyId.value === r.id,
                      onClick: ($event) => cancel(r)
                    }, " 取消申请 ", 8, _hoisted_25)) : createCommentVNode("", true)
                  ])
                ])
              ]);
            }), 128))
          ])),
          total.value > limit ? (openBlock(), createElementBlock("div", _hoisted_26, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(Math.ceil(total.value / limit), (p) => {
              return openBlock(), createElementBlock("button", {
                key: p,
                class: normalizeClass(["h-9 min-w-9 rounded-lg px-3 text-sm transition-colors", p === page.value ? "bg-brand-600 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                onClick: ($event) => goPage(p)
              }, toDisplayString(p), 11, _hoisted_27);
            }), 128))
          ])) : createCommentVNode("", true)
        ]),
        detail.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4",
          onClick: _cache[1] || (_cache[1] = withModifiers(($event) => detail.value = null, ["self"]))
        }, [
          createBaseVNode("div", _hoisted_28, [
            createBaseVNode("div", _hoisted_29, [
              _cache[4] || (_cache[4] = createBaseVNode("h3", { class: "font-bold text-ink" }, "售后详情", -1)),
              createBaseVNode("button", {
                class: "text-ink-faint transition-colors hover:text-ink",
                onClick: _cache[0] || (_cache[0] = ($event) => detail.value = null)
              }, [
                createVNode(unref(IconX), { size: 20 })
              ])
            ]),
            createBaseVNode("div", _hoisted_30, [
              createBaseVNode("div", _hoisted_31, [
                _cache[5] || (_cache[5] = createBaseVNode("span", { class: "text-ink-faint" }, "售后单号", -1)),
                createBaseVNode("span", _hoisted_32, toDisplayString(detail.value.refund_order_no || "-"), 1)
              ]),
              createBaseVNode("div", _hoisted_33, [
                _cache[6] || (_cache[6] = createBaseVNode("span", { class: "text-ink-faint" }, "关联订单", -1)),
                createBaseVNode("span", _hoisted_34, toDisplayString(((_a = detail.value.orderInfo) == null ? void 0 : _a.order_no) || "-"), 1)
              ]),
              createBaseVNode("div", _hoisted_35, [
                _cache[7] || (_cache[7] = createBaseVNode("span", { class: "text-ink-faint" }, "退款金额", -1)),
                createBaseVNode("span", _hoisted_36, "¥" + toDisplayString(Number(detail.value.refund_price || 0).toFixed(2)), 1)
              ]),
              createBaseVNode("div", _hoisted_37, [
                _cache[8] || (_cache[8] = createBaseVNode("span", { class: "text-ink-faint" }, "退款原因", -1)),
                createBaseVNode("span", _hoisted_38, toDisplayString(detail.value.apply_refund_reason || "-"), 1)
              ]),
              detail.value.remark ? (openBlock(), createElementBlock("div", _hoisted_39, [
                _cache[9] || (_cache[9] = createBaseVNode("span", { class: "shrink-0 text-ink-faint" }, "退款说明", -1)),
                createBaseVNode("span", _hoisted_40, toDisplayString(detail.value.remark), 1)
              ])) : createCommentVNode("", true),
              detail.value.refund_address ? (openBlock(), createElementBlock("div", _hoisted_41, [
                _cache[10] || (_cache[10] = createBaseVNode("p", { class: "mb-2 text-xs text-ink-faint" }, "退货寄回地址", -1)),
                createBaseVNode("p", _hoisted_42, toDisplayString(detail.value.refund_address.name || "") + " " + toDisplayString(detail.value.refund_address.phone || ""), 1),
                createBaseVNode("p", _hoisted_43, toDisplayString(detail.value.refund_address.detail || detail.value.refund_address.address || ""), 1)
              ])) : createCommentVNode("", true),
              (detail.value.order_detail || []).length ? (openBlock(), createElementBlock("div", _hoisted_44, [
                _cache[11] || (_cache[11] = createBaseVNode("p", { class: "mb-3 text-xs text-ink-faint" }, "退款商品", -1)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(detail.value.order_detail, (g, gi) => {
                  return openBlock(), createElementBlock("div", {
                    key: gi,
                    class: "flex items-center gap-3 py-2"
                  }, [
                    createBaseVNode("img", {
                      src: unref(imgUrl)(g.logo),
                      alt: g.goods_name,
                      class: "h-12 w-12 rounded-lg bg-surface object-cover"
                    }, null, 8, _hoisted_45),
                    createBaseVNode("div", _hoisted_46, [
                      createBaseVNode("p", _hoisted_47, toDisplayString(g.goods_name), 1)
                    ]),
                    createBaseVNode("span", _hoisted_48, "申请退 " + toDisplayString(g.apply_refund_num) + " 件", 1)
                  ]);
                }), 128))
              ])) : createCommentVNode("", true)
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
//# sourceMappingURL=RefundPage-0_dqSvjA.js.map
