import { c as adminGet } from "./api-B3xCBu0J.js";
import { o as onMounted, c as createElementBlock, a as createBaseVNode, e as createCommentVNode, F as Fragment, l as renderList, g as ref, i as openBlock, y as normalizeClass, t as toDisplayString, f as createTextVNode } from "./admin-CYug8jfL.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "grid grid-cols-1 gap-4 md:grid-cols-[20rem_1fr]" };
const _hoisted_3 = { class: "max-h-[70vh] overflow-y-auto rounded-2xl bg-white p-2 shadow-card ring-1 ring-line" };
const _hoisted_4 = {
  key: 0,
  class: "p-4 text-center text-sm text-ink-soft"
};
const _hoisted_5 = ["onClick"];
const _hoisted_6 = { class: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600" };
const _hoisted_7 = { class: "min-w-0 flex-1" };
const _hoisted_8 = { class: "truncate text-sm font-medium text-ink" };
const _hoisted_9 = { class: "truncate text-xs text-ink-soft" };
const _hoisted_10 = {
  key: 0,
  class: "rounded-full bg-danger px-1.5 text-xs text-white"
};
const _hoisted_11 = { class: "rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_12 = {
  key: 0,
  class: "py-20 text-center text-sm text-ink-soft"
};
const _hoisted_13 = {
  key: 1,
  class: "max-h-[70vh] space-y-3 overflow-y-auto"
};
const _hoisted_14 = { class: "mt-1 text-[10px] opacity-60" };
const _hoisted_15 = {
  key: 0,
  class: "py-10 text-center text-sm text-ink-soft"
};
const _sfc_main = {
  __name: "ChatList",
  setup(__props) {
    const customers = ref([]);
    const current = ref(null);
    const logs = ref([]);
    async function loadCustomers() {
      try {
        const d = await adminGet("/chat/getCustomerList?type=first");
        customers.value = Array.isArray(d) ? d : d.rows || d.data || [];
      } catch (e) {
        customers.value = [];
      }
    }
    async function select(c) {
      current.value = c;
      logs.value = [];
      try {
        const d = await adminGet("/chat/getChatLog?customer_id=" + encodeURIComponent(c.uid) + "&limit=50");
        logs.value = Array.isArray(d) ? d : d.rows || d.data || [];
      } catch (e) {
        logs.value = [];
      }
    }
    onMounted(loadCustomers);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", { class: "flex items-center justify-between" }, [
          _cache[0] || (_cache[0] = createBaseVNode("h2", { class: "text-lg font-bold text-ink" }, "客服聊天", -1)),
          createBaseVNode("button", {
            onClick: loadCustomers,
            class: "rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft ring-1 ring-line hover:text-brand-600"
          }, "刷新")
        ]),
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            !customers.value.length ? (openBlock(), createElementBlock("p", _hoisted_4, "暂无会话")) : createCommentVNode("", true),
            (openBlock(true), createElementBlock(Fragment, null, renderList(customers.value, (c) => {
              var _a;
              return openBlock(), createElementBlock("button", {
                key: c.uid,
                onClick: ($event) => select(c),
                class: normalizeClass(["flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-brand-50/50", ((_a = current.value) == null ? void 0 : _a.uid) === c.uid ? "bg-brand-50" : ""])
              }, [
                createBaseVNode("div", _hoisted_6, toDisplayString((c.name || "?").slice(0, 1)), 1),
                createBaseVNode("div", _hoisted_7, [
                  createBaseVNode("div", _hoisted_8, toDisplayString(c.name), 1),
                  createBaseVNode("div", _hoisted_9, "ID: " + toDisplayString(c.uid), 1)
                ]),
                c.unread ? (openBlock(), createElementBlock("span", _hoisted_10, toDisplayString(c.unread), 1)) : createCommentVNode("", true)
              ], 10, _hoisted_5);
            }), 128))
          ]),
          createBaseVNode("div", _hoisted_11, [
            !current.value ? (openBlock(), createElementBlock("p", _hoisted_12, "请选择左侧客户查看会话")) : (openBlock(), createElementBlock("div", _hoisted_13, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(logs.value, (m, i) => {
                return openBlock(), createElementBlock("div", {
                  key: i,
                  class: normalizeClass(["flex", m.status === 2 ? "justify-end" : "justify-start"])
                }, [
                  createBaseVNode("div", {
                    class: normalizeClass(["max-w-[75%] rounded-2xl px-4 py-2 text-sm", m.status === 2 ? "bg-brand-600 text-white" : "bg-line text-ink"])
                  }, [
                    createTextVNode(toDisplayString(m.content || m.msg || m.message || JSON.stringify(m)) + " ", 1),
                    createBaseVNode("div", _hoisted_14, toDisplayString(m.create_time), 1)
                  ], 2)
                ], 2);
              }), 128)),
              !logs.value.length ? (openBlock(), createElementBlock("p", _hoisted_15, "暂无消息")) : createCommentVNode("", true)
            ]))
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=ChatList-UxtiIozn.js.map
