import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, F as Fragment, d as renderList, t as toDisplayString, p as createCommentVNode, m as ref, A as useRouter, o as openBlock, n as normalizeClass } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mb-6 flex gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_5 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_6 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_7 = {
  key: 3,
  class: "space-y-3"
};
const _hoisted_8 = ["onClick"];
const _hoisted_9 = { class: "mt-0.5 truncate text-xs text-ink-soft" };
const _hoisted_10 = { class: "mt-1 text-xs text-ink-faint" };
const _hoisted_11 = ["onClick"];
const _sfc_main = {
  __name: "MessagePage",
  setup(__props) {
    const router = useRouter();
    const type = ref("all");
    const list = ref([]);
    const loading = ref(true);
    const error = ref("");
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        list.value = await api.get("/user.message/list", { type: type.value });
      } catch (e) {
        error.value = e.message;
      }
      loading.value = false;
    }
    async function markRead(id) {
      try {
        await api.get("/user.message/markRead", { id });
      } catch (e) {
      }
      const m = list.value.find((x) => x.id === id);
      if (m) m.is_read = 1;
    }
    async function remove(id) {
      try {
        await api.get("/user.message/delete", { id });
        list.value = list.value.filter((x) => x.id !== id);
      } catch (e) {
        error.value = e.message;
      }
    }
    function open(id) {
      markRead(id);
      router.push(`/message/${id}`);
    }
    onMounted(load);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "站内消息",
          desc: "订单、系统与业务通知",
          crumbs: [{ label: "首页", to: "/" }, { label: "站内消息" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            (openBlock(), createElementBlock(Fragment, null, renderList([{ v: "all", l: "全部" }, { v: "unread", l: "未读" }, { v: "read", l: "已读" }], (t) => {
              return createBaseVNode("button", {
                key: t.v,
                class: normalizeClass(["rounded-full px-5 py-2 text-sm font-medium transition", type.value === t.v ? "bg-brand-600 text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink"]),
                onClick: ($event) => {
                  type.value = t.v;
                  load();
                }
              }, toDisplayString(t.l), 11, _hoisted_3);
            }), 64))
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_4, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, "加载中…")) : !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_6, " 暂无消息 ")) : (openBlock(), createElementBlock("div", _hoisted_7, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (m) => {
              return openBlock(), createElementBlock("div", {
                key: m.id,
                class: "flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line"
              }, [
                createBaseVNode("span", {
                  class: normalizeClass(["h-2.5 w-2.5 shrink-0 rounded-full", m.is_read ? "bg-line" : "bg-danger"])
                }, null, 2),
                createBaseVNode("button", {
                  class: "min-w-0 flex-1 text-left",
                  onClick: ($event) => open(m.id)
                }, [
                  createBaseVNode("p", {
                    class: normalizeClass(["truncate font-medium text-ink", { "font-semibold": !m.is_read }])
                  }, toDisplayString(m.title), 3),
                  createBaseVNode("p", _hoisted_9, toDisplayString(m.txt || m.content), 1),
                  createBaseVNode("p", _hoisted_10, toDisplayString(m.created_at), 1)
                ], 8, _hoisted_8),
                createBaseVNode("button", {
                  class: "shrink-0 rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-danger",
                  onClick: ($event) => remove(m.id)
                }, " 删除 ", 8, _hoisted_11)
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
//# sourceMappingURL=MessagePage-DpwTciyJ.js.map
