import { a as addonApi } from "./addon-Ds1XVzXj.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, r as resolveComponent, o as openBlock, e as createBlock, k as withCtx } from "./index-E7JgOb0l.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = {
  key: 0,
  class: "mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_3 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_4 = { key: 2 };
const _hoisted_5 = {
  key: 0,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_6 = {
  key: 1,
  class: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
};
const _hoisted_7 = { class: "aspect-square w-full bg-surface" };
const _hoisted_8 = ["src", "alt"];
const _hoisted_9 = { class: "p-4" };
const _hoisted_10 = { class: "line-clamp-2 min-h-10 text-sm font-medium text-ink" };
const _hoisted_11 = { class: "mt-3 flex items-end justify-between" };
const _hoisted_12 = { class: "text-xl font-bold text-danger" };
const _hoisted_13 = { class: "ml-2 text-xs text-ink-faint line-through" };
const _hoisted_14 = { class: "rounded-lg bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger" };
const _sfc_main = {
  __name: "SeckillPage",
  setup(__props) {
    const goods = ref([]);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await addonApi.get("/addons/seckill/api.index/index", { limit: 20 });
        goods.value = d.goodsList && d.goodsList.data || d.goodsList || d.data || [];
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
          title: "秒杀专区",
          desc: "限时秒杀，手慢无",
          crumbs: [{ label: "首页", to: "/" }, { label: "秒杀专区" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : (openBlock(), createElementBlock("div", _hoisted_4, [
            !goods.value.length ? (openBlock(), createElementBlock("div", _hoisted_5, " 暂未开启秒杀 ")) : (openBlock(), createElementBlock("div", _hoisted_6, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(goods.value, (g) => {
                return openBlock(), createBlock(_component_RouterLink, {
                  key: g.id,
                  to: `/goods/${g.goods_id || g.id}`,
                  class: "reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
                }, {
                  default: withCtx(() => [
                    createBaseVNode("div", _hoisted_7, [
                      createBaseVNode("img", {
                        src: g.pic,
                        alt: g.name,
                        class: "h-full w-full object-cover"
                      }, null, 8, _hoisted_8)
                    ]),
                    createBaseVNode("div", _hoisted_9, [
                      createBaseVNode("p", _hoisted_10, toDisplayString(g.name), 1),
                      createBaseVNode("div", _hoisted_11, [
                        createBaseVNode("div", null, [
                          createBaseVNode("span", _hoisted_12, "¥" + toDisplayString(Number(g.seckill_price).toFixed(2)), 1),
                          createBaseVNode("span", _hoisted_13, "¥" + toDisplayString(Number(g.original_price).toFixed(2)), 1)
                        ]),
                        createBaseVNode("span", _hoisted_14, " 仅剩 " + toDisplayString(g.stock), 1)
                      ])
                    ])
                  ]),
                  _: 2
                }, 1032, ["to"]);
              }), 128))
            ]))
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=SeckillPage-Cy-DxHRC.js.map
