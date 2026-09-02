import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, u as unref, k as withCtx, F as Fragment, d as renderList, m as ref, r as resolveComponent, A as useRouter, o as openBlock, l as createTextVNode, C as IconShoppingCart, n as normalizeClass } from "./index-E7JgOb0l.js";
import { b as collectApi, a as cartApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconHeart } from "./IconHeart-Bz8xzwOO.js";
import { I as IconTrash } from "./IconTrash-Byu5VOGl.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-24 text-center text-sm text-ink-faint"
};
const _hoisted_4 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center shadow-card ring-1 ring-line"
};
const _hoisted_5 = { class: "mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_6 = { class: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" };
const _hoisted_7 = ["src", "alt"];
const _hoisted_8 = { class: "flex min-w-0 flex-1 flex-col" };
const _hoisted_9 = { class: "mt-1 font-display text-base font-bold text-brand-600" };
const _hoisted_10 = { class: "mt-auto flex items-center gap-2 pt-3" };
const _hoisted_11 = ["onClick"];
const _hoisted_12 = ["onClick"];
const _hoisted_13 = {
  key: 0,
  class: "mt-8 flex items-center justify-center gap-2"
};
const _hoisted_14 = ["onClick"];
const limit = 12;
const _sfc_main = {
  __name: "CollectPage",
  setup(__props) {
    const router = useRouter();
    const list = ref([]);
    const total = ref(0);
    const page = ref(1);
    const loading = ref(true);
    const error = ref("");
    useReveal();
    function ensureLogin() {
      if (localStorage.getItem("token")) return true;
      const path = router.currentRoute.value.fullPath;
      router.push(`/login?redirect=${encodeURIComponent(path)}`);
      return false;
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await collectApi.myCollect(page.value, limit);
        list.value = d.data || [];
        total.value = d.total || 0;
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/collect");
          return;
        }
        error.value = e.message;
      }
      loading.value = false;
    }
    function goPage(p) {
      page.value = p;
      load();
    }
    async function remove(item) {
      if (!confirm(`确定取消收藏「${item.goods_name}」吗？`)) return;
      try {
        await collectApi.remove(item.id);
        await load();
      } catch (e) {
        alert(e.message);
      }
    }
    async function addCart(item) {
      try {
        await cartApi.add(item.goods_id, 1);
        await cartApi.list();
        if (confirm("已加入购物车，是否前往购物车结算？")) {
          router.push("/cart");
        }
      } catch (e) {
        alert(e.message);
      }
    }
    onMounted(() => {
      if (ensureLogin()) load();
    });
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "我的收藏",
          desc: "收藏的型号可一键加购，快速复用采购清单",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "我的收藏" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("span", _hoisted_5, [
              createVNode(unref(IconHeart), { size: 30 })
            ]),
            _cache[1] || (_cache[1] = createBaseVNode("p", { class: "mt-5 text-sm text-ink-soft" }, "您还没有收藏任何商品", -1)),
            createVNode(_component_RouterLink, {
              to: "/goods",
              class: "mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
            }, {
              default: withCtx(() => [..._cache[0] || (_cache[0] = [
                createTextVNode(" 去逛逛 ", -1)
              ])]),
              _: 1
            })
          ])) : (openBlock(), createElementBlock(Fragment, { key: 3 }, [
            createBaseVNode("div", _hoisted_6, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (c) => {
                return openBlock(), createElementBlock("div", {
                  key: c.id,
                  class: "reveal group flex gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
                }, [
                  createVNode(_component_RouterLink, {
                    to: `/goods/${c.goods_id}`,
                    class: "shrink-0"
                  }, {
                    default: withCtx(() => [
                      createBaseVNode("img", {
                        src: unref(imgUrl)(c.goods_pic),
                        alt: c.goods_name,
                        class: "h-24 w-24 rounded-xl bg-surface object-cover"
                      }, null, 8, _hoisted_7)
                    ]),
                    _: 2
                  }, 1032, ["to"]),
                  createBaseVNode("div", _hoisted_8, [
                    createVNode(_component_RouterLink, {
                      to: `/goods/${c.goods_id}`,
                      class: "line-clamp-2 text-sm font-medium text-ink transition-colors hover:text-brand-600"
                    }, {
                      default: withCtx(() => [
                        createTextVNode(toDisplayString(c.goods_name), 1)
                      ]),
                      _: 2
                    }, 1032, ["to"]),
                    createBaseVNode("p", _hoisted_9, " ¥" + toDisplayString(Number(c.price || 0).toFixed(2)), 1),
                    createBaseVNode("div", _hoisted_10, [
                      createBaseVNode("button", {
                        class: "inline-flex items-center gap-1 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-500",
                        onClick: ($event) => addCart(c)
                      }, [
                        createVNode(unref(IconShoppingCart), { size: 14 }),
                        _cache[2] || (_cache[2] = createTextVNode(" 加购 ", -1))
                      ], 8, _hoisted_11),
                      createBaseVNode("button", {
                        class: "inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs text-ink-faint ring-1 ring-line transition-colors hover:text-danger hover:ring-danger",
                        onClick: ($event) => remove(c)
                      }, [
                        createVNode(unref(IconTrash), { size: 14 }),
                        _cache[3] || (_cache[3] = createTextVNode(" 取消收藏 ", -1))
                      ], 8, _hoisted_12)
                    ])
                  ])
                ]);
              }), 128))
            ]),
            total.value > limit ? (openBlock(), createElementBlock("div", _hoisted_13, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(Math.ceil(total.value / limit), (p) => {
                return openBlock(), createElementBlock("button", {
                  key: p,
                  class: normalizeClass(["h-9 min-w-9 rounded-lg px-3 text-sm transition-colors", p === page.value ? "bg-brand-600 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                  onClick: ($event) => goPage(p)
                }, toDisplayString(p), 11, _hoisted_14);
              }), 128))
            ])) : createCommentVNode("", true)
          ], 64))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=CollectPage-CZJ04ees.js.map
