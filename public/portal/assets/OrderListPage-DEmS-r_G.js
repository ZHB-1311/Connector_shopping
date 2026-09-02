import { o as onMounted, e as createElementBlock, g as createVNode, f as createBaseVNode, F as Fragment, i as renderList, u as unref, t as toDisplayString, j as createBlock, w as withCtx, s as createCommentVNode, r as ref, b as resolveComponent, E as useRouter, d as openBlock, k as normalizeClass, h as createTextVNode } from "./index-CqVPCBTs.js";
import { u as userOrderApi } from "./shop-Cf-38YbF.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-CmyZXzLq.js";
import { I as IconShoppingBag } from "./IconShoppingBag-DKHqIg9Y.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-10" };
const _hoisted_2 = { class: "flex flex-wrap gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = {
  key: 0,
  class: "flex justify-center py-24"
};
const _hoisted_5 = {
  key: 1,
  class: "mx-auto mt-8 max-w-md rounded-3xl bg-white py-16 text-center shadow-card ring-1 ring-line"
};
const _hoisted_6 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_7 = { class: "mt-5 text-ink-soft" };
const _hoisted_8 = {
  key: 2,
  class: "mt-6 space-y-4"
};
const _hoisted_9 = { class: "flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-3.5" };
const _hoisted_10 = { class: "flex items-center gap-3 text-xs text-ink-faint" };
const _hoisted_11 = { class: "font-mono" };
const _hoisted_12 = { class: "flex flex-wrap items-center gap-4 px-6 py-4" };
const _hoisted_13 = { class: "flex flex-1 flex-wrap items-center gap-4" };
const _hoisted_14 = { class: "h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line" };
const _hoisted_15 = ["src", "alt"];
const _hoisted_16 = {
  key: 1,
  class: "flex h-full items-center justify-center text-lg font-bold text-tech-200"
};
const _hoisted_17 = { class: "max-w-[220px]" };
const _hoisted_18 = { class: "line-clamp-2 text-sm font-medium text-ink" };
const _hoisted_19 = { class: "mt-0.5 text-xs text-ink-faint" };
const _hoisted_20 = { class: "text-right" };
const _hoisted_21 = { class: "text-sm text-ink-soft" };
const _hoisted_22 = { class: "font-display text-lg font-bold text-ink" };
const _hoisted_23 = { class: "mt-0.5 text-xs text-ink-faint" };
const _hoisted_24 = { class: "flex items-center justify-end gap-2.5 border-t border-line px-6 py-3" };
const _hoisted_25 = ["disabled", "onClick"];
const _hoisted_26 = ["disabled", "onClick"];
const _hoisted_27 = ["disabled", "onClick"];
const _sfc_main = {
  __name: "OrderListPage",
  setup(__props) {
    const router = useRouter();
    const tabs = [
      { label: "全部", status: "" },
      { label: "待支付", status: "2" },
      { label: "待发货", status: "3" },
      { label: "待收货", status: "4" },
      { label: "已完成", status: "6" },
      { label: "已取消", status: "7,8" }
    ];
    const activeTab = ref("");
    const orders = ref([]);
    const loading = ref(true);
    const error = ref("");
    const busyId = ref(0);
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await userOrderApi.list(activeTab.value, 1, 20);
        orders.value = d.data || [];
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
    function switchTab(s) {
      activeTab.value = s;
      load();
    }
    async function cancelOrder(o) {
      if (!confirm(`确定取消订单 ${o.order_no} 吗？`)) return;
      busyId.value = o.id;
      try {
        await userOrderApi.cancel(o.id);
        alert("订单已取消");
        load();
      } catch (e) {
        alert(e.message);
      }
      busyId.value = 0;
    }
    async function goPay(o) {
      if (!confirm(`确定使用余额支付订单 ${o.order_no} 吗？`)) return;
      busyId.value = o.id;
      try {
        const r = await userOrderApi.goPay(o.id, "balance");
        alert(r.msg || "支付成功");
        load();
      } catch (e) {
        alert(e.message);
      }
      busyId.value = 0;
    }
    async function receive(o) {
      if (!confirm(`确认已收到订单 ${o.order_no} 的商品？`)) return;
      busyId.value = o.id;
      try {
        await userOrderApi.received(o.id);
        alert("确认收货成功");
        load();
      } catch (e) {
        alert(e.message);
      }
      busyId.value = 0;
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "我的订单",
          desc: "查看订单状态与物流信息",
          crumbs: [{ label: "首页", to: "/" }, { label: "我的订单" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            (openBlock(), createElementBlock(Fragment, null, renderList(tabs, (t) => {
              return createBaseVNode("button", {
                key: t.status,
                class: normalizeClass(["rounded-full px-5 py-2 text-sm font-medium transition-all", activeTab.value === t.status ? "bg-tech-500 text-white shadow-tech-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-tech-500"]),
                onClick: ($event) => switchTab(t.status)
              }, toDisplayString(t.label), 11, _hoisted_3);
            }), 64))
          ]),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_4, [..._cache[0] || (_cache[0] = [
            createBaseVNode("div", { class: "h-10 w-10 animate-spin rounded-full border-4 border-tech-200 border-t-tech-500" }, null, -1)
          ])])) : !orders.value.length ? (openBlock(), createElementBlock("div", _hoisted_5, [
            createBaseVNode("span", _hoisted_6, [
              createVNode(unref(IconShoppingBag), { size: 30 })
            ]),
            createBaseVNode("p", _hoisted_7, toDisplayString(error.value || "暂无相关订单"), 1),
            !error.value ? (openBlock(), createBlock(_component_RouterLink, {
              key: 0,
              to: "/goods",
              class: "mt-6 inline-flex items-center gap-2 rounded-xl bg-tech-500 px-8 py-3 text-sm font-semibold text-white shadow-tech-glow hover:bg-tech-400"
            }, {
              default: withCtx(() => [..._cache[1] || (_cache[1] = [
                createTextVNode(" 去逛逛 ", -1)
              ])]),
              _: 1
            })) : createCommentVNode("", true)
          ])) : (openBlock(), createElementBlock("div", _hoisted_8, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(orders.value, (o) => {
              return openBlock(), createElementBlock("div", {
                key: o.id,
                class: "rounded-2xl bg-white shadow-card ring-1 ring-line"
              }, [
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("div", _hoisted_10, [
                    createBaseVNode("span", _hoisted_11, toDisplayString(o.order_no), 1),
                    createBaseVNode("span", null, toDisplayString(o.create_time), 1)
                  ]),
                  createBaseVNode("span", {
                    class: normalizeClass(["text-sm font-semibold", Number(o.status) === 2 ? "text-danger" : "text-tech-500"])
                  }, toDisplayString(o.status_txt), 3)
                ]),
                createBaseVNode("div", _hoisted_12, [
                  createBaseVNode("div", _hoisted_13, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(o.detail, (d, di) => {
                      return openBlock(), createElementBlock("div", {
                        key: di,
                        class: "flex items-center gap-3"
                      }, [
                        createBaseVNode("div", _hoisted_14, [
                          d.goods_image ? (openBlock(), createElementBlock("img", {
                            key: 0,
                            src: unref(imgUrl)(d.goods_image),
                            alt: d.goods_name,
                            class: "h-full w-full object-cover"
                          }, null, 8, _hoisted_15)) : (openBlock(), createElementBlock("span", _hoisted_16, toDisplayString(String(d.goods_name || "?").charAt(0)), 1))
                        ]),
                        createBaseVNode("div", _hoisted_17, [
                          createBaseVNode("p", _hoisted_18, toDisplayString(d.goods_name), 1),
                          createBaseVNode("p", _hoisted_19, "¥" + toDisplayString(Number(d.goods_price || 0).toFixed(2)) + " × " + toDisplayString(d.goods_num), 1)
                        ])
                      ]);
                    }), 128))
                  ]),
                  createBaseVNode("div", _hoisted_20, [
                    createBaseVNode("p", _hoisted_21, [
                      _cache[2] || (_cache[2] = createTextVNode("实付 ", -1)),
                      createBaseVNode("b", _hoisted_22, "¥" + toDisplayString(Number(o.pay_price || 0).toFixed(2)), 1)
                    ]),
                    createBaseVNode("p", _hoisted_23, toDisplayString(o.pay_txt), 1)
                  ])
                ]),
                createBaseVNode("div", _hoisted_24, [
                  createVNode(_component_RouterLink, {
                    to: `/user/orders/${o.id}`,
                    class: "rounded-xl px-5 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-tech-500"
                  }, {
                    default: withCtx(() => [..._cache[3] || (_cache[3] = [
                      createTextVNode(" 订单详情 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["to"]),
                  String(o.status) === "2" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                    createBaseVNode("button", {
                      class: "rounded-xl px-5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-danger hover:ring-danger",
                      disabled: busyId.value === o.id,
                      onClick: ($event) => cancelOrder(o)
                    }, " 取消订单 ", 8, _hoisted_25),
                    createBaseVNode("button", {
                      class: "rounded-xl bg-tech-500 px-6 py-2 text-sm font-semibold text-white shadow-tech-glow transition-colors hover:bg-tech-400 disabled:opacity-50",
                      disabled: busyId.value === o.id,
                      onClick: ($event) => goPay(o)
                    }, " 去支付 ", 8, _hoisted_26)
                  ], 64)) : createCommentVNode("", true),
                  String(o.status) === "4" ? (openBlock(), createElementBlock("button", {
                    key: 1,
                    class: "rounded-xl bg-tech-500 px-6 py-2 text-sm font-semibold text-white shadow-tech-glow transition-colors hover:bg-tech-400 disabled:opacity-50",
                    disabled: busyId.value === o.id,
                    onClick: ($event) => receive(o)
                  }, " 确认收货 ", 8, _hoisted_27)) : createCommentVNode("", true),
                  String(o.status) === "6" ? (openBlock(), createBlock(_component_RouterLink, {
                    key: 2,
                    to: `/user/orders/${o.id}`,
                    class: "rounded-xl border border-tech-300 px-5 py-2 text-sm font-semibold text-tech-500 transition-colors hover:bg-tech-50"
                  }, {
                    default: withCtx(() => [..._cache[4] || (_cache[4] = [
                      createTextVNode(" 去评价 ", -1)
                    ])]),
                    _: 1
                  }, 8, ["to"])) : createCommentVNode("", true)
                ])
              ]);
            }), 128))
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=OrderListPage-DEmS-r_G.js.map
