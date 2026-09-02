import { a as createElementBlock, b as createBaseVNode, i as createVNode, u as unref, l as createTextVNode, t as toDisplayString, k as withCtx, z as computed, r as resolveComponent, x as useRoute, o as openBlock } from "./index-E7JgOb0l.js";
import { I as IconCircleCheck } from "./IconCircleCheck-Cy8sd3K6.js";
import { I as IconReceipt } from "./IconReceipt-Uobm0Wka.js";
import { I as IconShoppingBag } from "./IconShoppingBag-DaV_-HTb.js";
import { I as IconArrowRight } from "./IconArrowRight-BhKjOvbj.js";
const _hoisted_1 = { class: "container-px py-16" };
const _hoisted_2 = { class: "mx-auto max-w-lg rounded-3xl bg-white p-10 text-center shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50" };
const _hoisted_4 = { class: "mt-2 text-sm text-ink-soft" };
const _hoisted_5 = { class: "font-display text-xl font-bold text-brand-600" };
const _hoisted_6 = { class: "mt-6 rounded-2xl bg-surface-2 px-5 py-4 text-left" };
const _hoisted_7 = { class: "flex items-center justify-between text-sm" };
const _hoisted_8 = { class: "flex items-center gap-1.5 text-ink-soft" };
const _hoisted_9 = { class: "font-mono text-ink" };
const _hoisted_10 = { class: "mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center" };
const _sfc_main = {
  __name: "OrderResultPage",
  setup(__props) {
    const route = useRoute();
    const orderNo = computed(() => String(route.query.no || ""));
    const amount = computed(() => route.query.amount || "0.00");
    const payWay = computed(() => route.query.pay_way || "");
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("span", _hoisted_3, [
            createVNode(unref(IconCircleCheck), {
              size: 44,
              class: "text-green-500"
            })
          ]),
          _cache[3] || (_cache[3] = createBaseVNode("h1", { class: "mt-6 font-display text-2xl font-bold text-ink" }, "订单提交成功", -1)),
          createBaseVNode("p", _hoisted_4, [
            createTextVNode(" 使用 " + toDisplayString(payWay.value || "账户余额") + " 支付 ", 1),
            createBaseVNode("b", _hoisted_5, "¥" + toDisplayString(amount.value), 1)
          ]),
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("div", _hoisted_7, [
              createBaseVNode("span", _hoisted_8, [
                createVNode(unref(IconReceipt), { size: 15 }),
                _cache[0] || (_cache[0] = createTextVNode(" 订单号 ", -1))
              ]),
              createBaseVNode("span", _hoisted_9, toDisplayString(orderNo.value), 1)
            ])
          ]),
          createBaseVNode("div", _hoisted_10, [
            createVNode(_component_RouterLink, {
              to: "/user/orders",
              class: "inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
            }, {
              default: withCtx(() => [
                createVNode(unref(IconShoppingBag), { size: 16 }),
                _cache[1] || (_cache[1] = createTextVNode(" 查看订单 ", -1))
              ]),
              _: 1
            }),
            createVNode(_component_RouterLink, {
              to: "/goods",
              class: "inline-flex items-center justify-center gap-2 rounded-xl border border-line px-8 py-3 text-sm font-semibold text-ink-soft transition-colors hover:border-brand-300 hover:text-brand-600"
            }, {
              default: withCtx(() => [
                _cache[2] || (_cache[2] = createTextVNode(" 继续购物 ", -1)),
                createVNode(unref(IconArrowRight), { size: 16 })
              ]),
              _: 1
            })
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=OrderResultPage-BA9kVsem.js.map
