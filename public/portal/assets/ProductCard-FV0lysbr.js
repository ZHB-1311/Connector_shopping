import { A as useRouter, r as resolveComponent, o as openBlock, a as createElementBlock, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, l as createTextVNode, B as withModifiers, i as createVNode, u as unref, C as IconShoppingCart, k as withCtx, n as normalizeClass } from "./index-E7JgOb0l.js";
import { I as IconArrowRight } from "./IconArrowRight-BhKjOvbj.js";
const _hoisted_1 = { class: "relative aspect-[4/3] overflow-hidden bg-surface-2" };
const _hoisted_2 = ["src", "alt"];
const _hoisted_3 = {
  key: 1,
  class: "flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-surface-2"
};
const _hoisted_4 = { class: "text-3xl font-bold text-brand-200" };
const _hoisted_5 = {
  key: 2,
  class: "absolute left-3 top-3 rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-ink backdrop-blur"
};
const _hoisted_6 = {
  key: 3,
  class: "absolute right-3 top-3 rounded-md bg-brand-600/90 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur"
};
const _hoisted_7 = { class: "line-clamp-2 text-sm font-semibold leading-snug text-ink" };
const _hoisted_8 = {
  key: 0,
  class: "flex flex-wrap gap-1.5"
};
const _hoisted_9 = { class: "mt-auto flex items-end justify-between gap-2 pt-2" };
const _hoisted_10 = { class: "text-lg font-bold text-brand-600" };
const _hoisted_11 = { class: "text-xs font-medium text-ink-faint" };
const _hoisted_12 = { class: "flex items-center gap-2" };
const _sfc_main = {
  __name: "ProductCard",
  props: {
    product: { type: Object, required: true },
    compact: { type: Boolean, default: false }
  },
  emits: ["inquiry"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const router = useRouter();
    const imageSrc = (p) => p.image || p.images && p.images[0] || "";
    const price = (p) => typeof p.price === "number" ? p.price : Number(p.price || 0);
    function goDetail() {
      var _a;
      if (!((_a = props.product) == null ? void 0 : _a.id)) return;
      router.push(`/goods/${props.product.id}`);
    }
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("article", {
        class: "group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line card-hover",
        onClick: goDetail
      }, [
        createBaseVNode("div", _hoisted_1, [
          imageSrc(__props.product) ? (openBlock(), createElementBlock("img", {
            key: 0,
            src: imageSrc(__props.product),
            alt: __props.product.name,
            class: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
            loading: "lazy"
          }, null, 8, _hoisted_2)) : (openBlock(), createElementBlock("div", _hoisted_3, [
            createBaseVNode("span", _hoisted_4, toDisplayString((__props.product.name || "?").charAt(0)), 1)
          ])),
          __props.product.glc ? (openBlock(), createElementBlock("span", _hoisted_5, toDisplayString(__props.product.glc), 1)) : createCommentVNode("", true),
          __props.product.brand ? (openBlock(), createElementBlock("span", _hoisted_6, toDisplayString(__props.product.brand), 1)) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", {
          class: normalizeClass(["flex flex-1 flex-col p-4", __props.compact ? "gap-2" : "gap-3"])
        }, [
          createBaseVNode("h3", _hoisted_7, toDisplayString(__props.product.name), 1),
          __props.product.spec || __props.product.package ? (openBlock(), createElementBlock("div", _hoisted_8, [
            (openBlock(true), createElementBlock(Fragment, null, renderList([__props.product.spec, __props.product.package].filter(Boolean).slice(0, 2), (t) => {
              return openBlock(), createElementBlock("span", {
                key: t,
                class: "rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-ink-soft"
              }, toDisplayString(t), 1);
            }), 128))
          ])) : createCommentVNode("", true),
          createBaseVNode("div", _hoisted_9, [
            createBaseVNode("div", null, [
              _cache[2] || (_cache[2] = createBaseVNode("p", { class: "text-[11px] text-ink-faint" }, "参考价", -1)),
              createBaseVNode("p", _hoisted_10, [
                createTextVNode(" ¥" + toDisplayString(price(__props.product).toLocaleString("zh-CN", { maximumFractionDigits: 2 })) + " ", 1),
                createBaseVNode("span", _hoisted_11, "/" + toDisplayString(__props.product.unit || "个"), 1)
              ])
            ]),
            createBaseVNode("div", _hoisted_12, [
              !__props.compact ? (openBlock(), createElementBlock("button", {
                key: 0,
                class: "flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white transition-all hover:bg-brand-700 active:scale-95",
                onClick: _cache[0] || (_cache[0] = withModifiers(($event) => emit("inquiry", __props.product), ["stop"]))
              }, [
                createVNode(unref(IconShoppingCart), { size: 15 }),
                _cache[3] || (_cache[3] = createTextVNode(" 询价 ", -1))
              ])) : createCommentVNode("", true),
              createVNode(_component_RouterLink, {
                to: `/goods/${__props.product.id}`,
                class: "flex h-9 w-9 items-center justify-center rounded-xl text-ink-faint transition-colors hover:bg-surface-2 hover:text-brand-600",
                "aria-label": `查看 ${__props.product.name}`,
                onClick: _cache[1] || (_cache[1] = withModifiers(() => {
                }, ["stop"]))
              }, {
                default: withCtx(() => [
                  createVNode(unref(IconArrowRight), { size: 17 })
                ]),
                _: 1
              }, 8, ["to", "aria-label"])
            ])
          ])
        ], 2)
      ]);
    };
  }
};
export {
  _sfc_main as _
};
//# sourceMappingURL=ProductCard-FV0lysbr.js.map
