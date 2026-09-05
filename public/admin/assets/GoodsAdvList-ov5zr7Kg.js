import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, d as withDirectives, v as vModelText, z as withKeys, B as vModelSelect, F as Fragment, l as renderList, t as toDisplayString, e as createCommentVNode, w as withModifiers, r as reactive, g as ref, i as openBlock, y as normalizeClass } from "./admin-pKi0Eqkp.js";
import { a as adminPost } from "./api-DYmTN_U9.js";
import { i as imgUrl } from "./image-D4CwK8yU.js";
import { I as IconFilter } from "./IconFilter-hMO1-OIl.js";
import { I as IconSearch } from "./IconSearch-LLkyONMk.js";
import { I as IconRefresh } from "./IconRefresh-DO3xLLXt.js";
import { I as IconPlus } from "./IconPlus-BOY1VD_p.js";
import { I as IconCheck } from "./IconCheck-9nEgH7O6.js";
import { I as IconX } from "./IconX-B7FpmGwl.js";
import { I as IconEdit } from "./IconEdit-BkXIZhdL.js";
import { I as IconTrash } from "./IconTrash-a3c6jKQn.js";
import "./createVueComponent-BiXrjRhz.js";
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center gap-2 border-b border-line/70 px-4 py-3" };
const _hoisted_4 = { class: "grid grid-cols-2 gap-3 p-4 md:grid-cols-3 xl:grid-cols-4" };
const _hoisted_5 = { class: "block text-xs text-ink-faint" };
const _hoisted_6 = { class: "block text-xs text-ink-faint" };
const _hoisted_7 = { class: "block text-xs text-ink-faint" };
const _hoisted_8 = { class: "mt-1.5 flex items-center gap-1.5" };
const _hoisted_9 = { class: "flex items-center gap-2 border-t border-line/70 px-4 py-3" };
const _hoisted_10 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_11 = { class: "w-full text-sm" };
const _hoisted_12 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_13 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_14 = { class: "px-4 py-3" };
const _hoisted_15 = ["src"];
const _hoisted_16 = {
  key: 1,
  class: "text-ink-faint"
};
const _hoisted_17 = { class: "max-w-40 px-4 py-3" };
const _hoisted_18 = { class: "line-clamp-1 text-xs text-ink-soft" };
const _hoisted_19 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_20 = { class: "px-4 py-3" };
const _hoisted_21 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_22 = { class: "px-4 py-3" };
const _hoisted_23 = { class: "flex items-center gap-1" };
const _hoisted_24 = ["onClick"];
const _hoisted_25 = ["onClick"];
const _hoisted_26 = ["onClick"];
const _hoisted_27 = ["onClick"];
const _hoisted_28 = { key: 0 };
const _hoisted_29 = {
  colspan: "8",
  class: "px-4 py-20 text-center text-sm text-ink-faint"
};
const _hoisted_30 = { class: "flex items-center justify-between px-1" };
const _hoisted_31 = { class: "text-sm text-ink-faint" };
const _hoisted_32 = { class: "flex gap-3" };
const _hoisted_33 = ["disabled"];
const _hoisted_34 = ["disabled"];
const _hoisted_35 = { class: "relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_36 = { class: "text-lg font-bold text-ink" };
const _hoisted_37 = { class: "mt-4 block text-sm text-ink-soft" };
const _hoisted_38 = { class: "mt-3 block text-sm text-ink-soft" };
const _hoisted_39 = { class: "mt-3 block text-sm text-ink-soft" };
const _hoisted_40 = { class: "mt-6 flex gap-3" };
const limit = 10;
const _sfc_main = {
  __name: "GoodsAdvList",
  setup(__props) {
    const rows = ref([]);
    const total = ref(0);
    const lastPage = ref(1);
    const page = ref(1);
    const loading = ref(false);
    const f = reactive({ kw: "", cate_id: "", status: 0, date_start: "", date_end: "" });
    const cates = ref([]);
    const STATUS = { 1: "待审核", 2: "已通过", 3: "已拒绝" };
    const STATUS_CLS = { 1: "text-warning", 2: "text-success", 3: "text-danger" };
    async function load(p = 1) {
      page.value = p;
      loading.value = true;
      try {
        const param = { limit, page: p };
        if (f.kw) param.name = f.kw;
        if (f.cate_id) param.cate_id = f.cate_id;
        if (f.status) param.status = f.status;
        if (f.date_start) param.start_time = f.date_start;
        if (f.date_end) param.end_time = f.date_end;
        const d = await adminPost("/goodsadv/list", param);
        const list = d.list || d.data || {};
        rows.value = list.data || (Array.isArray(d) ? d : Array.isArray(list) ? list : []) || [];
        total.value = list.total || d.total || 0;
        lastPage.value = list.last_page || d.last_page || 1;
        if (d.cateList) cates.value = d.cateList;
      } catch (e) {
        alert(e.message);
      } finally {
        loading.value = false;
      }
    }
    function reset() {
      Object.keys(f).forEach((k) => f[k] = 0);
      f.kw = "";
      f.date_start = "";
      f.date_end = "";
      load(1);
    }
    async function audit(r, ok) {
      if (!confirm(`确认${ok ? "通过" : "拒绝"}该广告？`)) return;
      try {
        await adminPost(ok ? "/goodsadv/approve" : "/goodsadv/reject", { id: r.id });
        alert("操作成功");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(r) {
      if (!confirm("确认删除？")) return;
      try {
        await adminPost("/goodsadv/del", { id: r.id });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    const editModal = ref(false);
    const form = reactive({ id: 0, name: "", url: "", sort: 0 });
    function openEdit(r) {
      form.id = r ? r.id : 0;
      form.name = r ? r.name : "";
      form.url = r ? r.url : "";
      form.sort = r ? r.sort : 0;
      editModal.value = true;
    }
    async function save() {
      try {
        await adminPost(form.id ? "/goodsadv/edit" : "/goodsadv/add", { id: form.id, name: form.name, url: form.url, sort: form.sort });
        alert("保存成功");
        editModal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    onMounted(() => load(1));
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(IconFilter), {
              size: 15,
              class: "text-ink-faint"
            }),
            _cache[15] || (_cache[15] = createBaseVNode("span", { class: "text-sm font-semibold text-ink" }, "筛选", -1)),
            createBaseVNode("button", {
              onClick: reset,
              class: "ml-auto text-xs font-medium text-ink-faint hover:text-danger"
            }, "清空")
          ]),
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("label", _hoisted_5, [
              _cache[16] || (_cache[16] = createTextVNode("广告名称 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => f.kw = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400",
                placeholder: "名称关键词"
              }, null, 544), [
                [vModelText, f.kw]
              ])
            ]),
            createBaseVNode("label", _hoisted_6, [
              _cache[18] || (_cache[18] = createTextVNode("审核状态 ", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => f.status = $event),
                class: "mt-1.5 block h-9 w-full rounded-lg border border-line px-3 text-sm text-ink outline-none focus:border-brand-400"
              }, [..._cache[17] || (_cache[17] = [
                createBaseVNode("option", { value: 0 }, "全部", -1),
                createBaseVNode("option", { value: 1 }, "待审核", -1),
                createBaseVNode("option", { value: 2 }, "已通过", -1),
                createBaseVNode("option", { value: 3 }, "已拒绝", -1)
              ])], 512), [
                [vModelSelect, f.status]
              ])
            ]),
            createBaseVNode("div", _hoisted_7, [
              _cache[20] || (_cache[20] = createTextVNode("创建时间 ", -1)),
              createBaseVNode("div", _hoisted_8, [
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => f.date_start = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_start]
                ]),
                _cache[19] || (_cache[19] = createBaseVNode("span", { class: "text-ink-faint" }, "至", -1)),
                withDirectives(createBaseVNode("input", {
                  type: "date",
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => f.date_end = $event),
                  class: "h-9 w-full rounded-lg border border-line px-2 text-sm text-ink outline-none focus:border-brand-400"
                }, null, 512), [
                  [vModelText, f.date_end]
                ])
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_9, [
            createBaseVNode("button", {
              onClick: _cache[5] || (_cache[5] = ($event) => load(1)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            }, [
              createVNode(unref(IconSearch), { size: 15 }),
              _cache[21] || (_cache[21] = createTextVNode(" 查询", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[6] || (_cache[6] = ($event) => load(page.value)),
              class: "inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"
            }, [
              createVNode(unref(IconRefresh), { size: 15 }),
              _cache[22] || (_cache[22] = createTextVNode(" 刷新", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[7] || (_cache[7] = ($event) => openEdit(null)),
              class: "ml-auto inline-flex items-center gap-1 rounded-lg bg-success/10 px-4 py-2 text-sm font-medium text-success hover:bg-success/20"
            }, [
              createVNode(unref(IconPlus), { size: 15 }),
              _cache[23] || (_cache[23] = createTextVNode(" 新增", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_10, [
          createBaseVNode("table", _hoisted_11, [
            _cache[24] || (_cache[24] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold text-ink-soft" }, [
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "名称"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "图片"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "链接"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "排序"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "状态"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "创建时间"),
                createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (r) => {
                return openBlock(), createElementBlock("tr", {
                  key: r.id,
                  class: "border-t border-line hover:bg-surface-2/40"
                }, [
                  createBaseVNode("td", _hoisted_12, toDisplayString(r.id), 1),
                  createBaseVNode("td", _hoisted_13, toDisplayString(r.name), 1),
                  createBaseVNode("td", _hoisted_14, [
                    r.image || r.img || r.pic ? (openBlock(), createElementBlock("img", {
                      key: 0,
                      src: unref(imgUrl)(r.image || r.img || r.pic),
                      class: "h-10 w-16 rounded-lg object-cover ring-1 ring-line"
                    }, null, 8, _hoisted_15)) : (openBlock(), createElementBlock("span", _hoisted_16, "—"))
                  ]),
                  createBaseVNode("td", _hoisted_17, [
                    createBaseVNode("span", _hoisted_18, toDisplayString(r.url || r.link || "—"), 1)
                  ]),
                  createBaseVNode("td", _hoisted_19, toDisplayString(r.sort ?? "—"), 1),
                  createBaseVNode("td", _hoisted_20, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-flex rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium", STATUS_CLS[r.status] || "text-ink-soft"])
                    }, toDisplayString(STATUS[r.status] || "—"), 3)
                  ]),
                  createBaseVNode("td", _hoisted_21, toDisplayString(r.create_time), 1),
                  createBaseVNode("td", _hoisted_22, [
                    createBaseVNode("div", _hoisted_23, [
                      r.status == 1 || r.status == 0 ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                        createBaseVNode("button", {
                          onClick: ($event) => audit(r, true),
                          title: "通过",
                          class: "rounded-lg p-1.5 text-ink-soft hover:bg-success/10 hover:text-success"
                        }, [
                          createVNode(unref(IconCheck), { size: 15 })
                        ], 8, _hoisted_24),
                        createBaseVNode("button", {
                          onClick: ($event) => audit(r, false),
                          title: "拒绝",
                          class: "rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"
                        }, [
                          createVNode(unref(IconX), { size: 15 })
                        ], 8, _hoisted_25)
                      ], 64)) : createCommentVNode("", true),
                      createBaseVNode("button", {
                        onClick: ($event) => openEdit(r),
                        title: "编辑",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEdit), { size: 15 })
                      ], 8, _hoisted_26),
                      createBaseVNode("button", {
                        onClick: ($event) => del(r),
                        title: "删除",
                        class: "rounded-lg p-1.5 text-ink-soft hover:bg-danger/10 hover:text-danger"
                      }, [
                        createVNode(unref(IconTrash), { size: 15 })
                      ], 8, _hoisted_27)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_28, [
                createBaseVNode("td", _hoisted_29, toDisplayString(loading.value ? "加载中…" : "暂无数据"), 1)
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_30, [
          createBaseVNode("span", _hoisted_31, "共 " + toDisplayString(total.value) + " 条，第 " + toDisplayString(page.value) + " / " + toDisplayString(lastPage.value) + " 页", 1),
          createBaseVNode("div", _hoisted_32, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[8] || (_cache[8] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_33),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[9] || (_cache[9] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_34)
          ])
        ]),
        editModal.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[14] || (_cache[14] = withModifiers(($event) => editModal.value = false, ["self"]))
        }, [
          _cache[28] || (_cache[28] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_35, [
            createBaseVNode("h3", _hoisted_36, toDisplayString(form.id ? "编辑广告" : "新增广告"), 1),
            createBaseVNode("label", _hoisted_37, [
              _cache[25] || (_cache[25] = createTextVNode("名称", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => form.name = $event),
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, form.name]
              ])
            ]),
            createBaseVNode("label", _hoisted_38, [
              _cache[26] || (_cache[26] = createTextVNode("链接", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => form.url = $event),
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, form.url]
              ])
            ]),
            createBaseVNode("label", _hoisted_39, [
              _cache[27] || (_cache[27] = createTextVNode("排序", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => form.sort = $event),
                type: "number",
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [
                  vModelText,
                  form.sort,
                  void 0,
                  { number: true }
                ]
              ])
            ]),
            createBaseVNode("div", _hoisted_40, [
              createBaseVNode("button", {
                onClick: save,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[13] || (_cache[13] = ($event) => editModal.value = false),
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
//# sourceMappingURL=GoodsAdvList-ov5zr7Kg.js.map
