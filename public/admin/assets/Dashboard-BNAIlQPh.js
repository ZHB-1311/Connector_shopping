import { a as adminPost } from "./api-BAwx2C8h.js";
import { c as createVueComponent } from "./createVueComponent-C73jNvs2.js";
import { b as IconPackage, a as IconClipboardList, I as IconBuildingFactory } from "./IconPackage-uBvC54To.js";
import { o as onMounted, c as createElementBlock, a as createBaseVNode, F as Fragment, l as renderList, b as createVNode, u as unref, k as withCtx, g as ref, m as computed, p as resolveComponent, i as openBlock, y as normalizeClass, q as createBlock, s as resolveDynamicComponent, f as createTextVNode, t as toDisplayString } from "./admin-BMc8BK93.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowUpRight = createVueComponent("outline", "arrow-up-right", "ArrowUpRight", [["path", { "d": "M17 7l-10 10", "key": "svg-0" }], ["path", { "d": "M8 7l9 0l0 9", "key": "svg-1" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconSparkles = createVueComponent("outline", "sparkles", "Sparkles", [["path", { "d": "M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6", "key": "svg-0" }]]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "grid gap-5 md:grid-cols-3" };
const _hoisted_3 = { class: "flex items-start justify-between" };
const _hoisted_4 = { class: "flex items-center gap-0.5 rounded-lg bg-success/10 px-2 py-1 text-[11px] font-semibold text-success" };
const _hoisted_5 = { class: "mt-5 font-display text-3xl font-bold tracking-tight text-ink" };
const _hoisted_6 = { class: "mt-1 text-sm text-ink-soft" };
const _hoisted_7 = { class: "relative overflow-hidden rounded-3xl bg-brand-600 p-10 text-white shadow-lift" };
const _hoisted_8 = { class: "relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between" };
const _hoisted_9 = { class: "flex items-center gap-2.5" };
const _sfc_main = {
  __name: "Dashboard",
  setup(__props) {
    const goodsCount = ref(0);
    const purchaseCount = ref(0);
    const supplyCount = ref(0);
    const cards = computed(() => [
      { icon: IconPackage, label: "商品总数", value: goodsCount.value, color: "from-brand-500 to-brand-700" },
      { icon: IconClipboardList, label: "采购询价单", value: purchaseCount.value, color: "from-accent to-brand-600" },
      { icon: IconBuildingFactory, label: "供应信息", value: supplyCount.value, color: "from-emerald-500 to-teal-600" }
    ]);
    onMounted(async () => {
      var _a, _b;
      try {
        const g = await adminPost("/goods/index", { limit: 1, name: "", sku: "", glm: "", cate_id: 0, tab_type: 1, type: 1 });
        goodsCount.value = g.goodsNum || 0;
      } catch {
      }
      try {
        const p = await adminPost("/purchase/index", { limit: 1, type: 0, cate_id: 0, name: "" });
        purchaseCount.value = ((_a = p.list) == null ? void 0 : _a.total) || 0;
      } catch {
      }
      try {
        const s = await adminPost("/supply/index", { limit: 1, type: 0, cate_id: 0, name: "" });
        supplyCount.value = ((_b = s.list) == null ? void 0 : _b.total) || 0;
      } catch {
      }
    });
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(cards.value, (c) => {
            return openBlock(), createElementBlock("div", {
              key: c.label,
              class: "group relative overflow-hidden rounded-2xl bg-white p-6 shadow-card ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-lift"
            }, [
              createBaseVNode("div", {
                class: normalizeClass(["absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-10", c.color])
              }, null, 2),
              createBaseVNode("div", _hoisted_3, [
                createBaseVNode("span", {
                  class: normalizeClass(["flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-glow", c.color])
                }, [
                  (openBlock(), createBlock(resolveDynamicComponent(c.icon), {
                    size: 22,
                    stroke: "1.8"
                  }))
                ], 2),
                createBaseVNode("span", _hoisted_4, [
                  createVNode(unref(IconArrowUpRight), { size: 12 }),
                  _cache[0] || (_cache[0] = createTextVNode(" 实时 ", -1))
                ])
              ]),
              createBaseVNode("div", _hoisted_5, toDisplayString(c.value.toLocaleString()), 1),
              createBaseVNode("div", _hoisted_6, toDisplayString(c.label), 1)
            ]);
          }), 128))
        ]),
        createBaseVNode("div", _hoisted_7, [
          _cache[4] || (_cache[4] = createBaseVNode("div", { class: "absolute inset-0 bg-grid opacity-20" }, null, -1)),
          _cache[5] || (_cache[5] = createBaseVNode("div", {
            class: "absolute inset-0",
            style: { "background": "radial-gradient(70% 120% at 85% 0%, rgb(255 255 255 / 0.16) 0%, transparent 55%)" }
          }, null, -1)),
          createBaseVNode("div", _hoisted_8, [
            createBaseVNode("div", null, [
              createBaseVNode("div", _hoisted_9, [
                createVNode(unref(IconSparkles), {
                  size: 22,
                  class: "text-brand-200"
                }),
                _cache[1] || (_cache[1] = createBaseVNode("h2", { class: "text-xl font-bold" }, "欢迎使用元器件供应链管理后台", -1))
              ]),
              _cache[2] || (_cache[2] = createBaseVNode("p", { class: "mt-2 text-sm text-white/70" }, "从左侧菜单开始管理商品、采购询价与供应商", -1))
            ]),
            createVNode(_component_RouterLink, {
              to: "/goods",
              class: "inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-lift transition-all hover:bg-brand-50 active:scale-95"
            }, {
              default: withCtx(() => [..._cache[3] || (_cache[3] = [
                createTextVNode(" 前往商品管理 ", -1)
              ])]),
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
//# sourceMappingURL=Dashboard-BNAIlQPh.js.map
