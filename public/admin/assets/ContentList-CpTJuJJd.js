import { c as createElementBlock, a as createBaseVNode, F as Fragment, l as renderList, b as createVNode, u as unref, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, e as createCommentVNode, t as toDisplayString, w as withModifiers, f as createTextVNode, g as ref, m as computed, r as reactive, i as openBlock, y as normalizeClass } from "./admin-DFq5Fams.js";
import { a as adminPost } from "./api-CDqXkMXI.js";
import { I as IconSearch } from "./IconSearch-BfFHyCxQ.js";
import "./createVueComponent-S6BqwvDO.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_3 = ["onClick"];
const _hoisted_4 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_5 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 transition-all focus-within:border-brand-400 focus-within:bg-white" };
const _hoisted_6 = ["value"];
const _hoisted_7 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_8 = { class: "w-full text-sm" };
const _hoisted_9 = { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" };
const _hoisted_10 = { class: "px-4 py-3.5 font-medium" };
const _hoisted_11 = {
  key: 0,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_12 = {
  key: 1,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_13 = {
  key: 2,
  class: "px-4 py-3.5 font-medium"
};
const _hoisted_14 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_15 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_16 = {
  key: 0,
  class: "px-4 py-3 text-ink-soft"
};
const _hoisted_17 = {
  key: 1,
  class: "px-4 py-3 max-w-xs truncate text-xs text-brand-600"
};
const _hoisted_18 = {
  key: 2,
  class: "px-4 py-3 text-ink-soft"
};
const _hoisted_19 = { class: "px-4 py-3" };
const _hoisted_20 = { class: "inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink-soft" };
const _hoisted_21 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_22 = { class: "px-4 py-3" };
const _hoisted_23 = { class: "flex gap-2" };
const _hoisted_24 = ["onClick"];
const _hoisted_25 = ["onClick"];
const _hoisted_26 = { key: 0 };
const _hoisted_27 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_28 = ["disabled"];
const _hoisted_29 = { class: "text-sm text-ink-soft" };
const _hoisted_30 = ["disabled"];
const _hoisted_31 = { class: "relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_32 = { class: "text-lg font-bold text-ink" };
const _hoisted_33 = { class: "mt-4 space-y-3" };
const _hoisted_34 = {
  key: 0,
  class: "block text-sm text-ink-soft"
};
const _hoisted_35 = {
  key: 1,
  class: "block text-sm text-ink-soft"
};
const _hoisted_36 = {
  key: 2,
  class: "block text-sm text-ink-soft"
};
const _hoisted_37 = ["value"];
const _hoisted_38 = {
  key: 3,
  class: "block text-sm text-ink-soft"
};
const _hoisted_39 = {
  key: 4,
  class: "block text-sm text-ink-soft"
};
const _hoisted_40 = {
  key: 5,
  class: "block text-sm text-ink-soft"
};
const _hoisted_41 = { class: "block text-sm text-ink-soft" };
const _hoisted_42 = { class: "mt-6 flex gap-3" };
const _sfc_main = {
  __name: "ContentList",
  setup(__props) {
    const tabs = [
      { value: "article", label: "文章", url: "/article" },
      { value: "links", label: "友情链接", url: "/links" },
      { value: "express", label: "物流公司", url: "/express" }
    ];
    const tab = ref("article");
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const cateId = ref("");
    const cates = ref([]);
    const modal = ref(false);
    const form = reactive({ id: null, title: "", name: "", cate_id: "", code: "", url: "", content: "", status: "1" });
    const nameLabel = computed(() => ({ article: "标题", links: "名称", express: "公司名称" })[tab.value]);
    async function load(p = 1) {
      page.value = p;
      try {
        const t = tabs.find((x) => x.value === tab.value);
        const param = { limit: 10, page: p };
        if (kw.value) param[t.value === "article" ? "title" : "name"] = kw.value;
        if (tab.value === "article" && cateId.value) param.cate_id = cateId.value;
        const d = await adminPost(t.url + "/index", param);
        rows.value = d.data || d.list && d.list.data || [];
        lastPage.value = d.last_page || d.list && d.list.last_page || 1;
        if (tab.value === "article") cates.value = await loadCates();
      } catch (e) {
        alert(e.message);
      }
    }
    async function loadCates() {
      try {
        const c = await adminPost("/article/getCate", {});
        return c || [];
      } catch {
        return [];
      }
    }
    function openAdd() {
      form.id = null;
      form.title = "";
      form.name = "";
      form.cate_id = "";
      form.code = "";
      form.url = "";
      form.content = "";
      form.status = "1";
      modal.value = true;
    }
    function openEdit(r) {
      form.id = r.id;
      form.title = r.title || "";
      form.name = r.name || "";
      form.cate_id = r.cate_id || "";
      form.code = r.code || "";
      form.url = r.url || "";
      form.content = r.content || "";
      form.status = String(r.status);
      modal.value = true;
    }
    async function save() {
      const t = tabs.find((x) => x.value === tab.value);
      const param = {};
      if (form.id) param.id = form.id;
      if (tab.value === "article") {
        param.title = form.title;
        param.cate_id = form.cate_id;
        param.content = form.content;
      } else {
        param.name = form.name;
        if (tab.value === "express") param.code = form.code;
        if (tab.value === "links") param.url = form.url;
      }
      param.status = form.status;
      try {
        await adminPost(t.url + "/" + (form.id ? "edit" : "add"), param);
        alert("保存成功");
        modal.value = false;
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
              placeholder: "关键词",
              class: "h-9.5 w-60 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
            }, null, 544), [
              [vModelText, kw.value]
            ])
          ]),
          tab.value === "article" ? withDirectives((openBlock(), createElementBlock("select", {
            key: 0,
            "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => cateId.value = $event),
            onChange: _cache[3] || (_cache[3] = ($event) => load(1)),
            class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
          }, [
            _cache[16] || (_cache[16] = createBaseVNode("option", { value: "" }, "全部分类", -1)),
            (openBlock(true), createElementBlock(Fragment, null, renderList(cates.value, (c) => {
              return openBlock(), createElementBlock("option", {
                key: c.id,
                value: c.id
              }, toDisplayString(c.name), 9, _hoisted_6);
            }), 128))
          ], 544)), [
            [vModelSelect, cateId.value]
          ]) : createCommentVNode("", true),
          createBaseVNode("button", {
            onClick: _cache[4] || (_cache[4] = ($event) => load(1)),
            class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
          }, "查询"),
          createBaseVNode("button", {
            onClick: openAdd,
            class: "ml-auto rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
          }, "新增")
        ]),
        createBaseVNode("div", _hoisted_7, [
          createBaseVNode("table", _hoisted_8, [
            createBaseVNode("thead", null, [
              createBaseVNode("tr", _hoisted_9, [
                _cache[17] || (_cache[17] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID", -1)),
                createBaseVNode("th", _hoisted_10, toDisplayString(nameLabel.value), 1),
                tab.value === "article" ? (openBlock(), createElementBlock("th", _hoisted_11, "分类")) : createCommentVNode("", true),
                tab.value === "links" ? (openBlock(), createElementBlock("th", _hoisted_12, "链接")) : createCommentVNode("", true),
                tab.value === "express" ? (openBlock(), createElementBlock("th", _hoisted_13, "编码")) : createCommentVNode("", true),
                _cache[18] || (_cache[18] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态", -1)),
                _cache[19] || (_cache[19] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "时间", -1)),
                _cache[20] || (_cache[20] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作", -1))
              ])
            ]),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_14, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_15, toDisplayString(r.title || r.name), 1),
                  tab.value === "article" ? (openBlock(), createElementBlock("td", _hoisted_16, toDisplayString(r.cateInfo && r.cateInfo.name), 1)) : createCommentVNode("", true),
                  tab.value === "links" ? (openBlock(), createElementBlock("td", _hoisted_17, toDisplayString(r.url), 1)) : createCommentVNode("", true),
                  tab.value === "express" ? (openBlock(), createElementBlock("td", _hoisted_18, toDisplayString(r.code), 1)) : createCommentVNode("", true),
                  createBaseVNode("td", _hoisted_19, [
                    createBaseVNode("span", _hoisted_20, toDisplayString(r.status == 1 || r.status == "1" ? "启用" : "禁用"), 1)
                  ]),
                  createBaseVNode("td", _hoisted_21, toDisplayString(r.create_time), 1),
                  createBaseVNode("td", _hoisted_22, [
                    createBaseVNode("div", _hoisted_23, [
                      createBaseVNode("button", {
                        onClick: ($event) => openEdit(r),
                        class: "rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                      }, "编辑", 8, _hoisted_24),
                      createBaseVNode("button", {
                        onClick: ($event) => del(r),
                        class: "rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                      }, "删除", 8, _hoisted_25)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_26, [..._cache[21] || (_cache[21] = [
                createBaseVNode("td", {
                  colspan: "8",
                  class: "px-4 py-16 text-center text-sm text-ink-faint"
                }, "暂无数据", -1)
              ])])) : createCommentVNode("", true)
            ])
          ])
        ]),
        lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_27, [
          createBaseVNode("button", {
            disabled: page.value <= 1,
            onClick: _cache[5] || (_cache[5] = ($event) => load(page.value - 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "上一页", 8, _hoisted_28),
          createBaseVNode("span", _hoisted_29, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
          createBaseVNode("button", {
            disabled: page.value >= lastPage.value,
            onClick: _cache[6] || (_cache[6] = ($event) => load(page.value + 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "下一页", 8, _hoisted_30)
        ])) : createCommentVNode("", true),
        modal.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[15] || (_cache[15] = withModifiers(($event) => modal.value = false, ["self"]))
        }, [
          _cache[31] || (_cache[31] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_31, [
            createBaseVNode("h3", _hoisted_32, toDisplayString(form.id ? "编辑" : "新增") + " - " + toDisplayString(nameLabel.value), 1),
            createBaseVNode("div", _hoisted_33, [
              tab.value === "article" ? (openBlock(), createElementBlock("label", _hoisted_34, [
                _cache[22] || (_cache[22] = createTextVNode("标题", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.title = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.title]
                ])
              ])) : (openBlock(), createElementBlock("label", _hoisted_35, [
                _cache[23] || (_cache[23] = createTextVNode("名称", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => form.name = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.name]
                ])
              ])),
              tab.value === "article" ? (openBlock(), createElementBlock("label", _hoisted_36, [
                _cache[25] || (_cache[25] = createTextVNode("分类 ", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => form.cate_id = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                }, [
                  _cache[24] || (_cache[24] = createBaseVNode("option", { value: "" }, "请选择", -1)),
                  (openBlock(true), createElementBlock(Fragment, null, renderList(cates.value, (c) => {
                    return openBlock(), createElementBlock("option", {
                      key: c.id,
                      value: c.id
                    }, toDisplayString(c.name), 9, _hoisted_37);
                  }), 128))
                ], 512), [
                  [vModelSelect, form.cate_id]
                ])
              ])) : createCommentVNode("", true),
              tab.value === "express" ? (openBlock(), createElementBlock("label", _hoisted_38, [
                _cache[26] || (_cache[26] = createTextVNode("编码", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => form.code = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.code]
                ])
              ])) : createCommentVNode("", true),
              tab.value === "links" ? (openBlock(), createElementBlock("label", _hoisted_39, [
                _cache[27] || (_cache[27] = createTextVNode("链接", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => form.url = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.url]
                ])
              ])) : createCommentVNode("", true),
              tab.value === "article" ? (openBlock(), createElementBlock("label", _hoisted_40, [
                _cache[28] || (_cache[28] = createTextVNode("内容 ", -1)),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => form.content = $event),
                  rows: "4",
                  class: "mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, form.content]
                ])
              ])) : createCommentVNode("", true),
              createBaseVNode("label", _hoisted_41, [
                _cache[30] || (_cache[30] = createTextVNode("状态 ", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => form.status = $event),
                  class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none"
                }, [..._cache[29] || (_cache[29] = [
                  createBaseVNode("option", { value: "1" }, "启用", -1),
                  createBaseVNode("option", { value: "2" }, "禁用", -1)
                ])], 512), [
                  [vModelSelect, form.status]
                ])
              ])
            ]),
            createBaseVNode("div", _hoisted_42, [
              createBaseVNode("button", {
                onClick: save,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[14] || (_cache[14] = ($event) => modal.value = false),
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
//# sourceMappingURL=ContentList-CpTJuJJd.js.map
