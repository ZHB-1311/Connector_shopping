import { o as onMounted, e as createElementBlock, g as createVNode, f as createBaseVNode, H as withModifiers, u as unref, h as createTextVNode, A as withDirectives, B as vModelText, t as toDisplayString, l as createCommentVNode, F as Fragment, i as renderList, w as withCtx, D as useRoute, J as reactive, r as ref, b as resolveComponent, d as openBlock, m as normalizeStyle, j as createBlock, s as resolveDynamicComponent, K as IconClock } from "./index-D4q6T2G4.js";
import { _ as _sfc_main$1 } from "./PageHeader-BH-dHN02.js";
import { u as useReveal } from "./useReveal-Bkyzn5Ae.js";
import { I as IconClipboardList } from "./IconClipboardList-nZ9PYTk1.js";
import { I as IconShieldCheck } from "./IconShieldCheck-DvZF6roh.js";
import { I as IconHeadset } from "./IconHeadset-BJWKo4K0.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]" };
const _hoisted_3 = { class: "flex items-center gap-2.5 text-lg font-bold text-ink" };
const _hoisted_4 = { class: "flex h-9 w-9 items-center justify-center rounded-xl bg-tech-50 text-tech-500" };
const _hoisted_5 = { class: "mt-7 space-y-6" };
const _hoisted_6 = { class: "grid gap-6 md:grid-cols-2" };
const _hoisted_7 = {
  key: 0,
  class: "rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger"
};
const _hoisted_8 = {
  key: 1,
  class: "rounded-xl border border-success/20 bg-success/5 px-4 py-3 text-sm text-success"
};
const _hoisted_9 = ["disabled"];
const _hoisted_10 = { class: "space-y-5" };
const _hoisted_11 = { class: "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-tech-50 to-tech-100 text-tech-500" };
const _hoisted_12 = { class: "font-semibold text-ink" };
const _hoisted_13 = { class: "mt-0.5 text-sm text-ink-soft" };
const _hoisted_14 = { class: "reveal rounded-2xl bg-white p-6 text-snow ring-1 ring-edge shadow-card" };
const _sfc_main = {
  __name: "PurchasePage",
  setup(__props) {
    const route = useRoute();
    const form = reactive({ title: "", details: "", mobile: "", contact: "" });
    const error = ref("");
    const ok = ref(false);
    const submitting = ref(false);
    const services = [
      { icon: IconClock, t: "1 小时响应", d: "专属客服快速跟进报价" },
      { icon: IconShieldCheck, t: "品质保障", d: "原厂正品，售后无忧" },
      { icon: IconHeadset, t: "全程服务", d: "一对一采购顾问协助" }
    ];
    useReveal();
    onMounted(() => {
      if (route.query.sku) form.title = String(route.query.sku);
    });
    async function submit() {
      error.value = "";
      ok.value = false;
      submitting.value = true;
      try {
        const res = await fetch("/index/purchase/fasesave", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
          body: JSON.stringify({
            title: form.title,
            details: form.details,
            mobile: form.mobile,
            parent_id: 0,
            category_id: 0
          })
        });
        const text = await res.text();
        const json = JSON.parse(text.replace(/^\uFEFF/, ""));
        if (json.code === 1 || json.code === 0) {
          ok.value = true;
          form.title = "";
          form.details = "";
          form.mobile = "";
          form.contact = "";
        } else {
          error.value = json.msg || "提交失败";
        }
      } catch {
        error.value = "网络异常，请稍后重试";
      }
      submitting.value = false;
    }
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "采购询价",
          desc: "提交您的采购需求，专属客服将尽快与您联系报价",
          crumbs: [{ label: "首页", to: "/" }, { label: "采购询价" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("form", {
              onSubmit: withModifiers(submit, ["prevent"]),
              class: "reveal rounded-3xl bg-white p-7 shadow-card ring-1 ring-line sm:p-8"
            }, [
              createBaseVNode("h2", _hoisted_3, [
                createBaseVNode("span", _hoisted_4, [
                  createVNode(unref(IconClipboardList), { size: 19 })
                ]),
                _cache[4] || (_cache[4] = createTextVNode(" 填写询价信息 ", -1))
              ]),
              createBaseVNode("div", _hoisted_5, [
                createBaseVNode("div", null, [
                  _cache[5] || (_cache[5] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, [
                    createTextVNode(" 采购产品 / 型号 "),
                    createBaseVNode("span", { class: "text-danger" }, "*")
                  ], -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.title = $event),
                    type: "text",
                    required: "",
                    placeholder: "如：USB TYPE C 连接器 14P",
                    class: "w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
                  }, null, 512), [
                    [vModelText, form.title]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[6] || (_cache[6] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, [
                    createTextVNode(" 采购需求说明 "),
                    createBaseVNode("span", { class: "text-danger" }, "*")
                  ], -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.details = $event),
                    rows: "5",
                    required: "",
                    placeholder: "请填写规格参数、数量、交期等需求信息",
                    class: "w-full resize-none rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
                  }, null, 512), [
                    [vModelText, form.details]
                  ])
                ]),
                createBaseVNode("div", _hoisted_6, [
                  createBaseVNode("div", null, [
                    _cache[7] || (_cache[7] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, [
                      createTextVNode(" 联系电话 "),
                      createBaseVNode("span", { class: "text-danger" }, "*")
                    ], -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.mobile = $event),
                      type: "tel",
                      required: "",
                      pattern: "1[0-9]{10}",
                      title: "请输入11位手机号",
                      placeholder: "请输入手机号",
                      class: "w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
                    }, null, 512), [
                      [vModelText, form.mobile]
                    ])
                  ]),
                  createBaseVNode("div", null, [
                    _cache[8] || (_cache[8] = createBaseVNode("label", { class: "mb-2 block text-sm font-semibold text-ink" }, "联系人", -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.contact = $event),
                      type: "text",
                      placeholder: "您的称呼",
                      class: "w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink-faint focus:border-tech-300 focus:bg-white focus:ring-4 focus:ring-tech-50"
                    }, null, 512), [
                      [vModelText, form.contact]
                    ])
                  ])
                ]),
                error.value ? (openBlock(), createElementBlock("div", _hoisted_7, toDisplayString(error.value), 1)) : createCommentVNode("", true),
                ok.value ? (openBlock(), createElementBlock("div", _hoisted_8, " 提交成功！我们将在 1 小时内与您联系。 ")) : createCommentVNode("", true),
                createBaseVNode("button", {
                  type: "submit",
                  disabled: submitting.value,
                  class: "w-full rounded-2xl bg-tech-500 py-4 text-sm font-bold text-white shadow-tech-glow transition-all hover:bg-tech-400 active:scale-[0.99] disabled:opacity-60"
                }, toDisplayString(submitting.value ? "提交中..." : "提交询价单"), 9, _hoisted_9)
              ])
            ], 32),
            createBaseVNode("aside", _hoisted_10, [
              (openBlock(), createElementBlock(Fragment, null, renderList(services, (s, i) => {
                return createBaseVNode("div", {
                  key: s.t,
                  class: "reveal flex items-start gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line",
                  style: normalizeStyle({ transitionDelay: `${i * 70}ms` })
                }, [
                  createBaseVNode("span", _hoisted_11, [
                    (openBlock(), createBlock(resolveDynamicComponent(s.icon), {
                      size: 22,
                      stroke: "1.6"
                    }))
                  ]),
                  createBaseVNode("div", null, [
                    createBaseVNode("p", _hoisted_12, toDisplayString(s.t), 1),
                    createBaseVNode("p", _hoisted_13, toDisplayString(s.d), 1)
                  ])
                ], 4);
              }), 64)),
              createBaseVNode("div", _hoisted_14, [
                _cache[10] || (_cache[10] = createBaseVNode("p", { class: "text-sm font-semibold" }, "需要批量 BOM 询价？", -1)),
                _cache[11] || (_cache[11] = createBaseVNode("p", { class: "mt-2 text-xs leading-relaxed text-mist" }, "上传 BOM 清单，一键匹配多家供应商比价", -1)),
                createVNode(_component_RouterLink, {
                  to: "/supply",
                  class: "mt-4 inline-flex items-center gap-1 text-xs font-semibold text-tech-500 hover:text-tech-400"
                }, {
                  default: withCtx(() => [..._cache[9] || (_cache[9] = [
                    createTextVNode(" 了解供应链服务 → ", -1)
                  ])]),
                  _: 1
                })
              ])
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
//# sourceMappingURL=PurchasePage-D-1dp90W.js.map
