import { c as createVueComponent, o as onMounted, e as createElementBlock, g as createVNode, f as createBaseVNode, F as Fragment, i as renderList, t as toDisplayString, s as createCommentVNode, D as computed, r as ref, E as useRouter, d as openBlock, n as normalizeStyle, u as unref, h as createTextVNode, k as normalizeClass, j as createBlock } from "./index-CqVPCBTs.js";
import { g as balanceApi } from "./shop-Cf-38YbF.js";
import { _ as _sfc_main$1 } from "./PageHeader-CmyZXzLq.js";
import { u as useReveal } from "./useReveal-DvErJ29Q.js";
import { I as IconWallet } from "./IconWallet-Dp1L1gVe.js";
import "./index-DkY0vqUR.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowDownLeft = createVueComponent("outline", "arrow-down-left", "ArrowDownLeft", [["path", { "d": "M17 7l-10 10", "key": "svg-0" }], ["path", { "d": "M16 17l-9 0l0 -9", "key": "svg-1" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowUpRight = createVueComponent("outline", "arrow-up-right", "ArrowUpRight", [["path", { "d": "M17 7l-10 10", "key": "svg-0" }], ["path", { "d": "M8 7l9 0l0 9", "key": "svg-1" }]]);
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "grid gap-4 sm:grid-cols-3" };
const _hoisted_3 = { class: "flex items-center gap-2 text-sm text-ink-faint" };
const _hoisted_4 = { class: "mt-2.5 font-display text-2xl font-bold text-ink" };
const _hoisted_5 = { class: "mt-1 text-xs text-ink-faint" };
const _hoisted_6 = { class: "mt-8 flex items-center gap-2" };
const _hoisted_7 = ["onClick"];
const _hoisted_8 = {
  key: 0,
  class: "mt-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_9 = { class: "mt-5 overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_10 = {
  key: 0,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_11 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_12 = { class: "flex items-center gap-2" };
const _hoisted_13 = { class: "truncate text-sm text-ink" };
const _hoisted_14 = { class: "w-full text-xs text-ink-faint sm:w-40" };
const _hoisted_15 = { class: "w-full text-xs text-ink-faint sm:w-32 sm:text-right" };
const _hoisted_16 = { class: "hidden" };
const _hoisted_17 = {
  key: 1,
  class: "mt-6 flex items-center justify-center gap-2"
};
const _hoisted_18 = ["onClick"];
const limit = 10;
const _sfc_main = {
  __name: "BalancePage",
  setup(__props) {
    const router = useRouter();
    const logs = ref([]);
    const total = ref(0);
    const page = ref(1);
    const type = ref("");
    const totalInfo = ref({ balance: 0, rechargeAmount: 0, spendAmount: 0 });
    const loading = ref(true);
    const error = ref("");
    const tabs = [
      { label: "全部", value: "" },
      { label: "消费", value: 1 },
      { label: "充值", value: 2 }
    ];
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      const path = router.currentRoute.value.fullPath;
      router.push(`/login?redirect=${encodeURIComponent(path)}`);
      return false;
    }
    const isIncome = (t) => Number(t) !== 1;
    async function loadInfo() {
      try {
        totalInfo.value = await balanceApi.totalInfo() || totalInfo.value;
      } catch {
      }
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await balanceApi.list(type.value, page.value, limit);
        logs.value = d.data || [];
        total.value = d.total || 0;
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/balance");
          return;
        }
        error.value = e.message;
      }
      loading.value = false;
    }
    function switchTab(v) {
      type.value = v;
      page.value = 1;
      load();
    }
    function goPage(p) {
      page.value = p;
      load();
    }
    const cards = computed(() => [
      { k: "账户余额", v: `¥${Number(totalInfo.value.balance || 0).toFixed(2)}`, sub: "可用于下单支付" },
      { k: "累计充值", v: `¥${Math.abs(Number(totalInfo.value.rechargeAmount || 0)).toFixed(2)}`, sub: "历史充值总额" },
      // 后端对消费流水以负数记账，展示时取绝对值
      { k: "累计消费", v: `¥${Math.abs(Number(totalInfo.value.spendAmount || 0)).toFixed(2)}`, sub: "历史消费总额" }
    ]);
    useReveal();
    onMounted(() => {
      if (!ensureLogin()) return;
      loadInfo();
      load();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "账户余额",
          desc: "余额收支明细与充值记录",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "账户余额" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(cards.value, (c, i) => {
              return openBlock(), createElementBlock("div", {
                key: c.k,
                class: "reveal rounded-2xl bg-white p-6 shadow-card ring-1 ring-line",
                style: normalizeStyle({ transitionDelay: `${i * 60}ms` })
              }, [
                createBaseVNode("div", _hoisted_3, [
                  createVNode(unref(IconWallet), { size: 16 }),
                  createTextVNode(" " + toDisplayString(c.k), 1)
                ]),
                createBaseVNode("div", _hoisted_4, toDisplayString(c.v), 1),
                createBaseVNode("div", _hoisted_5, toDisplayString(c.sub), 1)
              ], 4);
            }), 128))
          ]),
          createBaseVNode("div", _hoisted_6, [
            (openBlock(), createElementBlock(Fragment, null, renderList(tabs, (t) => {
              return createBaseVNode("button", {
                key: t.label,
                class: normalizeClass(["rounded-xl px-5 py-2 text-sm font-medium transition-colors", type.value === t.value ? "bg-tech-500 text-white shadow-tech-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-tech-500"]),
                onClick: ($event) => switchTab(t.value)
              }, toDisplayString(t.label), 11, _hoisted_7);
            }), 64))
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_8, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          createBaseVNode("div", _hoisted_9, [
            loading.value ? (openBlock(), createElementBlock("div", _hoisted_10, "加载中…")) : !logs.value.length ? (openBlock(), createElementBlock("div", _hoisted_11, " 暂无" + toDisplayString(type.value === 1 ? "消费" : type.value === 2 ? "充值" : "") + "记录 ", 1)) : (openBlock(), createElementBlock(Fragment, { key: 2 }, [
              _cache[0] || (_cache[0] = createBaseVNode("div", { class: "hidden grid-cols-[1fr_auto_auto_auto] gap-4 border-b border-line px-6 py-3 text-xs text-ink-faint sm:grid" }, [
                createBaseVNode("span", null, "说明"),
                createBaseVNode("span", { class: "w-20 text-right" }, "金额"),
                createBaseVNode("span", { class: "w-40" }, "时间"),
                createBaseVNode("span", { class: "w-32 text-right" }, "关联订单")
              ], -1)),
              (openBlock(true), createElementBlock(Fragment, null, renderList(logs.value, (l, i) => {
                return openBlock(), createElementBlock("div", {
                  key: l.id,
                  class: "grid grid-cols-1 gap-2 border-b border-surface-2 px-6 py-4 last:border-0 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-4"
                }, [
                  createBaseVNode("div", _hoisted_12, [
                    createBaseVNode("span", {
                      class: normalizeClass(["flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", isIncome(l.type) ? "bg-emerald-50 text-emerald-600" : "bg-danger/5 text-danger"])
                    }, [
                      isIncome(l.type) ? (openBlock(), createBlock(unref(IconArrowDownLeft), {
                        key: 0,
                        size: 15
                      })) : (openBlock(), createBlock(unref(IconArrowUpRight), {
                        key: 1,
                        size: 15
                      }))
                    ], 2),
                    createBaseVNode("span", _hoisted_13, toDisplayString(l.remark || (isIncome(l.type) ? "充值" : "消费")), 1)
                  ]),
                  createBaseVNode("span", {
                    class: normalizeClass(["w-full text-sm font-semibold sm:w-20 sm:text-right", isIncome(l.type) ? "text-emerald-600" : "text-danger"])
                  }, toDisplayString(isIncome(l.type) ? "+" : "-") + toDisplayString(Math.abs(Number(l.balance || 0)).toFixed(2)), 3),
                  createBaseVNode("span", _hoisted_14, toDisplayString(l.create_time), 1),
                  createBaseVNode("span", _hoisted_15, toDisplayString(l.order_no || "-"), 1),
                  createBaseVNode("span", _hoisted_16, toDisplayString(i), 1)
                ]);
              }), 128))
            ], 64))
          ]),
          total.value > limit ? (openBlock(), createElementBlock("div", _hoisted_17, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(Math.ceil(total.value / limit), (p) => {
              return openBlock(), createElementBlock("button", {
                key: p,
                class: normalizeClass(["h-9 min-w-9 rounded-lg px-3 text-sm transition-colors", p === page.value ? "bg-tech-500 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-tech-500"]),
                onClick: ($event) => goPage(p)
              }, toDisplayString(p), 11, _hoisted_18);
            }), 128))
          ])) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=BalancePage-D3R72lBL.js.map
