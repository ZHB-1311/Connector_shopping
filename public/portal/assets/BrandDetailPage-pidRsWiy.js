import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, x as useRoute, r as resolveComponent, o as openBlock, e as createBlock, k as withCtx } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_4 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_5 = {
  key: 3,
  class: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
};
const _hoisted_6 = { class: "aspect-square w-full bg-surface" };
const _hoisted_7 = ["src", "alt"];
const _hoisted_8 = { class: "p-4" };
const _hoisted_9 = { class: "line-clamp-2 min-h-10 text-sm font-medium text-ink" };
const _hoisted_10 = { class: "mt-2 text-lg font-bold text-brand-600" };
const _sfc_main = {
  __name: "BrandDetailPage",
  setup(__props) {
    const route = useRoute();
    const info = ref({});
    const goods = ref([]);
    const loading = ref(true);
    const error = ref("");
    function firstImg(g) {
      if (Array.isArray(g.slider_image)) return g.slider_image[0];
      try {
        const arr = JSON.parse(g.slider_image);
        return Array.isArray(arr) ? arr[0] : "";
      } catch {
        return g.slider_image || "";
      }
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await api.get("/content.brand/info", { id: route.params.id });
        info.value = d.info || {};
        goods.value = d.list || [];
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
          title: info.value.name || "品牌商品",
          desc: `共 ${goods.value.length} 件商品`,
          crumbs: [{ label: "首页", to: "/" }, { label: "品牌专区", to: "/brand" }, { label: "品牌商品" }]
        }, null, 8, ["title", "desc"]),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !goods.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, " 该品牌暂无商品 ")) : (openBlock(), createElementBlock("div", _hoisted_5, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(goods.value, (g) => {
              return openBlock(), createBlock(_component_RouterLink, {
                key: g.id,
                to: `/goods/${g.id}`,
                class: "reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
              }, {
                default: withCtx(() => [
                  createBaseVNode("div", _hoisted_6, [
                    createBaseVNode("img", {
                      src: firstImg(g),
                      alt: g.name,
                      class: "h-full w-full object-cover"
                    }, null, 8, _hoisted_7)
                  ]),
                  createBaseVNode("div", _hoisted_8, [
                    createBaseVNode("p", _hoisted_9, toDisplayString(g.name), 1),
                    createBaseVNode("p", _hoisted_10, "¥" + toDisplayString(Number(g.price).toFixed(2)), 1)
                  ])
                ]),
                _: 2
              }, 1032, ["to"]);
            }), 128))
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=BrandDetailPage-pidRsWiy.js.map
