import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, x as useRoute, A as useRouter, o as openBlock } from "./index-E7JgOb0l.js";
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
const _hoisted_4 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_5 = {
  key: 3,
  class: "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
};
const _hoisted_6 = { class: "aspect-[3/4] w-full bg-surface" };
const _hoisted_7 = ["src", "alt"];
const _hoisted_8 = { class: "flex items-center justify-between p-3" };
const _hoisted_9 = { class: "text-sm font-medium text-ink" };
const _hoisted_10 = ["onClick"];
const _sfc_main = {
  __name: "JournalDetailPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const info = ref({});
    const pages = ref([]);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await api.get("/content.journal/info", { id: route.params.id });
        info.value = d.info || {};
        pages.value = info.value.address || [];
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    function openStore(p) {
      if (p.seller_id) router.push(`/store?id=${p.seller_id}`);
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: info.value.name || "期刊详情",
          desc: `共 ${pages.value.length} 页海报`,
          crumbs: [{ label: "首页", to: "/" }, { label: "行业期刊", to: "/journal" }, { label: "期刊详情" }]
        }, null, 8, ["title", "desc"]),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !pages.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, " 该期刊暂无内容 ")) : (openBlock(), createElementBlock("div", _hoisted_5, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(pages.value, (p, i) => {
              return openBlock(), createElementBlock("div", {
                key: i,
                class: "reveal overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line"
              }, [
                createBaseVNode("div", _hoisted_6, [
                  createBaseVNode("img", {
                    src: p.oimg || p.img,
                    alt: p.txt,
                    class: "h-full w-full object-contain"
                  }, null, 8, _hoisted_7)
                ]),
                createBaseVNode("div", _hoisted_8, [
                  createBaseVNode("span", _hoisted_9, toDisplayString(p.txt || "供应商"), 1),
                  p.seller_id ? (openBlock(), createElementBlock("button", {
                    key: 0,
                    class: "rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700",
                    onClick: ($event) => openStore(p)
                  }, " 进店 (" + toDisplayString(p.class1 || 0) + ") ", 9, _hoisted_10)) : createCommentVNode("", true)
                ])
              ]);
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
//# sourceMappingURL=JournalDetailPage-BcJRtE3V.js.map
