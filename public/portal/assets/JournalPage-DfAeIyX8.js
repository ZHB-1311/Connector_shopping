import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, F as Fragment, d as renderList, m as ref, x as useRoute, A as useRouter, o as openBlock } from "./index-E7JgOb0l.js";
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
  class: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
};
const _hoisted_6 = ["onClick"];
const _hoisted_7 = { class: "aspect-[16/10] w-full bg-surface" };
const _hoisted_8 = ["src", "alt"];
const _hoisted_9 = { class: "p-4" };
const _hoisted_10 = { class: "text-base font-bold text-ink" };
const _hoisted_11 = { class: "mt-1 text-xs text-ink-faint" };
const _sfc_main = {
  __name: "JournalPage",
  setup(__props) {
    useRoute();
    const router = useRouter();
    const journals = ref([]);
    const total = ref(0);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await api.get("/content.journal/index", { cid: 0 });
        journals.value = d.list && d.list.data || [];
        total.value = d.list && d.list.total || journals.value.length;
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    function openJournal(j) {
      router.push(`/journal/${j.id}`);
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "行业期刊",
          desc: "洞见产业，把握趋势",
          crumbs: [{ label: "首页", to: "/" }, { label: "行业期刊" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : !journals.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, " 暂无期刊 ")) : (openBlock(), createElementBlock("div", _hoisted_5, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(journals.value, (j) => {
              return openBlock(), createElementBlock("button", {
                key: j.id,
                onClick: ($event) => openJournal(j),
                class: "reveal overflow-hidden rounded-3xl bg-white text-left shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
              }, [
                createBaseVNode("div", _hoisted_7, [
                  createBaseVNode("img", {
                    src: j.pic,
                    alt: j.name,
                    class: "h-full w-full object-cover"
                  }, null, 8, _hoisted_8)
                ]),
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("h3", _hoisted_10, toDisplayString(j.name), 1),
                  createBaseVNode("p", _hoisted_11, "共 " + toDisplayString(j.count ?? 0) + " 页 · 打开浏览", 1)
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
//# sourceMappingURL=JournalPage-DfAeIyX8.js.map
