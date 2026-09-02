import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, t as toDisplayString, p as createCommentVNode, k as withCtx, m as ref, r as resolveComponent, x as useRoute, A as useRouter, o as openBlock, l as createTextVNode } from "./index-E7JgOb0l.js";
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
  class: "mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-card ring-1 ring-line"
};
const _hoisted_5 = { class: "text-xl font-bold text-ink" };
const _hoisted_6 = { class: "mt-2 text-xs text-ink-faint" };
const _hoisted_7 = ["innerHTML"];
const _hoisted_8 = { class: "mt-8 flex justify-end gap-2" };
const _sfc_main = {
  __name: "MessageDetailPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const msg = ref({});
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        msg.value = await api.get("/user.message/detail", { id: route.params.id });
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function remove() {
      try {
        await api.get("/user.message/delete", { id: route.params.id });
        router.push("/message");
      } catch (e) {
        error.value = e.message;
      }
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "消息详情",
          crumbs: [{ label: "首页", to: "/" }, { label: "站内消息", to: "/message" }, { label: "消息详情" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          error.value ? (openBlock(), createElementBlock("p", _hoisted_2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, "加载中…")) : (openBlock(), createElementBlock("div", _hoisted_4, [
            createBaseVNode("h2", _hoisted_5, toDisplayString(msg.value.title), 1),
            createBaseVNode("p", _hoisted_6, toDisplayString(msg.value.created_at) + " · 来自 " + toDisplayString(msg.value.sender_name || "系统"), 1),
            createBaseVNode("div", {
              class: "mt-6 whitespace-pre-wrap text-sm leading-relaxed text-ink",
              innerHTML: msg.value.content
            }, null, 8, _hoisted_7),
            createBaseVNode("div", _hoisted_8, [
              createVNode(_component_RouterLink, {
                to: "/message",
                class: "rounded-lg bg-surface px-4 py-2 text-sm text-ink"
              }, {
                default: withCtx(() => [..._cache[0] || (_cache[0] = [
                  createTextVNode("返回", -1)
                ])]),
                _: 1
              }),
              createBaseVNode("button", {
                class: "rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger hover:bg-danger/20",
                onClick: remove
              }, "删除")
            ])
          ]))
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=MessageDetailPage-BEea1Jl7.js.map
