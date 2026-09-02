import { s as onMounted, a as createElementBlock, i as createVNode, b as createBaseVNode, F as Fragment, d as renderList, k as withCtx, t as toDisplayString, p as createCommentVNode, r as resolveComponent, m as ref, A as useRouter, o as openBlock, n as normalizeClass, l as createTextVNode } from "./index-E7JgOb0l.js";
import { a as api } from "./index-DkY0vqUR.js";
import { _ as _sfc_main$1 } from "./PageHeader-B9QT5G76.js";
const _hoisted_1 = { class: "container-px py-12" };
const _hoisted_2 = { class: "mb-6 flex flex-wrap items-center justify-between gap-3" };
const _hoisted_3 = { class: "flex gap-2" };
const _hoisted_4 = ["onClick"];
const _hoisted_5 = {
  key: 0,
  class: "mb-4 rounded-xl bg-danger/5 px-4 py-3 text-sm text-danger ring-1 ring-danger/20"
};
const _hoisted_6 = {
  key: 1,
  class: "py-20 text-center text-sm text-ink-faint"
};
const _hoisted_7 = {
  key: 2,
  class: "rounded-3xl bg-white py-20 text-center text-sm text-ink-soft shadow-card ring-1 ring-line"
};
const _hoisted_8 = {
  key: 3,
  class: "space-y-3"
};
const _hoisted_9 = { class: "flex flex-wrap items-center justify-between gap-3" };
const _hoisted_10 = { class: "min-w-0" };
const _hoisted_11 = { class: "truncate font-semibold text-ink" };
const _hoisted_12 = { class: "mt-1 text-xs text-ink-faint" };
const _hoisted_13 = { class: "flex items-center gap-2" };
const _hoisted_14 = ["onClick"];
const _hoisted_15 = ["onClick"];
const _sfc_main = {
  __name: "QuotationPage",
  setup(__props) {
    const router = useRouter();
    const type = ref("1");
    const list = ref([]);
    const loading = ref(true);
    const error = ref("");
    const statusMap = {
      0: { t: "草稿", c: "bg-surface text-ink-soft" },
      1: { t: "待确认", c: "bg-amber-500/10 text-amber-600" },
      2: { t: "已确认", c: "bg-success/10 text-success" },
      3: { t: "已拒绝", c: "bg-danger/10 text-danger" }
    };
    async function load() {
      loading.value = true;
      error.value = "";
      try {
        const d = await api.get("/user.quotation/list", { type: Number(type.value) });
        list.value = d.list && Array.isArray(d.list) ? d.list : [];
      } catch (e) {
        error.value = e.message;
        list.value = [];
      }
      loading.value = false;
    }
    function open(id) {
      router.push(`/quotation/${id}`);
    }
    async function del(id) {
      try {
        await api.get("/user.quotation/del", { id });
        load();
      } catch (e) {
        error.value = e.message;
      }
    }
    onMounted(load);
    return (_ctx, _cache) => {
      const _component_RouterLink = resolveComponent("RouterLink");
      return openBlock(), createElementBlock("div", null, [
        createVNode(_sfc_main$1, {
          title: "报价单",
          desc: "我的报价与收到的报价",
          crumbs: [{ label: "首页", to: "/" }, { label: "报价单" }]
        }),
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", _hoisted_3, [
              (openBlock(), createElementBlock(Fragment, null, renderList([{ v: "1", l: "我的报价" }, { v: "2", l: "收到的报价" }], (t) => {
                return createBaseVNode("button", {
                  key: t.v,
                  class: normalizeClass(["rounded-full px-5 py-2 text-sm font-medium transition", type.value === t.v ? "bg-brand-600 text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink"]),
                  onClick: ($event) => {
                    type.value = t.v;
                    load();
                  }
                }, toDisplayString(t.l), 11, _hoisted_4);
              }), 64))
            ]),
            createVNode(_component_RouterLink, {
              to: "/quotation/create",
              class: "rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            }, {
              default: withCtx(() => [..._cache[0] || (_cache[0] = [
                createTextVNode(" 新建报价单 ", -1)
              ])]),
              _: 1
            })
          ]),
          error.value ? (openBlock(), createElementBlock("p", _hoisted_5, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_6, "加载中…")) : !list.value.length ? (openBlock(), createElementBlock("div", _hoisted_7, " 暂无报价单 ")) : (openBlock(), createElementBlock("div", _hoisted_8, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (q) => {
              return openBlock(), createElementBlock("div", {
                key: q.id,
                class: "rounded-2xl bg-white p-5 shadow-card ring-1 ring-line"
              }, [
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("div", _hoisted_10, [
                    createBaseVNode("p", _hoisted_11, toDisplayString(q.title || q.product_name || `报价单 #${q.id}`), 1),
                    createBaseVNode("p", _hoisted_12, "单号：" + toDisplayString(q.order_no || q.quotation_no || q.id) + " · " + toDisplayString(q.created_at), 1)
                  ]),
                  createBaseVNode("div", _hoisted_13, [
                    createBaseVNode("span", {
                      class: normalizeClass(["rounded-lg px-2.5 py-1 text-xs font-medium", (statusMap[q.status] || statusMap[0]).c])
                    }, toDisplayString((statusMap[q.status] || statusMap[0]).t), 3),
                    createBaseVNode("button", {
                      class: "rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-700",
                      onClick: ($event) => open(q.id)
                    }, "查看", 8, _hoisted_14),
                    createBaseVNode("button", {
                      class: "rounded-lg bg-surface px-3 py-1.5 text-xs text-ink-soft hover:text-danger",
                      onClick: ($event) => del(q.id)
                    }, "删除", 8, _hoisted_15)
                  ])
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
//# sourceMappingURL=QuotationPage-BL33dX2c.js.map
