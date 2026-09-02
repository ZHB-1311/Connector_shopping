import { m as ref, s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, x as useRoute, r as resolveComponent, o as openBlock, e as createBlock, k as withCtx } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_4 = { key: 2 };
const _hoisted_5 = { class: "mb-8 flex items-center gap-5 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line" };
const _hoisted_6 = ["src", "alt"];
const _hoisted_7 = { class: "text-xl font-bold text-ink" };
const _hoisted_8 = { class: "mt-1 text-sm text-ink-soft" };
const _hoisted_9 = {
  key: 0,
  class: "rounded-3xl bg-white py-16 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_10 = {
  key: 1,
  class: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
};
const _hoisted_11 = { class: "aspect-square w-full bg-surface" };
const _hoisted_12 = ["src", "alt"];
const _hoisted_13 = { class: "p-4" };
const _hoisted_14 = { class: "line-clamp-2 min-h-10 text-sm font-medium text-ink" };
const _hoisted_15 = { class: "mt-2 text-lg font-bold text-brand-600" };
const _sfc_main = {
  __name: "StorePage",
  setup(__props) {
    const route = useRoute();
    const storeId = ref(Number(route.query.id) || 0);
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
        return g.slider_image || g.pic || "";
      }
    }
    async function load() {
      if (!storeId.value) {
        error.value = "缺少店铺参数";
        loading.value = false;
        return;
      }
      loading.value = true;
      error.value = "";
      try {
        info.value = await api.get("/store/index", { id: storeId.value });
        const gl = await api.get("/store/goodsList", { seller_id: storeId.value, limit: 100 });
        goods.value = gl && gl.data || gl || [];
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
          title: info.value.name || "商家店铺",
          desc: `店铺编号 ${storeId.value} · 关注 ${info.value.follow_num || 0}`,
          crumbs: [{ label: "首页", to: "/" }, { label: "商家店铺" }]
        }, null, 8, ["title", "desc"]),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !error.value ? (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("div", _hoisted_5, [
              createBaseVNode("img", {
                src: info.value.shop_logo,
                alt: info.value.name,
                class: "h-20 w-20 rounded-2xl bg-surface object-cover ring-1 ring-line"
              }, null, 8, _hoisted_6),
              createBaseVNode("div", null, [
                createBaseVNode("h2", _hoisted_7, toDisplayString(info.value.name), 1),
                createBaseVNode("p", _hoisted_8, "店铺评分 " + toDisplayString(info.value.score || 0) + " · " + toDisplayString(info.value.follow_num || 0) + " 人关注", 1)
              ])
            ]),
            _cache[0] || (_cache[0] = createBaseVNode("h3", { class: "mb-4 text-lg font-bold text-ink" }, "店铺商品", -1)),
            !goods.value.length ? (openBlock(), createElementBlock("div", _hoisted_9, " 该店铺暂未上架商品 ")) : (openBlock(), createElementBlock("div", _hoisted_10, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(goods.value, (g) => {
                return openBlock(), createBlock(_component_RouterLink, {
                  key: g.id,
                  to: `/goods/${g.id}`,
                  class: "reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
                }, {
                  default: withCtx(() => [
                    createBaseVNode("div", _hoisted_11, [
                      createBaseVNode("img", {
                        src: firstImg(g),
                        alt: g.name,
                        class: "h-full w-full object-cover"
                      }, null, 8, _hoisted_12)
                    ]),
                    createBaseVNode("div", _hoisted_13, [
                      createBaseVNode("p", _hoisted_14, toDisplayString(g.name), 1),
                      createBaseVNode("p", _hoisted_15, "¥" + toDisplayString(Number(g.price).toFixed(2)), 1)
                    ])
                  ]),
                  _: 2
                }, 1032, ["to"]);
              }), 128))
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
//# sourceMappingURL=StorePage-DdBEd-9E.js.map
