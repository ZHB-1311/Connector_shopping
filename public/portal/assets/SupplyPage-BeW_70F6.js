import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { c as createVueComponent, s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, u as unref, l as createTextVNode, F as Fragment, d as renderList, p as createCommentVNode, k as withCtx, m as ref, r as resolveComponent, o as openBlock, n as normalizeClass, t as toDisplayString } from "./index-E7JgOb0l.js";
import { I as IconFlame } from "./IconFlame-DCqVOdbR.js";
import { I as IconStar } from "./IconStar-BlVWtAwJ.js";
import { I as IconArrowRight } from "./IconArrowRight-BhKjOvbj.js";
import { I as IconShieldCheck } from "./IconShieldCheck-B6vNaeKg.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconTimeline = createVueComponent("outline", "timeline", "Timeline", [["path", { "d": "M4 16l6 -7l5 5l5 -6", "key": "svg-0" }], ["path", { "d": "M14 14a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "key": "svg-1" }], ["path", { "d": "M9 9a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "key": "svg-2" }], ["path", { "d": "M3 16a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "key": "svg-3" }], ["path", { "d": "M19 8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", "key": "svg-4" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconTrophy = createVueComponent("outline", "trophy", "Trophy", [["path", { "d": "M8 21l8 0", "key": "svg-0" }], ["path", { "d": "M12 17l0 4", "key": "svg-1" }], ["path", { "d": "M7 4l10 0", "key": "svg-2" }], ["path", { "d": "M17 4v8a5 5 0 0 1 -10 0v-8", "key": "svg-3" }], ["path", { "d": "M3 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0", "key": "svg-4" }], ["path", { "d": "M17 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0", "key": "svg-5" }]]);
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "grid gap-8 lg:grid-cols-2" };
const _hoisted_3 = { class: "reveal rounded-3xl bg-white p-7 shadow-card ring-1 ring-line" };
const _hoisted_4 = { class: "mb-6 flex items-center justify-between" };
const _hoisted_5 = { class: "flex items-center gap-2.5 text-lg font-bold text-ink" };
const _hoisted_6 = { class: "flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600" };
const _hoisted_7 = { class: "space-y-2" };
const _hoisted_8 = { class: "flex w-8 shrink-0 justify-center" };
const _hoisted_9 = {
  key: 1,
  class: "pt-1.5 font-medium text-ink-faint"
};
const _hoisted_10 = { class: "min-w-0 flex-1" };
const _hoisted_11 = { class: "truncate font-semibold text-ink" };
const _hoisted_12 = { class: "mt-1 flex items-center gap-3 text-xs text-ink-faint" };
const _hoisted_13 = { class: "flex items-center gap-1" };
const _hoisted_14 = { class: "flex items-center gap-1" };
const _hoisted_15 = { class: "shrink-0 text-right" };
const _hoisted_16 = { class: "font-display text-lg font-bold text-brand-600" };
const _hoisted_17 = {
  key: 0,
  class: "py-12 text-center text-sm text-ink-faint"
};
const _hoisted_18 = {
  class: "reveal rounded-3xl bg-white p-7 shadow-card ring-1 ring-line",
  style: { "transition-delay": "100ms" }
};
const _hoisted_19 = { class: "mb-6 flex items-center justify-between" };
const _hoisted_20 = { class: "flex items-center gap-2.5 text-lg font-bold text-ink" };
const _hoisted_21 = { class: "flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-orange-500" };
const _hoisted_22 = { class: "space-y-2" };
const _hoisted_23 = { class: "min-w-0 flex-1" };
const _hoisted_24 = { class: "truncate font-semibold text-ink" };
const _hoisted_25 = { class: "mt-1 text-xs text-ink-faint" };
const _hoisted_26 = { class: "flex shrink-0 items-center gap-2" };
const _hoisted_27 = {
  key: 0,
  class: "py-12 text-center text-sm text-ink-faint"
};
const _hoisted_28 = { class: "reveal mt-8 grid gap-5 sm:grid-cols-3" };
const _hoisted_29 = { class: "flex h-10 w-10 items-center justify-center rounded-xl bg-success/10 text-success" };
const _hoisted_30 = { class: "font-semibold text-ink" };
const _hoisted_31 = { class: "reveal relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent p-10 text-center text-white shadow-lift" };
const _hoisted_32 = { class: "relative" };
const _sfc_main = {
  __name: "SupplyPage",
  setup(__props) {
    const suppliers = ref([]);
    const categories = ref([]);
    const medal = ["bg-amber-400", "bg-slate-300", "bg-amber-700"];
    async function fetchJson(url) {
      try {
        const r = await fetch(url, { cache: "no-store" });
        const text = await r.text();
        const j = JSON.parse(text.replace(/^\uFEFF/, ""));
        return j.code === 1 ? j.data || [] : [];
      } catch {
        return [];
      }
    }
    useReveal();
    onMounted(async () => {
      suppliers.value = await fetchJson("/index/supply/getSupplierRanking");
      categories.value = await fetchJson("/index/supply/getCategoryHotRank");
    });
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "供应链中心",
          desc: "优质供应商与热门品类一览，助您高效选型与采购",
          crumbs: [{ label: "首页", to: "/" }, { label: "供应链" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("section", _hoisted_3, [
              createBaseVNode("div", _hoisted_4, [
                createBaseVNode("h2", _hoisted_5, [
                  createBaseVNode("span", _hoisted_6, [
                    createVNode(unref(IconTrophy), { size: 19 })
                  ]),
                  _cache[0] || (_cache[0] = createTextVNode(" 供应商排行榜 ", -1))
                ]),
                _cache[1] || (_cache[1] = createBaseVNode("span", { class: "text-xs text-ink-faint" }, "按综合评分", -1))
              ]),
              createBaseVNode("div", _hoisted_7, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(suppliers.value, (s, i) => {
                  return openBlock(), createElementBlock("div", {
                    key: s.id,
                    class: "flex items-center gap-4 rounded-2xl p-3.5 transition-colors hover:bg-surface-2/60"
                  }, [
                    createBaseVNode("div", _hoisted_8, [
                      i < 3 ? (openBlock(), createElementBlock("span", {
                        key: 0,
                        class: normalizeClass(["flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white shadow-card", medal[i]])
                      }, toDisplayString(i + 1), 3)) : (openBlock(), createElementBlock("span", _hoisted_9, toDisplayString(i + 1), 1))
                    ]),
                    createBaseVNode("div", _hoisted_10, [
                      createBaseVNode("div", _hoisted_11, toDisplayString(s.supplier_name), 1),
                      createBaseVNode("div", _hoisted_12, [
                        createBaseVNode("span", _hoisted_13, [
                          createVNode(unref(IconStar), {
                            size: 13,
                            class: "text-warning"
                          }),
                          createTextVNode(" " + toDisplayString(s.avg_rating), 1)
                        ]),
                        createBaseVNode("span", _hoisted_14, [
                          createVNode(unref(IconTimeline), { size: 13 }),
                          createTextVNode(" 响应 " + toDisplayString(s.avg_response_time) + "min ", 1)
                        ])
                      ])
                    ]),
                    createBaseVNode("div", _hoisted_15, [
                      createBaseVNode("div", _hoisted_16, toDisplayString(s.credibility), 1),
                      _cache[2] || (_cache[2] = createBaseVNode("div", { class: "text-xs text-ink-faint" }, "信誉分", -1))
                    ])
                  ]);
                }), 128))
              ]),
              !suppliers.value.length ? (openBlock(), createElementBlock("div", _hoisted_17, "暂无数据")) : createCommentVNode("", true)
            ]),
            createBaseVNode("section", _hoisted_18, [
              createBaseVNode("div", _hoisted_19, [
                createBaseVNode("h2", _hoisted_20, [
                  createBaseVNode("span", _hoisted_21, [
                    createVNode(unref(IconFlame), { size: 19 })
                  ]),
                  _cache[3] || (_cache[3] = createTextVNode(" 热门品类 ", -1))
                ]),
                _cache[4] || (_cache[4] = createBaseVNode("span", { class: "text-xs text-ink-faint" }, "按热度排序", -1))
              ]),
              createBaseVNode("div", _hoisted_22, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(categories.value, (c, i) => {
                  return openBlock(), createElementBlock("div", {
                    key: c.id,
                    class: "group flex items-center gap-4 rounded-2xl p-3.5 transition-colors hover:bg-surface-2/60"
                  }, [
                    createBaseVNode("span", {
                      class: normalizeClass(["w-8 shrink-0 text-center font-display font-bold", i < 3 ? "text-brand-600" : "text-ink-faint"])
                    }, toDisplayString(i + 1), 3),
                    createBaseVNode("div", _hoisted_23, [
                      createBaseVNode("div", _hoisted_24, toDisplayString(c.name), 1),
                      createBaseVNode("div", _hoisted_25, toDisplayString(c.supplier_count || 0) + " 家供应商", 1)
                    ]),
                    createBaseVNode("div", _hoisted_26, [
                      c.growth ? (openBlock(), createElementBlock("span", {
                        key: 0,
                        class: normalizeClass(["rounded-md px-2 py-0.5 text-[11px] font-semibold", c.growth >= 0 ? "bg-success/10 text-success" : "bg-danger/10 text-danger"])
                      }, toDisplayString(c.growth >= 0 ? "+" : "") + toDisplayString(c.growth) + "% ", 3)) : createCommentVNode("", true),
                      createVNode(_component_RouterLink, {
                        to: `/goods?cate=${c.id}`,
                        class: "flex items-center gap-0.5 text-sm font-semibold text-brand-600 transition-all group-hover:gap-1.5"
                      }, {
                        default: withCtx(() => [
                          _cache[5] || (_cache[5] = createTextVNode(" 选购 ", -1)),
                          createVNode(unref(IconArrowRight), { size: 14 })
                        ]),
                        _: 1
                      }, 8, ["to"])
                    ])
                  ]);
                }), 128))
              ]),
              !categories.value.length ? (openBlock(), createElementBlock("div", _hoisted_27, "暂无数据")) : createCommentVNode("", true)
            ])
          ]),
          createBaseVNode("div", _hoisted_28, [
            (openBlock(), createElementBlock(Fragment, null, renderList(["资质审核", "货源验厂", "履约保障"], (g) => {
              return createBaseVNode("div", {
                key: g,
                class: "flex items-center gap-3 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line"
              }, [
                createBaseVNode("span", _hoisted_29, [
                  createVNode(unref(IconShieldCheck), { size: 21 })
                ]),
                createBaseVNode("div", null, [
                  createBaseVNode("p", _hoisted_30, toDisplayString(g), 1),
                  _cache[6] || (_cache[6] = createBaseVNode("p", { class: "text-xs text-ink-soft" }, "全链路供应商质量管理", -1))
                ])
              ]);
            }), 64))
          ]),
          createBaseVNode("div", _hoisted_31, [
            _cache[10] || (_cache[10] = createBaseVNode("div", { class: "absolute inset-0 bg-grid opacity-20" }, null, -1)),
            createBaseVNode("div", _hoisted_32, [
              _cache[8] || (_cache[8] = createBaseVNode("h3", { class: "text-2xl font-bold" }, "需要对接优质供应商？", -1)),
              _cache[9] || (_cache[9] = createBaseVNode("p", { class: "mt-2 text-white/75" }, "提交采购需求，我们为您匹配最合适的供应商", -1)),
              createVNode(_component_RouterLink, {
                to: "/purchase",
                class: "mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-3 font-semibold text-brand-700 shadow-lift transition-all hover:bg-brand-50 active:scale-95"
              }, {
                default: withCtx(() => [
                  _cache[7] || (_cache[7] = createTextVNode(" 立即询价 ", -1)),
                  createVNode(unref(IconArrowRight), { size: 16 })
                ]),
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
//# sourceMappingURL=SupplyPage-BeW_70F6.js.map
