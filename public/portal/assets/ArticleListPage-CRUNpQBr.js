import { m as ref, s as onMounted, K as watch, a as createElementBlock, i as createVNode, b as createBaseVNode, B as withModifiers, u as unref, w as withDirectives, v as vModelText, n as normalizeClass, F as Fragment, d as renderList, t as toDisplayString, p as createCommentVNode, x as useRoute, z as computed, A as useRouter, r as resolveComponent, o as openBlock, k as withCtx, l as createTextVNode } from "./index-E7JgOb0l.js";
import { e as articleApi } from "./shop-Cq_HOzPE.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { u as useReveal } from "./useReveal-DIRXciio.js";
import { I as IconSearch } from "./IconSearch-CRdubDVj.js";
import { I as IconEye } from "./IconEye-Bb5wTHju.js";
import "./index-DkY0vqUR.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "grid gap-8 lg:grid-cols-[1fr_300px]" };
const _hoisted_3 = { class: "reveal mb-6 flex flex-col gap-4" };
const _hoisted_4 = { class: "relative flex-1" };
const _hoisted_5 = { class: "flex flex-wrap gap-2" };
const _hoisted_6 = ["onClick"];
const _hoisted_7 = {
  key: 0,
  class: "rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_8 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_9 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_10 = {
  key: 3,
  class: "space-y-4"
};
const _hoisted_11 = ["src", "alt"];
const _hoisted_12 = { class: "flex min-w-0 flex-1 flex-col" };
const _hoisted_13 = { class: "mt-2 line-clamp-2 text-sm text-ink-soft" };
const _hoisted_14 = { class: "mt-auto flex items-center gap-4 pt-3 text-xs text-ink-faint" };
const _hoisted_15 = { class: "inline-flex items-center gap-1" };
const _hoisted_16 = {
  key: 4,
  class: "mt-8 flex items-center justify-center gap-2"
};
const _hoisted_17 = ["onClick"];
const _hoisted_18 = { class: "reveal" };
const _hoisted_19 = { class: "sticky top-24 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line" };
const _hoisted_20 = { class: "space-y-3" };
const _hoisted_21 = {
  key: 0,
  class: "text-xs text-ink-faint"
};
const perPage = 10;
const _sfc_main = {
  __name: "ArticleListPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const categories = ref([]);
    const list = ref([]);
    const total = ref(0);
    const page = ref(Number(route.query.page) || 1);
    const cid = ref(Number(route.query.cid) || 0);
    const word = ref(route.query.word || "");
    const isc = ref(Number(route.query.isc) || 1);
    const loading = ref(true);
    const error = ref("");
    useReveal();
    function fmtDate(s) {
      return (s || "").slice(0, 10);
    }
    async function load() {
      var _a, _b;
      loading.value = true;
      error.value = "";
      try {
        const d = await articleApi.list(cid.value, word.value, page.value, isc.value);
        categories.value = d.clist || [];
        list.value = ((_a = d.list) == null ? void 0 : _a.data) || [];
        total.value = ((_b = d.list) == null ? void 0 : _b.total) || 0;
        hot.value = d.hlist || [];
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    const hot = ref([]);
    const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage)));
    function syncQuery() {
      router.replace({
        path: "/article",
        query: {
          ...cid.value ? { cid: cid.value } : {},
          ...isc.value !== 1 ? { isc: isc.value } : {},
          ...word.value ? { word: word.value } : {},
          ...page.value > 1 ? { page: page.value } : {}
        }
      });
    }
    function pickCate(id) {
      cid.value = id;
      page.value = 1;
      syncQuery();
      load();
    }
    function search() {
      page.value = 1;
      syncQuery();
      load();
    }
    function goPage(p) {
      page.value = p;
      syncQuery();
      load();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    onMounted(load);
    watch(
      () => route.query,
      (q) => {
        cid.value = Number(q.cid) || 0;
        isc.value = Number(q.isc) || 1;
        word.value = q.word || "";
        page.value = Number(q.page) || 1;
        load();
      }
    );
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "行业资讯",
          desc: "电子元器件市场动态、价格趋势与行业解读",
          crumbs: [{ label: "首页", to: "/" }, { label: "行业资讯" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", null, [
              createBaseVNode("div", _hoisted_3, [
                createBaseVNode("form", {
                  class: "flex gap-3",
                  onSubmit: withModifiers(search, ["prevent"])
                }, [
                  createBaseVNode("div", _hoisted_4, [
                    createVNode(unref(IconSearch), {
                      size: 18,
                      class: "absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint"
                    }),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => word.value = $event),
                      type: "text",
                      placeholder: "搜索资讯标题…",
                      class: "h-12 w-full rounded-2xl bg-white pl-11 pr-4 text-sm text-ink ring-1 ring-line outline-none transition-colors focus:ring-brand-300"
                    }, null, 512), [
                      [vModelText, word.value]
                    ])
                  ]),
                  _cache[2] || (_cache[2] = createBaseVNode("button", { class: "h-12 rounded-2xl bg-brand-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-500" }, " 搜索 ", -1))
                ], 32),
                createBaseVNode("div", _hoisted_5, [
                  createBaseVNode("button", {
                    class: normalizeClass(["rounded-full px-4 py-1.5 text-sm transition-colors", cid.value === 0 ? "bg-brand-600 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                    onClick: _cache[1] || (_cache[1] = ($event) => pickCate(0))
                  }, " 全部 ", 2),
                  (openBlock(true), createElementBlock(Fragment, null, renderList(categories.value, (c) => {
                    return openBlock(), createElementBlock("button", {
                      key: c.id,
                      class: normalizeClass(["rounded-full px-4 py-1.5 text-sm transition-colors", cid.value === c.id ? "bg-brand-600 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                      onClick: ($event) => pickCate(c.id)
                    }, toDisplayString(c.name), 11, _hoisted_6);
                  }), 128))
                ])
              ]),
              error.value ? (openBlock(), createElementBlock("p", _hoisted_7, toDisplayString(error.value), 1)) : createCommentVNode("", true),
              loading.value ? (openBlock(), createElementBlock("div", _hoisted_8, "加载中…")) : !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_9, " 未找到相关资讯 ")) : (openBlock(), createElementBlock("div", _hoisted_10, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (a) => {
                  return openBlock(), createElementBlock("article", {
                    key: a.id,
                    class: "reveal group flex gap-5 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line transition-all hover:ring-brand-200"
                  }, [
                    createVNode(_component_RouterLink, {
                      to: `/article/${a.id}`,
                      class: "shrink-0"
                    }, {
                      default: withCtx(() => [
                        createBaseVNode("img", {
                          src: a.img,
                          alt: a.title,
                          class: "h-32 w-44 rounded-2xl bg-surface object-cover"
                        }, null, 8, _hoisted_11)
                      ]),
                      _: 2
                    }, 1032, ["to"]),
                    createBaseVNode("div", _hoisted_12, [
                      createVNode(_component_RouterLink, {
                        to: `/article/${a.id}`,
                        class: "line-clamp-2 text-lg font-semibold text-ink transition-colors group-hover:text-brand-600"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(a.title), 1)
                        ]),
                        _: 2
                      }, 1032, ["to"]),
                      createBaseVNode("p", _hoisted_13, toDisplayString(a.desc), 1),
                      createBaseVNode("div", _hoisted_14, [
                        createBaseVNode("span", null, toDisplayString(fmtDate(a.create_time)), 1),
                        createBaseVNode("span", _hoisted_15, [
                          createVNode(unref(IconEye), { size: 14 }),
                          createTextVNode(" " + toDisplayString(a.views), 1)
                        ])
                      ])
                    ])
                  ]);
                }), 128))
              ])),
              totalPages.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_16, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(totalPages.value, (p) => {
                  return openBlock(), createElementBlock("button", {
                    key: p,
                    class: normalizeClass(["h-9 min-w-9 rounded-lg px-3 text-sm transition-colors", p === page.value ? "bg-brand-600 font-semibold text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"]),
                    onClick: ($event) => goPage(p)
                  }, toDisplayString(p), 11, _hoisted_17);
                }), 128))
              ])) : createCommentVNode("", true)
            ]),
            createBaseVNode("aside", _hoisted_18, [
              createBaseVNode("div", _hoisted_19, [
                _cache[3] || (_cache[3] = createBaseVNode("h3", { class: "mb-4 text-sm font-semibold text-ink" }, "热门资讯", -1)),
                createBaseVNode("ul", _hoisted_20, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(hot.value, (h) => {
                    return openBlock(), createElementBlock("li", {
                      key: h.id
                    }, [
                      createVNode(_component_RouterLink, {
                        to: `/article/${h.id}`,
                        class: "line-clamp-2 text-sm text-ink-soft transition-colors hover:text-brand-600"
                      }, {
                        default: withCtx(() => [
                          createTextVNode(toDisplayString(h.title), 1)
                        ]),
                        _: 2
                      }, 1032, ["to"])
                    ]);
                  }), 128)),
                  !hot.value.length ? (openBlock(), createElementBlock("li", _hoisted_21, "暂无热门资讯")) : createCommentVNode("", true)
                ])
              ])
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
//# sourceMappingURL=ArticleListPage-CRUNpQBr.js.map
