import { c as createElementBlock, a as createBaseVNode, F as Fragment, l as renderList, b as createVNode, u as unref, d as withDirectives, v as vModelText, z as withKeys, e as createCommentVNode, t as toDisplayString, w as withModifiers, f as createTextVNode, B as vModelSelect, g as ref, r as reactive, i as openBlock, y as normalizeClass } from "./admin-BMc8BK93.js";
import { a as adminPost } from "./api-BAwx2C8h.js";
import { I as IconSearch } from "./IconSearch-CnQjDx0k.js";
import "./createVueComponent-C73jNvs2.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_6 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_7 = { class: "w-full text-sm" };
const _hoisted_8 = { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" };
const _hoisted_9 = {
  key: 0,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_10 = {
  key: 1,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_11 = {
  key: 2,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_12 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_13 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_14 = {
  key: 0,
  class: "px-4 py-3 text-ink-soft"
};
const _hoisted_15 = {
  key: 1,
  class: "px-4 py-3 text-ink-soft"
};
const _hoisted_16 = {
  key: 2,
  class: "px-4 py-3"
};
const _hoisted_17 = { class: "inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_18 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_19 = { class: "px-4 py-3" };
const _hoisted_20 = { class: "flex gap-2" };
const _hoisted_21 = ["onClick"];
const _hoisted_22 = ["onClick"];
const _hoisted_23 = { key: 0 };
const _hoisted_24 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_25 = ["disabled"];
const _hoisted_26 = { class: "text-sm text-ink-soft" };
const _hoisted_27 = ["disabled"];
const _hoisted_28 = { class: "relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_29 = { class: "text-lg font-bold text-ink" };
const _hoisted_30 = { class: "mt-4 space-y-3" };
const _hoisted_31 = { class: "block text-sm text-ink-soft" };
const _hoisted_32 = { class: "block text-sm text-ink-soft" };
const _hoisted_33 = { class: "block text-sm text-ink-soft" };
const _hoisted_34 = { class: "mt-6 flex gap-3" };
const _sfc_main = {
  __name: "LogisticsList",
  setup(__props) {
    const tabs = [
      { value: "template", label: "运费模板", url: "/shipping" },
      { value: "express", label: "物流公司", url: "/express" }
    ];
    const tab = ref("template");
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const expressModal = ref(false);
    const ex = reactive({ id: null, name: "", code: "", status: "1" });
    function typeText(t) {
      return { 1: "按重量", 2: "按件数", 3: "按体积" }[t] || "—";
    }
    async function load(p = 1) {
      page.value = p;
      try {
        const t = tabs.find((x) => x.value === tab.value);
        const param = { limit: 10, page: p };
        if (kw.value) param.name = kw.value;
        const d = await adminPost(t.url + "/index", param);
        rows.value = d.data || d.list && d.list.data || [];
        lastPage.value = d.last_page || d.list && d.list.last_page || 1;
      } catch (e) {
        alert(e.message);
      }
    }
    function openExpress(r) {
      if (r) {
        ex.id = r.id;
        ex.name = r.name;
        ex.code = r.code;
        ex.status = String(r.status);
      } else {
        ex.id = null;
        ex.name = "";
        ex.code = "";
        ex.status = "1";
      }
      expressModal.value = true;
    }
    async function saveExpress() {
      const param = { name: ex.name, code: ex.code, status: ex.status };
      if (ex.id) param.id = ex.id;
      try {
        await adminPost("/express/" + (ex.id ? "edit" : "add"), param);
        alert("保存成功");
        expressModal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(r) {
      if (!confirm("确认删除？")) return;
      const t = tabs.find((x) => x.value === tab.value);
      try {
        await adminPost(t.url + "/del", { id: r.id });
        alert("已删除");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    load();
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          (openBlock(), createElementBlock(Fragment, null, renderList(tabs, (t) => {
            return createBaseVNode("button", {
              key: t.value,
              onClick: ($event) => {
                tab.value = t.value;
                load(1);
              },
              class: normalizeClass(["rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all", tab.value === t.value ? "bg-brand-600 text-white shadow-glow" : "bg-white text-ink-soft ring-1 ring-line hover:text-brand-600"])
            }, toDisplayString(t.label), 11, _hoisted_3);
          }), 64))
        ]),
        createBaseVNode("div", _hoisted_4, [
          createBaseVNode("div", _hoisted_5, [
            createVNode(unref(IconSearch), {
              size: 15,
              class: "text-ink-faint"
            }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => kw.value = $event),
              onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
              type: "text",
              placeholder: "名称",
              class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
            }, null, 544), [
              [vModelText, kw.value]
            ])
          ]),
          createBaseVNode("button", {
            onClick: _cache[2] || (_cache[2] = ($event) => load(1)),
            class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
          }, "查询"),
          tab.value === "express" ? (openBlock(), createElementBlock("button", {
            key: 0,
            onClick: _cache[3] || (_cache[3] = ($event) => openExpress(null)),
            class: "ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
          }, "新增物流公司")) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_6, [
          createBaseVNode("table", _hoisted_7, [
            createBaseVNode("thead", null, [
              createBaseVNode("tr", _hoisted_8, [
                _cache[11] || (_cache[11] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID", -1)),
                _cache[12] || (_cache[12] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "名称", -1)),
                tab.value === "template" ? (openBlock(), createElementBlock("th", _hoisted_9, "计费方式")) : createCommentVNode("", true),
                tab.value === "express" ? (openBlock(), createElementBlock("th", _hoisted_10, "编码")) : createCommentVNode("", true),
                tab.value === "express" ? (openBlock(), createElementBlock("th", _hoisted_11, "状态")) : createCommentVNode("", true),
                _cache[13] || (_cache[13] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "时间", -1)),
                _cache[14] || (_cache[14] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作", -1))
              ])
            ]),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_12, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_13, toDisplayString(r.name), 1),
                  tab.value === "template" ? (openBlock(), createElementBlock("td", _hoisted_14, toDisplayString(typeText(r.type)), 1)) : createCommentVNode("", true),
                  tab.value === "express" ? (openBlock(), createElementBlock("td", _hoisted_15, toDisplayString(r.code), 1)) : createCommentVNode("", true),
                  tab.value === "express" ? (openBlock(), createElementBlock("td", _hoisted_16, [
                    createBaseVNode("span", _hoisted_17, toDisplayString(r.status == 1 ? "显示" : "隐藏"), 1)
                  ])) : createCommentVNode("", true),
                  createBaseVNode("td", _hoisted_18, toDisplayString(r.create_time), 1),
                  createBaseVNode("td", _hoisted_19, [
                    createBaseVNode("div", _hoisted_20, [
                      tab.value === "express" ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        onClick: ($event) => openExpress(r),
                        class: "rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                      }, "编辑", 8, _hoisted_21)) : createCommentVNode("", true),
                      createBaseVNode("button", {
                        onClick: ($event) => del(r),
                        class: "rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                      }, "删除", 8, _hoisted_22)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_23, [..._cache[15] || (_cache[15] = [
                createBaseVNode("td", {
                  colspan: "7",
                  class: "px-4 py-16 text-center text-sm text-ink-faint"
                }, "暂无数据", -1)
              ])])) : createCommentVNode("", true)
            ])
          ])
        ]),
        lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_24, [
          createBaseVNode("button", {
            disabled: page.value <= 1,
            onClick: _cache[4] || (_cache[4] = ($event) => load(page.value - 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "上一页", 8, _hoisted_25),
          createBaseVNode("span", _hoisted_26, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
          createBaseVNode("button", {
            disabled: page.value >= lastPage.value,
            onClick: _cache[5] || (_cache[5] = ($event) => load(page.value + 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "下一页", 8, _hoisted_27)
        ])) : createCommentVNode("", true),
        expressModal.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[10] || (_cache[10] = withModifiers(($event) => expressModal.value = false, ["self"]))
        }, [
          _cache[20] || (_cache[20] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_28, [
            createBaseVNode("h3", _hoisted_29, toDisplayString(ex.id ? "编辑" : "新增") + "物流公司", 1),
            createBaseVNode("div", _hoisted_30, [
              createBaseVNode("label", _hoisted_31, [
                _cache[16] || (_cache[16] = createTextVNode("名称", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => ex.name = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, ex.name]
                ])
              ]),
              createBaseVNode("label", _hoisted_32, [
                _cache[17] || (_cache[17] = createTextVNode("编码", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => ex.code = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, ex.code]
                ])
              ]),
              createBaseVNode("label", _hoisted_33, [
                _cache[19] || (_cache[19] = createTextVNode("状态 ", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => ex.status = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                }, [..._cache[18] || (_cache[18] = [
                  createBaseVNode("option", { value: "1" }, "显示", -1),
                  createBaseVNode("option", { value: "2" }, "隐藏", -1)
                ])], 512), [
                  [vModelSelect, ex.status]
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_34, [
              createBaseVNode("button", {
                onClick: saveExpress,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[9] || (_cache[9] = ($event) => expressModal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true)
      ]);
    };
  }
};
export {
  _sfc_main as default
};
//# sourceMappingURL=LogisticsList-BvSFimzA.js.map
