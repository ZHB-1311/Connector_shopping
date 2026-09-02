import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconBuildingFactory } from "./IconBuildingFactory-N09-7d6Y.js";
import { c as createVueComponent, a as createElementBlock, i as createVNode, b as createBaseVNode, l as createTextVNode, F as Fragment, d as renderList, k as withCtx, r as resolveComponent, o as openBlock, g as normalizeStyle, e as createBlock, f as resolveDynamicComponent, t as toDisplayString } from "./index-E7JgOb0l.js";
import { I as IconEye } from "./IconEye-Bb5wTHju.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconBulb = createVueComponent("outline", "bulb", "Bulb", [["path", { "d": "M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7", "key": "svg-0" }], ["path", { "d": "M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3", "key": "svg-1" }], ["path", { "d": "M9.7 17l4.6 0", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconHeartHandshake = createVueComponent("outline", "heart-handshake", "HeartHandshake", [["path", { "d": "M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572", "key": "svg-0" }], ["path", { "d": "M12 6l-3.293 3.293a1 1 0 0 0 0 1.414l.543 .543c.69 .69 1.81 .69 2.5 0l1 -1a3.182 3.182 0 0 1 4.5 0l2.25 2.25", "key": "svg-1" }], ["path", { "d": "M12.5 15.5l2 2", "key": "svg-2" }], ["path", { "d": "M15 13l2 2", "key": "svg-3" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconTarget = createVueComponent("outline", "target", "Target", [["path", { "d": "M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "key": "svg-0" }], ["path", { "d": "M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0", "key": "svg-1" }], ["path", { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconTool = createVueComponent("outline", "tool", "Tool", [["path", { "d": "M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5", "key": "svg-0" }]]);
const _hoisted_1 = { class: "container-px py-14 sm:py-16" };
const _hoisted_2 = { class: "mx-auto max-w-3xl" };
const _hoisted_3 = { class: "mt-8 grid gap-5 sm:grid-cols-3" };
const _hoisted_4 = { class: "mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-500 text-white shadow-glow" };
const _hoisted_5 = { class: "mt-4 font-semibold text-ink" };
const _hoisted_6 = { class: "mt-1 text-sm text-ink-soft" };
const _hoisted_7 = { class: "mt-8 grid gap-5 sm:grid-cols-3" };
const _hoisted_8 = { class: "mt-3 text-sm font-bold tracking-wide text-ink" };
const _hoisted_9 = { class: "mt-1.5 text-xs leading-relaxed text-ink-soft" };
const _hoisted_10 = { class: "reveal mt-12 text-center" };
const _sfc_main = {
  __name: "AboutPage",
  setup(__props) {
    const cards = [
      { icon: IconBuildingFactory, t: "厂家直供", d: "源头厂商合作，价格透明" },
      { icon: IconTool, t: "替代方案", d: "专业替代料查询与匹配" },
      { icon: IconHeartHandshake, t: "深度服务", d: "BOM 询价与定制化采购" }
    ];
    const values = [
      { icon: IconTarget, t: "使命", d: "用数据与供应链能力，为企业降本增效" },
      { icon: IconEye, t: "愿景", d: "成为值得信赖的元器件供应链伙伴" },
      { icon: IconBulb, t: "价值观", d: "专业、透明、可靠、共赢" }
    ];
    useReveal();
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "关于我们",
          desc: "专注电子元器件供应链的专业采购平台",
          crumbs: [{ label: "首页", to: "/" }, { label: "关于我们" }]
        }),
        createBaseVNode("section", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            _cache[1] || (_cache[1] = createBaseVNode("div", { class: "reveal rounded-3xl bg-white p-8 shadow-card ring-1 ring-line sm:p-10" }, [
              createBaseVNode("h2", { class: "flex items-center gap-3 text-lg font-bold text-ink" }, [
                createBaseVNode("span", { class: "h-6 w-1 rounded-full bg-brand-500" }),
                createTextVNode(" 我们是谁 ")
              ]),
              createBaseVNode("div", { class: "mt-5 space-y-4 text-[15px] leading-relaxed text-ink-soft" }, [
                createBaseVNode("p", null, " 我们是一站式电子元器件 B2B 供应链平台，专注于连接器、TYPE-C、排针排母、USB、SIM 卡座等多品类元器件的供应与采购。 "),
                createBaseVNode("p", null, " 平台连接源头厂商与采购方，提供厂家直供、一件代发、替代料查询、BOM 询价等专业服务，帮助客户降本增效。 "),
                createBaseVNode("p", null, " 我们致力于用数据与供应链能力，为电子制造企业提供高效、透明、可靠的元器件采购体验。 ")
              ])
            ], -1)),
            createBaseVNode("div", _hoisted_3, [
              (openBlock(), createElementBlock(Fragment, null, renderList(cards, (c, i) => {
                return createBaseVNode("div", {
                  key: c.t,
                  class: "reveal rounded-2xl bg-white p-6 text-center shadow-card ring-1 ring-line card-hover",
                  style: normalizeStyle({ transitionDelay: `${i * 80}ms` })
                }, [
                  createBaseVNode("span", _hoisted_4, [
                    (openBlock(), createBlock(resolveDynamicComponent(c.icon), {
                      size: 24,
                      stroke: "1.6"
                    }))
                  ]),
                  createBaseVNode("div", _hoisted_5, toDisplayString(c.t), 1),
                  createBaseVNode("div", _hoisted_6, toDisplayString(c.d), 1)
                ], 4);
              }), 64))
            ]),
            createBaseVNode("div", _hoisted_7, [
              (openBlock(), createElementBlock(Fragment, null, renderList(values, (v, i) => {
                return createBaseVNode("div", {
                  key: v.t,
                  class: "reveal rounded-2xl border border-line bg-surface-2/60 p-6 text-center",
                  style: normalizeStyle({ transitionDelay: `${i * 80}ms` })
                }, [
                  (openBlock(), createBlock(resolveDynamicComponent(v.icon), {
                    size: 22,
                    stroke: "1.6",
                    class: "mx-auto text-brand-600"
                  })),
                  createBaseVNode("div", _hoisted_8, toDisplayString(v.t), 1),
                  createBaseVNode("div", _hoisted_9, toDisplayString(v.d), 1)
                ], 4);
              }), 64))
            ]),
            createBaseVNode("div", _hoisted_10, [
              createVNode(_component_RouterLink, {
                to: "/purchase",
                class: "inline-flex items-center gap-2 rounded-xl bg-brand-600 px-9 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
              }, {
                default: withCtx(() => [..._cache[0] || (_cache[0] = [
                  createTextVNode(" 开始合作 ", -1)
                ])]),
                _: 1
              })
            ])
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=AboutPage-oEwdUhv3.js.map
