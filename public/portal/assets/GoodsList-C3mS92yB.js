import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, l as createTextVNode, n as normalizeClass, F as Fragment, d as renderList, u as unref, w as withDirectives, v as vModelText, j as withKeys, t as toDisplayString, p as createCommentVNode, m as ref, x as useRoute, y as nextTick, z as computed, o as openBlock, e as createBlock, g as normalizeStyle } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { i as imgUrl } from "./image-Db6YX6bu.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { _ as _sfc_main$2 } from "./ProductCard-FV0lysbr.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconSearch } from "./IconSearch-CRdubDVj.js";
import { I as IconPackageOff } from "./IconPackageOff-B4yaKzm0.js";
import "./IconArrowRight-BhKjOvbj.js";
const _hoisted_1 = { class: "container-px py-10" };
const _hoisted_2 = { class: "flex gap-8" };
const _hoisted_3 = { class: "hidden w-60 shrink-0 md:block" };
const _hoisted_4 = { class: "sticky top-24 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "space-y-1" };
const _hoisted_6 = ["onClick"];
const _hoisted_7 = { class: "min-w-0 flex-1" };
const _hoisted_8 = { class: "flex gap-3" };
const _hoisted_9 = { class: "flex flex-1 items-center rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-line focus-within:ring-2 focus-within:ring-brand-300" };
const _hoisted_10 = { class: "mt-5 flex flex-wrap items-center gap-2" };
const _hoisted_11 = ["onClick"];
const _hoisted_12 = { class: "ml-auto text-sm text-ink-faint" };
const _hoisted_13 = {
  key: 0,
  class: "mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4"
};
const _hoisted_14 = {
  key: 1,
  class: "py-24 text-center"
};
const _hoisted_15 = {
  key: 2,
  class: "mt-12 flex items-center justify-center gap-4"
};
const _hoisted_16 = ["disabled"];
const _hoisted_17 = { class: "text-sm text-ink-soft" };
const _hoisted_18 = ["disabled"];
const limit = 12;
const _sfc_main = {
  __name: "GoodsList",
  setup(__props) {
    const route = useRoute();
    const cates = ref([]);
    const goods = ref([]);
    const keyword = ref("");
    const activeCate = ref(null);
    const activeSort = ref("default");
    const page = ref(1);
    const total = ref(0);
    const { observe } = useReveal();
    const sorts = [
      { key: "default", label: "默认" },
      { key: "sales", label: "销量" },
      { key: "price_asc", label: "价格↑" },
      { key: "price_desc", label: "价格↓" }
    ];
    const totalPages = computed(() => Math.max(1, Math.ceil(total.value / limit)));
    async function load() {
      const params = { limit, page: page.value };
      if (activeCate.value) params.cate_id = activeCate.value;
      if (keyword.value) params.keyword = keyword.value;
      if (activeSort.value === "sales") params.order_by_sales = 1;
      if (activeSort.value === "price_asc") params.order_by_price = 1;
      if (activeSort.value === "price_desc") params.order_by_price = 2;
      try {
        const d = await api.get("/goods/list", params);
        goods.value = (d.data || []).map((g) => ({
          ...g,
          image: imgUrl(g.slider_image)
        }));
        total.value = d.total || 0;
        nextTick(() => observe());
      } catch {
      }
    }
    function selectCate(id) {
      activeCate.value = id;
      page.value = 1;
      load();
    }
    function setSort(key) {
      activeSort.value = key;
      page.value = 1;
      load();
    }
    function applyKeyword() {
      page.value = 1;
      load();
    }
    function goPage(p) {
      page.value = p;
      window.scrollTo({ top: 0, behavior: "smooth" });
      load();
    }
    useReveal();
    onMounted(async () => {
      try {
        cates.value = (await api.get("/goods_cate/cateList")).filter((c) => c.level === 1);
      } catch {
      }
      if (route.query.cate) activeCate.value = Number(route.query.cate);
      if (route.query.keyword) keyword.value = route.query.keyword;
      load();
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "产品中心",
          desc: "覆盖连接器、TYPE-C、排针排母、USB 等多品类，厂家直供现货充足",
          crumbs: [{ label: "首页", to: "/" }, { label: "产品中心" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("aside", _hoisted_3, [
              createBaseVNode("div", _hoisted_4, [
                _cache[4] || (_cache[4] = createBaseVNode("h3", { class: "mb-4 flex items-center gap-2 text-sm font-bold text-ink" }, [
                  createBaseVNode("span", { class: "h-4 w-1 rounded-full bg-brand-500" }),
                  createTextVNode(" 产品分类 ")
                ], -1)),
                createBaseVNode("div", _hoisted_5, [
                  createBaseVNode("div", {
                    onClick: _cache[0] || (_cache[0] = ($event) => selectCate(null)),
                    class: normalizeClass([
                      "cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                      !activeCate.value ? "bg-brand-600 text-white shadow-glow" : "text-ink-soft hover:bg-surface-2 hover:text-ink"
                    ])
                  }, " 全部产品 ", 2),
                  (openBlock(true), createElementBlock(Fragment, null, renderList(cates.value, (c) => {
                    return openBlock(), createElementBlock("div", {
                      key: c.id,
                      onClick: ($event) => selectCate(c.id),
                      class: normalizeClass([
                        "cursor-pointer rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                        activeCate.value === c.id ? "bg-brand-600 text-white shadow-glow" : "text-ink-soft hover:bg-surface-2 hover:text-ink"
                      ])
                    }, toDisplayString(c.name), 11, _hoisted_6);
                  }), 128))
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_7, [
              createBaseVNode("div", _hoisted_8, [
                createBaseVNode("div", _hoisted_9, [
                  createVNode(unref(IconSearch), {
                    size: 18,
                    class: "ml-3 shrink-0 text-ink-faint"
                  }),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => keyword.value = $event),
                    onKeyup: withKeys(applyKeyword, ["enter"]),
                    type: "text",
                    placeholder: "搜索型号 / SKU / 名称",
                    class: "h-11 w-full bg-transparent px-3 text-sm text-ink outline-none placeholder:text-ink-faint"
                  }, null, 544), [
                    [vModelText, keyword.value]
                  ]),
                  createBaseVNode("button", {
                    onClick: applyKeyword,
                    class: "flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-6 text-sm font-semibold text-white transition-all hover:bg-brand-700 active:scale-95"
                  }, " 搜索 ")
                ])
              ]),
              createBaseVNode("div", _hoisted_10, [
                (openBlock(), createElementBlock(Fragment, null, renderList(sorts, (s) => {
                  return createBaseVNode("span", {
                    key: s.key,
                    onClick: ($event) => setSort(s.key),
                    class: normalizeClass([
                      "cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition-all",
                      activeSort.value === s.key ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"
                    ])
                  }, toDisplayString(s.label), 11, _hoisted_11);
                }), 64)),
                createBaseVNode("span", _hoisted_12, "共 " + toDisplayString(total.value) + " 个型号", 1)
              ]),
              goods.value.length ? (openBlock(), createElementBlock("div", _hoisted_13, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(goods.value, (g, i) => {
                  return openBlock(), createBlock(_sfc_main$2, {
                    key: g.id,
                    product: g,
                    class: "reveal",
                    style: normalizeStyle({ transitionDelay: `${i % 4 * 60}ms` })
                  }, null, 8, ["product", "style"]);
                }), 128))
              ])) : (openBlock(), createElementBlock("div", _hoisted_14, [
                createVNode(unref(IconPackageOff), {
                  size: 44,
                  class: "mx-auto text-ink-faint/60"
                }),
                _cache[5] || (_cache[5] = createBaseVNode("p", { class: "mt-4 text-sm text-ink-faint" }, "暂无匹配产品，换个关键词试试", -1))
              ])),
              totalPages.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_15, [
                createBaseVNode("button", {
                  disabled: page.value <= 1,
                  onClick: _cache[2] || (_cache[2] = ($event) => goPage(page.value - 1)),
                  class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                }, "上一页", 8, _hoisted_16),
                createBaseVNode("span", _hoisted_17, toDisplayString(page.value) + " / " + toDisplayString(totalPages.value), 1),
                createBaseVNode("button", {
                  disabled: page.value >= totalPages.value,
                  onClick: _cache[3] || (_cache[3] = ($event) => goPage(page.value + 1)),
                  class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                }, "下一页", 8, _hoisted_18)
              ])) : createCommentVNode("", true)
            ])
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=GoodsList-C3mS92yB.js.map
