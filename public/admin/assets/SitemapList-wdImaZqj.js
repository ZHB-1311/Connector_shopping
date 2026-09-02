import { a as adminPost } from "./api-BAwx2C8h.js";
import { I as IconRefresh } from "./IconRefresh-QCUHUDmh.js";
import { I as IconDownload } from "./IconDownload-BIdRjOkp.js";
import { I as IconSend } from "./IconSend-DaZG0_Sw.js";
import { I as IconTrash } from "./IconTrash-J5eH6qQ1.js";
import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, F as Fragment, l as renderList, e as createCommentVNode, g as ref, i as openBlock, t as toDisplayString } from "./admin-DMcTYM_r.js";
import "./createVueComponent-CZaUjQIu.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_4 = { class: "w-full text-sm" };
const _hoisted_5 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_6 = { class: "px-4 py-3 font-mono text-xs text-ink" };
const _hoisted_7 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_8 = { class: "px-4 py-3" };
const _hoisted_9 = ["onClick"];
const _hoisted_10 = { key: 0 };
const _sfc_main = {
  __name: "SitemapList",
  setup(__props) {
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    async function load(p = 1) {
      page.value = p;
      try {
        const d = await adminPost("/sitemap/index", { limit: 10, page: p });
        const list = d.list || d.data || {};
        rows.value = list.data || (Array.isArray(d) ? d : []) || [];
        lastPage.value = list.last_page || 1;
      } catch {
      }
    }
    async function generate() {
      try {
        await adminPost("/sitemap/generate", {});
        alert("已生成站点地图");
      } catch (e) {
        alert(e.message);
      }
    }
    async function download() {
      try {
        await adminPost("/sitemap/download", {});
        alert("已请求下载");
      } catch (e) {
        alert(e.message);
      }
    }
    async function submitBaidu() {
      try {
        await adminPost("/sitemap/submitBaidu", {});
        alert("已提交百度收录");
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(r) {
      if (!confirm("确认删除？")) return;
      try {
        await adminPost("/sitemap/del", { id: r.id });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    onMounted(() => load(1));
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("button", {
            onClick: generate,
            class: "inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
          }, [
            createVNode(unref(IconRefresh), { size: 15 }),
            _cache[0] || (_cache[0] = createTextVNode(" 生成", -1))
          ]),
          createBaseVNode("button", {
            onClick: download,
            class: "inline-flex items-center gap-1 rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success hover:bg-success/20"
          }, [
            createVNode(unref(IconDownload), { size: 15 }),
            _cache[1] || (_cache[1] = createTextVNode(" 下载", -1))
          ]),
          createBaseVNode("button", {
            onClick: submitBaidu,
            class: "inline-flex items-center gap-1 rounded-xl bg-brand-50 px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-100"
          }, [
            createVNode(unref(IconSend), { size: 15 }),
            _cache[2] || (_cache[2] = createTextVNode(" 提交百度", -1))
          ])
        ]),
        createBaseVNode("div", _hoisted_3, [
          createBaseVNode("table", _hoisted_4, [
            _cache[5] || (_cache[5] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "链接"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "优先级"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_5, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_6, toDisplayString(r.url || r.link), 1),
                  createBaseVNode("td", _hoisted_7, toDisplayString(r.priority || r.level), 1),
                  createBaseVNode("td", _hoisted_8, [
                    createBaseVNode("button", {
                      onClick: ($event) => del(r),
                      class: "inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                    }, [
                      createVNode(unref(IconTrash), { size: 13 }),
                      _cache[3] || (_cache[3] = createTextVNode(" 删除", -1))
                    ], 8, _hoisted_9)
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_10, [..._cache[4] || (_cache[4] = [
                createBaseVNode("td", {
                  colspan: "4",
                  class: "px-4 py-16 text-center text-sm text-ink-faint"
                }, "暂无数据", -1)
              ])])) : createCommentVNode("", true)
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
//# sourceMappingURL=SitemapList-wdImaZqj.js.map
