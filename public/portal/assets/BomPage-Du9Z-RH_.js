import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, w as withDirectives, v as vModelText, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, A as useRouter, r as resolveComponent, o as openBlock, k as withCtx, l as createTextVNode } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_3 = {
  key: 0,
  class: "mb-4 rounded-xl bg-success/10 px-4 py-2 text-sm text-success ring-1 ring-success/20"
};
const _hoisted_4 = {
  key: 1,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-2 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_5 = {
  key: 2,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_6 = {
  key: 3,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_7 = {
  key: 4,
  class: "overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line"
};
const _hoisted_8 = { class: "overflow-x-auto" };
const _hoisted_9 = { class: "w-full text-sm" };
const _hoisted_10 = { class: "divide-y divide-line" };
const _hoisted_11 = { class: "px-4 py-3" };
const _hoisted_12 = { class: "font-medium text-ink" };
const _hoisted_13 = { class: "text-xs text-ink-faint" };
const _hoisted_14 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_15 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_16 = { class: "px-4 py-3 font-semibold text-danger" };
const _hoisted_17 = { class: "px-4 py-3 text-right" };
const _hoisted_18 = { class: "inline-flex gap-2" };
const _hoisted_19 = ["onClick"];
const _sfc_main = {
  __name: "BomPage",
  setup(__props) {
    useRouter();
    const key = ref("");
    const num = ref("");
    const brand = ref("");
    const rows = ref([]);
    const loading = ref(false);
    const error = ref("");
    const cartMsg = ref("");
    function minPrice(g) {
      const lp = g.listprice || [];
      if (!lp.length) return 0;
      const nums = lp.map((i) => Number(i.price)).filter((n) => !isNaN(n));
      return nums.length ? Math.min(...nums) : 0;
    }
    async function search() {
      loading.value = true;
      error.value = "";
      cartMsg.value = "";
      try {
        const d = await api.get("/goods.bom/search", {
          key: key.value.trim(),
          num: num.value.trim(),
          brand: brand.value,
          limit: 50
        });
        rows.value = d.list && Array.isArray(d.list) ? d.list : [];
      } catch (e) {
        error.value = e.message;
        rows.value = [];
      }
      loading.value = false;
    }
    async function addCart(g) {
      cartMsg.value = "";
      try {
        await api.get("/goods.bom/addCart", {
          "pid[]": g.id,
          "num[]": 1
        });
        cartMsg.value = `已加入购物车：${g.name}`;
      } catch (e) {
        cartMsg.value = e.message;
      }
    }
    onMounted(search);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "BOM 物料查询",
          desc: "按物料号 / 型号 / 数量批量检索",
          crumbs: [{ label: "首页", to: "/" }, { label: "BOM 查询" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", null, [
              _cache[3] || (_cache[3] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "物料号/型号", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => key.value = $event),
                class: "w-56 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "如 HYC134-NA-250"
              }, null, 512), [
                [vModelText, key.value]
              ])
            ]),
            createBaseVNode("div", null, [
              _cache[4] || (_cache[4] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "数量", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => num.value = $event),
                class: "w-28 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "10"
              }, null, 512), [
                [vModelText, num.value]
              ])
            ]),
            createBaseVNode("div", null, [
              _cache[5] || (_cache[5] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "品牌", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => brand.value = $event),
                class: "w-32 rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                placeholder: "Amphenol"
              }, null, 512), [
                [vModelText, brand.value]
              ])
            ]),
            createBaseVNode("button", {
              class: "rounded-xl bg-brand-600 px-6 py-2 text-sm font-semibold text-white hover:bg-brand-700",
              onClick: search
            }, " 查询 ")
          ]),
          cartMsg.value ? (openBlock(), createElementBlock("p", _hoisted_3, toDisplayString(cartMsg.value), 1)) : createCommentVNode("", true),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, "查询中…")) : !rows.value.length ? (openBlock(), createElementBlock("div", _hoisted_6, " 未查询到物料，换个条件试试 ")) : (openBlock(), createElementBlock("div", _hoisted_7, [
            createBaseVNode("div", _hoisted_8, [
              createBaseVNode("table", _hoisted_9, [
                _cache[7] || (_cache[7] = createBaseVNode("thead", { class: "bg-surface text-left text-xs text-ink-soft" }, [
                  createBaseVNode("tr", null, [
                    createBaseVNode("th", { class: "px-4 py-3" }, "型号/名称"),
                    createBaseVNode("th", { class: "px-4 py-3" }, "品牌"),
                    createBaseVNode("th", { class: "px-4 py-3" }, "阶梯价"),
                    createBaseVNode("th", { class: "px-4 py-3" }, "最低单价"),
                    createBaseVNode("th", { class: "px-4 py-3 text-right" }, "操作")
                  ])
                ], -1)),
                createBaseVNode("tbody", _hoisted_10, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (g) => {
                    return openBlock(), createElementBlock("tr", {
                      key: g.id
                    }, [
                      createBaseVNode("td", _hoisted_11, [
                        createBaseVNode("p", _hoisted_12, toDisplayString(g.sku || g.name), 1),
                        createBaseVNode("p", _hoisted_13, toDisplayString(g.name), 1)
                      ]),
                      createBaseVNode("td", _hoisted_14, toDisplayString(g.brand_id || "-"), 1),
                      createBaseVNode("td", _hoisted_15, [
                        (openBlock(true), createElementBlock(Fragment, null, renderList(g.listprice || [], (p, i) => {
                          return openBlock(), createElementBlock("span", {
                            key: i,
                            class: "mr-2 inline-block rounded bg-surface px-1.5 py-0.5 text-xs"
                          }, toDisplayString(p.num) + " → ¥" + toDisplayString(p.price), 1);
                        }), 128))
                      ]),
                      createBaseVNode("td", _hoisted_16, "¥" + toDisplayString(Number(minPrice(g)).toFixed(2)), 1),
                      createBaseVNode("td", _hoisted_17, [
                        createBaseVNode("div", _hoisted_18, [
                          createVNode(_component_RouterLink, {
                            to: `/goods/${g.id}`,
                            class: "rounded-lg bg-surface px-3 py-1.5 text-xs text-ink hover:bg-surface-strong"
                          }, {
                            default: withCtx(() => [..._cache[6] || (_cache[6] = [
                              createTextVNode("详情", -1)
                            ])]),
                            _: 1
                          }, 8, ["to"]),
                          createBaseVNode("button", {
                            class: "rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700",
                            onClick: ($event) => addCart(g)
                          }, "加入购物车", 8, _hoisted_19)
                        ])
                      ])
                    ]);
                  }), 128))
                ])
              ])
            ])
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=BomPage-Du9Z-RH_.js.map
