import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, w as withDirectives, v as vModelText, G as vModelCheckbox, l as createTextVNode, F as Fragment, d as renderList, k as withCtx, m as ref, r as resolveComponent, A as useRouter, o as openBlock } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = { class: "grid gap-6 lg:grid-cols-2" };
const _hoisted_4 = { class: "rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "grid grid-cols-2 gap-4" };
const _hoisted_6 = { class: "col-span-2" };
const _hoisted_7 = { class: "col-span-2" };
const _hoisted_8 = { class: "col-span-2" };
const _hoisted_9 = { class: "flex items-center gap-2 text-sm text-ink" };
const _hoisted_10 = { class: "flex items-center gap-2 text-sm text-ink" };
const _hoisted_11 = { class: "col-span-2" };
const _hoisted_12 = { class: "rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_13 = ["onUpdate:modelValue"];
const _hoisted_14 = ["onUpdate:modelValue"];
const _hoisted_15 = ["onUpdate:modelValue"];
const _hoisted_16 = ["onUpdate:modelValue"];
const _hoisted_17 = { class: "col-span-2 flex gap-2" };
const _hoisted_18 = ["onUpdate:modelValue"];
const _hoisted_19 = ["onClick"];
const _hoisted_20 = { class: "mt-4 flex items-center justify-between border-t border-line pt-4" };
const _hoisted_21 = { class: "text-xl font-bold text-danger" };
const _hoisted_22 = { class: "mt-6 flex justify-end gap-3" };
const _hoisted_23 = ["disabled"];
const _sfc_main = {
  __name: "QuotationCreatePage",
  setup(__props) {
    const router = useRouter();
    const quotationNo = ref("");
    const form = ref({
      qid: 0,
      quotation_no: "",
      supplier_name: "",
      supplier_contact: "",
      supplier_phone: "",
      supplier_email: "",
      tax: 1,
      freight: 0,
      payment_terms: "",
      valid_until: "",
      delivery_days: "",
      remarks: "",
      status: 1,
      save: ""
    });
    const products = ref([{ product_name: "", category_name: "", unit: "", quantity: 1, unit_price: 0 }]);
    const loading = ref(false);
    const error = ref("");
    function total() {
      return products.value.reduce((s, p) => s + Number(p.quantity || 0) * Number(p.unit_price || 0), 0);
    }
    async function loadNo() {
      try {
        quotationNo.value = await api.get("/user.quotation/no");
        form.value.quotation_no = quotationNo.value;
      } catch (e) {
      }
    }
    function addRow() {
      products.value.push({ product_name: "", category_name: "", unit: "", quantity: 1, unit_price: 0 });
    }
    function removeRow(i) {
      if (products.value.length > 1) products.value.splice(i, 1);
    }
    async function submit(save) {
      error.value = "";
      form.value.save = save;
      const payload = {
        ...form.value,
        products: products.value.filter((p) => p.product_name),
        tax_included: form.value.tax,
        freight_included: form.value.freight
      };
      loading.value = true;
      try {
        const res = await fetch("/api/user.quotation/save", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + (localStorage.getItem("token") || "")
          },
          body: JSON.stringify(payload)
        });
        const j = await res.json();
        if (j.code === 0) {
          router.push("/quotation");
        } else {
          error.value = j.msg || "保存失败";
        }
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    onMounted(loadNo);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "新建报价单",
          desc: `报价单号 ${quotationNo.value || "-"}`,
          crumbs: [{ label: "首页", to: "/" }, { label: "报价单", to: "/quotation" }, { label: "新建" }]
        }, null, 8, ["desc"]),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          createBaseVNode("div", _hoisted_3, [
            createBaseVNode("div", _hoisted_4, [
              _cache[23] || (_cache[23] = createBaseVNode("h3", { class: "mb-4 text-base font-bold text-ink" }, "供应商信息", -1)),
              createBaseVNode("div", _hoisted_5, [
                createBaseVNode("div", _hoisted_6, [
                  _cache[12] || (_cache[12] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "供应商名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.supplier_name = $event),
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.supplier_name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[13] || (_cache[13] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "联系人", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.supplier_contact = $event),
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.supplier_contact]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[14] || (_cache[14] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "电话", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.supplier_phone = $event),
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.supplier_phone]
                  ])
                ]),
                createBaseVNode("div", _hoisted_7, [
                  _cache[15] || (_cache[15] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "邮箱", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.supplier_email = $event),
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.supplier_email]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[16] || (_cache[16] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "付款条件", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.payment_terms = $event),
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                    placeholder: "如 月结30天"
                  }, null, 512), [
                    [vModelText, form.value.payment_terms]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[17] || (_cache[17] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "有效期至", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => form.value.valid_until = $event),
                    type: "date",
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.valid_until]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[18] || (_cache[18] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "交货天数", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.value.delivery_days = $event),
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400",
                    placeholder: "如 7 天"
                  }, null, 512), [
                    [vModelText, form.value.delivery_days]
                  ])
                ]),
                createBaseVNode("div", _hoisted_8, [
                  _cache[19] || (_cache[19] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "采购单号 (qid)", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.value.qid = $event),
                    type: "number",
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [
                      vModelText,
                      form.value.qid,
                      void 0,
                      { number: true }
                    ]
                  ])
                ]),
                createBaseVNode("label", _hoisted_9, [
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => form.value.tax = $event),
                    type: "checkbox",
                    "true-value": 1,
                    "false-value": 0
                  }, null, 512), [
                    [
                      vModelCheckbox,
                      form.value.tax,
                      void 0,
                      { number: true }
                    ]
                  ]),
                  _cache[20] || (_cache[20] = createTextVNode(" 含税 ", -1))
                ]),
                createBaseVNode("label", _hoisted_10, [
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => form.value.freight = $event),
                    type: "checkbox",
                    "true-value": 1,
                    "false-value": 0
                  }, null, 512), [
                    [
                      vModelCheckbox,
                      form.value.freight,
                      void 0,
                      { number: true }
                    ]
                  ]),
                  _cache[21] || (_cache[21] = createTextVNode(" 含运费 ", -1))
                ]),
                createBaseVNode("div", _hoisted_11, [
                  _cache[22] || (_cache[22] = createBaseVNode("label", { class: "mb-1 block text-xs text-ink-soft" }, "备注", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => form.value.remarks = $event),
                    rows: "2",
                    class: "w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 512), [
                    [vModelText, form.value.remarks]
                  ])
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_12, [
              createBaseVNode("div", { class: "mb-4 flex items-center justify-between" }, [
                _cache[24] || (_cache[24] = createBaseVNode("h3", { class: "text-base font-bold text-ink" }, "产品明细", -1)),
                createBaseVNode("button", {
                  class: "rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700",
                  onClick: addRow
                }, "+ 添加产品")
              ]),
              (openBlock(true), createElementBlock(Fragment, null, renderList(products.value, (p, i) => {
                return openBlock(), createElementBlock("div", {
                  key: i,
                  class: "mb-3 grid grid-cols-6 gap-2"
                }, [
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": ($event) => p.product_name = $event,
                    class: "col-span-2 rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400",
                    placeholder: "产品名"
                  }, null, 8, _hoisted_13), [
                    [vModelText, p.product_name]
                  ]),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": ($event) => p.category_name = $event,
                    class: "rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400",
                    placeholder: "分类"
                  }, null, 8, _hoisted_14), [
                    [vModelText, p.category_name]
                  ]),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": ($event) => p.unit = $event,
                    class: "rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400",
                    placeholder: "单位"
                  }, null, 8, _hoisted_15), [
                    [vModelText, p.unit]
                  ]),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": ($event) => p.quantity = $event,
                    type: "number",
                    min: "1",
                    class: "rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 8, _hoisted_16), [
                    [
                      vModelText,
                      p.quantity,
                      void 0,
                      { number: true }
                    ]
                  ]),
                  createBaseVNode("div", _hoisted_17, [
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": ($event) => p.unit_price = $event,
                      type: "number",
                      min: "0",
                      step: "0.01",
                      class: "w-full rounded-xl border border-line bg-surface px-2 py-2 text-sm outline-none focus:border-brand-400",
                      placeholder: "单价"
                    }, null, 8, _hoisted_18), [
                      [
                        vModelText,
                        p.unit_price,
                        void 0,
                        { number: true }
                      ]
                    ]),
                    createBaseVNode("button", {
                      class: "shrink-0 text-xs text-ink-faint hover:text-danger",
                      onClick: ($event) => removeRow(i)
                    }, "×", 8, _hoisted_19)
                  ])
                ]);
              }), 128)),
              createBaseVNode("div", _hoisted_20, [
                _cache[25] || (_cache[25] = createBaseVNode("span", { class: "text-sm text-ink-soft" }, "合计", -1)),
                createBaseVNode("span", _hoisted_21, "¥" + toDisplayString(total().toFixed(2)), 1)
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_22, [
            createVNode(_component_RouterLink, {
              to: "/quotation",
              class: "rounded-xl bg-surface px-5 py-2.5 text-sm text-ink"
            }, {
              default: withCtx(() => [..._cache[26] || (_cache[26] = [
                createTextVNode("取消", -1)
              ])]),
              _: 1
            }),
            createBaseVNode("button", {
              class: "rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700",
              disabled: loading.value,
              onClick: _cache[11] || (_cache[11] = ($event) => submit(1))
            }, " 提交报价 ", 8, _hoisted_23)
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=QuotationCreatePage-DPnODMsp.js.map
