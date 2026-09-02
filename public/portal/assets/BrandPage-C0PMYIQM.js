import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, A as useRouter, o as openBlock } from "./index-E7JgOb0l.js";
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
  class: "grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
};
const _hoisted_6 = ["onClick"];
const _hoisted_7 = {
  key: 0,
  class: "h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface"
};
const _hoisted_8 = ["src", "alt"];
const _hoisted_9 = { class: "min-w-0" };
const _hoisted_10 = { class: "truncate font-semibold text-ink" };
const _hoisted_11 = {
  key: 0,
  class: "mt-0.5 truncate text-xs text-ink-soft"
};
const _sfc_main = {
  __name: "BrandPage",
  setup(__props) {
    const router = useRouter();
    const brands = ref([]);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        brands.value = await api.get("/content.brand/index");
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    function openBrand(b) {
      router.push(`/brand/${b.id}`);
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "品牌专区",
          desc: "国际大牌 原厂正品",
          crumbs: [{ label: "首页", to: "/" }, { label: "品牌专区" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !brands.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, " 暂无品牌 ")) : (openBlock(), createElementBlock("div", _hoisted_5, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(brands.value, (b) => {
              return openBlock(), createElementBlock("button", {
                key: b.id,
                onClick: ($event) => openBrand(b),
                class: "reveal flex items-center gap-4 rounded-2xl bg-white p-4 text-left shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
              }, [
                b.logo ? (openBlock(), createElementBlock("div", _hoisted_7, [
                  createBaseVNode("img", {
                    src: b.logo,
                    alt: b.name,
                    class: "h-full w-full object-contain"
                  }, null, 8, _hoisted_8)
                ])) : createCommentVNode("", true),
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("p", _hoisted_10, toDisplayString(b.name), 1),
                  b.sub_name ? (openBlock(), createElementBlock("p", _hoisted_11, toDisplayString(b.sub_name), 1)) : createCommentVNode("", true)
                ])
              ], 8, _hoisted_6);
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
//# sourceMappingURL=BrandPage-C0PMYIQM.js.map
