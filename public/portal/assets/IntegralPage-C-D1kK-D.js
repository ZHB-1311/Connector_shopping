import { a as addonApi } from "./addon-Ds1XVzXj.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, r as resolveComponent, o as openBlock, e as createBlock, k as withCtx, l as createTextVNode } from "./index-E7JgOb0l.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mb-8 grid gap-4 rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:grid-cols-3" };
const _hoisted_3 = { class: "mt-1 text-3xl font-bold text-brand-600" };
const _hoisted_4 = {
  key: 0,
  class: "mb-6 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_5 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_6 = { key: 2 };
const _hoisted_7 = {
  key: 0,
  class: "rounded-3xl bg-white py-16 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_8 = {
  key: 1,
  class: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
};
const _hoisted_9 = { class: "aspect-square w-full bg-surface" };
const _hoisted_10 = ["src", "alt"];
const _hoisted_11 = { class: "p-4" };
const _hoisted_12 = { class: "line-clamp-2 min-h-10 text-sm font-medium text-ink" };
const _hoisted_13 = { class: "mt-3 flex items-center justify-between" };
const _hoisted_14 = { class: "text-lg font-bold text-brand-600" };
const _hoisted_15 = {
  key: 2,
  class: "mb-4 mt-12 text-lg font-bold text-ink"
};
const _hoisted_16 = {
  key: 3,
  class: "overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line"
};
const _hoisted_17 = { class: "w-full text-sm" };
const _hoisted_18 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_19 = { class: "px-4 py-3 font-semibold text-brand-600" };
const _hoisted_20 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _sfc_main = {
  __name: "IntegralPage",
  setup(__props) {
    const goods = ref([]);
    const signInfo = ref({});
    const detail = ref([]);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const home = await addonApi.get("/addons/integral/api.index/index", { limit: 20 });
        goods.value = home.goodsList && home.goodsList.data || home.goodsList || [];
        signInfo.value = await addonApi.get("/addons/integral/api.sign/index");
        detail.value = await addonApi.get("/addons/integral/api.index/detail", { limit: 10 });
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function sign() {
      try {
        await addonApi.post("/addons/integral/api.sign/sign");
        alert("签到成功");
        load();
      } catch (e) {
        alert(e.message);
      }
    }
    function img(g) {
      return g.slider_image && g.slider_image[0] || g.image || "";
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "积分商城",
          desc: "签到赚积分，积分兑换好物",
          crumbs: [{ label: "首页", to: "/" }, { label: "积分商城" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", null, [
              _cache[0] || (_cache[0] = createBaseVNode("p", { class: "text-xs text-ink-faint" }, "我的积分", -1)),
              createBaseVNode("p", _hoisted_3, toDisplayString(signInfo.value.integral || 0), 1)
            ]),
            createBaseVNode("div", { class: "flex items-end" }, [
              createBaseVNode("button", {
                onClick: sign,
                class: "rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
              }, " 今日签到 ")
            ]),
            _cache[1] || (_cache[1] = createBaseVNode("p", { class: "flex items-end justify-end text-xs text-ink-faint sm:text-right" }, " 连续签到可获额外积分奖励 ", -1))
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, "加载中…")) : (openBlock(), createElementBlock("div", _hoisted_6, [
            _cache[4] || (_cache[4] = createBaseVNode("h3", { class: "mb-4 text-lg font-bold text-ink" }, "积分好物", -1)),
            !goods.value.length ? (openBlock(), createElementBlock("div", _hoisted_7, " 暂无可兑换商品 ")) : (openBlock(), createElementBlock("div", _hoisted_8, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(goods.value, (g) => {
                return openBlock(), createBlock(_component_RouterLink, {
                  key: g.id,
                  to: "/user",
                  class: "reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
                }, {
                  default: withCtx(() => [
                    createBaseVNode("div", _hoisted_9, [
                      createBaseVNode("img", {
                        src: img(g),
                        alt: g.name,
                        class: "h-full w-full object-cover"
                      }, null, 8, _hoisted_10)
                    ]),
                    createBaseVNode("div", _hoisted_11, [
                      createBaseVNode("p", _hoisted_12, toDisplayString(g.name), 1),
                      createBaseVNode("div", _hoisted_13, [
                        createBaseVNode("span", _hoisted_14, [
                          createTextVNode(toDisplayString(g.integral), 1),
                          _cache[2] || (_cache[2] = createBaseVNode("span", { class: "text-xs font-medium" }, "积分", -1))
                        ])
                      ])
                    ])
                  ]),
                  _: 2
                }, 1024);
              }), 128))
            ])),
            detail.value.length ? (openBlock(), createElementBlock("h3", _hoisted_15, "积分明细")) : createCommentVNode("", true),
            detail.value.length ? (openBlock(), createElementBlock("div", _hoisted_16, [
              createBaseVNode("table", _hoisted_17, [
                _cache[3] || (_cache[3] = createBaseVNode("thead", null, [
                  createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold text-ink-soft" }, [
                    createBaseVNode("th", { class: "px-4 py-3" }, "说明"),
                    createBaseVNode("th", { class: "px-4 py-3" }, "积分"),
                    createBaseVNode("th", { class: "px-4 py-3" }, "时间")
                  ])
                ], -1)),
                createBaseVNode("tbody", null, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(detail.value, (d) => {
                    return openBlock(), createElementBlock("tr", {
                      key: d.id,
                      class: "border-t border-line"
                    }, [
                      createBaseVNode("td", _hoisted_18, toDisplayString(d.remark || "积分变动"), 1),
                      createBaseVNode("td", _hoisted_19, toDisplayString(d.changes || d.integral), 1),
                      createBaseVNode("td", _hoisted_20, toDisplayString(d.create_time), 1)
                    ]);
                  }), 128))
                ])
              ])
            ])) : createCommentVNode("", true)
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=IntegralPage-C-D1kK-D.js.map
