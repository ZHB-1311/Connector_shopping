import { o as onMounted, c as createElementBlock, a as createBaseVNode, d as withDirectives, v as vModelText, z as withKeys, F as Fragment, l as renderList, e as createCommentVNode, t as toDisplayString, g as ref, i as openBlock } from "./admin-DMcTYM_r.js";
import { c as adminGet } from "./api-BAwx2C8h.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center justify-between gap-3" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "overflow-x-auto rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "w-full text-sm" };
const _hoisted_6 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_7 = { class: "px-4 py-3" };
const _hoisted_8 = { class: "rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-600" };
const _hoisted_9 = { class: "px-4 py-3 text-ink" };
const _hoisted_10 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_11 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_12 = { key: 0 };
const _hoisted_13 = { class: "flex items-center justify-between text-sm text-ink-soft" };
const _hoisted_14 = { class: "flex items-center gap-2" };
const _hoisted_15 = ["disabled"];
const _hoisted_16 = ["disabled"];
const _sfc_main = {
  __name: "SystemLog",
  setup(__props) {
    const list = ref([]);
    const total = ref(0);
    const page = ref(1);
    const limit = ref(15);
    const keyword = ref("");
    async function load(p = 1) {
      page.value = p;
      try {
        const d = await adminGet("/log/index", { page: p, limit: limit.value, keyword: keyword.value });
        list.value = d.rows || [];
        total.value = d.total || 0;
      } catch (e) {
        list.value = [];
      }
    }
    onMounted(() => load(1));
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          _cache[5] || (_cache[5] = createBaseVNode("h2", { class: "text-lg font-bold text-ink" }, "系统日志 / 操作日志", -1)),
          createBaseVNode("div", _hoisted_3, [
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => keyword.value = $event),
              onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
              placeholder: "搜索日志内容",
              class: "h-9 w-56 rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
            }, null, 544), [
              [vModelText, keyword.value]
            ]),
            createBaseVNode("button", {
              onClick: _cache[2] || (_cache[2] = ($event) => load(1)),
              class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            }, "搜索")
          ])
        ]),
        createBaseVNode("div", _hoisted_4, [
          createBaseVNode("table", _hoisted_5, [
            _cache[7] || (_cache[7] = createBaseVNode("thead", { class: "bg-soft text-ink-soft" }, [
              createBaseVNode("tr", null, [
                createBaseVNode("th", { class: "px-4 py-3 text-left" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3 text-left" }, "类型"),
                createBaseVNode("th", { class: "px-4 py-3 text-left" }, "内容"),
                createBaseVNode("th", { class: "px-4 py-3 text-left" }, "商家/用户"),
                createBaseVNode("th", { class: "px-4 py-3 text-left" }, "时间")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(list.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line"
                }, [
                  createBaseVNode("td", _hoisted_6, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_7, [
                    createBaseVNode("span", _hoisted_8, toDisplayString(r.type || "-"), 1)
                  ]),
                  createBaseVNode("td", _hoisted_9, toDisplayString(r.content), 1),
                  createBaseVNode("td", _hoisted_10, toDisplayString(r.seller_id || r.uid || "-"), 1),
                  createBaseVNode("td", _hoisted_11, toDisplayString(r.ctime || r.create_time), 1)
                ]);
              }), 128)),
              !list.value.length ? (openBlock(), createElementBlock("tr", _hoisted_12, [..._cache[6] || (_cache[6] = [
                createBaseVNode("td", {
                  colspan: "5",
                  class: "px-4 py-10 text-center text-ink-soft"
                }, "暂无日志", -1)
              ])])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_13, [
          createBaseVNode("span", null, "共 " + toDisplayString(total.value) + " 条", 1),
          createBaseVNode("div", _hoisted_14, [
            createBaseVNode("button", {
              onClick: _cache[3] || (_cache[3] = ($event) => page.value > 1 && load(page.value - 1)),
              disabled: page.value <= 1,
              class: "rounded-lg bg-white px-3 py-1.5 ring-1 ring-line disabled:opacity-50"
            }, "上一页", 8, _hoisted_15),
            createBaseVNode("span", null, "第 " + toDisplayString(page.value) + " 页", 1),
            createBaseVNode("button", {
              onClick: _cache[4] || (_cache[4] = ($event) => load(page.value + 1)),
              disabled: list.value.length < limit.value,
              class: "rounded-lg bg-white px-3 py-1.5 ring-1 ring-line disabled:opacity-50"
            }, "下一页", 8, _hoisted_16)
          ])
        ])
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=SystemLog-BR_m-aQ6.js.map
