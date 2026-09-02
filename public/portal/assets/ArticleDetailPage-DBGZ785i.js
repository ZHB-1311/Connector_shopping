import { c as createVueComponent, s as onMounted, K as watch, a as createElementBlock, i as createVNode, b as createBaseVNode, u as unref, l as createTextVNode, t as toDisplayString, p as createCommentVNode, e as createBlock, k as withCtx, F as Fragment, d as renderList, m as ref, A as useRouter, r as resolveComponent, x as useRoute, o as openBlock } from "./index-E7JgOb0l.js";
import { e as articleApi } from "./shop-Cq_HOzPE.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { I as IconEye } from "./IconEye-Bb5wTHju.js";
import "./index-DkY0vqUR.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowLeft = createVueComponent("outline", "arrow-left", "ArrowLeft", [["path", { "d": "M5 12l14 0", "key": "svg-0" }], ["path", { "d": "M5 12l6 6", "key": "svg-1" }], ["path", { "d": "M5 12l6 -6", "key": "svg-2" }]]);
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "grid gap-8 lg:grid-cols-[1fr_300px]" };
const _hoisted_3 = {
  key: 0,
  class: "rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_4 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_5 = {
  key: 2,
  class: "rounded-3xl bg-white p-8 shadow-card ring-1 ring-line"
};
const _hoisted_6 = { class: "text-2xl font-bold leading-snug text-ink" };
const _hoisted_7 = { class: "mt-3 flex items-center gap-4 border-b border-line pb-5 text-xs text-ink-faint" };
const _hoisted_8 = { class: "inline-flex items-center gap-1" };
const _hoisted_9 = ["innerHTML"];
const _hoisted_10 = { class: "mt-10 grid gap-3 border-t border-line pt-6 sm:grid-cols-2" };
const _hoisted_11 = { class: "mt-1 line-clamp-2 text-sm font-medium text-ink" };
const _hoisted_12 = { key: 1 };
const _hoisted_13 = { class: "mt-1 line-clamp-2 text-sm font-medium text-ink" };
const _hoisted_14 = { class: "sticky top-24 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line" };
const _hoisted_15 = { class: "space-y-3" };
const _hoisted_16 = {
  key: 0,
  class: "text-xs text-ink-faint"
};
const _sfc_main = {
  __name: "ArticleDetailPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const info = ref({});
    const prev = ref(null);
    const next = ref(null);
    const hot = ref([]);
    const loading = ref(true);
    const error = ref("");
    function fmtDate(s) {
      return (s || "").slice(0, 10);
    }
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await articleApi.detail(route.params.id);
        info.value = d.info || {};
        prev.value = d.prev && d.prev.id ? d.prev : null;
        next.value = d.next && d.next.id ? d.next : null;
        hot.value = d.hlist || [];
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    onMounted(load);
    watch(() => route.params.id, load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: info.value.title || "资讯详情",
          desc: info.value.desc || "",
          crumbs: [
            { label: "首页", to: "/" },
            { label: "行业资讯", to: "/article" },
            { label: info.value.title || "详情" }
          ]
        }, null, 8, ["title", "desc", "crumbs"]),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", null, [
              createBaseVNode("button", {
                class: "mb-5 inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-brand-600",
                onClick: _cache[0] || (_cache[0] = ($event) => unref(router).push("/article"))
              }, [
                createVNode(unref(IconArrowLeft), { size: 16 }),
                _cache[1] || (_cache[1] = createTextVNode(" 返回列表 ", -1))
              ]),
              error.value ? (openBlock(), createElementBlock("p", _hoisted_3, toDisplayString(error.value), 1)) : createCommentVNode("", true),
              loading.value ? (openBlock(), createElementBlock("div", _hoisted_4, "加载中…")) : (openBlock(), createElementBlock("article", _hoisted_5, [
                createBaseVNode("h1", _hoisted_6, toDisplayString(info.value.title), 1),
                createBaseVNode("div", _hoisted_7, [
                  createBaseVNode("span", null, toDisplayString(fmtDate(info.value.create_time)), 1),
                  createBaseVNode("span", _hoisted_8, [
                    createVNode(unref(IconEye), { size: 14 }),
                    createTextVNode(" " + toDisplayString(info.value.views), 1)
                  ])
                ]),
                createBaseVNode("div", {
                  class: "prose-content mt-6 text-[15px] leading-8 text-ink-soft",
                  innerHTML: info.value.content
                }, null, 8, _hoisted_9),
                createBaseVNode("div", _hoisted_10, [
                  prev.value ? (openBlock(), createBlock(_component_RouterLink, {
                    key: 0,
                    to: `/article/${prev.value.id}`,
                    class: "rounded-2xl bg-surface-2 px-5 py-4 transition-colors hover:bg-brand-50"
                  }, {
                    default: withCtx(() => [
                      _cache[2] || (_cache[2] = createBaseVNode("p", { class: "text-xs text-ink-faint" }, "上一篇", -1)),
                      createBaseVNode("p", _hoisted_11, toDisplayString(prev.value.title), 1)
                    ]),
                    _: 1
                  }, 8, ["to"])) : (openBlock(), createElementBlock("span", _hoisted_12)),
                  next.value ? (openBlock(), createBlock(_component_RouterLink, {
                    key: 2,
                    to: `/article/${next.value.id}`,
                    class: "rounded-2xl bg-surface-2 px-5 py-4 text-right transition-colors hover:bg-brand-50"
                  }, {
                    default: withCtx(() => [
                      _cache[3] || (_cache[3] = createBaseVNode("p", { class: "text-xs text-ink-faint" }, "下一篇", -1)),
                      createBaseVNode("p", _hoisted_13, toDisplayString(next.value.title), 1)
                    ]),
                    _: 1
                  }, 8, ["to"])) : createCommentVNode("", true)
                ])
              ]))
            ]),
            createBaseVNode("aside", null, [
              createBaseVNode("div", _hoisted_14, [
                _cache[4] || (_cache[4] = createBaseVNode("h3", { class: "mb-4 text-sm font-semibold text-ink" }, "热门资讯", -1)),
                createBaseVNode("ul", _hoisted_15, [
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
                  !hot.value.length ? (openBlock(), createElementBlock("li", _hoisted_16, "暂无热门资讯")) : createCommentVNode("", true)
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
//# sourceMappingURL=ArticleDetailPage-DBGZ785i.js.map
