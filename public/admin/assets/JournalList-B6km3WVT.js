import { o as onMounted, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, f as createTextVNode, y as normalizeClass, F as Fragment, l as renderList, e as createCommentVNode, d as withDirectives, v as vModelText, z as withKeys, t as toDisplayString, w as withModifiers, B as vModelSelect, g as ref, r as reactive, i as openBlock } from "./admin-BMc8BK93.js";
import { a as adminPost } from "./api-BAwx2C8h.js";
import { I as IconPlus } from "./IconPlus-DByavFF_.js";
import { I as IconSearch } from "./IconSearch-CnQjDx0k.js";
import { I as IconEdit } from "./IconEdit-zlMmBe2r.js";
import { I as IconTrash } from "./IconTrash-C2a29JTu.js";
import { I as IconArrowRight } from "./IconArrowRight-BGAkDYP5.js";
import { c as createVueComponent } from "./createVueComponent-C73jNvs2.js";
import { I as IconSend } from "./IconSend-C6Z_eJlh.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconCopy = createVueComponent("outline", "copy", "Copy", [["path", { "d": "M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666", "key": "svg-0" }], ["path", { "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1", "key": "svg-1" }]]);
const _hoisted_1 = { class: "grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]" };
const _hoisted_2 = { class: "rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex items-center justify-between" };
const _hoisted_4 = { class: "mt-3 space-y-1" };
const _hoisted_5 = ["onClick"];
const _hoisted_6 = ["onClick"];
const _hoisted_7 = ["onClick"];
const _hoisted_8 = {
  key: 0,
  class: "px-3 py-2 text-sm text-ink-faint"
};
const _hoisted_9 = { class: "space-y-4" };
const _hoisted_10 = { class: "flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_11 = { class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 focus-within:border-brand-400" };
const _hoisted_12 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_13 = { class: "w-full text-sm" };
const _hoisted_14 = { class: "px-4 py-3 text-ink-faint" };
const _hoisted_15 = { class: "px-4 py-3 font-medium text-ink" };
const _hoisted_16 = { class: "px-4 py-3 text-ink-soft" };
const _hoisted_17 = { class: "px-4 py-3 text-xs text-ink-faint" };
const _hoisted_18 = { class: "px-4 py-3" };
const _hoisted_19 = { class: "flex flex-wrap gap-2" };
const _hoisted_20 = ["onClick"];
const _hoisted_21 = ["onClick"];
const _hoisted_22 = ["onClick"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = { key: 0 };
const _hoisted_25 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_26 = ["disabled"];
const _hoisted_27 = { class: "text-sm text-ink-soft" };
const _hoisted_28 = ["disabled"];
const _hoisted_29 = { class: "relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_30 = { class: "text-lg font-bold text-ink" };
const _hoisted_31 = { class: "mt-4 block text-sm text-ink-soft" };
const _hoisted_32 = { class: "mt-6 flex gap-3" };
const _hoisted_33 = { class: "relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_34 = { class: "mt-4 block text-sm text-ink-soft" };
const _hoisted_35 = ["value"];
const _hoisted_36 = { class: "mt-6 flex gap-3" };
const _hoisted_37 = { class: "relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-lift" };
const _hoisted_38 = { class: "mt-4 block text-sm text-ink-soft" };
const _hoisted_39 = ["value"];
const _hoisted_40 = { class: "mt-6 flex gap-3" };
const _sfc_main = {
  __name: "JournalList",
  setup(__props) {
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const cates = ref([]);
    const curCate = ref("");
    async function loadCates() {
      try {
        const d = await adminPost("/journal/cates", {});
        cates.value = d && (d.list || d.data || (Array.isArray(d) ? d : [])) || [];
      } catch {
      }
    }
    async function load(p = 1) {
      page.value = p;
      try {
        const param = { limit: 10, page: p };
        if (kw.value) param.name = kw.value;
        if (curCate.value) param.cate_id = curCate.value;
        const d = await adminPost("/journal/index", param);
        const list = d.list || d.data || {};
        rows.value = list.data || (Array.isArray(d) ? d : []) || [];
        lastPage.value = list.last_page || 1;
      } catch {
      }
    }
    const cateModal = ref(false);
    const cateForm = reactive({ id: 0, name: "", pid: 0 });
    function openCate(c) {
      cateForm.id = c ? c.id : 0;
      cateForm.name = c ? c.name : "";
      cateForm.pid = c ? c.pid || 0 : 0;
      cateModal.value = true;
    }
    async function saveCate() {
      try {
        await adminPost(cateForm.id ? "/journal/cateedit" : "/journal/cateadd", { id: cateForm.id, name: cateForm.name, pid: cateForm.pid });
        alert("保存成功");
        cateModal.value = false;
        loadCates();
      } catch (e) {
        alert(e.message);
      }
    }
    async function delCate(c) {
      if (!confirm(`确认删除分类「${c.name}」？`)) return;
      try {
        await adminPost("/journal/catedel", { id: c.id });
        alert("已删除");
        loadCates();
      } catch (e) {
        alert(e.message);
      }
    }
    const moveModal = ref(false);
    const moveForm = reactive({ id: 0, title: "", toJournalId: "" });
    function openMove(j) {
      moveForm.id = j.id;
      moveForm.title = j.title || j.name;
      moveForm.toJournalId = "";
      moveModal.value = true;
    }
    async function doMove() {
      if (!moveForm.toJournalId) return alert("请选择目标期刊");
      try {
        await adminPost("/journal/move", { fromJournalId: moveForm.id, toJournalId: moveForm.toJournalId, posterImg: "", posterTitle: "" });
        alert("移动成功");
        moveModal.value = false;
        load(page.value);
        loadCates();
      } catch (e) {
        alert(e.message);
      }
    }
    const copyModal = ref(false);
    const copyForm = reactive({ id: 0, title: "", toJournalIds: [] });
    function openCopy(j) {
      copyForm.id = j.id;
      copyForm.title = j.title || j.name;
      copyForm.toJournalIds = [];
      copyModal.value = true;
    }
    async function doCopy() {
      if (!copyForm.toJournalIds.length) return alert("请选择目标期刊");
      try {
        await adminPost("/journal/copy", { id: copyForm.id, toJournalIds: copyForm.toJournalIds, posterImg: "", posterTitle: "" });
        alert("复制成功");
        copyModal.value = false;
      } catch (e) {
        alert(e.message);
      }
    }
    async function reach(j) {
      try {
        await adminPost("/journal/reach", { id: j.id });
        alert("已设为到达");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(j) {
      if (!confirm(`确认删除「${j.title || j.name}」？`)) return;
      try {
        await adminPost("/journal/del", { id: j.id });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    onMounted(() => {
      loadCates();
      load(1);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            _cache[17] || (_cache[17] = createBaseVNode("h3", { class: "text-sm font-bold text-ink" }, "期刊分类", -1)),
            createBaseVNode("button", {
              onClick: _cache[0] || (_cache[0] = ($event) => openCate(null)),
              class: "inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
            }, [
              createVNode(unref(IconPlus), { size: 13 }),
              _cache[16] || (_cache[16] = createTextVNode(" 新增", -1))
            ])
          ]),
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("button", {
              onClick: _cache[1] || (_cache[1] = ($event) => {
                curCate.value = "";
                load(1);
              }),
              class: normalizeClass(["w-full rounded-xl px-3 py-2 text-left text-sm", !curCate.value ? "bg-brand-50 text-brand-600 font-semibold" : "text-ink-soft hover:bg-surface-2"])
            }, "全部期刊", 2),
            (openBlock(true), createElementBlock(Fragment, null, renderList(cates.value, (c) => {
              return openBlock(), createElementBlock("div", {
                key: c.id,
                class: "group flex items-center gap-1"
              }, [
                createBaseVNode("button", {
                  onClick: ($event) => {
                    curCate.value = c.id;
                    load(1);
                  },
                  class: normalizeClass(["flex-1 rounded-xl px-3 py-2 text-left text-sm", curCate.value === c.id ? "bg-brand-50 text-brand-600 font-semibold" : "text-ink-soft hover:bg-surface-2"])
                }, toDisplayString(c.name), 11, _hoisted_5),
                createBaseVNode("button", {
                  onClick: ($event) => openCate(c),
                  class: "hidden text-ink-faint group-hover:block hover:text-brand-600"
                }, [
                  createVNode(unref(IconEdit), { size: 14 })
                ], 8, _hoisted_6),
                createBaseVNode("button", {
                  onClick: ($event) => delCate(c),
                  class: "hidden text-ink-faint group-hover:block hover:text-danger"
                }, [
                  createVNode(unref(IconTrash), { size: 14 })
                ], 8, _hoisted_7)
              ]);
            }), 128)),
            !cates.value.length ? (openBlock(), createElementBlock("p", _hoisted_8, "暂无分类")) : createCommentVNode("", true)
          ])
        ]),
        createBaseVNode("div", _hoisted_9, [
          createBaseVNode("div", _hoisted_10, [
            createBaseVNode("div", _hoisted_11, [
              createVNode(unref(IconSearch), {
                size: 15,
                class: "text-ink-faint"
              }),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => kw.value = $event),
                onKeyup: _cache[3] || (_cache[3] = withKeys(($event) => load(1), ["enter"])),
                type: "text",
                placeholder: "搜索期刊",
                class: "h-9.5 w-52 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
              }, null, 544), [
                [vModelText, kw.value]
              ])
            ]),
            createBaseVNode("button", {
              onClick: _cache[4] || (_cache[4] = ($event) => load(1)),
              class: "rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            }, "查询")
          ]),
          createBaseVNode("div", _hoisted_12, [
            createBaseVNode("table", _hoisted_13, [
              _cache[23] || (_cache[23] = createBaseVNode("thead", null, [
                createBaseVNode("tr", { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" }, [
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "ID"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "标题"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "分类"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "时间"),
                  createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作")
                ])
              ], -1)),
              createBaseVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (j) => {
                  return openBlock(), createElementBlock("tr", {
                    key: j.id,
                    class: "border-t border-line transition-colors hover:bg-surface-2/40"
                  }, [
                    createBaseVNode("td", _hoisted_14, toDisplayString(j.id), 1),
                    createBaseVNode("td", _hoisted_15, toDisplayString(j.title || j.name), 1),
                    createBaseVNode("td", _hoisted_16, toDisplayString(j.cate_name || j.cate_id || "—"), 1),
                    createBaseVNode("td", _hoisted_17, toDisplayString(j.create_time || j.update_time), 1),
                    createBaseVNode("td", _hoisted_18, [
                      createBaseVNode("div", _hoisted_19, [
                        createBaseVNode("button", {
                          onClick: ($event) => openMove(j),
                          class: "inline-flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-100"
                        }, [
                          createVNode(unref(IconArrowRight), { size: 13 }),
                          _cache[18] || (_cache[18] = createTextVNode(" 移动", -1))
                        ], 8, _hoisted_20),
                        createBaseVNode("button", {
                          onClick: ($event) => openCopy(j),
                          class: "inline-flex items-center gap-1 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-brand-600"
                        }, [
                          createVNode(unref(IconCopy), { size: 13 }),
                          _cache[19] || (_cache[19] = createTextVNode(" 复制", -1))
                        ], 8, _hoisted_21),
                        createBaseVNode("button", {
                          onClick: ($event) => reach(j),
                          class: "inline-flex items-center gap-1 rounded-lg bg-success/10 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/20"
                        }, [
                          createVNode(unref(IconSend), { size: 13 }),
                          _cache[20] || (_cache[20] = createTextVNode(" 到达", -1))
                        ], 8, _hoisted_22),
                        createBaseVNode("button", {
                          onClick: ($event) => del(j),
                          class: "inline-flex items-center gap-1 rounded-lg bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/20"
                        }, [
                          createVNode(unref(IconTrash), { size: 13 }),
                          _cache[21] || (_cache[21] = createTextVNode(" 删除", -1))
                        ], 8, _hoisted_23)
                      ])
                    ])
                  ]);
                }), 128)),
                !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_24, [..._cache[22] || (_cache[22] = [
                  createBaseVNode("td", {
                    colspan: "5",
                    class: "px-4 py-16 text-center text-sm text-ink-faint"
                  }, "暂无期刊", -1)
                ])])) : createCommentVNode("", true)
              ])
            ])
          ]),
          lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_25, [
            createBaseVNode("button", {
              disabled: page.value <= 1,
              onClick: _cache[5] || (_cache[5] = ($event) => load(page.value - 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "上一页", 8, _hoisted_26),
            createBaseVNode("span", _hoisted_27, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
            createBaseVNode("button", {
              disabled: page.value >= lastPage.value,
              onClick: _cache[6] || (_cache[6] = ($event) => load(page.value + 1)),
              class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line hover:text-brand-600 disabled:opacity-40"
            }, "下一页", 8, _hoisted_28)
          ])) : createCommentVNode("", true)
        ]),
        cateModal.value ? (openBlock(), createElementBlock("div", {
          key: 0,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[9] || (_cache[9] = withModifiers(($event) => cateModal.value = false, ["self"]))
        }, [
          _cache[25] || (_cache[25] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_29, [
            createBaseVNode("h3", _hoisted_30, toDisplayString(cateForm.id ? "编辑分类" : "新增分类"), 1),
            createBaseVNode("label", _hoisted_31, [
              _cache[24] || (_cache[24] = createTextVNode("分类名称 ", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => cateForm.name = $event),
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, null, 512), [
                [vModelText, cateForm.name]
              ])
            ]),
            createBaseVNode("div", _hoisted_32, [
              createBaseVNode("button", {
                onClick: saveCate,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[8] || (_cache[8] = ($event) => cateModal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true),
        moveModal.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[12] || (_cache[12] = withModifiers(($event) => moveModal.value = false, ["self"]))
        }, [
          _cache[28] || (_cache[28] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_33, [
            _cache[27] || (_cache[27] = createBaseVNode("h3", { class: "text-lg font-bold text-ink" }, "移动期刊", -1)),
            createBaseVNode("label", _hoisted_34, [
              createTextVNode("「" + toDisplayString(moveForm.title) + "」移动到 ", 1),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => moveForm.toJournalId = $event),
                class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
              }, [
                _cache[26] || (_cache[26] = createBaseVNode("option", { value: "" }, "请选择目标期刊", -1)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(cates.value, (c) => {
                  return openBlock(), createElementBlock("option", {
                    key: c.id,
                    value: c.id
                  }, toDisplayString(c.name), 9, _hoisted_35);
                }), 128))
              ], 512), [
                [vModelSelect, moveForm.toJournalId]
              ])
            ]),
            createBaseVNode("div", _hoisted_36, [
              createBaseVNode("button", {
                onClick: doMove,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "确认移动"),
              createBaseVNode("button", {
                onClick: _cache[11] || (_cache[11] = ($event) => moveModal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true),
        copyModal.value ? (openBlock(), createElementBlock("div", {
          key: 2,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[15] || (_cache[15] = withModifiers(($event) => copyModal.value = false, ["self"]))
        }, [
          _cache[30] || (_cache[30] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_37, [
            _cache[29] || (_cache[29] = createBaseVNode("h3", { class: "text-lg font-bold text-ink" }, "复制期刊", -1)),
            createBaseVNode("label", _hoisted_38, [
              createTextVNode("「" + toDisplayString(copyForm.title) + "」复制到 ", 1),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => copyForm.toJournalIds = $event),
                multiple: "",
                class: "mt-1.5 block min-h-32 w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
              }, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(cates.value, (c) => {
                  return openBlock(), createElementBlock("option", {
                    key: c.id,
                    value: c.id
                  }, toDisplayString(c.name), 9, _hoisted_39);
                }), 128))
              ], 512), [
                [vModelSelect, copyForm.toJournalIds]
              ])
            ]),
            createBaseVNode("div", _hoisted_40, [
              createBaseVNode("button", {
                onClick: doCopy,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "确认复制"),
              createBaseVNode("button", {
                onClick: _cache[14] || (_cache[14] = ($event) => copyModal.value = false),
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
//# sourceMappingURL=JournalList-B6km3WVT.js.map
