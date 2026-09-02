import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, u as unref, l as createTextVNode, d as renderList, k as withCtx, C as IconShoppingCart, m as ref, z as computed, r as resolveComponent, A as useRouter, x as useRoute, o as openBlock, n as normalizeClass } from "./index-E7JgOb0l.js";
import { u as userOrderApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconReceipt } from "./IconReceipt-Uobm0Wka.js";
import { I as IconMapPin } from "./IconMapPin-B9iKiUeY.js";
import { I as IconBuildingFactory } from "./IconBuildingFactory-N09-7d6Y.js";
import { I as IconStar } from "./IconStar-BlVWtAwJ.js";
import { I as IconClipboardList } from "./IconClipboardList-DCkc40yr.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_4 = { class: "reveal overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent p-6 text-white shadow-lift sm:p-8" };
const _hoisted_5 = { class: "flex flex-wrap items-center justify-between gap-4" };
const _hoisted_6 = { class: "flex items-center gap-2.5" };
const _hoisted_7 = { class: "font-display text-2xl font-bold" };
const _hoisted_8 = { class: "mt-2 text-sm text-white/70" };
const _hoisted_9 = { class: "text-right" };
const _hoisted_10 = { class: "font-display text-3xl font-bold" };
const _hoisted_11 = { class: "text-sm text-white/70" };
const _hoisted_12 = { class: "mt-6 grid gap-6 lg:grid-cols-2" };
const _hoisted_13 = { class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_14 = {
  key: 0,
  class: "mt-5 space-y-2 text-sm"
};
const _hoisted_15 = { class: "flex items-start gap-2" };
const _hoisted_16 = { class: "text-ink" };
const _hoisted_17 = { class: "text-ink-soft" };
const _hoisted_18 = {
  key: 1,
  class: "mt-4 flex items-center gap-2 border-t border-line pt-4 text-sm"
};
const _hoisted_19 = { class: "font-medium text-ink" };
const _hoisted_20 = {
  class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line",
  style: { "transition-delay": "80ms" }
};
const _hoisted_21 = { class: "mt-5 space-y-2.5 text-sm" };
const _hoisted_22 = { class: "text-ink-faint" };
const _hoisted_23 = { class: "text-ink" };
const _hoisted_24 = {
  key: 0,
  class: "reveal mt-6 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line"
};
const _hoisted_25 = { class: "mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm" };
const _hoisted_26 = { class: "text-ink-soft" };
const _hoisted_27 = { class: "text-ink" };
const _hoisted_28 = { class: "text-ink-soft" };
const _hoisted_29 = { class: "text-ink" };
const _hoisted_30 = { class: "mt-5 space-y-4 border-l-2 border-brand-100 pl-5" };
const _hoisted_31 = { class: "mt-0.5 text-xs text-ink-faint" };
const _hoisted_32 = { class: "reveal mt-6 overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_33 = ["src", "alt"];
const _hoisted_34 = { class: "min-w-0 flex-1" };
const _hoisted_35 = {
  key: 0,
  class: "mt-1 text-xs text-ink-faint"
};
const _hoisted_36 = { class: "w-24 text-right" };
const _hoisted_37 = { class: "text-sm text-ink" };
const _hoisted_38 = { class: "mt-0.5 text-xs text-ink-faint" };
const _hoisted_39 = { class: "space-y-2 bg-surface px-6 py-5 text-sm sm:px-8" };
const _hoisted_40 = { class: "flex justify-between text-ink-soft" };
const _hoisted_41 = { class: "flex justify-between text-ink-soft" };
const _hoisted_42 = {
  key: 0,
  class: "flex justify-between text-ink-soft"
};
const _hoisted_43 = { class: "flex justify-between border-t border-line pt-3 text-base" };
const _hoisted_44 = { class: "font-display text-lg font-bold text-brand-600" };
const _hoisted_45 = { class: "mt-6 flex flex-wrap items-center justify-end gap-3" };
const _hoisted_46 = ["disabled"];
const _hoisted_47 = ["disabled"];
const _hoisted_48 = ["disabled"];
const _hoisted_49 = {
  key: 3,
  class: "rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_50 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _sfc_main = {
  __name: "OrderDetailPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const order = ref(null);
    const express = ref(null);
    const loading = ref(true);
    const error = ref("");
    const busy = ref("");
    const status = computed(() => {
      var _a;
      return Number(((_a = order.value) == null ? void 0 : _a.status) || 0);
    });
    const canPay = computed(() => status.value === 2);
    const canCancel = computed(() => status.value === 2);
    const canReceive = computed(() => status.value === 4 || status.value === 5);
    const canAppraise = computed(() => {
      var _a;
      return status.value === 6 && ((_a = order.value) == null ? void 0 : _a.user_comments) != 2;
    });
    const canRefund = computed(
      () => {
        var _a;
        return !!((_a = order.value) == null ? void 0 : _a.can_refund) && [3, 4, 5, 6].includes(status.value);
      }
    );
    const goodsList = computed(() => {
      var _a;
      return ((_a = order.value) == null ? void 0 : _a.detail) || [];
    });
    const timeLine = computed(() => {
      const o = order.value;
      if (!o) return [];
      return [
        { k: "下单时间", v: o.create_time },
        { k: "支付时间", v: o.pay_time || "—" },
        { k: "发货时间", v: o.delivery_time || "—" },
        { k: "完成时间", v: o.received_time || "—" }
      ];
    });
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      router.push(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
      return false;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await userOrderApi.detail(route.params.id);
        order.value = d.order || null;
        try {
          express.value = await userOrderApi.express(route.params.id);
        } catch {
          express.value = null;
        }
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/orders");
          return;
        }
        error.value = e.message;
      }
      loading.value = false;
    }
    async function run(key, fn) {
      if (busy.value) return;
      busy.value = key;
      try {
        await fn();
        await load();
      } catch (e) {
        alert(e.message);
      }
      busy.value = "";
    }
    function cancelOrder() {
      if (!confirm(`确定取消订单 ${order.value.order_no} 吗？`)) return;
      run("cancel", () => userOrderApi.cancel(order.value.id));
    }
    async function goPay() {
      if (!confirm(`确定使用余额支付订单 ${order.value.order_no} 吗？`)) return;
      busy.value = "pay";
      try {
        const r = await userOrderApi.goPay(order.value.id, "balance");
        alert(r.msg || "支付成功");
        await load();
      } catch (e) {
        alert(e.message);
      }
      busy.value = "";
    }
    function receive() {
      if (!confirm("确认已收到商品？")) return;
      run("receive", () => userOrderApi.received(order.value.id));
    }
    function applyRefund() {
      router.push(`/user/refund/apply?order_id=${order.value.id}`);
    }
    function appraise() {
      const first = goodsList.value.find((g) => g.user_comments != 2);
      if (!first) return alert("该订单商品均已评价");
      router.push(`/user/appraise?order_id=${order.value.id}&order_detail_id=${first.id}`);
    }
    useReveal();
    onMounted(() => {
      if (ensureLogin()) load();
    });
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "订单详情",
          desc: "查看订单状态、物流与金额明细",
          crumbs: [{ label: "首页", to: "/" }, { label: "我的订单", to: "/user/orders" }, { label: "订单详情" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : order.value ? (openBlock(), createElementBlock(Fragment, { key: 2 }, [
            createBaseVNode("section", _hoisted_4, [
              createBaseVNode("div", _hoisted_5, [
                createBaseVNode("div", null, [
                  createBaseVNode("div", _hoisted_6, [
                    createVNode(unref(IconReceipt), { size: 22 }),
                    createBaseVNode("span", _hoisted_7, toDisplayString(order.value.status_txt), 1)
                  ]),
                  createBaseVNode("p", _hoisted_8, "订单号：" + toDisplayString(order.value.order_no), 1)
                ]),
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("div", _hoisted_10, " ¥" + toDisplayString(Number(order.value.pay_price || 0).toFixed(2)), 1),
                  createBaseVNode("div", _hoisted_11, toDisplayString(order.value.pay_txt || "—"), 1)
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_12, [
              createBaseVNode("section", _hoisted_13, [
                _cache[2] || (_cache[2] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                  createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                  createTextVNode(" 收货信息 ")
                ], -1)),
                order.value.address ? (openBlock(), createElementBlock("div", _hoisted_14, [
                  createBaseVNode("p", _hoisted_15, [
                    createVNode(unref(IconMapPin), {
                      size: 16,
                      class: "mt-0.5 shrink-0 text-brand-600"
                    }),
                    createBaseVNode("span", _hoisted_16, [
                      createTextVNode(toDisplayString(order.value.address.user_name) + " " + toDisplayString(order.value.address.phone), 1),
                      _cache[0] || (_cache[0] = createBaseVNode("br", null, null, -1)),
                      createBaseVNode("span", _hoisted_17, toDisplayString(order.value.address.province) + toDisplayString(order.value.address.city) + toDisplayString(order.value.address.county) + toDisplayString(order.value.address.detail), 1)
                    ])
                  ])
                ])) : createCommentVNode("", true),
                order.value.sellerInfo ? (openBlock(), createElementBlock("div", _hoisted_18, [
                  createVNode(unref(IconBuildingFactory), {
                    size: 16,
                    class: "text-brand-600"
                  }),
                  _cache[1] || (_cache[1] = createBaseVNode("span", { class: "text-ink-soft" }, "供应商：", -1)),
                  createBaseVNode("span", _hoisted_19, toDisplayString(order.value.sellerInfo.name), 1)
                ])) : createCommentVNode("", true)
              ]),
              createBaseVNode("section", _hoisted_20, [
                _cache[3] || (_cache[3] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                  createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                  createTextVNode(" 订单进度 ")
                ], -1)),
                createBaseVNode("div", _hoisted_21, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(timeLine.value, (t) => {
                    return openBlock(), createElementBlock("div", {
                      key: t.k,
                      class: "flex items-center justify-between"
                    }, [
                      createBaseVNode("span", _hoisted_22, toDisplayString(t.k), 1),
                      createBaseVNode("span", _hoisted_23, toDisplayString(t.v), 1)
                    ]);
                  }), 128))
                ])
              ])
            ]),
            express.value && express.value.detail ? (openBlock(), createElementBlock("section", _hoisted_24, [
              _cache[6] || (_cache[6] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line pb-5 font-bold text-ink" }, [
                createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                createTextVNode(" 物流信息 ")
              ], -1)),
              createBaseVNode("div", _hoisted_25, [
                createBaseVNode("span", _hoisted_26, [
                  _cache[4] || (_cache[4] = createTextVNode("快递公司：", -1)),
                  createBaseVNode("b", _hoisted_27, toDisplayString(express.value.express_name || "—"), 1)
                ]),
                createBaseVNode("span", _hoisted_28, [
                  _cache[5] || (_cache[5] = createTextVNode("运单号：", -1)),
                  createBaseVNode("b", _hoisted_29, toDisplayString(express.value.delivery_no || "—"), 1)
                ])
              ]),
              createBaseVNode("ol", _hoisted_30, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(express.value.detail, (e, i) => {
                  return openBlock(), createElementBlock("li", {
                    key: i,
                    class: "relative text-sm"
                  }, [
                    createBaseVNode("span", {
                      class: normalizeClass(["absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full", i === 0 ? "bg-brand-600" : "bg-line"])
                    }, null, 2),
                    createBaseVNode("p", {
                      class: normalizeClass(i === 0 ? "text-ink" : "text-ink-soft")
                    }, toDisplayString(e.content || e.status || e), 3),
                    createBaseVNode("p", _hoisted_31, toDisplayString(e.time || ""), 1)
                  ]);
                }), 128))
              ])
            ])) : createCommentVNode("", true),
            createBaseVNode("section", _hoisted_32, [
              _cache[11] || (_cache[11] = createBaseVNode("h3", { class: "flex items-center gap-2 border-b border-line px-6 py-5 font-bold text-ink sm:px-8" }, [
                createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                createTextVNode(" 商品清单 ")
              ], -1)),
              (openBlock(true), createElementBlock(Fragment, null, renderList(goodsList.value, (g) => {
                return openBlock(), createElementBlock("div", {
                  key: g.id,
                  class: "flex items-center gap-4 border-b border-surface-2 px-6 py-5 last:border-0 sm:px-8"
                }, [
                  createVNode(_component_RouterLink, {
                    to: `/goods/${g.goods_id}`,
                    class: "shrink-0"
                  }, {
                    default: withCtx(() => [
                      createBaseVNode("img", {
                        src: unref(imgUrl)(g.logo),
                        alt: g.goods_name,
                        class: "h-20 w-20 rounded-xl bg-surface object-cover"
                      }, null, 8, _hoisted_33)
                    ]),
                    _: 2
                  }, 1032, ["to"]),
                  createBaseVNode("div", _hoisted_34, [
                    createVNode(_component_RouterLink, {
                      to: `/goods/${g.goods_id}`,
                      class: "line-clamp-2 text-sm font-medium text-ink transition-colors hover:text-brand-600"
                    }, {
                      default: withCtx(() => [
                        createTextVNode(toDisplayString(g.goods_name), 1)
                      ]),
                      _: 2
                    }, 1032, ["to"]),
                    g.rule ? (openBlock(), createElementBlock("p", _hoisted_35, toDisplayString(g.rule), 1)) : createCommentVNode("", true)
                  ]),
                  createBaseVNode("div", _hoisted_36, [
                    createBaseVNode("div", _hoisted_37, "¥" + toDisplayString(Number(g.price || 0).toFixed(2)), 1),
                    createBaseVNode("div", _hoisted_38, "× " + toDisplayString(g.cart_num), 1)
                  ])
                ]);
              }), 128)),
              createBaseVNode("div", _hoisted_39, [
                createBaseVNode("div", _hoisted_40, [
                  _cache[7] || (_cache[7] = createBaseVNode("span", null, "商品金额", -1)),
                  createBaseVNode("span", null, "¥" + toDisplayString(Number(order.value.order_price || 0).toFixed(2)), 1)
                ]),
                createBaseVNode("div", _hoisted_41, [
                  _cache[8] || (_cache[8] = createBaseVNode("span", null, "运费", -1)),
                  createBaseVNode("span", null, "¥" + toDisplayString(Number(order.value.pay_postage || 0).toFixed(2)), 1)
                ]),
                Number(order.value.coupon_amount || 0) > 0 ? (openBlock(), createElementBlock("div", _hoisted_42, [
                  _cache[9] || (_cache[9] = createBaseVNode("span", null, "优惠", -1)),
                  createBaseVNode("span", null, "-¥" + toDisplayString(Number(order.value.coupon_amount || 0).toFixed(2)), 1)
                ])) : createCommentVNode("", true),
                createBaseVNode("div", _hoisted_43, [
                  _cache[10] || (_cache[10] = createBaseVNode("span", { class: "text-ink-soft" }, "实付", -1)),
                  createBaseVNode("b", _hoisted_44, "¥" + toDisplayString(Number(order.value.pay_price || 0).toFixed(2)), 1)
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_45, [
              createVNode(_component_RouterLink, {
                to: "/user/orders",
                class: "rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-ink"
              }, {
                default: withCtx(() => [..._cache[12] || (_cache[12] = [
                  createTextVNode(" 返回列表 ", -1)
                ])]),
                _: 1
              }),
              canCancel.value ? (openBlock(), createElementBlock("button", {
                key: 0,
                class: "rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger disabled:opacity-50",
                disabled: !!busy.value,
                onClick: cancelOrder
              }, " 取消订单 ", 8, _hoisted_46)) : createCommentVNode("", true),
              canPay.value ? (openBlock(), createElementBlock("button", {
                key: 1,
                class: "rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50",
                disabled: !!busy.value,
                onClick: goPay
              }, toDisplayString(busy.value === "pay" ? "支付中…" : "去支付"), 9, _hoisted_47)) : createCommentVNode("", true),
              canReceive.value ? (openBlock(), createElementBlock("button", {
                key: 2,
                class: "rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-glow transition-colors hover:bg-brand-500 disabled:opacity-50",
                disabled: !!busy.value,
                onClick: receive
              }, " 确认收货 ", 8, _hoisted_48)) : createCommentVNode("", true),
              canAppraise.value ? (openBlock(), createElementBlock("button", {
                key: 3,
                class: "inline-flex items-center gap-1.5 rounded-xl border border-brand-300 bg-white px-6 py-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50",
                onClick: appraise
              }, [
                createVNode(unref(IconStar), { size: 16 }),
                _cache[13] || (_cache[13] = createTextVNode(" 评价 ", -1))
              ])) : createCommentVNode("", true),
              canRefund.value ? (openBlock(), createElementBlock("button", {
                key: 4,
                class: "inline-flex items-center gap-1.5 rounded-xl bg-white px-6 py-2.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger",
                onClick: applyRefund
              }, [
                createVNode(unref(IconClipboardList), { size: 16 }),
                _cache[14] || (_cache[14] = createTextVNode(" 申请售后 ", -1))
              ])) : createCommentVNode("", true)
            ])
          ], 64)) : !error.value ? (openBlock(), createElementBlock("div", _hoisted_49, [
            createBaseVNode("span", _hoisted_50, [
              createVNode(unref(IconShoppingCart), { size: 30 })
            ]),
            _cache[16] || (_cache[16] = createBaseVNode("p", { class: "mt-5 text-sm text-ink-soft" }, "订单不存在或已被删除", -1)),
            createVNode(_component_RouterLink, {
              to: "/user/orders",
              class: "mt-6 inline-block rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
            }, {
              default: withCtx(() => [..._cache[15] || (_cache[15] = [
                createTextVNode(" 返回我的订单 ", -1)
              ])]),
              _: 1
            })
          ])) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=OrderDetailPage-CagwSLac.js.map
