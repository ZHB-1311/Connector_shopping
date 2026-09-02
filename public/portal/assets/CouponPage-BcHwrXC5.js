import { a as addonApi } from "./addon-Ds1XVzXj.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, o as openBlock } from "./index-E7JgOb0l.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_4 = { key: 2 };
const _hoisted_5 = {
  key: 0,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_6 = {
  key: 1,
  class: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
};
const _hoisted_7 = { class: "flex items-center gap-4" };
const _hoisted_8 = { class: "flex h-20 w-24 flex-col items-center justify-center rounded-2xl bg-brand-600 text-white" };
const _hoisted_9 = { class: "text-xl font-bold" };
const _hoisted_10 = { class: "text-xs text-white/80" };
const _hoisted_11 = { class: "font-semibold text-ink" };
const _hoisted_12 = { class: "mt-1 text-xs text-ink-faint" };
const _hoisted_13 = {
  key: 0,
  class: "mt-0.5 text-xs text-ink-faint"
};
const _hoisted_14 = ["onClick"];
const _hoisted_15 = {
  key: 2,
  class: "mt-12"
};
const _hoisted_16 = { class: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" };
const _hoisted_17 = { class: "font-semibold text-ink" };
const _hoisted_18 = { class: "mt-1 text-2xl font-bold text-brand-600" };
const _hoisted_19 = { class: "mt-1 text-xs text-ink-faint" };
const _sfc_main = {
  __name: "CouponPage",
  setup(__props) {
    const list = ref([]);
    const myList = ref([]);
    const loading = ref(true);
    const error = ref("");
    function fmtValidity(c) {
      if (c.validity_type === 1) return `有效期至 ${(c.end_time || "").slice(0, 10)}`;
      return `领取后 ${c.receive_useful_day || 0} 天内有效`;
    }
    function fmtRule(c) {
      if (c.is_threshold === 1 && Number(c.threshold_amount) > 0) {
        return `满 ¥${Number(c.threshold_amount).toFixed(2)} 可用`;
      }
      return "无门槛";
    }
    function fmtAmount(c) {
      if (c.type === 2 && Number(c.discount) > 0) {
        return `${c.discount}折`;
      }
      return `¥${Number(c.amount).toFixed(2)}`;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        list.value = await addonApi.get("/addons/coupon/api.index/getCouponList");
        myList.value = await addonApi.get("/addons/coupon/api.UserCoupon/myCoupon");
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function receive(c) {
      if (!confirm(`确认领取「${c.name}」优惠券？`)) return;
      try {
        await addonApi.post("/addons/coupon/index.index/receive", { id: c.id });
        alert("领取成功");
        load();
      } catch (e) {
        alert(e.message);
      }
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "领券中心",
          desc: "优惠券，下单更划算",
          crumbs: [{ label: "首页", to: "/" }, { label: "领券中心" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : (openBlock(), createElementBlock("div", _hoisted_4, [
            !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_5, " 暂无可领取的优惠券 ")) : (openBlock(), createElementBlock("div", _hoisted_6, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (c) => {
                return openBlock(), createElementBlock("div", {
                  key: c.id,
                  class: "reveal flex items-center justify-between rounded-3xl bg-white p-5 shadow-card ring-1 ring-line"
                }, [
                  createBaseVNode("div", _hoisted_7, [
                    createBaseVNode("div", _hoisted_8, [
                      createBaseVNode("span", _hoisted_9, toDisplayString(fmtAmount(c)), 1),
                      createBaseVNode("span", _hoisted_10, toDisplayString(fmtRule(c)), 1)
                    ]),
                    createBaseVNode("div", null, [
                      createBaseVNode("p", _hoisted_11, toDisplayString(c.name), 1),
                      createBaseVNode("p", _hoisted_12, toDisplayString(fmtValidity(c)), 1),
                      Number(c.max_receive_num) > 0 ? (openBlock(), createElementBlock("p", _hoisted_13, " 限领 " + toDisplayString(c.max_receive_num) + " 张 ", 1)) : createCommentVNode("", true)
                    ])
                  ]),
                  createBaseVNode("button", {
                    onClick: ($event) => receive(c),
                    class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
                  }, " 领取 ", 8, _hoisted_14)
                ]);
              }), 128))
            ])),
            myList.value.length ? (openBlock(), createElementBlock("div", _hoisted_15, [
              _cache[0] || (_cache[0] = createBaseVNode("h3", { class: "mb-4 text-lg font-bold text-ink" }, "我的优惠券", -1)),
              createBaseVNode("div", _hoisted_16, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(myList.value, (c) => {
                  return openBlock(), createElementBlock("div", {
                    key: c.id,
                    class: "rounded-3xl border border-line bg-white p-5 shadow-card"
                  }, [
                    createBaseVNode("p", _hoisted_17, toDisplayString(c.name), 1),
                    createBaseVNode("p", _hoisted_18, toDisplayString(fmtAmount(c)), 1),
                    createBaseVNode("p", _hoisted_19, toDisplayString(fmtRule(c)), 1)
                  ]);
                }), 128))
              ])
            ])) : createCommentVNode("", true)
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=CouponPage-BcHwrXC5.js.map
