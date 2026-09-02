import { r as resolveComponent, o as openBlock, a as createElementBlock, b as createBaseVNode, F as Fragment, d as renderList, i as createVNode, k as withCtx, l as createTextVNode, t as toDisplayString, e as createBlock, u as unref, L as IconChevronRight, p as createCommentVNode } from "./index-E7JgOb0l.js";
const _hoisted_1 = { class: "relative overflow-hidden bg-ink" };
const _hoisted_2 = { class: "relative container-px flex flex-col items-center py-14 text-center sm:py-16" };
const _hoisted_3 = {
  key: 0,
  class: "flex items-center gap-1.5 text-xs text-white/50"
};
const _hoisted_4 = { class: "mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl" };
const _hoisted_5 = {
  key: 1,
  class: "mt-3 max-w-xl text-sm leading-relaxed text-white/55 sm:text-[15px]"
};
const _sfc_main = {
  __name: "PageHeader",
  props: {
    title: { type: String, required: true },
    desc: { type: String, default: "" },
    crumbs: { type: Array, default: () => [] }
    // [{ label, to? }]
  },
  setup(__props) {
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("section", _hoisted_1, [
        _cache[0] || (_cache[0] = createBaseVNode("div", { class: "absolute inset-0 bg-grid opacity-30" }, null, -1)),
        _cache[1] || (_cache[1] = createBaseVNode("div", {
          class: "absolute inset-0",
          style: { "background": "radial-gradient(50% 90% at 80% 0%, rgb(59 99 255 / 0.28) 0%, transparent 60%), radial-gradient(40% 70% at 15% 100%, rgb(14 165 233 / 0.18) 0%, transparent 55%)" }
        }, null, -1)),
        createBaseVNode("div", _hoisted_2, [
          __props.crumbs.length ? (openBlock(), createElementBlock("p", _hoisted_3, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(__props.crumbs, (c, i) => {
              return openBlock(), createElementBlock(Fragment, { key: i }, [
                createVNode(_component_RouterLink, {
                  to: c.to || "#",
                  class: "transition-colors hover:text-brand-300"
                }, {
                  default: withCtx(() => [
                    createTextVNode(toDisplayString(c.label), 1)
                  ]),
                  _: 2
                }, 1032, ["to"]),
                i < __props.crumbs.length - 1 ? (openBlock(), createBlock(unref(IconChevronRight), {
                  key: 0,
                  size: 12
                })) : createCommentVNode("", true)
              ], 64);
            }), 128))
          ])) : createCommentVNode("", true),
          createBaseVNode("h1", _hoisted_4, toDisplayString(__props.title), 1),
          __props.desc ? (openBlock(), createElementBlock("p", _hoisted_5, toDisplayString(__props.desc), 1)) : createCommentVNode("", true)
        ]),
        _cache[2] || (_cache[2] = createBaseVNode("svg", {
          class: "absolute bottom-0 left-0 w-full text-surface",
          viewBox: "0 0 1440 40",
          fill: "currentColor",
          preserveAspectRatio: "none"
        }, [
          createBaseVNode("path", { d: "M0,30 C360,60 1080,0 1440,30 L1440,40 L0,40 Z" })
        ], -1))
      ]);
    };
  }
};
export {
  _sfc_main as _
};
//# sourceMappingURL=PageHeader-B9QT5G76.js.map
