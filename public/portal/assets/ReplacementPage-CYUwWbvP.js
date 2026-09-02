import { a as createElementBlock, i as createVNode, b as createBaseVNode, u as unref, w as withDirectives, v as vModelText, j as withKeys, t as toDisplayString, F as Fragment, l as createTextVNode, d as renderList, k as withCtx, p as createCommentVNode, m as ref, r as resolveComponent, o as openBlock, g as normalizeStyle } from "./index-E7JgOb0l.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconSearch } from "./IconSearch-CRdubDVj.js";
import { I as IconPackageOff } from "./IconPackageOff-B4yaKzm0.js";
import { I as IconArrowRight } from "./IconArrowRight-BhKjOvbj.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "reveal mx-auto max-w-2xl" };
const _hoisted_3 = { class: "flex items-center rounded-2xl bg-white p-1.5 shadow-lift ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-300" };
const _hoisted_4 = ["disabled"];
const _hoisted_5 = {
  key: 0,
  class: "mx-auto mt-12 max-w-3xl"
};
const _hoisted_6 = { class: "reveal mb-5 flex items-center gap-2 text-lg font-bold text-ink" };
const _hoisted_7 = { class: "space-y-3" };
const _hoisted_8 = { class: "min-w-0" };
const _hoisted_9 = { class: "font-semibold text-ink" };
const _hoisted_10 = { class: "mt-1 font-mono text-sm text-ink-soft" };
const _hoisted_11 = {
  key: 1,
  class: "reveal rounded-3xl bg-white py-16 text-center shadow-card ring-1 ring-line"
};
const _sfc_main = {
  __name: "ReplacementPage",
  setup(__props) {
    const word = ref("");
    const results = ref([]);
    const searched = ref(false);
    const loading = ref(false);
    useReveal();
    async function search() {
      if (!word.value.trim() || loading.value) return;
      loading.value = true;
      searched.value = true;
      results.value = [];
      try {
        const res = await fetch("/index/replace/find", {
          method: "POST",
          cache: "no-store",
          headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest" },
          body: new URLSearchParams({ word: word.value.trim() })
        });
        const text = await res.text();
        const json = JSON.parse(text.replace(/^\uFEFF/, ""));
        if (json.code === 0 && json.data && json.data.list) {
          results.value = json.data.list;
        }
      } catch {
      }
      loading.value = false;
    }
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "替代料查询",
          desc: "输入现有型号 / SKU，快速匹配可替代的供应方案",
          crumbs: [{ label: "首页", to: "/" }, { label: "替代料" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", _hoisted_3, [
              createVNode(unref(IconSearch), {
                size: 18,
                class: "ml-3 shrink-0 text-ink-faint"
              }),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => word.value = $event),
                onKeyup: withKeys(search, ["enter"]),
                type: "text",
                placeholder: "请输入原厂型号，如 SIM7200-6-0-18-00-A",
                class: "h-12 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
              }, null, 544), [
                [vModelText, word.value]
              ]),
              createBaseVNode("button", {
                onClick: search,
                disabled: loading.value,
                class: "flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-7 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95 disabled:opacity-60"
              }, toDisplayString(loading.value ? "查询中..." : "查询"), 9, _hoisted_4)
            ]),
            _cache[1] || (_cache[1] = createBaseVNode("p", { class: "mt-3 text-center text-xs text-ink-faint" }, "支持型号、SKU 模糊匹配，智能推荐最接近的替代方案", -1))
          ]),
          searched.value ? (openBlock(), createElementBlock("div", _hoisted_5, [
            results.value.length ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              createBaseVNode("h2", _hoisted_6, [
                _cache[2] || (_cache[2] = createBaseVNode("span", { class: "h-5 w-1 rounded-full bg-brand-500" }, null, -1)),
                createTextVNode(" 找到 " + toDisplayString(results.value.length) + " 个可替代方案 ", 1)
              ]),
              createBaseVNode("div", _hoisted_7, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(results.value, (r, i) => {
                  return openBlock(), createElementBlock("div", {
                    key: r.id,
                    class: "reveal group flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line card-hover",
                    style: normalizeStyle({ transitionDelay: `${i * 60}ms` })
                  }, [
                    createBaseVNode("div", _hoisted_8, [
                      createBaseVNode("div", _hoisted_9, toDisplayString(r.name), 1),
                      createBaseVNode("div", _hoisted_10, "型号：" + toDisplayString(r.sku), 1)
                    ]),
                    createVNode(_component_RouterLink, {
                      to: `/goods/${r.id}`,
                      class: "flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-50 px-5 py-2.5 text-sm font-semibold text-brand-600 ring-1 ring-brand-100 transition-all group-hover:bg-brand-600 group-hover:text-white"
                    }, {
                      default: withCtx(() => [
                        _cache[3] || (_cache[3] = createTextVNode(" 查看详情 ", -1)),
                        createVNode(unref(IconArrowRight), { size: 15 })
                      ]),
                      _: 1
                    }, 8, ["to"])
                  ], 4);
                }), 128))
              ])
            ], 64)) : (openBlock(), createElementBlock("div", _hoisted_11, [
              createVNode(unref(IconPackageOff), {
                size: 44,
                class: "mx-auto text-ink-faint/60"
              }),
              _cache[5] || (_cache[5] = createBaseVNode("p", { class: "mt-4 text-sm text-ink-faint" }, "未找到该型号的替代方案", -1)),
              _cache[6] || (_cache[6] = createBaseVNode("p", { class: "mt-1 text-xs text-ink-faint" }, "可尝试输入完整型号，或提交采购需求由客服协助匹配", -1)),
              createVNode(_component_RouterLink, {
                to: "/purchase",
                class: "mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
              }, {
                default: withCtx(() => [..._cache[4] || (_cache[4] = [
                  createTextVNode(" 提交采购需求 ", -1)
                ])]),
                _: 1
              })
            ]))
          ])) : createCommentVNode("", true)
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=ReplacementPage-CYUwWbvP.js.map
