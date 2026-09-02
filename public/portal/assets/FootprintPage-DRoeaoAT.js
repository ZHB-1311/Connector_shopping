import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, u as unref, k as withCtx, F as Fragment, l as createTextVNode, d as renderList, m as ref, r as resolveComponent, A as useRouter, o as openBlock, e as createBlock, n as normalizeClass } from "./index-E7JgOb0l.js";
import { f as footprintApi } from "./shop-Cq_HOzPE.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconHistory } from "./IconHistory-BejF3WtH.js";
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
const _hoisted_6 = { class: "mb-5 flex items-center justify-between" };
const _hoisted_7 = { class: "text-sm text-ink-soft" };
const _hoisted_8 = { class: "space-y-8" };
const _hoisted_9 = { class: "mb-3 text-sm font-semibold text-ink-faint" };
const _hoisted_10 = { class: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" };
const _hoisted_11 = ["src", "alt"];
const _hoisted_12 = {
  key: 1,
  class: "flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-surface text-ink-faint"
};
const _hoisted_13 = { class: "flex min-w-0 flex-1 flex-col" };
const _hoisted_14 = {
  key: 1,
  class: "line-clamp-2 text-sm font-medium text-ink-soft"
};
const _hoisted_15 = { class: "mt-1 font-display text-base font-bold text-brand-600" };
const _hoisted_16 = {
  key: 2,
  class: "mt-auto pt-3 text-xs text-ink-faint"
};
const _hoisted_17 = {
  key: 0,
  class: "mt-8 flex items-center justify-center gap-2"
};
const _hoisted_18 = ["onClick"];
const limit = 20;
const _sfc_main = {
  __name: "FootprintPage",
  setup(__props) {
    const router = useRouter();
    const groups = ref([]);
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
      var _a;
      loading.value = true;
      error.value = "";
      try {
        const d = await footprintApi.list(page.value, limit);
        groups.value = d.data || [];
        total.value = ((_a = d.page) == null ? void 0 : _a.total) || 0;
      } catch (e) {
        if (String(e.message).includes("登录")) {
          localStorage.removeItem("token");
          router.push("/login?redirect=/user/footprint");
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
    function goodsOf(item) {
      return item.goods || {};
    }
    async function clearAll() {
      if (!confirm("确定清空全部浏览足迹吗？此操作不可恢复。")) return;
      try {
        await footprintApi.clear();
        groups.value = [];
        total.value = 0;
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
          title: "我的足迹",
          desc: "记录您近期浏览过的型号，方便快速找回",
          crumbs: [{ label: "首页", to: "/" }, { label: "用户中心", to: "/user" }, { label: "我的足迹" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !groups.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("span", _hoisted_5, [
              createVNode(unref(IconHistory), { size: 30 })
            ]),
            _cache[1] || (_cache[1] = createBaseVNode("p", { class: "mt-5 text-sm text-ink-soft" }, "暂无浏览足迹", -1)),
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
              createBaseVNode("p", _hoisted_7, "共 " + toDisplayString(total.value) + " 条浏览记录", 1),
              createBaseVNode("button", {
                class: "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-ink-faint ring-1 ring-line transition-colors hover:text-danger hover:ring-danger",
                onClick: clearAll
              }, [
                createVNode(unref(IconTrash), { size: 14 }),
                _cache[2] || (_cache[2] = createTextVNode(" 清空足迹 ", -1))
              ])
            ]),
            createBaseVNode("div", _hoisted_8, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(groups.value, (g) => {
                return openBlock(), createElementBlock("section", {
                  key: g.date,
                  class: "reveal"
                }, [
                  createBaseVNode("h3", _hoisted_9, toDisplayString(g.date), 1),
                  createBaseVNode("div", _hoisted_10, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(g.list, (item) => {
                      return openBlock(), createElementBlock("div", {
                        key: item.id,
                        class: "group flex gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
                      }, [
                        goodsOf(item).id ? (openBlock(), createBlock(_component_RouterLink, {
                          key: 0,
                          to: `/goods/${goodsOf(item).id}`,
                          class: "shrink-0"
                        }, {
                          default: withCtx(() => [
                            createBaseVNode("img", {
                              src: unref(imgUrl)(goodsOf(item).slider_image),
                              alt: goodsOf(item).name,
                              class: "h-24 w-24 rounded-xl bg-surface object-cover"
                            }, null, 8, _hoisted_11)
                          ]),
                          _: 2
                        }, 1032, ["to"])) : (openBlock(), createElementBlock("div", _hoisted_12, " 已下架 ")),
                        createBaseVNode("div", _hoisted_13, [
                          goodsOf(item).id ? (openBlock(), createBlock(_component_RouterLink, {
                            key: 0,
                            to: `/goods/${goodsOf(item).id}`,
                            class: "line-clamp-2 text-sm font-medium text-ink transition-colors hover:text-brand-600"
                          }, {
                            default: withCtx(() => [
                              createTextVNode(toDisplayString(goodsOf(item).name), 1)
                            ]),
                            _: 2
                          }, 1032, ["to"])) : (openBlock(), createElementBlock("p", _hoisted_14, toDisplayString(goodsOf(item).name || "商品已下架"), 1)),
                          createBaseVNode("p", _hoisted_15, " ¥" + toDisplayString(Number(goodsOf(item).price || 0).toFixed(2)), 1),
                          item.date ? (openBlock(), createElementBlock("p", _hoisted_16, toDisplayString(item.date) + "前浏览", 1)) : createCommentVNode("", true)
                        ])
                      ]);
                    }), 128))
                  ])
                ]);
              }), 128))
            ]),
            total.value > limit ? (openBlock(), createElementBlock("div", _hoisted_17, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(Math.ceil(total.value / limit), (p) => {
                return openBlock(), createElementBlock("button", {
                  key: p,
                  class: normalizeClass(["h-9 min-w-9 rounded-lg px-3 text-sm transition-colors", p === page.value ? "bg-brand-600 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                  onClick: ($event) => goPage(p)
                }, toDisplayString(p), 11, _hoisted_18);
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
//# sourceMappingURL=FootprintPage-DRoeaoAT.js.map
