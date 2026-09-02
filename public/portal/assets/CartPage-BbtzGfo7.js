import { c as createVueComponent, s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, u as unref, C as IconShoppingCart, k as withCtx, F as Fragment, l as createTextVNode, t as toDisplayString, d as renderList, z as computed, r as resolveComponent, m as ref, A as useRouter, o as openBlock, p as createCommentVNode } from "./index-E7JgOb0l.js";
import { a as cartApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconTrash } from "./IconTrash-Byu5VOGl.js";
import { I as IconArrowRight } from "./IconArrowRight-BhKjOvbj.js";
import { I as IconMinus } from "./IconMinus-DJB0fj7N.js";
import { I as IconPlus } from "./IconPlus-B9nmGQLG.js";
import "./index-DkY0vqUR.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconLogin = createVueComponent("outline", "login", "Login", [["path", { "d": "M15 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2", "key": "svg-0" }], ["path", { "d": "M21 12h-13l3 -3", "key": "svg-1" }], ["path", { "d": "M11 15l-3 -3", "key": "svg-2" }]]);
const _hoisted_1 = { class: "container-px py-10" };
const _hoisted_2 = {
  key: 0,
  class: "mx-auto max-w-md rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_3 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_4 = {
  key: 0,
  class: "mx-auto max-w-md rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_5 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_6 = {
  key: 1,
  class: "reveal"
};
const _hoisted_7 = { class: "flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-card ring-1 ring-line" };
const _hoisted_8 = { class: "flex cursor-pointer items-center gap-3 text-sm font-medium text-ink-soft" };
const _hoisted_9 = ["checked"];
const _hoisted_10 = { class: "mt-4 space-y-4" };
const _hoisted_11 = ["checked", "onChange"];
const _hoisted_12 = ["src", "alt"];
const _hoisted_13 = {
  key: 1,
  class: "flex h-full items-center justify-center text-xl font-bold text-brand-200"
};
const _hoisted_14 = { class: "min-w-0 flex-1" };
const _hoisted_15 = {
  key: 0,
  class: "mt-1 font-mono text-xs text-ink-faint"
};
const _hoisted_16 = { class: "text-right sm:w-24" };
const _hoisted_17 = { class: "text-sm font-bold text-brand-600" };
const _hoisted_18 = {
  key: 0,
  class: "mt-0.5 text-xs text-ink-faint line-through"
};
const _hoisted_19 = { class: "flex items-center rounded-xl border border-line" };
const _hoisted_20 = ["disabled", "onClick"];
const _hoisted_21 = { class: "w-12 text-center text-sm font-semibold text-ink" };
const _hoisted_22 = ["onClick"];
const _hoisted_23 = { class: "w-24 text-right text-sm font-bold text-ink" };
const _hoisted_24 = ["aria-label", "onClick"];
const _hoisted_25 = { class: "sticky bottom-4 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink/95 px-6 py-4 text-white shadow-lift backdrop-blur" };
const _hoisted_26 = { class: "flex items-center gap-6 text-sm" };
const _hoisted_27 = { class: "text-brand-300" };
const _hoisted_28 = { class: "hidden sm:inline" };
const _hoisted_29 = { class: "ml-1 font-display text-xl font-bold text-brand-300" };
const _hoisted_30 = ["disabled"];
const _sfc_main = {
  __name: "CartPage",
  setup(__props) {
    const router = useRouter();
    const isLogin = computed(() => !!localStorage.getItem("token"));
    const items = ref([]);
    const loading = ref(true);
    const selected = ref(/* @__PURE__ */ new Set());
    const busy = ref(false);
    const checkedAll = computed(
      () => items.value.length > 0 && selected.value.size === items.value.length
    );
    const checkedList = computed(() => items.value.filter((i) => selected.value.has(i.id)));
    const checkedCount = computed(() => checkedList.value.length);
    const totalAmount = computed(
      () => checkedList.value.reduce((sum, i) => sum + Number(i.price) * Number(i.goods_num), 0)
    );
    useReveal();
    async function load() {
      loading.value = true;
      try {
        const d = await cartApi.list();
        items.value = d.data || [];
        selected.value = new Set(items.value.map((i) => i.id));
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/cart");
          return;
        }
      }
      loading.value = false;
    }
    function toggleAll() {
      if (checkedAll.value) selected.value = /* @__PURE__ */ new Set();
      else selected.value = new Set(items.value.map((i) => i.id));
    }
    function toggleOne(id) {
      const s = new Set(selected.value);
      s.has(id) ? s.delete(id) : s.add(id);
      selected.value = s;
    }
    async function changeNum(item, delta) {
      const next = Number(item.goods_num) + delta;
      if (next < 1) return;
      const old = item.goods_num;
      item.goods_num = next;
      try {
        const d = await cartApi.changeNum(item.id, next);
        if (d && d.price !== void 0) item.price = d.price;
      } catch {
        item.goods_num = old;
      }
    }
    async function removeOne(item) {
      try {
        await cartApi.remove(item.id);
        items.value = items.value.filter((i) => i.id !== item.id);
        const s = new Set(selected.value);
        s.delete(item.id);
        selected.value = s;
      } catch (e) {
        alert(e.message);
      }
    }
    async function clearAll() {
      if (!items.value.length) return;
      if (!confirm("确定清空购物车？")) return;
      try {
        await cartApi.clear();
        items.value = [];
        selected.value = /* @__PURE__ */ new Set();
      } catch (e) {
        alert(e.message);
      }
    }
    function checkout() {
      if (!checkedCount.value) return;
      busy.value = true;
      router.push(`/checkout?cart_ids=${checkedList.value.map((i) => i.id).join(",")}`);
      busy.value = false;
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "购物车",
          desc: "管理待结算的商品",
          crumbs: [{ label: "首页", to: "/" }, { label: "购物车" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          !isLogin.value ? (openBlock(), createElementBlock("div", _hoisted_2, [
            createBaseVNode("span", _hoisted_3, [
              createVNode(unref(IconShoppingCart), { size: 30 })
            ]),
            _cache[1] || (_cache[1] = createBaseVNode("p", { class: "mt-5 text-ink-soft" }, "登录后查看购物车", -1)),
            createVNode(_component_RouterLink, {
              to: "/login?redirect=/cart",
              class: "mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
            }, {
              default: withCtx(() => [
                createVNode(unref(IconLogin), { size: 16 }),
                _cache[0] || (_cache[0] = createTextVNode(" 立即登录 ", -1))
              ]),
              _: 1
            })
          ])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
            !loading.value && !items.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, [
              createBaseVNode("span", _hoisted_5, [
                createVNode(unref(IconShoppingCart), { size: 30 })
              ]),
              _cache[3] || (_cache[3] = createBaseVNode("p", { class: "mt-5 text-ink-soft" }, "购物车还是空的", -1)),
              createVNode(_component_RouterLink, {
                to: "/goods",
                class: "mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-500 active:scale-95"
              }, {
                default: withCtx(() => [
                  _cache[2] || (_cache[2] = createTextVNode(" 去逛逛 ", -1)),
                  createVNode(unref(IconArrowRight), { size: 16 })
                ]),
                _: 1
              })
            ])) : (openBlock(), createElementBlock("div", _hoisted_6, [
              createBaseVNode("div", _hoisted_7, [
                createBaseVNode("label", _hoisted_8, [
                  createBaseVNode("input", {
                    type: "checkbox",
                    class: "h-4 w-4 accent-brand-600",
                    checked: checkedAll.value,
                    onChange: toggleAll
                  }, null, 40, _hoisted_9),
                  createTextVNode(" 全选（" + toDisplayString(items.value.length) + "） ", 1)
                ]),
                createBaseVNode("button", {
                  class: "flex items-center gap-1.5 text-sm text-ink-faint transition-colors hover:text-danger",
                  onClick: clearAll
                }, [
                  createVNode(unref(IconTrash), { size: 15 }),
                  _cache[4] || (_cache[4] = createTextVNode(" 清空购物车 ", -1))
                ])
              ]),
              createBaseVNode("div", _hoisted_10, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(items.value, (item) => {
                  return openBlock(), createElementBlock("div", {
                    key: item.id,
                    class: "flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line sm:flex-nowrap"
                  }, [
                    createBaseVNode("input", {
                      type: "checkbox",
                      class: "h-4 w-4 shrink-0 accent-brand-600",
                      checked: selected.value.has(item.id),
                      onChange: ($event) => toggleOne(item.id)
                    }, null, 40, _hoisted_11),
                    createVNode(_component_RouterLink, {
                      to: `/goods/${item.goods_id}`,
                      class: "block h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line"
                    }, {
                      default: withCtx(() => [
                        item.images ? (openBlock(), createElementBlock("img", {
                          key: 0,
                          src: unref(imgUrl)(item.images),
                          alt: item.title,
                          class: "h-full w-full object-cover"
                        }, null, 8, _hoisted_12)) : (openBlock(), createElementBlock("span", _hoisted_13, toDisplayString((item.title || "?").charAt(0)), 1))
                      ]),
                      _: 2
                    }, 1032, ["to"]),
                    createBaseVNode("div", _hoisted_14, [
                      createVNode(_component_RouterLink, {
                        to: `/goods/${item.goods_id}`,
                        class: "line-clamp-2 text-sm font-semibold text-ink transition-colors hover:text-brand-600"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(item.title), 1)
                        ]),
                        _: 2
                      }, 1032, ["to"]),
                      item.sku ? (openBlock(), createElementBlock("p", _hoisted_15, toDisplayString(item.sku), 1)) : createCommentVNode("", true)
                    ]),
                    createBaseVNode("div", _hoisted_16, [
                      createBaseVNode("div", _hoisted_17, "¥" + toDisplayString(Number(item.price).toFixed(2)), 1),
                      Number(item.original_price) > Number(item.price) ? (openBlock(), createElementBlock("div", _hoisted_18, " ¥" + toDisplayString(Number(item.original_price).toFixed(2)), 1)) : createCommentVNode("", true)
                    ]),
                    createBaseVNode("div", _hoisted_19, [
                      createBaseVNode("button", {
                        class: "flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-brand-600 disabled:opacity-40",
                        disabled: Number(item.goods_num) <= 1,
                        onClick: ($event) => changeNum(item, -1)
                      }, [
                        createVNode(unref(IconMinus), { size: 15 })
                      ], 8, _hoisted_20),
                      createBaseVNode("span", _hoisted_21, toDisplayString(item.goods_num), 1),
                      createBaseVNode("button", {
                        class: "flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:text-brand-600",
                        onClick: ($event) => changeNum(item, 1)
                      }, [
                        createVNode(unref(IconPlus), { size: 15 })
                      ], 8, _hoisted_22)
                    ]),
                    createBaseVNode("div", _hoisted_23, "¥" + toDisplayString((Number(item.price) * Number(item.goods_num)).toFixed(2)), 1),
                    createBaseVNode("button", {
                      class: "flex h-9 w-9 items-center justify-center rounded-xl text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger",
                      "aria-label": `删除 ${item.title}`,
                      onClick: ($event) => removeOne(item)
                    }, [
                      createVNode(unref(IconTrash), { size: 17 })
                    ], 8, _hoisted_24)
                  ]);
                }), 128))
              ]),
              createBaseVNode("div", _hoisted_25, [
                createBaseVNode("div", _hoisted_26, [
                  createBaseVNode("span", null, [
                    _cache[5] || (_cache[5] = createTextVNode("已选 ", -1)),
                    createBaseVNode("b", _hoisted_27, toDisplayString(checkedCount.value), 1),
                    _cache[6] || (_cache[6] = createTextVNode(" 件", -1))
                  ]),
                  createBaseVNode("span", _hoisted_28, [
                    _cache[7] || (_cache[7] = createTextVNode(" 合计 ", -1)),
                    createBaseVNode("b", _hoisted_29, "¥" + toDisplayString(totalAmount.value.toFixed(2)), 1)
                  ])
                ]),
                createBaseVNode("button", {
                  class: "rounded-xl bg-brand-500 px-8 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-brand-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40",
                  disabled: !checkedCount.value || busy.value,
                  onClick: checkout
                }, " 去结算 ", 8, _hoisted_30)
              ])
            ]))
          ], 64))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=CartPage-BbtzGfo7.js.map
