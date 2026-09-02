import { o as onMounted, j as watch, c as createElementBlock, a as createBaseVNode, b as createVNode, u as unref, d as withDirectives, v as vModelText, z as withKeys, e as createCommentVNode, F as Fragment, l as renderList, B as vModelSelect, f as createTextVNode, t as toDisplayString, w as withModifiers, m as computed, g as ref, r as reactive, n as useRoute, i as openBlock, y as normalizeClass, x as vShow, D as vModelDynamic } from "./admin-BMc8BK93.js";
import { a as adminPost } from "./api-BAwx2C8h.js";
import { i as imgUrl } from "./image-D4CwK8yU.js";
import { a as crudRegistry } from "./registry-S97_t1ee.js";
import { I as IconSearch } from "./IconSearch-CnQjDx0k.js";
import { I as IconRefresh } from "./IconRefresh-BQ2O7tzS.js";
import { I as IconPlus } from "./IconPlus-DByavFF_.js";
import { I as IconEye } from "./IconEye-D8g8NIWa.js";
import { c as createVueComponent } from "./createVueComponent-C73jNvs2.js";
import { I as IconTrash } from "./IconTrash-C2a29JTu.js";
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowDown = createVueComponent("outline", "arrow-down", "ArrowDown", [["path", { "d": "M12 5l0 14", "key": "svg-0" }], ["path", { "d": "M18 13l-6 6", "key": "svg-1" }], ["path", { "d": "M6 13l6 6", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconArrowUp = createVueComponent("outline", "arrow-up", "ArrowUp", [["path", { "d": "M12 5l0 14", "key": "svg-0" }], ["path", { "d": "M18 11l-6 -6", "key": "svg-1" }], ["path", { "d": "M6 11l6 -6", "key": "svg-2" }]]);
/**
 * @license @tabler/icons-vue v3.46.0 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */
var IconPencil = createVueComponent("outline", "pencil", "Pencil", [["path", { "d": "M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4", "key": "svg-0" }], ["path", { "d": "M13.5 6.5l4 4", "key": "svg-1" }]]);
const _hoisted_1 = { class: "space-y-4" };
const _hoisted_2 = { class: "rounded-2xl bg-white p-4 shadow-card ring-1 ring-line" };
const _hoisted_3 = { class: "flex flex-wrap items-center gap-3" };
const _hoisted_4 = {
  key: 0,
  class: "flex items-center rounded-xl border border-line bg-surface/50 px-3 focus-within:border-brand-400"
};
const _hoisted_5 = ["placeholder"];
const _hoisted_6 = ["onUpdate:modelValue"];
const _hoisted_7 = { value: "" };
const _hoisted_8 = ["value"];
const _hoisted_9 = ["value"];
const _hoisted_10 = { class: "ml-auto flex items-center gap-3" };
const _hoisted_11 = { class: "text-sm text-ink-faint" };
const _hoisted_12 = { class: "overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line" };
const _hoisted_13 = { class: "w-full text-sm" };
const _hoisted_14 = { class: "bg-surface-2/70 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft" };
const _hoisted_15 = ["src"];
const _hoisted_16 = {
  key: 1,
  class: "text-ink-faint"
};
const _hoisted_17 = { key: 4 };
const _hoisted_18 = {
  key: 5,
  class: "text-xs text-ink-faint"
};
const _hoisted_19 = ["title"];
const _hoisted_20 = { class: "px-4 py-3" };
const _hoisted_21 = { class: "flex items-center gap-1.5" };
const _hoisted_22 = ["onClick"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = ["onClick"];
const _hoisted_25 = ["onClick"];
const _hoisted_26 = ["onClick"];
const _hoisted_27 = ["onClick"];
const _hoisted_28 = { key: 0 };
const _hoisted_29 = ["colspan"];
const _hoisted_30 = {
  key: 0,
  class: "flex items-center justify-center gap-4"
};
const _hoisted_31 = ["disabled"];
const _hoisted_32 = { class: "text-sm text-ink-soft" };
const _hoisted_33 = ["disabled"];
const _hoisted_34 = { class: "relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift max-h-[85vh] overflow-auto" };
const _hoisted_35 = { class: "text-lg font-bold text-ink" };
const _hoisted_36 = { class: "mt-4 grid grid-cols-1 gap-3" };
const _hoisted_37 = ["onUpdate:modelValue"];
const _hoisted_38 = ["value"];
const _hoisted_39 = ["onUpdate:modelValue"];
const _hoisted_40 = ["onUpdate:modelValue"];
const _hoisted_41 = ["type", "onUpdate:modelValue", "placeholder"];
const _hoisted_42 = { class: "mt-6 flex gap-3" };
const _hoisted_43 = { class: "relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-lift max-h-[85vh] overflow-auto" };
const _hoisted_44 = { class: "flex items-center justify-between" };
const _hoisted_45 = { class: "text-lg font-bold text-ink" };
const _hoisted_46 = { class: "mt-4 space-y-2 text-sm" };
const _hoisted_47 = { class: "w-28 shrink-0 text-ink-faint" };
const _hoisted_48 = { class: "min-w-0 flex-1 break-all text-ink-soft" };
const _hoisted_49 = ["src"];
const _hoisted_50 = { key: 1 };
const _sfc_main = {
  __name: "CrudPage",
  setup(__props) {
    const route = useRoute();
    const crudKey = computed(() => route.params.key || route.meta.crud);
    const cfg = computed(() => crudRegistry[crudKey.value] || { title: crudKey.value, prefix: crudKey.value, paged: true, canAdd: true, canEdit: true, canDel: true });
    const LABELS = {
      id: "ID",
      name: "名称",
      title: "标题",
      nick_name: "昵称",
      enname: "英文名",
      code: "编码",
      goods_name: "商品名",
      word: "热词",
      logo: "Logo",
      pic: "图片",
      icon: "图标",
      big_pic: "大图",
      image: "图片",
      sort: "排序",
      status: "状态",
      is_show: "状态",
      is_recommend: "推荐",
      isz: "置顶",
      is_wholesale: "批发",
      is_open: "曝光",
      amount: "数量",
      num: "数量",
      content: "内容",
      desc: "描述",
      desc1: "描述",
      value: "值",
      remark: "备注",
      create_time: "创建时间",
      update_time: "更新时间",
      time: "时间",
      register_time: "注册时间",
      pid: "父级",
      cate_id: "分类",
      cate_name: "分类",
      address: "地址",
      phone: "电话",
      contacts: "联系人",
      seller_id: "商家",
      seller_name: "商家",
      user_id: "用户",
      user_name: "用户",
      type: "类型",
      level: "层级",
      price: "价格",
      total_price: "总价",
      balance: "余额",
      money: "金额",
      score: "评分",
      sales: "销量",
      stock: "库存",
      sub_name: "副标题",
      seo_title: "SEO标题",
      seo_desc: "SEO描述",
      seo_keywords: "SEO关键词",
      role_node: "权限节点"
    };
    const IMGKEYS = ["pic", "logo", "icon", "big_pic", "image", "img", "avatar", "cover", "thumb", "slider_image", "ad_img", "wximg", "background", "goods_img"];
    const MONEYKEYS = ["price", "amount", "balance", "money", "refund_price", "cost_price", "total_price", "pay_price", "wprice", "total"];
    const TIMEKEYS = ["create_time", "update_time", "time", "register_time", "pay_time", "end_time", "start_time"];
    const BOOLKEYS = ["is_recommend", "is_show", "isz", "is_wholesale", "is_open", "is_del", "isc", "is_display", "is_commend"];
    const EXCLUDE = ["password", "token", "pwd", "extend", "attr", "json", "attach", "content", "desc", "value", "img"];
    const rows = ref([]);
    const lastPage = ref(1);
    const page = ref(1);
    const kw = ref("");
    const searchExtra = reactive({});
    const parentFilter = ref("");
    const treeOptions = ref([]);
    const loading = ref(false);
    const modal = ref(false);
    const detailRow = ref(null);
    const form = reactive({});
    function fmtMoney(v) {
      return "¥" + Number(v || 0).toFixed(2);
    }
    function statusText(s) {
      return { 1: "启用", 2: "禁用", 3: "虚拟" }[s] || (s == 0 ? "正常" : String(s));
    }
    function statusClass(s) {
      return s == 2 ? "text-warning" : s == 3 ? "text-ink-faint" : "text-success";
    }
    function typeOf(k) {
      if (IMGKEYS.includes(k)) return "img";
      if (MONEYKEYS.includes(k)) return "money";
      if (TIMEKEYS.includes(k)) return "time";
      if (BOOLKEYS.includes(k)) return "bool";
      if (k === "status") return "status";
      return "text";
    }
    const cols = computed(() => {
      if (cfg.value.columns) return cfg.value.columns;
      if (!rows.value.length) return [];
      const keys = Object.keys(rows.value[0]).filter((k) => !EXCLUDE.includes(k));
      return keys.slice(0, 12).map((k) => ({ key: k, label: LABELS[k] || k, type: typeOf(k) }));
    });
    const searchFields = computed(() => cfg.value.search || []);
    const formFields = computed(() => {
      if (cfg.value.form) return cfg.value.form;
      if (cfg.value.columns) return cfg.value.columns.filter((c) => c.key !== "id" && c.type !== "img").map((c) => ({ key: c.key, label: c.label, type: c.type === "money" ? "number" : c.type === "bool" ? "bool" : "text" }));
      const src = detailRow.value || rows.value[0] || {};
      const keys = Object.keys(src).filter((k) => !EXCLUDE.includes(k) && k !== "id");
      return keys.map((k) => ({ key: k, label: LABELS[k] || k, type: typeOf(k) }));
    });
    function extractList(res) {
      if (!res) return [];
      if (Array.isArray(res)) return res;
      if (cfg.value.listPath === "list") return res.list && (res.list.data || res.list) || [];
      if (cfg.value.listPath === "raw") return Array.isArray(res) ? res : res.data || [];
      if (cfg.value.listPath === "rule") return res.list && (res.list.data || res.list) || [];
      if (res.data && Array.isArray(res.data.data)) return res.data.data;
      if (Array.isArray(res.data)) return res.data;
      if (res.list && Array.isArray(res.list.data)) return res.list.data;
      return [];
    }
    async function load(p = 1) {
      page.value = p;
      loading.value = true;
      try {
        const param = { limit: 10, page: p };
        if (kw.value) param[cfg.value.searchKey || "keywords"] = kw.value;
        if (parentFilter.value) param[cfg.value.parentField] = parentFilter.value;
        searchFields.value.forEach((sf) => {
          if (searchExtra[sf.key]) param[sf.key] = searchExtra[sf.key];
        });
        const d = await adminPost("/" + cfg.value.prefix + "/index", param);
        rows.value = extractList(d);
        lastPage.value = d.last_page || d.data && d.data.last_page || d.list && d.list.last_page || 1;
      } catch (e) {
        alert(e.message);
      } finally {
        loading.value = false;
      }
    }
    function openAdd() {
      Object.keys(form).forEach((k) => delete form[k]);
      modal.value = true;
    }
    function openEdit(row) {
      Object.keys(form).forEach((k) => delete form[k]);
      Object.assign(form, row);
      modal.value = true;
    }
    async function save() {
      const param = { ...form };
      if (cfg.value.parentField && !param[cfg.value.parentField]) param[cfg.value.parentField] = parentFilter.value || 0;
      try {
        await adminPost("/" + cfg.value.prefix + "/" + (form.id ? "edit" : "add"), param);
        alert("保存成功");
        modal.value = false;
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function del(row) {
      if (!confirm("确认删除该记录？")) return;
      try {
        await adminPost("/" + cfg.value.prefix + "/del", { id: row.id });
        alert("已删除");
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function toggleStatus(row) {
      const f = cfg.value.statusField || "status";
      const val = row[f] == 2 ? 1 : 2;
      try {
        await adminPost("/" + cfg.value.prefix + "/edit", { id: row.id, [f]: val });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function sortMove(row, dir) {
      const idx = rows.value.findIndex((r) => r.id === row.id);
      const other = rows.value[idx + dir];
      if (!other) return;
      const tmp = row.sort ?? 0;
      try {
        await adminPost("/" + cfg.value.prefix + "/edit", { id: row.id, sort: other.sort ?? tmp });
        await adminPost("/" + cfg.value.prefix + "/edit", { id: other.id, sort: tmp });
        load(page.value);
      } catch (e) {
        alert(e.message);
      }
    }
    async function loadTree() {
      if (!cfg.value.parentField) return;
      try {
        const d = await adminPost("/" + cfg.value.prefix + "/index", { limit: 999 });
        treeOptions.value = (extractList(d) || []).map((r) => ({ id: r.id, name: r.name || r.title }));
      } catch {
      }
    }
    onMounted(() => {
      loadTree();
      load(1);
    });
    watch(() => crudKey.value, () => {
      loadTree();
      load(1);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            searchFields.value.length || true ? (openBlock(), createElementBlock("div", _hoisted_4, [
              createVNode(unref(IconSearch), {
                size: 15,
                class: "text-ink-faint"
              }),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => kw.value = $event),
                onKeyup: _cache[1] || (_cache[1] = withKeys(($event) => load(1), ["enter"])),
                type: "text",
                placeholder: cfg.value.searchPlaceholder || "关键词搜索",
                class: "h-9.5 w-48 bg-transparent px-2 text-sm outline-none placeholder:text-ink-faint"
              }, null, 40, _hoisted_5), [
                [vModelText, kw.value]
              ])
            ])) : createCommentVNode("", true),
            (openBlock(true), createElementBlock(Fragment, null, renderList(searchFields.value, (sf) => {
              return withDirectives((openBlock(), createElementBlock("select", {
                key: sf.key,
                "onUpdate:modelValue": ($event) => searchExtra[sf.key] = $event,
                onChange: _cache[2] || (_cache[2] = ($event) => load(1)),
                class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
              }, [
                createBaseVNode("option", _hoisted_7, toDisplayString(sf.label), 1),
                (openBlock(true), createElementBlock(Fragment, null, renderList(sf.options, (o) => {
                  return openBlock(), createElementBlock("option", {
                    key: o.v,
                    value: o.v
                  }, toDisplayString(o.l), 9, _hoisted_8);
                }), 128))
              ], 40, _hoisted_6)), [
                [vModelSelect, searchExtra[sf.key]]
              ]);
            }), 128)),
            cfg.value.parentField && treeOptions.value.length ? withDirectives((openBlock(), createElementBlock("select", {
              key: 1,
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => parentFilter.value = $event),
              onChange: _cache[4] || (_cache[4] = ($event) => load(1)),
              class: "h-9 rounded-xl border border-line bg-white px-3 text-sm text-ink-soft outline-none"
            }, [
              _cache[13] || (_cache[13] = createBaseVNode("option", { value: "" }, "全部分类", -1)),
              (openBlock(true), createElementBlock(Fragment, null, renderList(treeOptions.value, (o) => {
                return openBlock(), createElementBlock("option", {
                  key: o.id,
                  value: o.id
                }, toDisplayString(o.name), 9, _hoisted_9);
              }), 128))
            ], 544)), [
              [vModelSelect, parentFilter.value]
            ]) : createCommentVNode("", true),
            createBaseVNode("button", {
              onClick: _cache[5] || (_cache[5] = ($event) => load(1)),
              class: "inline-flex items-center gap-1 rounded-xl bg-brand-600 px-5 py-2 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-95"
            }, [
              createVNode(unref(IconSearch), { size: 15 }),
              _cache[14] || (_cache[14] = createTextVNode(" 查询", -1))
            ]),
            createBaseVNode("button", {
              onClick: _cache[6] || (_cache[6] = ($event) => load(page.value)),
              class: "inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-sm font-medium text-ink-soft ring-1 ring-line hover:text-brand-600"
            }, [
              createVNode(unref(IconRefresh), { size: 15 }),
              _cache[15] || (_cache[15] = createTextVNode(" 刷新", -1))
            ]),
            createBaseVNode("div", _hoisted_10, [
              createBaseVNode("span", _hoisted_11, "共 " + toDisplayString(rows.value.length) + " 条", 1),
              cfg.value.canAdd ? (openBlock(), createElementBlock("button", {
                key: 0,
                onClick: openAdd,
                class: "inline-flex items-center gap-1 rounded-xl bg-success/10 px-4 py-2 text-sm font-medium text-success transition-colors hover:bg-success/20"
              }, [
                createVNode(unref(IconPlus), { size: 15 }),
                _cache[16] || (_cache[16] = createTextVNode(" 新增", -1))
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_12, [
          createBaseVNode("table", _hoisted_13, [
            createBaseVNode("thead", null, [
              createBaseVNode("tr", _hoisted_14, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(cols.value, (c) => {
                  return openBlock(), createElementBlock("th", {
                    key: c.key,
                    class: "whitespace-nowrap px-4 py-3.5 font-medium"
                  }, toDisplayString(c.label), 1);
                }), 128)),
                _cache[17] || (_cache[17] = createBaseVNode("th", { class: "px-4 py-3.5 font-medium" }, "操作", -1))
              ])
            ]),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(rows.value, (row) => {
                return openBlock(), createElementBlock("tr", {
                  key: row.id,
                  class: "border-t border-line transition-colors hover:bg-surface-2/40"
                }, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(cols.value, (c) => {
                    return openBlock(), createElementBlock("td", {
                      key: c.key,
                      class: normalizeClass(["whitespace-nowrap px-4 py-3", c.type === "money" ? "font-semibold text-brand-600" : c.type === "text" ? "text-ink-soft" : ""])
                    }, [
                      c.type === "img" ? withDirectives((openBlock(), createElementBlock("img", {
                        key: 0,
                        src: unref(imgUrl)(row[c.key]),
                        class: "h-10 w-10 rounded-lg object-cover ring-1 ring-line"
                      }, null, 8, _hoisted_15)), [
                        [vShow, row[c.key]]
                      ]) : c.type === "img" && !row[c.key] ? (openBlock(), createElementBlock("span", _hoisted_16, "—")) : c.type === "status" ? (openBlock(), createElementBlock("span", {
                        key: 2,
                        class: normalizeClass(["inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-medium", statusClass(row[c.key])])
                      }, toDisplayString(statusText(row[c.key])), 3)) : c.type === "bool" ? (openBlock(), createElementBlock("span", {
                        key: 3,
                        class: normalizeClass(["inline-flex rounded-lg px-2.5 py-1 text-xs font-medium", row[c.key] == 1 ? "bg-success/10 text-success" : "bg-surface-2 text-ink-faint"])
                      }, toDisplayString(row[c.key] == 1 ? "是" : "否"), 3)) : c.type === "money" ? (openBlock(), createElementBlock("span", _hoisted_17, toDisplayString(fmtMoney(row[c.key])), 1)) : c.type === "time" ? (openBlock(), createElementBlock("span", _hoisted_18, toDisplayString(row[c.key]), 1)) : (openBlock(), createElementBlock("span", {
                        key: 6,
                        title: String(row[c.key] ?? ""),
                        class: "block max-w-40 truncate"
                      }, toDisplayString(row[c.key] ?? "—"), 9, _hoisted_19))
                    ], 2);
                  }), 128)),
                  createBaseVNode("td", _hoisted_20, [
                    createBaseVNode("div", _hoisted_21, [
                      createBaseVNode("button", {
                        onClick: ($event) => detailRow.value = row,
                        title: "详情",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconEye), { size: 15 })
                      ], 8, _hoisted_22),
                      cfg.value.canEdit ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        onClick: ($event) => openEdit(row),
                        title: "编辑",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-600"
                      }, [
                        createVNode(unref(IconPencil), { size: 15 })
                      ], 8, _hoisted_23)) : createCommentVNode("", true),
                      cfg.value.statusField && (row[cfg.value.statusField] == 1 || row[cfg.value.statusField] == 2) ? (openBlock(), createElementBlock("button", {
                        key: 1,
                        onClick: ($event) => toggleStatus(row),
                        class: "rounded-lg px-2 py-1 text-xs font-medium text-warning transition-colors hover:bg-warning/10"
                      }, toDisplayString(row[cfg.value.statusField] == 2 ? "启用" : "禁用"), 9, _hoisted_24)) : createCommentVNode("", true),
                      cfg.value.canSort && row.sort != null ? (openBlock(), createElementBlock("button", {
                        key: 2,
                        onClick: ($event) => sortMove(row, -1),
                        title: "上移",
                        class: "rounded-lg p-1.5 text-ink-faint hover:text-brand-600"
                      }, [
                        createVNode(unref(IconArrowUp), { size: 14 })
                      ], 8, _hoisted_25)) : createCommentVNode("", true),
                      cfg.value.canSort && row.sort != null ? (openBlock(), createElementBlock("button", {
                        key: 3,
                        onClick: ($event) => sortMove(row, 1),
                        title: "下移",
                        class: "rounded-lg p-1.5 text-ink-faint hover:text-brand-600"
                      }, [
                        createVNode(unref(IconArrowDown), { size: 14 })
                      ], 8, _hoisted_26)) : createCommentVNode("", true),
                      cfg.value.canDel ? (openBlock(), createElementBlock("button", {
                        key: 4,
                        onClick: ($event) => del(row),
                        title: "删除",
                        class: "rounded-lg p-1.5 text-ink-soft transition-colors hover:bg-danger/10 hover:text-danger"
                      }, [
                        createVNode(unref(IconTrash), { size: 15 })
                      ], 8, _hoisted_27)) : createCommentVNode("", true)
                    ])
                  ])
                ]);
              }), 128)),
              !rows.value.length ? (openBlock(), createElementBlock("tr", _hoisted_28, [
                createBaseVNode("td", {
                  colspan: cols.value.length + 1,
                  class: "px-4 py-20 text-center text-sm text-ink-faint"
                }, [
                  createBaseVNode("p", null, toDisplayString(loading.value ? "加载中…" : "暂无数据"), 1)
                ], 8, _hoisted_29)
              ])) : createCommentVNode("", true)
            ])
          ])
        ]),
        lastPage.value > 1 ? (openBlock(), createElementBlock("div", _hoisted_30, [
          createBaseVNode("button", {
            disabled: page.value <= 1,
            onClick: _cache[7] || (_cache[7] = ($event) => load(page.value - 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "上一页", 8, _hoisted_31),
          createBaseVNode("span", _hoisted_32, toDisplayString(page.value) + " / " + toDisplayString(lastPage.value), 1),
          createBaseVNode("button", {
            disabled: page.value >= lastPage.value,
            onClick: _cache[8] || (_cache[8] = ($event) => load(page.value + 1)),
            class: "rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-all hover:text-brand-600 disabled:opacity-40"
          }, "下一页", 8, _hoisted_33)
        ])) : createCommentVNode("", true),
        modal.value ? (openBlock(), createElementBlock("div", {
          key: 1,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[10] || (_cache[10] = withModifiers(($event) => modal.value = false, ["self"]))
        }, [
          _cache[20] || (_cache[20] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_34, [
            createBaseVNode("h3", _hoisted_35, toDisplayString(form.id ? "编辑" : "新增") + " - " + toDisplayString(cfg.value.title), 1),
            createBaseVNode("div", _hoisted_36, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(formFields.value, (f) => {
                return openBlock(), createElementBlock("label", {
                  key: f.key,
                  class: "block text-sm text-ink-soft"
                }, [
                  createTextVNode(toDisplayString(f.label) + " ", 1),
                  f.type === "select" ? withDirectives((openBlock(), createElementBlock("select", {
                    key: 0,
                    "onUpdate:modelValue": ($event) => form[f.key] = $event,
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, [
                    _cache[18] || (_cache[18] = createBaseVNode("option", { value: "" }, "请选择", -1)),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(f.options, (o) => {
                      return openBlock(), createElementBlock("option", {
                        key: o.v,
                        value: o.v
                      }, toDisplayString(o.l), 9, _hoisted_38);
                    }), 128))
                  ], 8, _hoisted_37)), [
                    [vModelSelect, form[f.key]]
                  ]) : f.type === "bool" ? withDirectives((openBlock(), createElementBlock("select", {
                    key: 1,
                    "onUpdate:modelValue": ($event) => form[f.key] = $event,
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400"
                  }, [..._cache[19] || (_cache[19] = [
                    createBaseVNode("option", { value: 1 }, "是", -1),
                    createBaseVNode("option", { value: 0 }, "否", -1)
                  ])], 8, _hoisted_39)), [
                    [vModelSelect, form[f.key]]
                  ]) : f.type === "textarea" ? withDirectives((openBlock(), createElementBlock("textarea", {
                    key: 2,
                    "onUpdate:modelValue": ($event) => form[f.key] = $event,
                    rows: "4",
                    class: "mt-1.5 block w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-400"
                  }, null, 8, _hoisted_40)), [
                    [vModelText, form[f.key]]
                  ]) : withDirectives((openBlock(), createElementBlock("input", {
                    key: 3,
                    type: f.type === "number" ? "number" : "text",
                    "onUpdate:modelValue": ($event) => form[f.key] = $event,
                    class: "mt-1.5 block h-10 w-full rounded-xl border border-line px-3 text-sm outline-none focus:border-brand-400",
                    placeholder: f.placeholder || ""
                  }, null, 8, _hoisted_41)), [
                    [vModelDynamic, form[f.key]]
                  ])
                ]);
              }), 128))
            ]),
            createBaseVNode("div", _hoisted_42, [
              createBaseVNode("button", {
                onClick: save,
                class: "rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              }, "保存"),
              createBaseVNode("button", {
                onClick: _cache[9] || (_cache[9] = ($event) => modal.value = false),
                class: "rounded-xl bg-white px-4 py-2 text-sm font-medium text-ink-soft ring-1 ring-line"
              }, "取消")
            ])
          ])
        ])) : createCommentVNode("", true),
        detailRow.value ? (openBlock(), createElementBlock("div", {
          key: 2,
          class: "fixed inset-0 z-50 flex items-center justify-center",
          onClick: _cache[12] || (_cache[12] = withModifiers(($event) => detailRow.value = null, ["self"]))
        }, [
          _cache[21] || (_cache[21] = createBaseVNode("div", { class: "absolute inset-0 bg-ink/40" }, null, -1)),
          createBaseVNode("div", _hoisted_43, [
            createBaseVNode("div", _hoisted_44, [
              createBaseVNode("h3", _hoisted_45, toDisplayString(cfg.value.title) + "详情", 1),
              createBaseVNode("button", {
                onClick: _cache[11] || (_cache[11] = ($event) => detailRow.value = null),
                class: "text-ink-faint hover:text-ink"
              }, "关闭")
            ]),
            createBaseVNode("dl", _hoisted_46, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(detailRow.value, (v, k) => {
                return openBlock(), createElementBlock("div", {
                  key: k,
                  class: "flex gap-3 border-b border-line/60 py-2"
                }, [
                  createBaseVNode("dt", _hoisted_47, toDisplayString(LABELS[k] || k), 1),
                  createBaseVNode("dd", _hoisted_48, [
                    IMGKEYS.includes(k) ? (openBlock(), createElementBlock("img", {
                      key: 0,
                      src: unref(imgUrl)(v),
                      class: "h-16 w-16 rounded-lg object-cover ring-1 ring-line"
                    }, null, 8, _hoisted_49)) : (openBlock(), createElementBlock("span", _hoisted_50, toDisplayString(v ?? "—"), 1))
                  ])
                ]);
              }), 128))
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
//# sourceMappingURL=CrudPage-Dpp25-Xx.js.map
