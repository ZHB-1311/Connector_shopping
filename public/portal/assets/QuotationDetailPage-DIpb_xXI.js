import { s as onMounted, a as createElementBlock, i as createVNode, u as unref, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, x as useRoute, o as openBlock } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_4 = {
  key: 2,
  class: "space-y-6"
};
const _hoisted_5 = { class: "grid gap-4 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:grid-cols-3" };
const _hoisted_6 = { class: "text-xs text-ink-faint" };
const _hoisted_7 = { class: "mt-1 text-ink" };
const _hoisted_8 = {
  key: 0,
  class: "overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line"
};
const _hoisted_9 = { class: "overflow-x-auto" };
const _hoisted_10 = { class: "w-full text-sm" };
const _hoisted_11 = { class: "divide-y divide-line" };
const _hoisted_12 = { class: "px-4 py-3 text-ink" };
const _hoisted_13 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_14 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_15 = { class: "px-4 py-3 text-right" };
const _hoisted_16 = { class: "px-4 py-3 text-right" };
const _hoisted_17 = { class: "px-4 py-3 text-right font-semibold text-ink" };
const _hoisted_18 = { class: "bg-surface" };
const _hoisted_19 = { class: "px-4 py-3 text-right font-bold text-danger" };
const _hoisted_20 = {
  key: 1,
  class: "rounded-3xl bg-white p-6 shadow-card ring-1 ring-line"
};
const _hoisted_21 = ["href"];
const _sfc_main = {
  __name: "QuotationDetailPage",
  setup(__props) {
    const route = useRoute();
    const quotation = ref({});
    const products = ref([]);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await api.get("/user.quotation/detail", { id: route.params.id });
        quotation.value = d.info || {};
        products.value = (quotation.value.products || []).map((p) => ({
          ...p,
          amount: p.amount ?? Number(p.quantity) * Number(p.unit_price)
        }));
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: `报价单 ${quotation.value.quotation_no || unref(route).params.id}`,
          crumbs: [{ label: "首页", to: "/" }, { label: "报价单", to: "/quotation" }, { label: "详情" }]
        }, null, 8, ["title"]),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("div", _hoisted_5, [
              (openBlock(true), createElementBlock(Fragment, null, renderList({
                供应商: quotation.value.supplier_name,
                联系人: quotation.value.supplier_contact,
                电话: quotation.value.supplier_phone,
                邮箱: quotation.value.supplier_email,
                含税: quotation.value.tax_included ? "是" : "否",
                含运费: quotation.value.freight_included ? "是" : "否",
                付款条件: quotation.value.payment_terms,
                有效期至: quotation.value.valid_until,
                交货天数: quotation.value.delivery_days,
                备注: quotation.value.remarks
              }, (v, k) => {
                return openBlock(), createElementBlock("div", {
                  key: k,
                  class: "text-sm"
                }, [
                  createBaseVNode("p", _hoisted_6, toDisplayString(k), 1),
                  createBaseVNode("p", _hoisted_7, toDisplayString(v || "-"), 1)
                ]);
              }), 128))
            ]),
            products.value.length ? (openBlock(), createElementBlock("div", _hoisted_8, [
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("table", _hoisted_10, [
                  _cache[1] || (_cache[1] = createBaseVNode("thead", { class: "bg-surface text-left text-xs text-ink-soft" }, [
                    createBaseVNode("tr", null, [
                      createBaseVNode("th", { class: "px-4 py-3" }, "产品"),
                      createBaseVNode("th", { class: "px-4 py-3" }, "分类"),
                      createBaseVNode("th", { class: "px-4 py-3" }, "单位"),
                      createBaseVNode("th", { class: "px-4 py-3 text-right" }, "数量"),
                      createBaseVNode("th", { class: "px-4 py-3 text-right" }, "单价"),
                      createBaseVNode("th", { class: "px-4 py-3 text-right" }, "金额")
                    ])
                  ], -1)),
                  createBaseVNode("tbody", _hoisted_11, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(products.value, (p, i) => {
                      return openBlock(), createElementBlock("tr", { key: i }, [
                        createBaseVNode("td", _hoisted_12, toDisplayString(p.product_name), 1),
                        createBaseVNode("td", _hoisted_13, toDisplayString(p.category_name), 1),
                        createBaseVNode("td", _hoisted_14, toDisplayString(p.unit), 1),
                        createBaseVNode("td", _hoisted_15, toDisplayString(p.quantity), 1),
                        createBaseVNode("td", _hoisted_16, "¥" + toDisplayString(Number(p.unit_price).toFixed(2)), 1),
                        createBaseVNode("td", _hoisted_17, "¥" + toDisplayString(Number(p.amount).toFixed(2)), 1)
                      ]);
                    }), 128))
                  ]),
                  createBaseVNode("tfoot", _hoisted_18, [
                    createBaseVNode("tr", null, [
                      _cache[0] || (_cache[0] = createBaseVNode("td", {
                        colspan: "5",
                        class: "px-4 py-3 text-right text-sm text-ink-soft"
                      }, "合计", -1)),
                      createBaseVNode("td", _hoisted_19, "¥" + toDisplayString(Number(quotation.value.total_amount).toFixed(2)), 1)
                    ])
                  ])
                ])
              ])
            ])) : createCommentVNode("", true),
            quotation.value.attachments && quotation.value.attachments.length ? (openBlock(), createElementBlock("div", _hoisted_20, [
              _cache[2] || (_cache[2] = createBaseVNode("p", { class: "mb-3 text-sm font-semibold text-ink" }, "附件", -1)),
              (openBlock(true), createElementBlock(Fragment, null, renderList(quotation.value.attachments, (a, i) => {
                return openBlock(), createElementBlock("a", {
                  key: i,
                  href: a.url || a.path,
                  target: "_blank",
                  class: "mr-3 inline-block rounded-lg bg-surface px-3 py-2 text-xs text-brand-600 hover:bg-surface-strong"
                }, toDisplayString(a.name || a.original_name), 9, _hoisted_21);
              }), 128))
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
//# sourceMappingURL=QuotationDetailPage-DIpb_xXI.js.map
