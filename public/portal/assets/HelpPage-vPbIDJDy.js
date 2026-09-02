import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { c as createVueComponent, s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, F as Fragment, d as renderList, m as ref, r as resolveComponent, o as openBlock, e as createBlock, f as resolveDynamicComponent, k as withCtx, u as unref, L as IconChevronRight, p as createCommentVNode, l as createTextVNode } from "./index-E7JgOb0l.js";
import { I as IconShieldCheck } from "./IconShieldCheck-B6vNaeKg.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconBook2 = createVueComponent("outline", "book-2", "Book2", [["path", { "d": "M19 4v16h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12", "key": "svg-0" }], ["path", { "d": "M19 16h-12a2 2 0 0 0 -2 2", "key": "svg-1" }], ["path", { "d": "M9 8h6", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconCreditCard = createVueComponent("outline", "credit-card", "CreditCard", [["path", { "d": "M3 8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3l0 -8", "key": "svg-0" }], ["path", { "d": "M3 10l18 0", "key": "svg-1" }], ["path", { "d": "M7 15l.01 0", "key": "svg-2" }], ["path", { "d": "M11 15l2 0", "key": "svg-3" }]]);
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_3 = {
  key: 1,
  class: "rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_4 = {
  key: 2,
  class: "grid gap-6 md:grid-cols-3"
};
const _hoisted_5 = { class: "flex items-center gap-3" };
const _hoisted_6 = { class: "flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600" };
const _hoisted_7 = { class: "text-base font-bold text-ink" };
const _hoisted_8 = { class: "mt-5 space-y-1" };
const _hoisted_9 = { class: "line-clamp-1" };
const _hoisted_10 = {
  key: 0,
  class: "px-3 py-2.5 text-sm text-ink-faint"
};
const _sfc_main = {
  __name: "HelpPage",
  setup(__props) {
    const groups = [
      { cid: 3, name: "购物指南", icon: IconBook2 },
      { cid: 4, name: "支付配送", icon: IconCreditCard },
      { cid: 5, name: "售后服务", icon: IconShieldCheck }
    ];
    const data = ref({});
    const loading = ref(true);
    const error = ref("");
    useReveal();
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const res = await Promise.all(
          groups.map(async (g) => {
            var _a, _b;
            try {
              const d = await api.get("/article/index", { cid: g.cid, isc: 2, word: "", page: 1 });
              const list = ((_a = d.list) == null ? void 0 : _a.data) || ((_b = d.data) == null ? void 0 : _b.data) || d.data || [];
              return [g.cid, Array.isArray(list) ? list.slice(0, 6) : []];
            } catch {
              return [g.cid, []];
            }
          })
        );
        data.value = Object.fromEntries(res);
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "帮助中心",
          desc: "购物流程、支付配送与售后服务的常见问题",
          crumbs: [{ label: "首页", to: "/" }, { label: "帮助中心" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_2, "加载中…")) : error.value ? (openBlock(), createElementBlock("p", _hoisted_3, toDisplayString(error.value), 1)) : (openBlock(), createElementBlock("div", _hoisted_4, [
            (openBlock(), createElementBlock(Fragment, null, renderList(groups, (g) => {
              return createBaseVNode("section", {
                key: g.cid,
                class: "reveal rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-7"
              }, [
                createBaseVNode("div", _hoisted_5, [
                  createBaseVNode("span", _hoisted_6, [
                    (openBlock(), createBlock(resolveDynamicComponent(g.icon), {
                      size: 22,
                      stroke: "1.7"
                    }))
                  ]),
                  createBaseVNode("h3", _hoisted_7, toDisplayString(g.name), 1)
                ]),
                createBaseVNode("ul", _hoisted_8, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(data.value[g.cid] || [], (a) => {
                    return openBlock(), createElementBlock("li", {
                      key: a.id
                    }, [
                      createVNode(_component_RouterLink, {
                        to: `/article/${a.id}`,
                        class: "group flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition-colors hover:bg-brand-50/60 hover:text-brand-600"
                      }, {
                        default: withCtx(() => [
                          createBaseVNode("span", _hoisted_9, toDisplayString(a.title), 1),
                          createVNode(unref(IconChevronRight), {
                            size: 15,
                            class: "shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                          })
                        ]),
                        _: 2
                      }, 1032, ["to"])
                    ]);
                  }), 128)),
                  !(data.value[g.cid] || []).length ? (openBlock(), createElementBlock("li", _hoisted_10, " 暂无内容 ")) : createCommentVNode("", true)
                ]),
                createVNode(_component_RouterLink, {
                  to: `/article?cid=${g.cid}&isc=2`,
                  class: "mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
                }, {
                  default: withCtx(() => [
                    _cache[0] || (_cache[0] = createTextVNode(" 查看全部 ", -1)),
                    createVNode(unref(IconChevronRight), { size: 13 })
                  ]),
                  _: 1
                }, 8, ["to"])
              ]);
            }), 64))
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=HelpPage-vPbIDJDy.js.map
