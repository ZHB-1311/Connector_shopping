import { m as ref, s as onMounted, K as watch, a as createElementBlock, i as createVNode, b as createBaseVNode, u as unref, t as toDisplayString, x as useRoute, o as openBlock } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
import { I as IconFileText } from "./IconFileText-B1hueKo6.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-card ring-1 ring-line sm:p-10" };
const _hoisted_3 = {
  key: 0,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_4 = {
  key: 1,
  class: "flex flex-col items-center py-20 text-center"
};
const _hoisted_5 = { class: "flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-2 text-ink-faint" };
const _hoisted_6 = { class: "mt-5 text-sm text-ink-soft" };
const _hoisted_7 = ["innerHTML"];
const _sfc_main = {
  __name: "PageDetail",
  setup(__props) {
    const route = useRoute();
    const TYPE_MAP = {
      1: { title: "用户服务协议", desc: "请仔细阅读并确认以下服务条款" },
      2: { title: "隐私政策", desc: "我们如何收集、使用与保护您的信息" },
      3: { title: "用户协议", desc: "平台与用户的权利与义务说明" }
    };
    const type = ref(Number(route.params.type) || 1);
    const meta = ref(TYPE_MAP[type.value] || { title: "平台协议", desc: "" });
    const content = ref("");
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await api.get("/login/agreement", { type: type.value });
        content.value = (d == null ? void 0 : d.content) || "";
        if (!content.value) error.value = "该页面暂无内容";
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    onMounted(load);
    watch(
      () => route.params.type,
      (v) => {
        type.value = Number(v) || 1;
        meta.value = TYPE_MAP[type.value] || { title: "平台协议", desc: "" };
        load();
      }
    );
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: meta.value.title,
          desc: meta.value.desc,
          crumbs: [{ label: "首页", to: "/" }, { label: meta.value.title }]
        }, null, 8, ["title", "desc", "crumbs"]),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : error.value ? (openBlock(), createElementBlock("div", _hoisted_4, [
              createBaseVNode("span", _hoisted_5, [
                createVNode(unref(IconFileText), { size: 30 })
              ]),
              createBaseVNode("p", _hoisted_6, toDisplayString(error.value), 1)
            ])) : (openBlock(), createElementBlock("div", {
              key: 2,
              class: "text-sm leading-relaxed text-ink-soft [&_a]:text-brand-600 [&_a]:underline [&_h1]:mb-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-ink [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-ink [&_img]:my-4 [&_img]:max-w-full [&_img]:rounded-xl [&_li]:mb-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-3 [&_table]:w-full [&_td]:border [&_td]:border-line [&_td]:p-2 [&_th]:border [&_th]:border-line [&_th]:p-2 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5",
              innerHTML: content.value
            }, null, 8, _hoisted_7))
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=PageDetail-CPDhwD_W.js.map
